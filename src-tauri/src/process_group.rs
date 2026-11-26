use std::{
    io,
    os::windows::io::{AsRawHandle, FromRawHandle, OwnedHandle},
    process::Child,
    sync::{
        Arc,
        atomic::{AtomicU64, Ordering},
    },
};
use windows_sys::Win32::{
    Foundation::{ERROR_ALREADY_EXISTS, GetLastError},
    System::{
        JobObjects::{
            AssignProcessToJobObject, CreateJobObjectW, JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE,
            JOBOBJECT_BASIC_ACCOUNTING_INFORMATION, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
            JobObjectBasicAccountingInformation, JobObjectExtendedLimitInformation,
            QueryInformationJobObject, SetInformationJobObject, TerminateJobObject,
        },
        Threading::{CreateEventW, SetEvent},
    },
};

static NEXT_GATE: AtomicU64 = AtomicU64::new(0);

pub struct ProcessGroup {
    job: OwnedHandle,
    gates: Vec<OwnedHandle>,
    gate_id: String,
    stopped: bool,
}

pub struct StepJob {
    job: OwnedHandle,
}

impl StepJob {
    pub fn active(&self) -> io::Result<bool> {
        job_active(&self.job)
    }
}

fn job_active(job: &OwnedHandle) -> io::Result<bool> {
    let mut info = JOBOBJECT_BASIC_ACCOUNTING_INFORMATION::default();
    let ok = unsafe {
        QueryInformationJobObject(
            job.as_raw_handle(),
            JobObjectBasicAccountingInformation,
            &mut info as *mut _ as *mut _,
            std::mem::size_of_val(&info) as u32,
            std::ptr::null_mut(),
        )
    };
    if ok == 0 {
        return Err(io::Error::last_os_error());
    }
    Ok(info.ActiveProcesses > 0)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Automation, capture_step, join_step, run_sequence};
    use std::{
        io::{BufRead, BufReader},
        sync::mpsc,
        thread,
        time::{Duration, Instant, SystemTime, UNIX_EPOCH},
    };

    struct TestGroup(ProcessGroup);

    impl Drop for TestGroup {
        fn drop(&mut self) {
            let _ = self.0.stop();
        }
    }

    #[test]
    fn background_step_streams_late_output_while_sequence_continues() {
        let mut group = TestGroup(ProcessGroup::new("background-output").unwrap());
        let signal = format!(
            "Local\\Ignition-Test-{}-{}",
            std::process::id(),
            SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        );
        let steps = vec![
            (
                Automation {
                    id: 1,
                    name: "server".into(),
                    command: format!(
                        "$signal = [Threading.EventWaitHandle]::new($false, [Threading.EventResetMode]::ManualReset, '{signal}'); Write-Output 'ready'; if (-not $signal.WaitOne(15000)) {{ exit 99 }}; $signal.Dispose(); & powershell.exe -NoProfile -NonInteractive -Command \"Write-Output 'child-output'\"; [Console]::Error.WriteLine('late-error'); [Console]::Out.Write('late-output')"
                    ),
                    directory: String::new(),
                    run_count: 0,
                    ports: Vec::new(),
                    workspace_id: 1,
                    icon: "terminal".into(),
                },
                "terminal".into(),
            ),
            (
                Automation {
                    id: 2,
                    name: "open".into(),
                    command: format!(
                        "$signal = [Threading.EventWaitHandle]::OpenExisting('{signal}'); $signal.Set() | Out-Null; $signal.Dispose(); Write-Output 'next-step'"
                    ),
                    directory: String::new(),
                    run_count: 0,
                    ports: Vec::new(),
                    workspace_id: 1,
                    icon: "terminal".into(),
                },
                "wait".into(),
            ),
        ];
        let (sender, receiver) = mpsc::channel();
        let mut monitors: Vec<crate::StepMonitor> = Vec::new();
        run_sequence(&steps, |automation, mode, index| {
            if index == 1 {
                assert_eq!(
                    receiver.recv_timeout(Duration::from_secs(10)).unwrap(),
                    ("stdout", "ready".to_string())
                );
                assert!(!monitors[0].is_finished());
            }
            let (child, _) = group.0.spawn(&automation.command, "").unwrap();
            let sender = sender.clone();
            let monitor = capture_step(child, automation.name.clone(), mode, move |kind, line| {
                sender.send((kind, line)).unwrap();
            })?;
            if index == 0 {
                monitors.push(monitor.expect("A etapa em segundo plano não deve bloquear"));
            } else {
                assert!(
                    monitor.is_none(),
                    "A etapa de espera deve terminar antes de retornar"
                );
            }
            Ok(())
        })
        .unwrap();
        for monitor in monitors {
            join_step(monitor).unwrap();
        }
        let lines: Vec<_> = receiver.try_iter().collect();
        for expected in [
            ("stdout", "next-step"),
            ("stdout", "child-output"),
            ("stdout", "late-output"),
            ("stderr", "late-error"),
        ] {
            assert!(
                lines.iter().any(|(kind, line)| (*kind, line.as_str()) == expected),
                "{lines:?}"
            );
        }
    }

    #[test]
    fn captured_steps_report_failures_in_both_modes() {
        let mut group = TestGroup(ProcessGroup::new("background-failure").unwrap());
        let (child, _) = group
            .0
            .spawn("Write-Output 'before-error'; exit 7", "")
            .unwrap();
        let (sender, receiver) = mpsc::channel();
        let monitor = capture_step(child, "server".into(), "terminal", move |kind, line| {
            sender.send((kind, line)).unwrap();
        })
        .unwrap()
        .unwrap();
        let error = join_step(monitor).unwrap_err();
        assert!(error.contains("'server' terminou com código 7"));
        let lines: Vec<_> = receiver.try_iter().collect();
        assert!(lines.iter().any(|(kind, line)| *kind == "stdout" && line == "before-error"));
        assert!(lines.iter().any(|(kind, line)| *kind == "stderr" && line == &error));

        let (child, _) = group.0.spawn("exit 8", "").unwrap();
        let result = capture_step(child, "wait".into(), "wait", |_, _| {});
        let error = result.unwrap_err();
        assert!(error.contains("código 8"));
        assert!(error.contains("Fluxo interrompido"));
    }

    #[test]
    fn stopping_background_step_closes_output_capture() {
        let mut group = TestGroup(ProcessGroup::new("background-stop").unwrap());
        let (child, _) = group
            .0
            .spawn("Write-Output 'ready'; Start-Sleep -Seconds 30", "")
            .unwrap();
        let (sender, receiver) = mpsc::channel();
        let monitor = capture_step(child, "server".into(), "terminal", move |_, line| {
            sender.send(line).unwrap();
        })
        .unwrap()
        .unwrap();
        assert_eq!(
            receiver.recv_timeout(Duration::from_secs(10)).unwrap(),
            "ready"
        );
        group.0.stop().unwrap();
        assert!(join_step(monitor).is_err());
        assert!(!group.0.active().unwrap());
    }

    #[test]
    fn stopping_one_group_terminates_its_descendants_only() {
        let mut first = TestGroup(ProcessGroup::new("first").unwrap());
        let mut second = TestGroup(ProcessGroup::new("second").unwrap());
        let (mut parent, first_step) = first.0.spawn(
            "Start-Process powershell.exe -ArgumentList '-NoProfile -Command Start-Sleep -Seconds 15'; Write-Output 'ready'",
            "",
        ).unwrap();
        let (mut other, second_step) = second
            .0
            .spawn("Write-Output 'ready'; Start-Sleep -Seconds 15", "")
            .unwrap();
        let mut line = String::new();
        BufReader::new(other.stdout.take().unwrap())
            .read_line(&mut line)
            .unwrap();
        assert_eq!(line.trim(), "ready");
        assert!(parent.wait().unwrap().success());
        assert!(
            first.0.active().unwrap(),
            "O processo filho deve continuar ativo"
        );
        assert!(first_step.active().unwrap());
        first.0.stop().unwrap();
        let deadline = Instant::now() + Duration::from_secs(5);
        while first.0.active().unwrap() && Instant::now() < deadline {
            thread::sleep(Duration::from_millis(20));
        }
        assert!(!first.0.active().unwrap());
        assert!(!first_step.active().unwrap());
        assert!(
            second.0.active().unwrap(),
            "A outra execução não deve ser interrompida"
        );
        assert!(second_step.active().unwrap());
        assert!(
            first
                .0
                .spawn("Write-Output unexpected", "")
                .is_err()
        );
        second.0.stop().unwrap();
        other.wait().unwrap();
    }

    #[test]
    fn closing_group_terminates_processes() {
        let mut group = ProcessGroup::new("close-terminates").unwrap();
        let (mut child, step) = group
            .spawn("Write-Output 'ready'; Start-Sleep -Seconds 30", "")
            .unwrap();
        let mut line = String::new();
        BufReader::new(child.stdout.take().unwrap())
            .read_line(&mut line)
            .unwrap();
        assert_eq!(line.trim(), "ready");
        assert!(step.active().unwrap());
        drop(group);
        let deadline = Instant::now() + Duration::from_secs(5);
        while step.active().unwrap() && Instant::now() < deadline {
            thread::sleep(Duration::from_millis(20));
        }
        assert!(!step.active().unwrap());
        child.wait().unwrap();
    }
}

impl ProcessGroup {
    pub fn new(gate_id: &str) -> io::Result<Self> {
        let handle = unsafe { CreateJobObjectW(std::ptr::null(), std::ptr::null()) };
        if handle.is_null() {
            return Err(io::Error::last_os_error());
        }
        let job = unsafe { OwnedHandle::from_raw_handle(handle) };
        let mut limits = JOBOBJECT_EXTENDED_LIMIT_INFORMATION::default();
        limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        if unsafe {
            SetInformationJobObject(
                job.as_raw_handle(),
                JobObjectExtendedLimitInformation,
                &limits as *const _ as *const _,
                std::mem::size_of_val(&limits) as u32,
            )
        } == 0
        {
            return Err(io::Error::last_os_error());
        }
        Ok(Self {
            job,
            gates: Vec::new(),
            gate_id: gate_id.into(),
            stopped: false,
        })
    }

    pub fn stopped(&self) -> bool {
        self.stopped
    }

    pub fn spawn(
        &mut self,
        command: &str,
        directory: &str,
    ) -> io::Result<(Child, Arc<StepJob>)> {
        if self.stopped {
            return Err(io::Error::other("Execução interrompida."));
        }
        let gate_name = format!(
            "Local\\Ignition-{}-{}-{}",
            std::process::id(),
            self.gate_id,
            NEXT_GATE.fetch_add(1, Ordering::Relaxed)
        );
        let wide_name: Vec<u16> = gate_name.encode_utf16().chain(Some(0)).collect();
        let event = unsafe { CreateEventW(std::ptr::null(), 1, 0, wide_name.as_ptr()) };
        if event.is_null() {
            return Err(io::Error::last_os_error());
        }
        let event = unsafe { OwnedHandle::from_raw_handle(event) };
        if unsafe { GetLastError() } == ERROR_ALREADY_EXISTS {
            return Err(io::Error::other("Evento de inicialização já existe."));
        }
        // The script cannot start child processes until it has joined the job.
        let gated_command = format!(
            "try {{ $gate = [Threading.EventWaitHandle]::OpenExisting('{gate_name}'); if (-not $gate.WaitOne(30000)) {{ exit 1 }}; $gate.Dispose() }} catch {{ exit 1 }}; {command}"
        );
        let step_handle = unsafe { CreateJobObjectW(std::ptr::null(), std::ptr::null()) };
        if step_handle.is_null() {
            return Err(io::Error::last_os_error());
        }
        let step = Arc::new(StepJob {
            job: unsafe { OwnedHandle::from_raw_handle(step_handle) },
        });
        let mut child = super::create_process(&gated_command, directory).spawn()?;
        if unsafe { AssignProcessToJobObject(self.job.as_raw_handle(), child.as_raw_handle()) } == 0
        {
            let error = io::Error::last_os_error();
            child.kill()?;
            child.wait()?;
            return Err(error);
        }
        if unsafe { AssignProcessToJobObject(step.job.as_raw_handle(), child.as_raw_handle()) } == 0
        {
            let error = io::Error::last_os_error();
            child.kill()?;
            child.wait()?;
            return Err(error);
        }
        if unsafe { SetEvent(event.as_raw_handle()) } == 0 {
            let error = io::Error::last_os_error();
            child.kill()?;
            child.wait()?;
            return Err(error);
        }
        self.gates.push(event);
        Ok((child, step))
    }

    pub fn stop(&mut self) -> io::Result<()> {
        if unsafe { TerminateJobObject(self.job.as_raw_handle(), 1) } == 0 {
            return Err(io::Error::last_os_error());
        }
        self.stopped = true;
        Ok(())
    }

    pub fn active(&self) -> io::Result<bool> {
        job_active(&self.job)
    }
}
