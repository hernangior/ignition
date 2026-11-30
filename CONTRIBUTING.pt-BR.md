# Como contribuir

[English](CONTRIBUTING.md) | **Português (Brasil)**

> Referência em inglês: `CONTRIBUTING.md` (ainda sem commit). Em caso de divergência, a versão em inglês prevalece.

Antes de alterar o aplicativo, leia o [registro de padrões](docs/pt-BR/patterns/REGISTER.md) e as orientações da camada correspondente. Execute as verificações descritas em [Testes](docs/pt-BR/patterns/tests.md) para as camadas alteradas.

## Documentação e traduções

O inglês é a fonte de referência; comece as alterações de documentação em `docs/en/` ou `README.md`. Mantenha os arquivos em português em `docs/pt-BR/` e `README.pt-BR.md` na mesma estrutura e atualize-os conforme as mudanças em inglês.

Após traduzir, atualize o aviso de sincronização em português com a última revisão em inglês commitada, usando `git log -1 --format=%h -- <english-file>`. Se a alteração em inglês ainda não tiver sido commitada, mantenha o hash anterior e atualize-o quando o commit estiver disponível. Se não for possível atualizar uma tradução no mesmo pull request, abra uma issue para acompanhá-la.
