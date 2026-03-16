# Web System Personal Account Frontend

Frontend application for the **Web System Personal Account** project.

The project is built using **Vue 3**, **TypeScript**, and **Vite**.

# Tech Stack

- Vue 3
- TypeScript
- Vite
- Pinia
- Vue Router
- Axios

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

# Run Development Server

Start the development server:

```bash
npm run dev
```

After startup the application will be available at:

```
http://localhost:7141
```

# Project Structure

```
src
 ├── app
 │   └── router
 │       └── index.ts        # Vue Router configuration
 │
 ├── components
 │   ├── auth                # authentication components
 │   └── ui                  # reusable UI components
 │
 ├── pages
 │   ├── auth                # login / otp pages
 │   └── profile             # user profile pages
 │
 ├── services
 │   ├── authApi.ts          # authentication API requests
 │   └── http.ts             # axios configuration
 │
 ├── store
 │   ├── authFlowStore.ts    # authentication flow state
 │   └── sessionStore.ts     # user session state
 │
 ├── styles
 │   └── main.css
 │
 ├── utils
 │   ├── email.ts
 │   ├── phone.ts
 │   └── useIsMobile.ts
 │
 ├── App.vue
 └── main.ts
```

# API Configuration

The frontend communicates with the backend API.

Backend default URL:

```
http://localhost:8141
```

Recommended IDE:

```
IntelliJ IDEA
VS Code
```
