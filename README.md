# Treinador de cores do cubo

Treino das cores oficiais de um cubo 3x3. Sem backend: a pontuação fica no navegador e o site é estático, pronto para o GitHub Pages.

Você escolhe a cor de cima e a cor da frente, e cada uma pode ficar fixa ou aleatória. Os atalhos cobrem branco em cima, branco embaixo, azul em cima e azul embaixo. O quiz pergunta a esquerda, a direita, a trás e, quando o botão não entrega a resposta, a de baixo.

O esquema é o ocidental, o da marca Rubik: branco oposto ao amarelo, vermelho ao laranja, azul ao verde. Com branco em cima e verde na frente, o vermelho fica na direita.

A interface inteira tem português e inglês.

## Rodar

```bash
npm install
npm test
npm run dev
```

## Publicar no GitHub Pages

O build usa caminhos relativos (`base: './'`), então funciona no endereço de projeto (`usuario.github.io/nome-do-repo/`).

1. Envie o repositório para o GitHub, com o `package-lock.json`.
2. Em Settings → Pages → Build and deployment, escolha **GitHub Actions**.
3. O workflow `.github/workflows/pages.yml` publica a cada push na branch `main` ou `master`.

---

# Cube Color Trainer

A static 3x3 color trainer. There is no backend: scores stay in the browser, and the site is ready for GitHub Pages.

Pick the top color and the front color. Either one can stay fixed or turn random on each question. Shortcuts cover white on top, white on the bottom, blue on top, and blue on the bottom. The quiz asks for the left, the right, the back, and the bottom when the selected shortcut does not already give that color away.

Colors follow the Western Rubik scheme: white opposite yellow, red opposite orange, blue opposite green. With white on top and green in front, red is on the right.

The whole interface is available in Portuguese and English.

## Run

```bash
npm install
npm test
npm run dev
```

## GitHub Pages

The build uses relative paths (`base: './'`), so it works at a project URL (`user.github.io/repo-name/`).

1. Push the repo to GitHub, including `package-lock.json`.
2. In Settings → Pages → Build and deployment, choose **GitHub Actions**.
3. `.github/workflows/pages.yml` deploys on every push to `main` or `master`.
