# Smart Parking Frontend

React + Vite (JavaScript) frontend for the Smart Parking System.

## Stack

- React 19 + Vite
- Tailwind CSS v4
- shadcn/ui-style components (JavaScript)
- React Router
- Axios (JWT interceptor)
- Context API auth
- Dark mode

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Backend API default: `http://localhost:1997` (see `.env`).

## Scripts

- `npm run dev` — development server (port 5173)
- `npm run build` — production build
- `npm run preview` — preview production build

## Folder structure

```
src/
├── api/           # Axios instance
├── components/    # UI + layout components
├── context/       # AuthContext
├── hooks/
├── layouts/
├── pages/
├── providers/     # ThemeProvider
├── routes/
├── services/
└── utils/
```
