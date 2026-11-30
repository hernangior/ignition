# Agentes no Ignition

Este repositório é a fonte que um agente de IA deve seguir ao implementar ou revisar o Ignition. A interface e o backend já têm padrões fechados. Uma funcionalidade nova reutiliza esses padrões. Um padrão novo só existe depois de registrado.

## Antes de alterar o produto

1. Leia [`docs/en/patterns/REGISTER.md`](docs/en/patterns/REGISTER.md).
2. Leia o documento da camada que vai mudar: [interface](docs/en/patterns/interface.md), [identidade visual](docs/en/patterns/visual-identity.md), [frontend](docs/en/patterns/frontend.md), [backend](docs/en/patterns/backend.md) ou [testes](docs/en/patterns/tests.md).
3. Implemente com os componentes, classes e tokens que já existem em `src/app/App.css` e nos módulos de `src/modules`.
4. Rode as verificações da camada alterada, descritas em [`docs/en/patterns/tests.md`](docs/en/patterns/tests.md).

## O que não inventar

- Cor, borda, raio, padding, sombra ou fonte fora dos tokens de [`visual-identity.md`](docs/en/patterns/visual-identity.md).
- Botão de ação sem ícone Lucide, ou modal cujo título não tenha `heading-icon` ao lado.
- Lista, card ou linha com altura, padding ou raio diferentes dos já usados para o mesmo tipo de item.
- Animação que ignore `prefers-reduced-motion`.
- Comando Tauri, tabela ou migração fora do fluxo descrito em [`backend.md`](docs/en/patterns/backend.md).

## Registrar um padrão novo

Quando a funcionalidade precisar de um comportamento reutilizável que ainda não está no registro:

1. Confirme que nenhum padrão vigente resolve o caso.
2. Acrescente uma linha em [`docs/en/patterns/REGISTER.md`](docs/en/patterns/REGISTER.md) com o próximo ID da família (`VIS`, `UI`, `FE`, `BE`, `QA` ou `AG`).
3. Escreva a regra no documento da família, com o que fazer e onde o código de referência está.
4. Se a regra for obrigatória para qualquer alteração futura, atualize o arquivo correspondente em `.cursor/rules/`.

A funcionalidade não está pronta enquanto o padrão novo existir só no código. Toda interface usa inglês dos Estados Unidos como padrão e português do Brasil como segunda opção localizada em `src/shared/i18n.ts`.

## Limites

Textos visíveis ao usuário ficam em português. Não coloque segredo, banco local, caminho da máquina nem dado pessoal no código, nos exemplos ou nos commits. O aplicativo executa PowerShell com a conta de quem o abriu; não eleve privilégio e não contorne as confirmações de exclusão, parada e encerramento de processo.
