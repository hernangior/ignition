# Data and Security

**English** | [Português (Brasil)](../../pt-BR/technical/04-data-and-security.md)

<img src="../../assets/readme/sections/en-US/data.svg" alt="Local SQLite storage and backups" width="100%">

Ignition stores workspace, automation, button, and execution metadata in a local SQLite database. The database is not included in source control.

## Security

<img src="../../assets/readme/sections/en-US/security.svg" alt="Commands run with the local user's permissions" width="100%">

- SQL statements use parameters.
- ⚠️ Commands run with the permissions of the account that opened the application.
- The application does not elevate privileges.
- Process termination requires the expected process identity and port ownership.
- Backups and database exports must exclude unrelated personal files.

The Portuguese copy is the [Portuguese data and security guide](../../pt-BR/technical/04-data-and-security.md).
