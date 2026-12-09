# Identidade visual

[English](../../en/patterns/visual-identity.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/patterns/visual-identity.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

A aparência do Ignition está em `src/app/App.css`. Componente novo consome essas variáveis. Valor de cor, fonte ou sombra escrito direto no componente quebra o tema claro e o escuro ao mesmo tempo.

Marca: verde-limão sobre fundo quente de papel no claro, e o mesmo verde sobre verde quase preto no escuro. O texto da marca no botão primário usa `--ink`, nunca branco.

## VIS-01 · Cor

Claro em `:root`. Escuro em `:root[data-theme="dark"]` e, enquanto ninguém escolheu tema na sessão, também em `@media (prefers-color-scheme: dark)` para `:root:not([data-theme])`.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--bg` | `#f3f6f1` | `#080b09` | Fundo da janela |
| `--side` | `#fbfcfa` | `#0b0f0c` | Lateral |
| `--panel` | `#fff` | `#0f1411` | Card, modal, botão secundário |
| `--panel2` | `#f4f7f2` | `#151b17` | Campo, lista interna, chip |
| `--line` | `#dee6da` | `#1f2a23` | Borda de 1px |
| `--text` | `#101a12` | `#eaf2e8` | Texto principal |
| `--muted` | `#5c6b5f` | `#8e9c92` | Apoio, eyebrow, metadado |
| `--brand` | `#a6e94b` | `#b8f35f` | Preenchimento do botão primário |
| `--ink` | `#10200a` | `#0e1a06` | Texto sobre `--brand` |
| `--brandtx` | `#3a7800` | `#b8f35f` | Ícone, link de ação, estado ativo |
| `--danger` | `#c62828` | `#ff7a87` | Excluir, parar, erro |
| `--term` | `#f4f7f2` | `#060a07` | Fundo da saída |
| `--termtx` | `#16291b` | `#cfe3d2` | Texto da saída |
| `--termdim` | `#52675a` | `#6f8576` | Placeholder e scrollbar da saída |
| `--tinfo` | `#176a38` | `#6ee7a0` | Linha concluída e cursor |
| `--turl` | `#005c91` | `#7dd3fc` | URL na saída |
| `--termerror` | `#b3222a` | `#ff9a9e` | stderr e falha na saída |
| `--overview-workflows` | `#245ca5` | `#86baff` | Resumo de botões |
| `--overview-automations` | `#6940a2` | `#c4a4ff` | Resumo de automações |
| `--overview-active` | `#0b7656` | `#70dbae` | Resumo em execução |
| `--overlay` | `rgba(0, 0, 0, .68)` | igual | Fundo do modal |

Mistura recorrente sobre a marca, sempre com `color-mix` e o token, nunca com hex novo:

- preenchimento suave: `color-mix(in srgb, var(--brand) 14%, var(--panel))`
- borda suave: `color-mix(in srgb, var(--brand) 35%, transparent)` ou `28%` no ícone de título
- perigo suave: `8%` de `--danger` no fundo e `35%` na borda

Sombra de card: `--shadow`. O primário acrescenta `0 10px 24px` com `--brand` a 32%. Foco visível: `outline: 2px solid var(--brandtx)` com `outline-offset: 2px`.

## VIS-02 · Tipografia

- Interface: `"Manrope Variable", sans-serif`, carregada em `src/app/App.tsx`.
- Comando, etapa técnica e saída: `"JetBrains Mono Variable", ui-monospace, Consolas, monospace`.
- Título de página no hero: `clamp(30px, 4.2vw, 46px)`, peso 800, `letter-spacing: -.035em`.
- Título de seção: 24px, peso 800. Título de card: 18px, peso 800, uma linha.
- Eyebrow e rótulo de navegação: 10.5px, peso 800, `letter-spacing: .16em`, caixa alta no texto.
- Corpo de apoio: 13.5px a 14.5px, `--muted`, linha 1.5 ou 1.6.
- Números de contagem usam `font-variant-numeric: tabular-nums`.

## VIS-03 · Tema

`useTheme` começa na preferência do sistema. O botão da barra grava `document.documentElement.dataset.theme` em `light` ou `dark` e passa a ignorar a preferência do sistema até fechar o aplicativo. Não persista o tema no banco. Não crie uma terceira folha para o escuro: altere o token.

`color-scheme` acompanha o tema para campos nativos e barras de rolagem.

## VIS-04 · Borda, raio, padding e elevação

Borda padrão: `1px solid var(--line)`. Separador de rodapé de card e estado vazio usam borda tracejada. Card em execução troca a borda para `--brand` a 55% misturado com `--line`.

| Peça | Raio | Padding | Medida |
|---|---|---|---|
| Janela de conteúdo | — | `36px 32px 28px`, gap `38px` entre blocos | — |
| Conteúdo compacto | — | `28px 18px 24px` | abaixo de 900px |
| Barra superior | — | `0 32px` | altura 64px |
| Lateral | — | `22px 14px 16px` | largura 248px |
| Hero e modal | 22px | hero 24px, modal 25px | modal até 520px; editor de botão até 650px |
| Card e lista de automações | 22px | card 18px | — |
| Tile de resumo | 20px | 18px | — |
| Ícone de título (`.heading-icon`) | 15px | — | 52×52, Lucide 24 |
| Ícone do hero | 18px | — | 62×62 |
| Botão primário, secundário, perigo | 13px | `11px 18px` | ícone 16px, gap 8px, texto 13px peso 800 |
| Botão primário pequeno e parar | 11px | `8px 13px` | — |
| Botão só de ícone | 10px | 0 | 34×34 |
| Campo de modal | 9px | `11px 12px` | — |
| Chip de status | 999px | `6px 12px` | — |
| Linha de automação | — | bloco `16px`, direita `18px`; no grupo, mais `28px` à esquerda | ícone 44×44, raio 13px |
| Card de botão | 22px | 18px | largura mínima 344px, altura 416px, ícone 56px raio 17px |
| Ação interna do card | 10px | `0 8px` | 146×36. A biblioteca reutiliza essa caixa em Running, Parar e Executar. |

Gap interno de grupos: 16px na grade de cards, 14px nos tiles, 20px entre grupos da biblioteca, 7px entre etapas do editor, 9px entre ações do modal.

Ícone de marca sobre fundo suave usa borda de 1px com `--brand` a 28% e fundo com `--brand` a 14%.
