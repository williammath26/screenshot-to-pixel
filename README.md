# Crystal Quest

Crystal Quest é um jogo de plataforma 2D em pixel art 16 bits, feito com React, TypeScript, Phaser 3 e Vite. A aventura é jogada diretamente no navegador.

## Conteúdo atual

- Floresta Encantada e Caverna dos Cristais como primeiras fases da aventura.
- Seleção de fases com bloqueio progressivo.
- Cristais colecionáveis, slimes e morcegos que podem ser derrotados pulando sobre eles.
- Plataformas móveis, espinhos, obstáculos e portais.
- Pontuação, melhores recordes e maior quantidade de cristais por fase.
- Salvamento local no navegador usando `localStorage`, sem conta ou banco de dados.
- Efeitos sonoros e música sintetizados pelo próprio jogo, com opção para ligar/desligar.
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
- `src/game/progression`: desbloqueios, recordes e persistência local.
- `src/game/audio`: efeitos e música sintetizados com Web Audio.
- `src/game/world`: construção do terreno, obstáculos e cenários em paralaxe.

## Salvamento e áudio

O progresso e a preferência de áudio ficam no armazenamento local do navegador. Não há conta, servidor ou banco de dados. A reprodução de áudio só é iniciada depois de uma interação do jogador. Limpar os dados do site no navegador também apaga o progresso e a preferência de áudio salvos.

## Tecnologias

React 19 · TypeScript · Phaser 3 · Web Audio API · Vite · Vitest · Tailwind CSS
