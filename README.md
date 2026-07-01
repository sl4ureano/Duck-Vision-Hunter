# Duck Vision Hunter

Duck Vision Hunter é um jogo inspirado no clássico **Duck Hunt**, feito com tecnologias web e controle por **visão computacional**.

A ideia é rodar o jogo na TV, notebook ou monitor e usar a câmera para controlar a mira com as mãos:

- **Mão esquerda:** controla a mira.
- **Mão direita:** abra e feche para disparar.
- **Mouse:** modo alternativo para testes.

## Preview

Coloque um print do jogo na raiz do projeto com o nome `preview.png`.

```md
![Preview](preview.png)
```

## Tecnologias usadas

- HTML5
- CSS3
- JavaScript
- Canvas 2D
- MediaPipe Hands
- WebRTC / câmera do navegador
- Web Audio API
- Node.js

## Como rodar com Node.js

Você precisa ter o **Node.js** instalado.

Depois, dentro da pasta do projeto, rode:

```bash
npm install
npm start
```

Abra no navegador:

```text
http://localhost:3000
```

Para desenvolvimento, também pode usar:

```bash
npm run dev
```

## Observação sobre a câmera

Para o navegador liberar a câmera, o jogo precisa rodar em:

- `localhost`, ou
- um endereço com HTTPS.

Por isso é melhor rodar com Node.js em vez de abrir o `index.html` direto pelo arquivo.

## Estrutura do projeto

```text
duckvision/
├── index.html
├── package.json
├── server.js
├── README.md
├── css/
│   └── style.css
├── js/
│   └── game.js
└── assets/
    ├── sounds/
    └── sprites/
```

## Controles

| Ação | Controle |
|---|---|
| Mirar | Mão esquerda |
| Atirar | Abrir e fechar a mão direita |
| Testar sem câmera | Mouse |
| Pausar | ESC |

## Gameplay atual

- 1 pato por rodada.
- 3 munições por pato.
- HUD com round, munição, acertos e score.
- Cachorro aparece no início e quando erra.
- Sons sintetizados no navegador para tiro, pato, queda e risada.
- Cenário desenhado em Canvas com árvore, vegetação, grama e chão frontal.
