# Data and Security

Ignition stores workspace, automation, button, and execution metadata in a local SQLite database. The database is not included in source control.

- SQL statements use parameters.
- Commands run with the permissions of the account that opened the application.
- The application does not elevate privileges.
- Process termination requires the expected process identity and port ownership.
- Backups and database exports must exclude unrelated personal files.

The Portuguese copy is [04-data-and-security.pt-BR.md](04-data-and-security.pt-BR.md).
