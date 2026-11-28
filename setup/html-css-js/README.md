# HTML + CSS + JS Project Setup

> A plain web project: **no npm, no build step**. It's just three files the browser reads directly.

---

## 1. Create the files

```bash
mkdir my-website
cd my-website
mkdir css js
touch index.html css/style.css js/script.js
```

## 2. Connect them in `index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Website</title>
  <link rel="stylesheet" href="css/style.css" />
</head>
<body>
  <h1>Hello</h1>
  <button id="btn">Click me</button>

  <script src="js/script.js" defer></script>
</body>
</html>
```

```css
/* css/style.css */
body {
  font-family: system-ui, sans-serif;
  margin: 2rem;
}
```

```js
// js/script.js
document.getElementById("btn").addEventListener("click", () => {
  console.log("Button clicked");
});
```

| Tag | Why |
|---|---|
| `<meta name="viewport">` | Makes the page work properly on phones |
| `<link rel="stylesheet">` in `<head>` | CSS loads before the page shows, so there's no unstyled flash |
| `<script ... defer>` | JS runs **after** the HTML is parsed, so `getElementById` finds the button |

---

## 3. Run it

| Way | How | Auto-reload? |
|---|---|---|
| Double-click `index.html` | Opens as `file://...` | ❌ |
| **VS Code Live Server** (recommended) | Install the "Live Server" extension → right-click `index.html` → **Open with Live Server** | ✅ |
| Quick local server | `npx serve .` → http://localhost:3000 | ❌ |

> Use a local server (not `file://`) if you use `fetch()` or `<script type="module">`, because browsers block those on `file://`.

---

## 📁 Final structure

```text
my-website/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── images/          ← optional
```
