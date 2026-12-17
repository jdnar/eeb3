# EEB3 ICT — Python, SQL and HTML & CSS courses

Beginner-friendly Python, SQL and HTML & CSS courses in English, as a static website (plain HTML, CSS and a little JavaScript — no build step, no dependencies).

| Section | Folder | Pages |
|---|---|---|
| **Python — The Fundamentals** | [`s4/`](s4/index.html) | 27 |
| **Python — Functions, Strings, Lists, Dictionaries and Files** | [`s5/`](s5/index.html) | 29 |
| **SQL — From Zero to Multi-Table Queries** | [`sql/`](sql/index.html) | 20 |
| **HTML & CSS — Build and Style Web Pages** | [`web/`](web/index.html) | 22 |

- **S4** — variables, input/output, conditionals, loops, random.
- **S5** — functions, strings, lists, split & join, dictionaries, files, Hangman project. Inside the Functions chapter there is a **Functions Practice** sub-section (46 graded exercises and 5 mini-projects that review S4).

- **SQL** — SQLite, manipulation, queries, aggregate functions, multiple tables, five warm-ups and seven projects. The `sql/datasets/` folder contains an empty database and the pets/owners practice database from the source document. Other original teacher-provided databases are not included.
- **HTML & CSS** — two parts (HTML, then CSS) with live examples, exercise pages and two projects. The `web/files/starter/` folder contains starter files (an empty page, an empty style sheet and two small images). This course was written for this site, following the same model as the other courses; model solutions are in the private package.

Each chapter, warm-up, exercise set and project is its own page, with a sidebar, previous/next buttons, copy buttons on code blocks, and light/dark mode.

## Structure

```
.
├── index.html            # landing page "EEB3 ICT" (choose a course)
├── .nojekyll             # tells GitHub Pages to serve the files as they are
├── assets/
│   ├── style.css
│   └── app.js
├── s4/                   # index.html = "Start here", then one file per chapter
├── s5/
├── sql/                  # course pages and datasets
└── web/                  # HTML & CSS course pages and starter files
```

All links are **relative**, so the site works from any folder, from a GitHub Pages project URL, or just by double-clicking `index.html` on your computer.

## Publish on GitHub Pages

1. Create a new repository on GitHub (for example `eeb3-ict`).
2. Upload the **contents** of this folder (`index.html`, `assets/`, `s4/`, `s5/`, `sql/`, `web/`, `.nojekyll`, `README.md`) to the root of the repository.
3. Go to **Settings → Pages**, choose **Deploy from a branch**, select the `main` branch and the `/ (root)` folder, and save.
4. After a minute the course is live at `https://<your-username>.github.io/eeb3-ict/`.

## Subirlo a tu propia web (español)

- **GitHub Pages:** sigue los pasos de arriba (sube el *contenido* de la carpeta, no la carpeta contenedora).
- **Otro hosting o servidor propio:** sube la carpeta completa por FTP o por el gestor de archivos de tu hosting y abre `index.html`. Si la subes dentro de una subcarpeta (por ejemplo `tuweb.com/ict/`), funciona igual porque todos los enlaces son relativos.
- **Para añadir más adelante otra sección:** crea una carpeta nueva junto a `s4` y `s5`, y añade una tarjeta en el `index.html` de la raíz.
