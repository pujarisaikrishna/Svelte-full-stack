# Notae — Notes App

<!-- SHA-256 of your GitHub username goes here — replace YOUR_USERNAME -->
<!-- echo -n "YOUR_USERNAME" | sha256sum -->
`SHA-256: <REPLACE_WITH_HASH_OF_YOUR_GITHUB_USERNAME>`

🔗 **Live demo:** [https://YOUR_DEPLOYMENT_URL.vercel.app](https://YOUR_DEPLOYMENT_URL.vercel.app)  
📂 **Repository:** [https://github.com/YOUR_USERNAME/notes-app](https://github.com/YOUR_USERNAME/notes-app)

---

## ✨ Features implemented

| Feature | Status |
|---|---|
| View / Create / Edit / Delete notes | ✅ |
| Optimistic UI for all CRUD operations | ✅ |
| Soft delete with 10s undo toast | ✅ |
| Confirmation modal before delete | ✅ |
| Debounced search (350ms) | ✅ |
| Sort by Date / Title / ID (asc/desc) | ✅ |
| Pagination (20 per page) | ✅ |
| Loading skeletons | ✅ |
| Empty states (no notes / no results) | ✅ |
| Dark mode (Tailwind class strategy) | ✅ |
| Fully responsive (mobile + desktop) | ✅ |
| Custom 404 page | ✅ |
| Form validation (required + max length) | ✅ |
| Keyboard shortcuts (Ctrl+N, Esc, Ctrl+K, ⌘↵) | ✅ |
| Offline sync with pending queue | ✅ |
| Sync status indicator | ✅ |
| TypeScript (strict, no implicit any) | ✅ |
| ESLint with TS + Svelte rules | ✅ |
| Reusable API wrapper module | ✅ |
| GitHub link in footer | ✅ |
| **Bonus: Note pinning** | ✅ |

---

## 🚀 Running locally

### Prerequisites
- Node.js 18+
- npm 9+

### Setup
```bash
git clone https://github.com/YOUR_USERNAME/notes-app
cd notes-app
npm install
```

### Configure the API
Edit `src/lib/api/notes.ts` and replace `BASE_URL` with your mockapi.io project URL:
```ts
const BASE_URL = 'https://YOUR_PROJECT_ID.mockapi.io/api/v1';
```

### Develop
```bash
npm run dev
# open http://localhost:5173
```

### Lint
```bash
npm run lint
```

### Build
```bash
npm run build
npm run preview
```

---

## 📦 Deploying

### Vercel (recommended)
```bash
npm i -g vercel
vercel
```

### Netlify
```bash
npm i -g netlify-cli
netlify deploy --build
```

### GitHub Pages
Use `@sveltejs/adapter-static` and enable Pages in your repo settings.

---

## 🧩 Additional feature: Note Pinning

I added the ability to pin notes, which float to the top of the list regardless of sort order. Pins persist in `localStorage` and are indicated by an amber dot on the card.

**Why:** Power users accumulate many notes. Pinning gives a fast way to keep 2-3 critical notes always visible without a separate "favourites" system. It required zero API changes (client-side only), making it low-risk with high UX value.

---

## 🤔 Approach

1. **Store architecture first** — I designed the Svelte stores (`notes`, `sync`, `toasts`, `theme`) before touching UI. This made the components simple and the data flow predictable.

2. **Optimistic UI everywhere** — Every mutation immediately updates the local store, then reconciles with the server response. On failure, it rolls back and queues the operation for offline sync.

3. **Offline sync via localStorage** — Pending operations (create/update/delete) are serialised to `localStorage` and replayed when the browser comes back online. The sync store listens to the `online` event and flushes the queue automatically.

4. **mockapi.io quirks** — mockapi returns the total count in the `x-total-count` header (not in the body). The API wrapper reads this header to drive pagination correctly.

---

## ⚖️ Trade-offs & assumptions

- **No server-side rendering** — All data fetching is client-side. SSR would improve initial load but adds complexity for the auth-free mockapi setup.
- **Offline queue is fire-and-forget** — Failed operations are retried once on reconnect. A production app would need conflict resolution.
- **Pinning is client-only** — Pins are stored in `localStorage` and are device-specific. A real app would persist this server-side.
- **mockapi search is prefix-only** — The `title` filter on mockapi matches from the start of the string, not full-text. A production search would use a real search index.

---

## 📚 Additional dependencies

| Package | Reason |
|---|---|
| `@sveltejs/kit` | Full-stack Svelte framework, routing, SSR |
| `tailwindcss` | Utility-first CSS |
| `@typescript-eslint/*` | TypeScript-aware linting |
| `eslint-plugin-svelte` | Svelte-specific lint rules |
| `prettier-plugin-svelte` | Svelte formatting support |

All at latest stable versions as of the submission date.

---

## 🔮 With more time I would…

- Add **full-text search** with a debounced API + client-side fallback
- Add **drag-and-drop reordering** for pinned notes
- Add **rich text editing** (ProseMirror or TipTap)
- Add **note tags/labels** with colour coding
- Add **unit tests** (Vitest + @testing-library/svelte) for stores and components
- Add **E2E tests** (Playwright) for the full create/edit/delete flow
- Implement **infinite scroll** as an alternative to pagination
- Add **PWA support** (service worker, install prompt, background sync)
