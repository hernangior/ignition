# Interface

[English](../../en/patterns/interface.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/patterns/interface.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

Estas regras valem para qualquer tela nova. A medida e a cor vêm de [visual-identity.md](visual-identity.md). O exemplo citado é o que deve ser copiado.

## UI-09 · Seletores da barra superior

Reutilize as classes de gatilho e menu do seletor de workspace em `src/app/App.css`, incluindo estados destacado e selecionado, navegação por teclado e fechamento. Referências: `WorkspaceSwitcher.tsx` e `LanguageSwitcher.tsx`.

## UI-10 · Visão compacta

Grupos da biblioteca, linhas de automação, a biblioteca e o painel de botões podem ser recolhidos para uma leitura mais curta. A escolha fica em `localStorage` (`ignition.compact.library` e `ignition.compact.panel`). O painel e a biblioteca começam na visão compacta. A regra pura está em `src/modules/catalog/domain/compactView.ts`.

- Grupo (`.automation-group`): um único card contém a lista. O título fica dentro desse card, com `.workflow-icon` de 56px e nome em 18px, separado das linhas por 1px. O cabeçalho mantém padding de bloco de 16px e inset lateral de 18px. Cada linha mantém esse padding de bloco (10px quando compacta) e os 18px à direita. `.automation-identity` soma 28px à esquerda, para a lista recuar em relação ao cabeçalho sem perder o alinhamento entre as linhas. O controle de 34×34 usa ChevronUp ou ChevronDown de 15px, com `aria-expanded` e `aria-controls`. Recolhido, o card fica só com esse título.
- Selo de execução: `.running-badge` fica em `.automation-status`, coluna compartilhada pelo cabeçalho e por cada linha. Os selos formam uma linha vertical ao lado do ícone e do texto. Um grupo ocioso não reserva essa coluna. Na biblioteca, esse selo e `.automation-run` (Executar e Parar) usam a mesma caixa de 146×36, raio 10px. Running mantém o tom da marca, Parar mantém o perigo, e Executar mantém o preenchimento da marca.
- Linha (`.automation-row`): o cabeçalho mantém ícone, nome do comando e ações na mesma linha, recolhida ou expandida. Expandir não move nem redimensiona Executar, o controle 34×34, editar ou excluir. O controle expandido usa `aria-expanded="true"`, fundo `--panel2` e chevron girado 180°. Comando, diretório e chips de vínculo ficam em `.automation-details` abaixo do cabeçalho, da borda esquerda do nome até a borda direita do botão excluir. O diretório fica à esquerda dessa linha; os chips, à direita.
- Linha (`.automation-row.is-compact`): o mesmo botão de ícone nas ações do card, antes de editar. Comando, diretório, vínculos e saída ficam ocultos. O padding vertical passa a 10px; ícone, nome e ações permanecem.
- Em 640px ou menos, as ações da linha descem para baixo do nome, Executar ocupa o espaço restante, os detalhes usam a largura inteira e um diretório longo quebra a linha.
- Painel (`.cards.is-compact`): botão `.secondary` no cabeçalho da seção, com ChevronsDownUp ou ChevronsUpDown de 16px e `aria-pressed`. Todos os cards ficam só com cabeçalho e rodapé. Descrição e diagnóstico de porta ficam ocultos, e a altura da grade acompanha esse conteúdo. `.new-card` mantém 18px de padding e a mesma altura mínima de um card compacto.
- Biblioteca (`.automation-groups.is-compact`): o mesmo botão `.secondary` no cabeçalho da biblioteca recolhe todas as linhas. Expandir uma linha com a biblioteca compacta expande a biblioteca.

Referência: `AutomationSection.tsx`, `WorkflowSection.tsx` e `useCompactSelection.ts`.

## UI-11 · Ações do cabeçalho do painel

No painel de ações, as ações da hero empilham em coluna com intervalo de 16px. **Editar workspace** e **Novo botão de ação** compartilham a mesma largura e a mesma altura. Editar mantém fundo `--panel2` e texto `--brandtx`, distinto da ação primária de criar. Os dois levam ícone Lucide e rótulo visível.

O cabeçalho do painel e o da biblioteca mostram cada um um grupo de ações em duas colunas. Os botões do par compartilham uma largura. Os dois grupos usam as mesmas larguras de coluna, então **Minimizar botões** alinha com **Expandir automações**, e **Ver saídas** alinha com **Nova automação**. Uma ação sozinha no cabeçalho fica na segunda coluna.

Criar usa `.primary`. Recolher usa `.secondary` com fundo `--panel2`. Ver saídas usa o tratamento `--turl` já existente. Editar usa `--brandtx` sobre `--panel2`.

Referência: `DashboardLayout.tsx` (`Hero`), `WorkflowSection.tsx`, `AutomationSection.tsx` e `.hero-actions` / `.section-heading .section-actions` em `src/app/App.css`.

## UI-01 · Título com ícone

Seção, hero e página de workspaces abrem com `.heading-content`: um `.heading-icon` e, ao lado, eyebrow, título e uma linha de apoio.

```tsx
<div className="heading-content">
  <div className="heading-icon"><Boxes size={24} aria-hidden="true" /></div>
  <div>
    <div className="eyebrow muted">PAINEL</div>
    <h2 id="buttons-title">Seus botões <span>{workflows.length}</span></h2>
    <p>Inicie uma sequência com um clique.</p>
  </div>
</div>
```

Referência: `WorkflowSection`, `AutomationSection`, `WorkspaceList`, `Hero`. O contador do título usa o `<span>` que já tem borda, fundo `--panel2` e número tabular. O hero troca o ícone Lucide pelo ícone do workspace e usa `.hero-icon`.

## UI-02 · Botão de ação com ícone

Todo botão que tem rótulo visível leva um ícone Lucide de 16px antes do texto, com `aria-hidden="true"`. O ícone diz a ação: `Plus` para criar, `Save` para salvar, `X` para cancelar ou fechar a ação, `Square` para parar, `Play` para executar, `Trash2` para excluir, `Pencil` para editar.

| Classe | Quando |
|---|---|
| `.primary` | A ação principal da região. Uma por bloco. Fundo `--brand`, texto `--ink`. |
| `.secondary` | Ação alternativa: criar no vazio, ver saídas, cancelar. |
| `.danger` | Confirmar exclusão ou outra ação destrutiva. |
| `.stop-button` | Interromper execução. Mesmo tratamento visual de `.danger`. |

```tsx
<button type="button" className="primary">
  <Plus size={17} aria-hidden="true" /> Novo botão de ação
</button>
<button type="button" className="secondary" disabled={busy}>
  <X size={16} aria-hidden="true" /> Cancelar
</button>
```

O hero usa 17px no `Plus`; o restante dos botões com texto usa 16px. Não crie um botão só com a cor da marca sem passar por essas classes. `disabled` durante salvamento ou execução. O botão de excluir do card fica desabilitado enquanto o botão de ação está em execução.

Referência: `DashboardLayout` (`Hero`), `Editors`, `ConfirmDialog`, `WorkspaceEditor`.

## UI-03 · Botão só de ícone

Fechar, editar, excluir, subir, descer, copiar, limpar e alternar tema não mostram rótulo. Cada um tem `aria-label` específico e `title` curto. O ícone interno não precisa repetir o nome.

- Fechar modal: `X` em 19px, `aria-label="Fechar"`.
- Ações de card e de linha: 15px, dentro do botão de 34×34. Excluir usa a classe `delete-icon`.
- O nome inclui o objeto: `Editar automação ${nome}`, `Excluir ${nome}`.

## UI-04 · Modal

Dois recipientes, o mesmo miolo:

- Formulário: `.modal-backdrop` > `.modal` com `role="dialog"`.
- Confirmação e aviso: `<dialog class="modal stop-dialog">` com `role="alertdialog"`.

Estrutura obrigatória do cabeçalho:

1. `.heading-icon` com Lucide 24 e `aria-hidden="true"`, ao lado do título, não acima e não só na ação.
2. Eyebrow em caixa alta (`.eyebrow.muted`) com a área: `BIBLIOTECA`, `BOTÃO DE AÇÃO`, `WORKSPACE`, `EXECUÇÃO`, `SAÍDA`, `IGNITION`.
3. `h2` com `id`, e esse id em `aria-labelledby`.
4. Botão fechar alinhado ao topo do cabeçalho.

O texto de apoio fica no `<p>` logo abaixo do cabeçalho. O `id` desse texto entra em `aria-describedby` quando o diálogo é um alerta. Erro de formulário usa `.form-error` e `role="alert"`. Ações ficam em `.modal-actions`, cancelar antes de confirmar. Cada botão do rodapé divide a largura da linha por igual, inclusive quando há só Fechar. Cancelar e Fechar usam o fundo `--panel2` já existente, para a divisão igual continuar visível sobre o modal. O foco inicial de uma confirmação é o cancelar.

`ConfirmDialog` é o caminho para exclusão e outras confirmações. O chamador informa `eyebrow`, `title`, `description`, `confirmLabel` e `icon`. Ação destrutiva marca `danger`.

Largura: 520px. O editor de botão usa `.workflow-modal` (650px). Não abra um segundo modal por cima de outro fluxo sem fechar o primeiro; o editor de automação aberto a partir do botão é o caso já existente.

## UI-05 · Listas e cards com a mesma medida

Itens do mesmo tipo têm o mesmo tamanho. O texto longo não aumenta o card: ele é cortado e o valor completo vai para `title`.

| Tipo | Classe | O que permanece igual |
|---|---|---|
| Botão de ação | `.cards` > `.card.workflow-card` | Grade com largura mínima 344px e altura fixa 416px. Cabeçalho 64px, meta 58px, rodapé 48px. Ação 146×36. |
| Automação | `.automation-list` > `.automation-row` | Bloco `16px`, direita `18px`, mais `28px` à esquerda dentro do grupo. Ícone 44px, divisor de 1px entre linhas, grupos com gap 20px. |
| Workspace | `.workspace-option` | Padding 14px, raio 12px, ícone 42px, nome e descrição em uma linha. |
| Workspace na lateral | `.workspace-row` | Raio 12px, ícone 24px. O ativo usa borda e fundo da marca a 35% e 14%. |
| Resumo | `.stat-tile` | Três colunas, padding 18px, ícone 58px. O número não quebra a linha. |
| Etapa no editor | `.step` | Padding 10px, número 25×25, uma linha no nome. |

Card em execução ganha `.is-running`. Linha de automação em execução ganha a faixa lateral `inset 3px 0 var(--brandtx)`. Grupo com algo ativo usa `.automation-group.is-running`.

No rodapé do card, o estado (`.workflow-status`) e Executar ou Parar dividem a linha por igual, com altura 36px e raio 10px. Na biblioteca, Running, Parar e Executar usam a caixa de 146×36, cada um com a sua cor.

## UI-06 · Responsivo

| Largura | Comportamento |
|---|---|
| Acima de 900px | Lateral de 248px com nome. Informações do aplicativo abertas se a altura também for de pelo menos 500px. |
| Até 900px | Lateral de 72px. Some texto de marca, nome de workspace e rótulo. Informações do aplicativo viram botão que abre o modal. Resumo empilha em uma coluna. Conteúdo e barra usam 18px nas laterais. |
| Até 640px | Ações da linha de automação descem para baixo do nome. Executar ocupa o espaço restante. Os detalhes da linha usam a largura inteira. |
| Até 560px | Botão primário da hero ocupa 100% da largura. Conflito de porta deixa de ficar lado a lado e a ação vai para o fim da linha. Metadado da automação pode quebrar a linha. |

Não introduza outro breakpoint sem registrar um padrão novo. Toque e compactação escondem texto, não a ação: o `aria-label` continua presente.

## UI-07 · Movimento

| Efeito | Duração | Onde |
|---|---|---|
| Cor, borda, sombra e subida de 1px no primário | 150ms | `button` |
| Borda, sombra e fundo do card | 200ms | `.workflow-card` |
| Pulso do ponto em execução | 2s, infinito | `.running-dot` |
| Cursor da saída | 1s, pisca | `.terminal-cursor` |

Não acrescente mola, atraso ou animação de entrada de página. `@media (prefers-reduced-motion: reduce)` zera animação e transição, inclusive o `translateY` do primário. Qualquer keyframe novo entra nessa mesma media query.

## UI-08 · Vazio, alerta e execução

- Vazio: `.empty` com borda tracejada, raio 22px, ícone `.empty-icon`, `h3`, um parágrafo e um botão secundário com ícone.
- Erro global: `.alert` com `role="alert"` e botão de dispensar com `aria-label="Dispensar erro"`.
- Badge `LOCAL` e ponto do hero usam a marca; não troque por outro selo de ambiente.
- Ícones de produto (workspace, automação, botão) passam por `ItemIcon`: preset Lucide ou imagem PNG, JPEG ou WebP. A escolha fica no `IconPicker`.

Ícones Lucide são o único conjunto de ícones da interface, fora do emblema do aplicativo em `src-tauri/icons`.
