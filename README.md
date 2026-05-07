# Expense Tracker - Frontend

This is the frontend application for the Expense Tracker SaaS platform. It is a modern, responsive, and highly interactive web application built with React and Vite, featuring a premium glassmorphism design system.

## Tech Stack

- **Framework:** React 19 with Vite
- **Routing:** React Router v7
- **Styling:** Tailwind CSS v4, PostCSS
- **UI Components:** Shadcn UI, Base UI
- **Animations:** Framer Motion, Tailwind Animate
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **Typography:** Geist Font Family

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the `frontend` directory and configure the backend API URL (if different from default):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Running the Development Server

Start the development server with Vite:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the port specified by Vite).

### Building for Production

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Features

- **Premium UI:** Glassmorphism design, modern color palette, and smooth animations.
- **Authentication:** Secure user login and registration flows.
- **Dashboard:** Intuitive dashboard for tracking expenses and viewing financial summaries.
- **Responsive Design:** Optimized for both desktop and mobile devices.

## Project Structure

- `src/components/`: Reusable UI components (including Shadcn UI components).
- `src/pages/`: Main application pages/routes.
- `src/services/`: API integration and services (e.g., `api.js`).
- `src/index.css`: Global styles and design system variables.
- `public/`: Static assets.
