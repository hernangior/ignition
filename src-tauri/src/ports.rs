use std::{
    collections::{BTreeMap, BTreeSet},
    io::{self, Write},
    os::windows::{
        io::{AsRawHandle, FromRawHandle, OwnedHandle},
        process::CommandExt,
    },
    process::{Command, Stdio},
};

use serde::{Deserialize, Serialize};
use windows_sys::Win32::{
    Foundation::FILETIME,
    System::Threading::{
        GetProcessTimes, OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_TERMINATE,
        QueryFullProcessImageNameW, TerminateProcess,
    },
};

#[derive(Deserialize)]
#[serde(rename_all = "PascalCase")]
struct Listener {
    local_address: String,
    local_port: u16,
    owning_process: u32,
}

#[derive(Serialize)]
pub struct PortConflict {
    pub port: u16,
    pub pid: u32,
    pub name: String,
    pub started: Option<String>,
    pub addresses: Vec<String>,
}

fn process_handle(pid: u32, access: u32) -> io::Result<OwnedHandle> {
    let handle = unsafe { OpenProcess(access, 0, pid) };
    if handle.is_null() {
        return Err(io::Error::last_os_error());
    }
    Ok(unsafe { OwnedHandle::from_raw_handle(handle) })
}

fn process_info(handle: &OwnedHandle) -> io::Result<(String, String)> {
    let mut created = FILETIME::default();
    let mut exit = FILETIME::default();
    let mut kernel = FILETIME::default();
    let mut user = FILETIME::default();
    if unsafe {
        GetProcessTimes(
            handle.as_raw_handle(),
            &mut created,
            &mut exit,
            &mut kernel,
            &mut user,
        )
    } == 0
    {
        return Err(io::Error::last_os_error());
    }
    let mut buffer = vec![0u16; 32768];
    let mut length = buffer.len() as u32;
    if unsafe {
        QueryFullProcessImageNameW(handle.as_raw_handle(), 0, buffer.as_mut_ptr(), &mut length)
    } == 0
    {
        return Err(io::Error::last_os_error());
    }
    let path = String::from_utf16_lossy(&buffer[..length as usize]);
    let name = path.rsplit('\\').next().unwrap_or(&path).to_string();
    let started =
        ((created.dwHighDateTime as u64) << 32 | created.dwLowDateTime as u64).to_string();
    Ok((name, started))
}

fn listeners() -> Result<Vec<Listener>, String> {
    let output = Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-Command",
            "$ErrorActionPreference = 'Stop'; $items = @(Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess); ConvertTo-Json -InputObject $items -Compress"])
        .creation_flags(0x08000000)
        .output()
        .map_err(|e| format!("Não foi possível consultar portas TCP: {e}"))?;
    if !output.status.success() {
        return Err(format!(
            "Não foi possível consultar portas TCP: {}",
            String::from_utf8_lossy(&output.stderr).trim()
        ));
    }
    serde_json::from_slice(&output.stdout)
        .map_err(|e| format!("Resposta inválida ao consultar portas TCP: {e}"))
}

pub fn conflicts(ports: &[u16]) -> Result<Vec<PortConflict>, String> {
    if ports.is_empty() {
        return Ok(Vec::new());
    }
    let mut grouped: BTreeMap<(u16, u32), BTreeSet<String>> = BTreeMap::new();
    for listener in listeners()? {
        if ports.contains(&listener.local_port) {
            grouped
                .entry((listener.local_port, listener.owning_process))
                .or_default()
                .insert(listener.local_address);
        }
    }
    let mut result = Vec::new();
    for ((port, pid), addresses) in grouped {
        let info = process_handle(pid, PROCESS_QUERY_LIMITED_INFORMATION)
            .and_then(|handle| process_info(&handle));
        let (name, started) = match info {
            Ok((name, started)) => (name, Some(started)),
            Err(_) => ("Processo inacessível".into(), None),
        };
        result.push(PortConflict {
            port,
            pid,
            name,
            started,
            addresses: addresses.into_iter().collect(),
        });
    }
    result.sort_by_key(|item| (item.port, item.pid));
    Ok(result)
}

pub fn terminate(port: u16, pid: u32, started: &str) -> Result<(), String> {
    if pid <= 4 || pid == std::process::id() {
        return Err("Não é permitido encerrar este processo.".into());
    }
    let handle = process_handle(pid, PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_TERMINATE)
        .map_err(|e| format!("Não foi possível abrir o processo {pid}: {e}"))?;
    let (_, actual_started) = process_info(&handle)
        .map_err(|e| format!("Não foi possível identificar o processo {pid}: {e}"))?;
    if actual_started != started {
        return Err("O processo mudou desde a confirmação; atualize a verificação.".into());
    }
    if !listeners()?
        .iter()
        .any(|entry| entry.local_port == port && entry.owning_process == pid)
    {
        return Err("O processo não está mais usando essa porta; atualize a verificação.".into());
    }
    if unsafe { TerminateProcess(handle.as_raw_handle(), 1) } == 0 {
        return Err(format!(
            "Não foi possível encerrar o processo {pid}: {}",
            io::Error::last_os_error()
        ));
    }
    Ok(())
}

pub fn copy_text(text: &str) -> Result<(), String> {
    let mut child = Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-Command", "$ErrorActionPreference = 'Stop'; [Console]::InputEncoding = [System.Text.Encoding]::UTF8; $text = [Console]::In.ReadToEnd(); Set-Clipboard -Value $text"])
        .creation_flags(0x08000000)
        .stdin(Stdio::piped())
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("Não foi possível copiar a saída: {e}"))?;
    let write = child
        .stdin
        .take()
        .ok_or("Entrada da área de transferência indisponível.")?
        .write_all(text.as_bytes());
    let output = child
        .wait_with_output()
        .map_err(|e| format!("Não foi possível copiar a saída: {e}"))?;
    write.map_err(|e| format!("Não foi possível enviar a saída: {e}"))?;
    if !output.status.success() {
        return Err(format!(
            "Não foi possível copiar a saída: {}",
            String::from_utf8_lossy(&output.stderr).trim()
        ));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{
        io::{BufRead, BufReader},
        process::Child,
    };

    struct TestChild(Child);
    impl Drop for TestChild {
        fn drop(&mut self) {
            if self.0.try_wait().ok().flatten().is_none() {
                let _ = self.0.kill();
                let _ = self.0.wait();
            }
        }
    }

    #[test]
    fn detects_listener_and_rejects_stale_identity_before_terminating() {
        let mut child = TestChild(Command::new("powershell.exe")
            .args(["-NoProfile", "-NonInteractive", "-Command", "$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0); $listener.Start(); Write-Output $listener.LocalEndpoint.Port; Start-Sleep -Seconds 60"])
            .creation_flags(0x08000000)
            .stdout(Stdio::piped())
            .spawn().unwrap());
        let mut line = String::new();
        BufReader::new(child.0.stdout.take().unwrap())
            .read_line(&mut line)
            .unwrap();
        let port: u16 = line.trim().parse().unwrap();
        let found = conflicts(&[port]).unwrap();
        let conflict = found.iter().find(|item| item.pid == child.0.id()).unwrap();
        assert!(
            conflict
                .addresses
                .iter()
                .any(|address| address == "127.0.0.1")
        );
        let started = conflict.started.as_ref().unwrap();
        assert!(terminate(port, child.0.id(), "0").is_err());
        assert!(child.0.try_wait().unwrap().is_none());
        terminate(port, child.0.id(), started).unwrap();
        child.0.wait().unwrap();
        assert!(
            conflicts(&[port])
                .unwrap()
                .iter()
                .all(|item| item.pid != child.0.id())
        );
    }
}
