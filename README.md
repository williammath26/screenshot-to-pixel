# Crystal Quest

Crystal Quest é um jogo de plataforma 2D em pixel art, feito com React, TypeScript, Phaser 3 e Vite. A aventura é jogada diretamente no navegador.

## Conteúdo

- 3 mundos com 5 fases cada (15 fases no total).
- Floresta Encantada, Cavernas Cristalinas e Montanhas Congeladas.
- Cristais colecionáveis, slimes, plataformas, obstáculos e portais.
- Desbloqueio progressivo de fases e mundos.
- Pontuação e recordes por fase.
- Salvamento local no navegador usando `localStorage`.
- Controles por teclado e botões de toque para dispositivos móveis.

## Como jogar

- **A / seta esquerda:** mover para a esquerda.
- **D / seta direita:** mover para a direita.
- **Espaço:** pular.
- **Esc:** pausar ou retomar.
- No celular ou tablet, use os controles exibidos na tela.

## Executar localmente

Requisitos: Bun (ou Node.js compatível com Vite 8).

```sh
git clone https://github.com/williammath26/screenshot-to-pixel.git
cd screenshot-to-pixel
bun install
bun run dev
```

Para validar o projeto:

```sh
bun run test
bunx tsc --noEmit
bun run build
```

## Estrutura do projeto

- `src/components/game`: interface React, menus, HUD e controles.
- `src/game/scenes`: cenas Phaser e ciclo de jogo.
- `src/game/entities`: jogador, inimigos, cristais e portal.
- `src/game/levels`: dados e catálogo das fases.
- `src/game/progression`: mundos, desbloqueios e persistência local.
- `src/game/world`: construção do terreno e cenários em paralaxe.

## Salvamento

O progresso fica no armazenamento local do navegador. Não há conta, servidor ou banco de dados. Limpar os dados do site no navegador também apaga o progresso salvo.

## Tecnologias

React 19 · TypeScript · Phaser 3 · Vite · Vitest · Tailwind CSS
