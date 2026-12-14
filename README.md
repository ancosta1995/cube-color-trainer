# Treinador de cores do cubo

[Abrir o treino](https://ancosta1995.github.io/cube-color-trainer/)

Treino para memorizar as cores de um cubo 3x3 no esquema ocidental, o da marca Rubik: branco oposto ao amarelo, vermelho ao laranja, azul ao verde. Não há backend. A pontuação fica no navegador.

A ideia é escolher como você segura o cubo e responder, de memória, a cor de uma face que não está escolhida. Dá para começar com as duas cores fixas e ir soltando: cima aleatória, frente aleatória, ou as duas. Cada combinação guarda a própria sequência, o recorde e os acertos.

Com branco em cima e verde na frente, o ciclo visto de cima, no sentido horário, é verde, vermelho, azul, laranja, e embaixo fica amarelo. Com amarelo em cima e verde na frente, a direita vira laranja: verde, laranja, azul, vermelho, e embaixo fica branco.

Memorizar sequência mostra esse ciclo da orientação atual, começando pela cor que está na frente. O painel cobre o quiz e, ao fechar, começa outra pergunta. Some quando cima e frente estão as duas aleatórias, porque aí não há uma sequência fixa para guardar. Cores opostas liga e desliga as faces de trás e de baixo no quiz. Desligado, as perguntas ficam só na esquerda e na direita.

A interface inteira está em português e inglês.

## Rodar

```bash
npm install
npm test
npm run dev
```

---

# Cube Color Trainer

[Open the trainer](https://ancosta1995.github.io/cube-color-trainer/)

A drill for the colors of a 3x3 cube in the Western Rubik scheme: white opposite yellow, red opposite orange, blue opposite green. There is no backend. Scores stay in the browser.

You choose how you hold the cube, then answer the color of a face you did not pick. Start with both colors fixed, then let go of one or both: random top, random front, or both. Each combination keeps its own streak, best, and hit count.

With white on top and green in front, the view from above, clockwise, is green, red, blue, orange, and the bottom is yellow. With yellow on top and green in front, the right face becomes orange: green, orange, blue, red, and the bottom is white.

Memorize the sequence shows that cycle for the current hold, starting at the front color. The panel covers the quiz, and closing it starts the next question. It hides when both top and front are random, because there is no fixed sequence to keep. Opposite colors turns the back and bottom questions on or off. Off, the quiz only asks for the left and the right.

The whole interface is in Portuguese and English.

## Run

```bash
npm install
npm test
npm run dev
```
