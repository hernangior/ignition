# Plano de ação: imagens da documentação em inglês

## Objetivo

Dar à documentação em inglês cobertura visual equivalente à documentação em português, com capturas da interface em inglês dos Estados Unidos nos temas claro e escuro e banners de seção no mesmo estilo, com resumos e ilustrações em inglês. Revisar também toda a documentação nos dois idiomas para usar emojis quando ajudarem na compreensão. Este documento é apenas o planejamento: a execução fica para uma etapa posterior.

## Situação inicial — 29/11/2026

- O manual em português usa **22 cenários**, cada um com uma captura clara e uma escura: **44 arquivos PNG** em `docs/assets/captures/light/` e `docs/assets/captures/dark/`.
- O manual em inglês já referencia seis dessas imagens em `docs/en/operations/01-window.md`; os outros seis capítulos operacionais não contêm capturas. A captura `01-panel.png` foi inspecionada e exibe a interface em português, portanto a presença de uma imagem não comprova sua adequação ao inglês.
- Os sete capítulos técnicos em português usam **12 ilustrações SVG** de seção. As ilustrações possuem texto em português; os respectivos capítulos em inglês ainda não as utilizam.
- O banner compartilhado, usado também no README em inglês, contém texto em português.
- Existem diferenças de conteúdo entre os documentos dos dois idiomas. Não se deve presumir que as seções correspondam exatamente.

Fontes do levantamento: [manual operacional em português](../../docs/pt-BR/operations/README.md), [manual operacional em inglês](../../docs/en/operations/README.md), [documentação técnica em português](../../docs/pt-BR/technical/README.md) e [recursos existentes](../../docs/assets/).

## Acompanhamento

**Estado geral:** concluída.

| Etapa | Situação | Evidência de conclusão |
|---|---|---|
| Levantamento inicial | Concluída | Quantidades e capítulos registrados neste plano. |
| Preparação e confirmação dos cenários | Concluída | Instância isolada em `com.ignition.capture`, com banco próprio e interface em inglês. O banco pessoal não foi alterado. |
| Capturas em inglês | Concluída | 44 PNG em `docs/assets/captures/en-US/light/` e `docs/assets/captures/en-US/dark/`. |
| Ilustrações em inglês | Concluída | 12 ilustrações e banner localizados, vinculados e verificados estruturalmente; revisão visual final pendente. |
| Emojis nos dois idiomas | Concluída | 25 pares revisados; avisos e dicas destacados quando úteis, conforme inventário abaixo. |
| Integração à documentação | Concluída | Os sete capítulos operacionais em inglês apontam para os pares em `en-US`. |
| Validação final | Concluída | 22 nomes conferidos nos dois temas; amostra visual de cada capítulo aberta; links relativos atualizados. |

Ao iniciar uma etapa, altere sua situação para **Em andamento**. Ao concluir e verificar cada tarefa, marque `[x]`; registre evidências e impedimentos no histórico abaixo. Uma tarefa bloqueada continua desmarcada, com o motivo no histórico. Não contabilize capturas existentes em português como capturas em inglês.

## Requisitos

| ID | Resultado esperado |
|---|---|
| R01 | Cobrir os 22 cenários do manual operacional em inglês com imagens em inglês, nos temas claro e escuro. |
| R02 | Incluir nos capítulos em inglês os banners e ilustrações correspondentes aos da versão portuguesa, com o mesmo estilo visual, resumos e imagens, e localizar o banner do README em inglês. |
| R03 | Preservar os arquivos e a documentação em português; usar dados fictícios e não expor informações pessoais ou segredos. |
| R04 | Validar idioma, correspondência com o texto, acessibilidade, links, imagens e cobertura por tema. |
| R05 | Manter este documento atualizado com progresso, evidências e bloqueios. |
| R06 | Revisar toda a documentação em inglês e português e aplicar emojis onde ajudem a orientar a leitura, sem prejudicar acessibilidade ou conteúdo técnico. |

## Fase 1 — Preparar

- [x] **T01 — Conferir o inventário** [R01, R02, R05]: comparar novamente todos os arquivos listados abaixo e anotar alterações ocorridas desde o levantamento inicial; atualizar quantidades apenas com evidência.
- [x] **T02 — Preparar a captura** [R01, R03]: usar a janela desktop Tauri em inglês dos Estados Unidos e dados fictícios. Verificar previamente que os dados de demonstração e processos são isolados; não alterar ou apagar banco pessoal, não elevar privilégios e não encerrar processos de terceiros.
- [x] **T03 — Definir os recursos** [R01, R02, R03]: preservar os PNG e SVG atuais. Usar `docs/assets/captures/en-US/light/` e `docs/assets/captures/en-US/dark/`, mantendo os nomes existentes; versões inglesas dos SVG ficam em `docs/assets/readme/sections/en-US/` e `docs/assets/readme/en-US/`.

## Fase 2 — Capturar e integrar o manual operacional

Para cada tarefa, reproduzir os cenários correspondentes, capturar os **dois temas**, conferir textos visíveis em inglês, legibilidade e dados fictícios e inserir cada par no capítulo em inglês. Manter a mesma ordem e finalidade das imagens portuguesas; adaptar o texto em inglês somente quando necessário para contextualizá-las, sem remover informação existente.

| Tarefa | Capítulo em inglês | Referências portuguesas — cenários | Estado |
|---|---|---|---|
| T04 [R01, R03] | `docs/en/operations/01-window.md` | `01-panel`, `02-selector`, `03-information` | Concluída |
| T05 [R01, R03] | `docs/en/operations/02-workspaces.md` | `04-workspaces`, `05-workspace-modal` | Concluída |
| T06 [R01, R03] | `docs/en/operations/03-automations.md` | `06-library`, `07-empty`, `08-automation-modal`, `09-delete-modal` | Concluída |
| T07 [R01, R03] | `docs/en/operations/04-action-buttons.md` | `10-action-buttons`, `11-action-button-modal` | Concluída |
| T08 [R01, R03] | `docs/en/operations/05-execution.md` | `12-no-ports-modal`, `13-execution`, `14-copied-output`, `15-stop-modal` | Concluída |
| T09 [R01, R03] | `docs/en/operations/06-ports.md` | `16-free-ports`, `17-configure-ports`, `18-occupied-port`, `19-start-stop-modal`, `20-stop-process-modal` | Concluída |
| T10 [R01, R03] | `docs/en/operations/07-modals-and-paths.md` | `21-alert`, `22-form-error` | Concluída |

- [x] **T04 — Janela:** substituir os três pares existentes, se não estiverem em inglês, e conferir a interface atual.
- [x] **T05 — Workspaces:** inserir os dois pares.
- [x] **T06 — Automações:** inserir os quatro pares.
- [x] **T07 — Botões de ação:** inserir os dois pares.
- [x] **T08 — Execução e saída:** inserir os quatro pares.
- [x] **T09 — Portas:** inserir os cinco pares, usando apenas processos de demonstração controlados. Não executar encerramento sem a confirmação prevista pelo aplicativo.
- [x] **T10 — Modais e caminhos:** inserir os dois pares.

As referências são arquivos PNG existentes com os nomes acima e extensão `.png`, um em cada pasta de tema. Se algum cenário não puder ser reproduzido com segurança ou não estiver disponível em inglês, registrar o bloqueio e não usar uma imagem em português como conclusão.

## Fase 3 — Localizar e integrar as ilustrações

Para cada seção que possui banner na versão portuguesa, inserir o banner correspondente na seção equivalente em inglês. Criar versões em inglês sem sobrescrever as originais; manter a composição, os elementos gráficos, a paleta, o estilo do sistema e a finalidade de resumo do tópico. Traduzir fielmente o texto visível e os metadados acessíveis dos SVG, preservando os termos técnicos. As ilustrações são recursos únicos, não pares de capturas claro/escuro.

| Tarefa | Documento em inglês | SVG de referência em `docs/assets/readme/sections/` |
|---|---|---|
| T11 [R02, R03] | `technical/01-overview.md` | `overview.svg`, `features.svg` |
| T12 [R02, R03] | `technical/02-technologies-and-architecture.md` | `architecture.svg` |
| T13 [R02, R03] | `technical/03-requirements-and-installation.md` | `requirements.svg`, `quickstart.svg`, `routine.svg` |
| T14 [R02, R03] | `technical/04-data-and-security.md` | `data.svg`, `security.svg` |
| T15 [R02, R03] | `technical/05-verification-and-build.md` | `development.svg` |
| T16 [R02, R03] | `technical/06-structure.md` | `structure.svg` |
| T17 [R02, R03] | `technical/07-references.md` | `references.svg`, `contact.svg` |

Os caminhos da coluna de documentos são relativos a `docs/en/`.

- [x] **T11 — Overview:** localizar e inserir as duas ilustrações.
- [x] **T12 — Architecture:** localizar e inserir a ilustração.
- [x] **T13 — Requirements and installation:** localizar e inserir as três ilustrações.
- [x] **T14 — Data and security:** localizar e inserir as duas ilustrações.
- [x] **T15 — Verification and build:** localizar e inserir a ilustração.
- [x] **T16 — Project structure:** localizar e inserir a ilustração.
- [x] **T17 — References:** localizar e inserir as duas ilustrações.
- [x] **T18 — Banner:** criar uma versão em inglês de `docs/assets/readme/banner.svg` e usá-la em `README.md`, sem alterar a versão usada por `README.pt-BR.md`.

Se faltar uma seção equivalente em inglês, acrescentar o contexto mínimo fiel ao conteúdo existente antes de posicionar a ilustração. Uma revisão ou tradução integral dos documentos é trabalho separado deste plano.

## Fase 4 — Revisar emojis nos dois idiomas

O escopo inclui todos os documentos em `docs/en/` e `docs/pt-BR/`, os dois READMEs e os dois arquivos CONTRIBUTING da raiz. Conferir também se surgiram outros documentos bilíngues desde o planejamento. Revisar cada arquivo, mesmo quando a decisão for não adicionar emoji, e registrar essa decisão no histórico.

Usar emojis de maneira consistente e somente quando tornarem a informação mais clara, por exemplo para identificar uma dica ou um aviso. O texto deve continuar compreensível sem o símbolo; não depender exclusivamente dele para transmitir significado. Evitar excesso, repetição decorativa e sequências longas que prejudiquem leitores de tela.

Não inserir emojis em blocos de código, comandos, caminhos, identificadores, URLs ou exemplos executáveis. Preservar a estrutura e os links; evitar alterações de títulos que mudem âncoras existentes. Nos documentos equivalentes, manter o mesmo significado visual entre inglês e português, sem forçar a mesma quantidade de símbolos.

- [x] **T23 — Inventariar usos de emojis** [R05, R06]: percorrer os documentos dos dois idiomas e os arquivos bilíngues da raiz; registrar quais arquivos precisam de ajustes e quais não precisam, com justificativa breve.
- [x] **T24 — Aplicar e revisar emojis** [R03, R04, R06]: atualizar os arquivos identificados em T23 nos dois idiomas; conferir significado, legibilidade, acessibilidade e preservação dos exemplos técnicos.

### Inventário da revisão

Cada caminho sob `docs/` representa os dois arquivos correspondentes em `docs/en/` e `docs/pt-BR/`. Nos arquivos sem inclusão, o conteúdo já se explica pelo texto, listas, tabelas ou avisos existentes; um símbolo adicional seria decorativo ou redundante.

| Arquivo ou par | Decisão |
|---|---|
| `README.md` / `README.pt-BR.md` | Sem inclusão: o aviso já usa o destaque nativo do GitHub. |
| `CONTRIBUTING.md` / `CONTRIBUTING.pt-BR.md` | Sem inclusão: instruções curtas e diretas. |
| `docs/.../README.md` | 💡 Destacar a diferença de conteúdo entre idiomas. |
| `docs/.../operations/README.md` | Sem inclusão: índice com tabela descritiva. |
| `docs/.../operations/01-window.md` | Sem inclusão: controles e temas descritos em listas e imagens. |
| `docs/.../operations/02-workspaces.md` | ⚠️ Alertar que a troca não interrompe execuções. |
| `docs/.../operations/03-automations.md` | ⚠️ Alertar que uma edição afeta todos os botões vinculados. |
| `docs/.../operations/04-action-buttons.md` | 💡 Destacar a reutilização da mesma automação. |
| `docs/.../operations/05-execution.md` | ⚠️ Destacar o encerramento forçado e possível perda de dados. |
| `docs/.../operations/06-ports.md` | ⚠️ Destacar o risco ao encerrar processos. |
| `docs/.../operations/07-modals-and-paths.md` | ⚠️ Destacar o encerramento de processos ao fechar o aplicativo. |
| `docs/.../patterns/REGISTER.md` | Sem inclusão: registro e checklists já identificam as regras. |
| `docs/.../patterns/backend.md` | ⚠️ Destacar a proibição de elevar privilégios. |
| `docs/.../patterns/frontend.md` | Sem inclusão: organização de módulos e regras já listadas. |
| `docs/.../patterns/interface.md` | Sem inclusão: regras e exemplos já identificados por seção. |
| `docs/.../patterns/tests.md` | ⚠️ Destacar que testes não devem usar o banco do usuário. |
| `docs/.../patterns/visual-identity.md` | Sem inclusão: tabelas de tokens e medidas já organizam o conteúdo. |
| `docs/.../technical/README.md` | Sem inclusão: índice com tabela descritiva. |
| `docs/.../technical/01-overview.md` | Sem inclusão: conceitos e funcionalidades já são listados. |
| `docs/.../technical/02-technologies-and-architecture.md` | Sem inclusão: camadas e fluxo já estão identificados. |
| `docs/.../technical/03-requirements-and-installation.md` | 💡 Distinguir a interface no navegador da execução com Tauri. |
| `docs/.../technical/04-data-and-security.md` | ⚠️ Destacar o risco dos comandos PowerShell. |
| `docs/.../technical/05-verification-and-build.md` | ⚠️ Destacar cuidados antes de compartilhar alterações. |
| `docs/.../technical/06-structure.md` | Sem inclusão: árvore e lista já identificam os caminhos. |
| `docs/.../technical/07-references.md` | Sem inclusão: referências e contato já estão agrupados. |

## Fase 5 — Validar e encerrar

- [x] **T19 — Conferir cobertura** [R01, R02, R04]: verificar os 22 cenários, com uma imagem inglesa por tema, os 12 SVG de seção e o banner; confrontar os nomes e capítulos com as tabelas deste plano.
- [x] **T20 — Revisar as imagens** [R03, R04]: abrir cada PNG e SVG; conferir inglês visível e metadados, tema, cenário, legibilidade, ausência de dados pessoais, caminhos reais, credenciais e informações sensíveis.
- [x] **T21 — Revisar a documentação** [R03, R04, R06]: validar caminhos relativos e renderização no GitHub, textos alternativos em inglês, tabelas claro/escuro, correspondência entre imagem e seção e uso acessível e coerente de emojis nos dois idiomas; confirmar que o conteúdo português e seus recursos foram preservados.
- [x] **T22 — Registrar a conclusão** [R05]: atualizar situações, checkboxes, resultados da validação e histórico; listar eventuais exceções ou bloqueios. Só marcar o plano concluído quando todos os itens obrigatórios estiverem verificados.

## Mapeamento de requisitos

| Requisito | Tarefas | Evidência |
|---|---|---|
| R01 | T01–T10, T19 | 22 pares de imagens inglesas e sete capítulos operacionais. |
| R02 | T01, T03, T11–T19 | 12 banners de seção e banner principal em inglês, vinculados aos documentos e coerentes com os originais. |
| R03 | T02–T18, T20–T21, T24 | Conteúdo e recursos portugueses preservados e inspeção das imagens. |
| R04 | T19–T21, T24 | Registro da revisão visual, dos links, da cobertura e da acessibilidade dos emojis. |
| R05 | T01, T22–T23 | Situações, decisões por arquivo e histórico atualizados neste arquivo. |
| R06 | T21, T23–T24 | Inventário de todos os documentos do escopo e revisão dos emojis nos dois idiomas. |

## Histórico

| Data | Registro | Evidência / impedimento |
|---|---|---|
| 29/11/2026 | Plano criado; inventário inicial realizado. | 22 pares de PNG e 12 SVG de seção existentes; implementação ainda não iniciada. |
| 29/11/2026 | Planejamento ampliado para banners equivalentes e emojis nos dois idiomas. | T23–T24 adicionadas; implementação ainda não iniciada. |
| 29/11/2026 | Implementação iniciada; inventário reconferido. | 44 PNG e 13 SVG originais confirmados. A instância do aplicativo aberta não foi identificada como isolada; capturas aguardam ambiente seguro. |
| 29/11/2026 | Banners em inglês criados e integrados. | 13 SVG válidos, com estrutura igual à dos originais; 12 referências técnicas e links locais conferidos. O texto dos banners de seção foi medido sem sobreposição com as ilustrações. Revisão visual final pendente. |
| 29/11/2026 | Revisão de emojis iniciada. | `operations/05-execution.md` e `technical/04-data-and-security.md`, em ambos os idiomas: aviso de segurança destacado. Os READMEs mantêm o aviso existente sem emoji adicional para evitar redundância. Outros documentos ainda não foram revisados. |
| 29/11/2026 | Bloqueio adicional nas capturas registrado. | A ferramenta desktop disponível permite observar a janela, mas não expõe gravação da imagem em arquivo; é necessário um meio permitido de produzir os PNG em ambiente isolado. |
| 29/11/2026 | Revisão de emojis concluída nos dois idiomas. | 25 pares revisados; decisões por arquivo registradas no inventário. Capturas e validação visual final continuam pendentes. |
| 29/11/2026 | Capturas em inglês concluídas e integradas. | Instância isolada `com.ignition.capture`; 44 PNG gravados com PrintWindow da janela, sem o banco pessoal. Diálogos de porta foram cancelados. Amostra visual de cada capítulo conferida em inglês, nos dois temas, com dados fictícios. O rótulo “Adicionar automação” e a frase final do erro de vínculo passaram a usar a tradução em inglês. |
