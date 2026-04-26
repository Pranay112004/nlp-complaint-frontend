# NLP Complaint Frontend

Frontend for a student complaint portal built with React and Vite. The app is set up so frontend work can continue independently while backend authentication and model prediction are integrated later.

## What This Frontend Covers

- Student login/register screens with local mock accounts
- Student complaint form with priority selection and predicted department display
- Admin dashboard with complaint overview, filtering, department assignment, and status updates
- Local demo data stored in `localStorage`
- Service files that already expose the future integration points

## Frontend-Only Mode

The project defaults to mock mode, so no backend or model server is required during frontend development.

```bash
npm install
npm run dev
```

Demo credentials:

```text
Student:
Reg No: 2024CS101
Password: student123

Admin:
Admin ID: ADMIN001
Password: admin123
```

The mock data and rule-based department prediction live in [src/utils/storage.js](src/utils/storage.js).

## Team Handoff Boundaries

Frontend owner:

- Pages and user experience in [src/pages](src/pages)
- Shared styling in [src/index.css](src/index.css)
- Form states, validation messages, loading states, empty states, and responsive layout
- Mock/demo data shape in [src/utils/storage.js](src/utils/storage.js)

Backend/auth/model integration owner:

- Login/register API integration in [src/services/authService.js](src/services/authService.js)
- Complaint API integration in [src/services/complaintsService.js](src/services/complaintsService.js)
- Model prediction API integration in [src/services/predictionService.js](src/services/predictionService.js)
- API URL and backend mode settings in [src/services/apiClient.js](src/services/apiClient.js)

## Enabling Real APIs Later

Create a local `.env` file and switch backend mode to live:

```bash
VITE_BACKEND_MODE=live
VITE_API_BASE_URL=http://localhost:5000
```

When `VITE_BACKEND_MODE` is not `live`, service calls fall back to local mock behavior. This lets the frontend stay usable while auth and model integration are still in progress.

## Useful Scripts

```bash
npm run dev
npm run build
npm run lint
```

## Deploying On Render

Create a new Static Site on Render and connect this GitHub repo.

Use these settings:

```text
Build Command: npm install && npm run build
Publish Directory: dist
```

Environment variables for frontend-only deployment:

```text
VITE_BACKEND_MODE=mock
VITE_API_BASE_URL=
```

The included [render.yaml](render.yaml) also provides these settings as a Render blueprint.
