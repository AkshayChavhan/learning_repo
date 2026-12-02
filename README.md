# 📚 learning_repo

### 🎯 Personal, topic-by-topic learning repo

🐍 **Python** (incl. 🤖 GenAI/LLM work) · 🟨 **JavaScript** · 🟩 **Node.js** · ⚛️ **React** · ▲ **Next.js** · 🟪 **Redux** · 🗄️ **SQL/MongoDB** · 🐳 **Docker** · 🎨 **HTML/CSS**

> 🛠️ **Setting up on a new machine?** → [ENVIRONMENT.md](ENVIRONMENT.md) has every
> 🔑 **API key**, where each `.env` goes, and a ⚡ **one-command bootstrap**.
>
> 📖 **Term you keep seeing but can't define?** → [GLOSSARY.md](GLOSSARY.md) holds
> 🧩 **cross-cutting concepts** (hashing, base62, CDN, API gateway, …) that appear in more than one folder.

---

## 🗂️ Layout

### 🟦 Top-level folders

Folders are numbered in **learning order**.

| Folder | Contents |
|---|---|
| 🧭 [00_overview/](00_overview/) | One overview page per stack (HTML/CSS, JS, React, Next.js, Python, DB, Docker, system design) |
| 🎨 [01_html_css_tut_2026/](01_html_css_tut_2026/) | **5** reference PDFs + Flexbox/Grid/positioning notes and playgrounds |
| 🟨 [02_javascript_tut_2026/](02_javascript_tut_2026/) | JS notes + [plan.md](02_javascript_tut_2026/plan.md) (**13** notes so far) |
| 🟩 [03_node_tut_2026/](03_node_tut_2026/) | Node.js [plan.md](03_node_tut_2026/plan.md) (25 topics), notes, and **runnable demos** per topic in `implementation/` |
| ⚛️ [04_react_tut_2026/](04_react_tut_2026/) | **13** notes + **28** reference PDFs (hooks, router, performance) |
| ▲ [05_next_tut_2026/](05_next_tut_2026/) | **12** notes + **10** reference PDFs + a demo app in `implementation_nextapp/` |
| 🟪 [06_redux/](06_redux/) | Redux [plan.md](06_redux/plan.md), notes, and an interview crash course with a Next.js + Redux example (`short_notes/`) |
| 🛠️ [07_setup/](07_setup/) | One README per stack with the commands to create and run a project |
| 🗄️ [08_database/](08_database/) | SQL (8 lessons) and MongoDB (6 lessons) |
| 🐳 [09_docker_tut_2026/](09_docker_tut_2026/) | **5** reference PDFs |
| 🐍 [10_python_tut_2026/](10_python_tut_2026/) | Python basics → GenAI. 🔥 Runnable GenAI projects |
| 🏗️ [system_design/](system_design/) | System design notes |
| ⚙️ [scripts/](scripts/) | `setup_env.sh` — writes every `.env` from **one key** |

### 🔎 Inside `10_python_tut_2026/`

| Folder | Contents |
|---|---|
| 🧪 `02_python_basics/` | Small practice scripts (running Python, variables, types) |
| 📝 `03_notes_python/` | **31** written notes, `tutNN_<topic>.md` |
| 📄 `04_pdf_python_2026/` | Reference PDFs |
| 🚀 `05_python_genai/` | 🔥 **The runnable projects** — see below |

---

## 🤖 GenAI projects

### 💡 Each project has its own README with **setup**, **env vars**, and **run commands**.

| # | Project | 🔑 Needs | 🧰 Services |
|---|---|---|---|
| 01 | [prompt_serialization](10_python_tut_2026/05_python_genai/01_prompt_serialization/) | 🟢 OpenAI + Gemini keys | — |
| 02 | [local_LLM_Deployment](10_python_tut_2026/05_python_genai/02_local_LLM_Deployment/) | — | 🦙 Ollama |
| 03 | [run_LLM_via_hugging_face](10_python_tut_2026/05_python_genai/03_run_LLM_via_hugging_face/) | — | 🦙 Ollama / 🤗 HF |
| 04 | [build_Ai_Agent_agentic_workflow](10_python_tut_2026/05_python_genai/04_build_Ai_Agent_agentic_workflow/) | — | 🦙 Ollama |
| 05 | [building_chat_with_rag](10_python_tut_2026/05_python_genai/05_building_chat_with_rag/rag/) | 🟢 OpenAI key | 🔷 Qdrant |
| 06 | [scalable_rag_with_async_queue](10_python_tut_2026/05_python_genai/06_scalable_rag_with_async_queu_distributed_workers/02_rag_queue/) | 🟢 OpenAI key | 🔷 Qdrant + 🟥 Valkey |
| 07 | [sending_media_to_llm](10_python_tut_2026/05_python_genai/07_sending_media_to_llm/) | 🟢 OpenAI key | — |
| 08 | [lang_graph](10_python_tut_2026/05_python_genai/08_lang_graph/) | 🟢 OpenAI key | — |
| 09 | [langgraph_checkpoints](10_python_tut_2026/05_python_genai/09_langgraph_checkpoints/) | 🟢 OpenAI key | 🍃 MongoDB |
| 11 | [LANGCHAIN_BASIC2EXPERT](10_python_tut_2026/05_python_genai/11_LANGCHAIN_BASIC2EXPERT/02_handOnWork/) | 🟢 OpenAI + Google + Anthropic | — |

---

## 🚀 Quickstart

```bash
git clone https://github.com/AkshayChavhan/learning_repo.git
cd learning_repo

export OPENAI_API_KEY='sk-proj-...'
./scripts/setup_env.sh                 # writes all 7 .env files

# then, per project:
cd 10_python_tut_2026/05_python_genai/08_lang_graph
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python chat.py
```

> 💡 **TIP — Own environment per project**
> Every project uses its **own** venv and `requirements.txt`. There is **no
> repo-wide environment**. Activate the one next to the code you are running.

> ⚠️ **EXCEPTION — `.env` flow**
> `01_prompt_serialization` reads the bare
> environment rather than calling `load_dotenv()`, so run `set -a; source .env; set +a`
> before that project. Details in [ENVIRONMENT.md](ENVIRONMENT.md).

---

## 📐 Conventions

### 🏷️ Naming & locations

- 🔢 **Top-level folders** are `NN_<topic>` (e.g. `03_node_tut_2026/`), numbered in learning order.
- 📝 **Notes** are named `tutNN_<topic>.md`. They live in
  `02_javascript_tut_2026/notes_javascript/`, `03_node_tut_2026/notes/`, `06_redux/notes/`
  and `10_python_tut_2026/03_notes_python/`.
- 🧪 **Runnable code** lives in `03_node_tut_2026/implementation/tutNN_<topic>/`,
  `10_python_tut_2026/02_python_basics/`, or, for GenAI, its own numbered project folder.
- 📌 **Master topic lists:** `02_javascript_tut_2026/plan.md`, `03_node_tut_2026/plan.md`,
  `06_redux/plan.md`. Python has no `plan.md` yet.

### 🌿 Branches

- 🔀 Work happens on a **monthly working branch** (currently `december-learn`), which
  merges to `main` by PR.
- 🗄️ `javascript` and `python` are older per-language branches.
- ❌ **Never commit directly to `main`.**

### 📖 Definitions: two kinds of Markdown

| 🏷️ File | 🎯 Job |
|---|---|
| 🔧 `README.md` | **Setup** docs |
| 📝 `note.md` / `tutNN_*.md` | **Learning** notes |

> 🚫 Different jobs — **don't merge them.**

📌 See [CLAUDE.md](CLAUDE.md) for the full teaching/notes/commit workflow.

---

## 🔐 Security

### 🚨 This repo is **PUBLIC**

> 🔒 Secrets stay in **gitignored `.env` files** and **never** in
> tracked source. Before pushing, run the scan:

```bash
git ls-files -z | xargs -0 grep -InE -e 'sk-(proj|ant)-[A-Za-z0-9_-]{20,}' \
  -e 'AIza[A-Za-z0-9_-]{30,}' -e 'AQ\.[A-Za-z0-9_-]{30,}' \
  -e 'gsk_[A-Za-z0-9]{40,}' -e 'hf_[A-Za-z0-9]{30,}'
# ✅ must print nothing
```

> ⚠️ **GOTCHA — `-e` on every pattern**
> Every pattern needs its own `-e`. Mixing one bare pattern with `-e` flags makes
> grep read the bare one as a **filename**, and the scan **silently checks the wrong
> thing**.

### 🧠 How the scan works

- 🎯 **Entropy-gated:** each pattern requires **20+ key characters**, so the
  `sk-proj-...` placeholders in these docs do **not** trip them, while a real
  key does.
- 🗃️ **`-z` / `-0`** keeps it correct for the **four tracked filenames containing
  spaces**, which a bare `$(git ls-files)` would silently skip.

### 🔑 Covered key formats

| 🏢 Provider | 🔤 Prefix / shape |
|---|---|
| 🟢 OpenAI / Anthropic | `sk-` |
| 🔵 Google (classic) | `AIza…` |
| 🔵 Google (newer) | `AQ.…` |
| 🟠 Groq | `gsk_` |
| 🟡 HuggingFace | `hf_` |

> ⚠️ **WARNING:** a scan that only knows `AIza` **waves a real Google key straight through.**

### 🆘 If a key ever leaks

> 🔴 **CRITICAL:** if a key ever lands in a commit, **revoke it at the provider first**.
> Rewriting history afterwards does **not** un-leak it.
