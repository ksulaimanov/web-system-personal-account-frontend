# Web System Personal Account Frontend

Frontend application for the **Web System Personal Account** project.

The project is built using **Vue 3**, **TypeScript**, and **Vite**.

---

# Tech Stack

- Vue 3
- TypeScript
- Vite
- Pinia
- Vue Router
- Axios

---

# Requirements

Make sure the following tools are installed:

- Node.js 18+
- npm 9+ (or yarn / pnpm)

Check installation:

```bash
node -v
npm -v
```

# Install Dependencies

Install project dependencies:

```bash
npm install
```

or

```bash
npm ci
```

# Run Development Server

Start the development server:

```bash
npm run dev
```

After startup the application will be available at:

```
http://localhost:7141
```

The dev server supports:

- hot module reload (HMR)
- fast refresh
- instant rebuild

# Build for Production

Create a production build:

```bash
npm run build
```

The compiled files will appear in:

```
dist/
```

# Preview Production Build

Run a local preview of the production build:

```bash
npm run preview
```

# Project Structure

```
src/
 ├── assets/        static assets
 ├── components/    reusable Vue components
 ├── pages/         application pages
 ├── router/        Vue Router configuration
 ├── store/         Pinia stores
 ├── services/      API clients
 ├── utils/         helper functions
 ├── App.vue        root component
 └── main.ts        application entry point
```

# API Configuration

The frontend communicates with the backend API.

Backend default URL:

```
http://localhost:8141
```

# Development

The project uses **Vue 3 Composition API** with:

```
<script setup>
```

Recommended IDE:

```
IntelliJ IDEA
VS Code
```
