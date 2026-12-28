# SOY BITES

SOY BITES is a full-stack, location-aware, multi-vendor food ordering platform built for customers, restaurant operators, delivery personnel, and administrators.

## Project Structure

- `backend/` Spring Boot API with JPA, Spring Security, JWT authentication, WebSocket support, Cloudinary uploads, Brevo email delivery, and Paystack-ready payment/withdrawal flows
- `frontend/` Next.js App Router application with Tailwind CSS, Axios API integration, role-based dashboards, maps, checkout, reviews, and real-time admin views
- `docs/` architecture and presentation documentation

## Core Features

- Multi-role authentication for customers, restaurants, delivery personnel, and administrators
- Multi-restaurant checkout and grouped delivery routing
- Restaurant and branch management with branch-wide menu sync
- Address-first location selection with map support
- Delivery dashboards with live route support
- Decimal ratings and review system
- Profile image uploads with Cloudinary
- Password reset via Brevo email
- Paystack integration paths for payments and withdrawals
- Admin analytics, moderation, and commission oversight

## Tech Stack

### Frontend

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Axios
- Leaflet / React Leaflet

### Backend

- Java 17
- Spring Boot 3.3.5
- Spring Security
- Spring Data JPA / Hibernate
- PostgreSQL
- JWT
- WebSocket support

### External Services

- Paystack
- Cloudinary
- Brevo

## Running the Project

### One-time setup

1. Install **Java 17** and **Node.js** (both are already on this machine).
2. Maven is installed locally at `%USERPROFILE%\tools\apache-maven-3.9.9\bin`. Add that folder to your `PATH`, or call `mvn` by its full path in the commands below. A user-level `%USERPROFILE%\.m2\settings.xml` points Maven Central at a faster mirror; keep that file if you reinstall Maven.
3. Install frontend packages (from the repo root):

```bash
cd frontend
npm install
cd ..
```

4. Copy the backend config template and fill in your values:

```bash
copy backend\src\main\resources\application.template.yml backend\src\main\resources\application.yml
```

   Edit `backend/src/main/resources/application.yml` and set:
   - `spring.datasource.url` / `username` / `password` for your PostgreSQL database
   - `app.brevo.*` and set `app.brevo.enabled: true` if you want password-reset emails
   - `app.cloudinary.*` and set `app.cloudinary.enabled: true` if you want image uploads
   - `app.paystack.*` and set `app.paystack.enabled: true` if you want live payments

   All of these integrations are disabled by default, so the app runs without them. Payments fall back to a simulated flow and password-reset links are returned in the API response when Brevo is off.

5. The frontend API URL is set in `frontend/.env.local` (gitignored). The default `http://127.0.0.1:8080/api` works for local runs.

### Backend

```bash
cd backend
"%USERPROFILE%\tools\apache-maven-3.9.9\bin\mvn" spring-boot:run
```

The API listens on `http://localhost:8080`. JPA `ddl-auto: update` creates/alters tables in the configured database, and `DataSeeder` inserts the demo accounts on first run.

### Frontend

In a second terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:3000`. The backend CORS config allows both `localhost:3000` and `127.0.0.1:3000`.

### Quick start script

Once setup is done, start both servers from the repository root.

On Windows PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\run-dev.ps1
```

On Linux:

```bash
bash scripts/run-dev.sh
```

The Windows script opens separate terminal windows. The Linux script runs both services in the current terminal and stops both when you press Ctrl+C. Both scripts install frontend dependencies if `frontend/node_modules` is missing and require Maven on PATH (Windows also checks the documented local install path). If `backend/src/main/resources/application.yml` is missing, each script copies the template and asks you to configure PostgreSQL and the JWT secret before starting. PostgreSQL must be running and configured first.

## Demo Accounts

- Admin: `admin@foodhub.dev` / `Password123!`
- Restaurant owner: `vendor@foodhub.dev` / `Password123!`
- Customer: `user@foodhub.dev` / `Password123!`

## Additional Documentation

- [Architecture Overview](C:\Users\ayamp\OneDrive\Documentos\New%20project\docs\architecture.md)
- [Presentation Guide](C:\Users\ayamp\OneDrive\Documentos\New%20project\docs\SOY_BITES_PRESENTATION_GUIDE.md)
