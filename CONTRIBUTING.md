# Contributing

**English** | [Português (Brasil)](CONTRIBUTING.pt-BR.md)

Before changing the application, read the [pattern register](docs/en/patterns/REGISTER.md) and the relevant layer guidelines. Run the checks described in [Tests](docs/en/patterns/tests.md) for the layers changed.

## Documentation and translations

English is the source of truth; begin documentation changes in `docs/en/` or `README.md`. Keep the Portuguese files under `docs/pt-BR/` and `README.pt-BR.md` in the same structure and update them with the English changes.

After translating, update the Portuguese sync notice with the latest committed English revision, using `git log -1 --format=%h -- <english-file>`. If the English change has not yet been committed, retain the previous hash and update it after the commit is available. If a translation cannot be updated in the same pull request, open an issue to track it.
