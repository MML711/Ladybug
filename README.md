<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.png">
    <img src="docs/logo-light.png" alt="Ladybug bug tracker logo" width="260">
  </picture>
</p>

# Ladybug

Ladybug is a full-stack bug tracker for small software teams. Teams organize their work into projects, log bugs and feature requests as tickets, assign developers to them, and discuss each ticket in comment threads. A dashboard charts each person's tickets by type, priority and status.

It is built with React on the front end, and Node.js, Express and PostgreSQL on the back end, with JWT authentication.

<!--
  Live demo: add the link here once deployed, for example
  **Live demo:** https://your-app.example.com
-->

![A tour of Ladybug: signing in with the demo account, the dashboard's projects and charts, a project's team and tickets, then one ticket's details and comment thread](docs/screenshots/tour.gif)

| Sign in | Dashboard |
| --- | --- |
| ![The sign-in page](docs/screenshots/sign-in.png) | ![The dashboard: every project with its team, and charts of your tickets by type, priority and status](docs/screenshots/dashboard.png) |
| **Project** | **Administration** |
| ![A project's team and tickets, with the selected ticket highlighted](docs/screenshots/project.png) | ![The Administration page: a list of people, and the selected person's details and role](docs/screenshots/administration.png) |

The screenshots use the demo data from `npm run db:seed` (see [Getting started](#getting-started)).

## Features

- **Accounts**: sign up and log in. Passwords are hashed with bcrypt, and the API issues a JSON Web Token (JWT) on login. Every endpoint except sign-up and login requires that token.
- **Roles**: every user is an admin, a project manager or a developer, and new accounts are always developers. See [Roles and permissions](#roles-and-permissions).
- **Projects**: admins and project managers create, edit and delete projects, and pick each project's team.
- **Tickets**: log tickets with a type (bug, error, feature request and more), a priority, a status and a time estimate, then assign developers to them.
- **Comments**: discuss a ticket in its comment thread. Only a comment's author can edit it.
- **Dashboard**: a list of all projects, plus charts of your own tickets by type, priority and status, with a count for each.
- **My tickets**: every ticket you have opened, across all projects, with how long each has been outstanding.
- **Profile**: view your details and upload a profile photo (PNG, JPEG, GIF or WebP, up to 5 MB, stored in Firebase Storage). Until then, your initials are shown.
- **Administration**: admins can edit any user's details and role, and remove users.

**Creating a ticket:** give it a title and description, pick its type and priority, and tick who works on it. It goes to the top of the project's list.

![Creating a ticket: filling in the form, ticking two people to assign, then opening the new ticket from the top of the list](docs/screenshots/create-ticket.gif)

**Commenting:** each ticket has its own thread, shown beside the ticket's details.

![Commenting: opening a ticket, writing a reply to a question in its thread, and posting it](docs/screenshots/comment.gif)

## Roles and permissions

Admins manage people; project managers manage the work; developers work on tickets.

| | Admin | Project manager | Developer |
| --- | :---: | :---: | :---: |
| View projects, teams, tickets and comments | ✓ | ✓ | ✓ |
| Create and edit tickets, assign developers, comment | ✓ | ✓ | ✓ |
| Delete tickets and comments | Any | Any | Their own |
| Create, edit and delete projects | ✓ | ✓ | |
| Add and remove team members | ✓ | ✓ | |
| Manage users and roles (Administration page) | ✓ | | |

The API checks these rules on every request, reading the user's role from the database. The interface also hides the buttons you can't use, but that is only for convenience: changing the role stored in the browser gets you nothing.

## Tech stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | React 18, React Router 6, Reactstrap (Bootstrap 4), Google Charts, Firebase Storage |
| Backend  | Node.js, Express 4, node-postgres (`pg`), JSON Web Tokens (`jsonwebtoken`), bcryptjs |
| Database | PostgreSQL |

## How it works

The React app in `CLIENT/` is a single-page app that calls the REST API in `API/`. On login the API returns a signed JWT, which the app stores and sends back in a `token` header on later requests. The API checks the token, runs plain parameterized SQL queries against PostgreSQL, and returns JSON. Profile photos are uploaded straight from the browser to Firebase Storage, and only the photo's URL is saved in the database.

```
Ladybug/
├── API/                    Express REST API
│   ├── index.js            Server entry point: middleware, CORS, routes
│   ├── connect.js          PostgreSQL connection pool
│   ├── roles.js            The roles, and which of them manage projects
│   ├── routes/             URL → controller mapping, one file per resource
│   ├── controllers/        Request handlers and SQL queries
│   ├── middleware/         Login (JWT) and role checks
│   └── db/
│       ├── schema.sql      Database tables
│       └── setup.js        Creates the database and applies the schema
└── CLIENT/                 React app (Create React App)
    └── src/
        ├── views/          Pages: dashboard, project, tickets, profile, administration, login, register
        ├── components/     Tables, forms, charts, navigation
        ├── layouts/        Page shells for signed-in and signed-out users
        ├── utils/API.js    Every call to the API, in one place
        ├── utils/currentUser.js  The signed-in user's id and role, for showing the right buttons
        └── routes.js       Page routes and sidebar entries
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later, which includes npm
- [PostgreSQL](https://www.postgresql.org/download/) 12 or later, running locally

### 1. Clone the repository

```bash
git clone https://github.com/MML711/Ladybug.git
cd Ladybug
```

### 2. Set up the API

```bash
cd API
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Open `API/.env` and set:

- `PG_PASSWORD` to your PostgreSQL password. Change `PG_USER` too if you don't use the default `postgres` user.
- `JWT_SECRET` to any long random string.

Then create the database and its tables. This uses the connection details in `.env`, so you don't need `psql`:

```bash
npm run db:setup
```

To try the app with sample data, also run:

```bash
npm run db:seed
```

This adds four projects with teams, tickets and comments, and an account for each role. They all use the password `ladybug-demo`:

| Role            | Email                   |
| --------------- | ----------------------- |
| Admin           | `admin@example.com`     |
| Project manager | `manager@example.com`   |
| Developer       | `developer@example.com` |

Run it again to reset the demo data, or run `npm run db:seed -- --remove` to remove it. It never touches other accounts or projects.

### 3. Set up the frontend

In a second terminal:

```bash
cd CLIENT
npm install
cp .env.example .env
```

The default `.env` points the app at the API on `http://localhost:4001`, so you don't need to change anything for local development.

### 4. Run it

```bash
# Terminal 1, in API/
npm run dev      # API on http://localhost:4001, restarts on file changes

# Terminal 2, in CLIENT/
npm start        # App on http://localhost:3000, opens in your browser
```

### 5. Create your first admin

If you added the demo data, sign in as `admin@example.com` and skip this step.

Every new account starts as a developer. To reach the Administration page:

1. Sign up at http://localhost:3000/auth/register.
2. Promote yourself in the database, using psql or pgAdmin:

   ```sql
   UPDATE users SET user_authority = 'admin' WHERE email = 'you@example.com';
   ```

3. Log out and log back in.

From then on you can change other users' roles from the Administration page.

## Environment variables

**`API/.env`**

| Variable       | Example                 | Purpose |
| -------------- | ----------------------- | ------- |
| `PORT`         | `4001`                  | Port the API listens on |
| `CLIENT_URL`   | `http://localhost:3000` | The app's address, allowed by CORS. Must match exactly, with no trailing slash. |
| `JWT_SECRET`   | a long random string    | Signs and verifies login tokens |
| `PG_USER`      | `postgres`              | PostgreSQL user |
| `PG_PASSWORD`  |                         | PostgreSQL password |
| `PG_HOST`      | `localhost`             | PostgreSQL host |
| `PG_PORT`      | `5432`                  | PostgreSQL port |
| `PG_DATABASE`  | `ladybug`               | Database name. `npm run db:setup` creates it if it doesn't exist. |
| `NODE_ENV`     | `production`            | Production only: makes the API use `DATABASE_URL` instead of the `PG_*` values |
| `DATABASE_URL` | `postgres://…`          | Production only: hosted database connection string (connected over SSL) |

**`CLIENT/.env`**

| Variable               | Example                 | Purpose |
| ---------------------- | ----------------------- | ------- |
| `REACT_APP_SERVER_URL` | `http://localhost:4001` | The API's address, with no trailing slash. Read at startup and at build time. |

## Database

The full schema, with comments, is in [`API/db/schema.sql`](API/db/schema.sql).

```mermaid
erDiagram
    users ||--o{ user_projects : "is on"
    projects ||--o{ user_projects : "has team"
    projects ||--o{ tickets : contains
    users ||--o{ tickets : opens
    tickets ||--o{ dev_assignments : "assigned via"
    users ||--o{ dev_assignments : "works on"
    tickets ||--o{ comments : has
    users ||--o{ comments : writes

    users {
        int id PK
        string email UK
        string password_hash
        string user_authority "admin, project manager or developer"
        string first_name
        string last_name
        string phone
        string profile_picture
    }
    projects {
        int id PK
        string name
        string description
    }
    user_projects {
        int project_id FK
        int user_id FK
    }
    tickets {
        int id PK
        int project_id FK
        int author_id FK
        string title
        string type
        string priority
        string status
        decimal time_estimate
        timestamp created_at
    }
    dev_assignments {
        int ticket_id FK
        int user_id FK
    }
    comments {
        int id PK
        int ticket_id FK
        int author_id FK
        string comment
        timestamp created_at
    }
```

Deleting a project also deletes its tickets, their comments and assignments, and the project's team list.

## API reference

All endpoints are under `/api`. Every endpoint except sign-up and login needs the JWT from login in a `token` request header. Without a valid token the API answers `401`, and without the required role it answers `403`.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST   | `/auth/register` | Create an account (always as a developer); passwords need at least 8 characters |
| POST   | `/auth/login` | Log in; returns a token and the user's role |
| GET    | `/users` | List all users |
| GET    | `/users/:id` | The signed-in user's profile (the token decides which user) |
| PATCH  | `/users/:id` | Update the signed-in user's profile photo (only a Firebase Storage link is accepted) |
| PUT    | `/users/:id` | **Admin only.** Update a user's details and role |
| DELETE | `/users/:id` | **Admin only.** Delete a user who has no tickets or comments |
| GET    | `/projects` | List all projects |
| POST   | `/projects` | **Admins and project managers.** Create a project |
| GET    | `/projects/:id` | Get one project |
| PUT    | `/projects/:id` | **Admins and project managers.** Update a project's name and description |
| DELETE | `/projects/:id` | **Admins and project managers.** Delete a project and everything in it |
| GET    | `/userProjects/:projectId` | List a project's team |
| POST   | `/userProjects/:projectId` | **Admins and project managers.** Add a user to a project's team |
| DELETE | `/userProjects/:projectId` | **Admins and project managers.** Remove everyone from a project's team |
| DELETE | `/userProjects/:projectId/:userId` | **Admins and project managers.** Remove one user from a project's team |
| GET    | `/availableUsers/:projectId` | List users who aren't on a project's team yet |
| GET    | `/tickets` | List the signed-in user's tickets |
| GET    | `/tickets/:projectId` | List a project's tickets |
| POST   | `/tickets/:projectId` | Create a ticket |
| GET    | `/tickets/:projectId/:ticketId` | Get one ticket |
| PUT    | `/tickets/:projectId/:ticketId` | Update a ticket |
| DELETE | `/tickets/:projectId/:ticketId` | Delete a ticket (its author, an admin or a project manager) |
| GET    | `/devAssignments/:ticketId` | List the developers assigned to a ticket |
| POST   | `/devAssignments/:ticketId` | Assign a developer to a ticket |
| DELETE | `/devAssignments/:ticketId` | Unassign every developer from a ticket |
| GET    | `/comments/:ticketId` | List a ticket's comments |
| POST   | `/comments/:ticketId` | Add a comment |
| PUT    | `/comments/:ticketId/:commentId` | Edit a comment (its author only) |
| DELETE | `/comments/:ticketId/:commentId` | Delete a comment (its author, an admin or a project manager) |

## Scripts

| Folder    | Command            | What it does |
| --------- | ------------------ | ------------ |
| `API/`    | `npm run dev`      | Runs the API with nodemon, restarting on file changes |
| `API/`    | `npm start`        | Runs the API with Node, as a host does |
| `API/`    | `npm run db:setup` | Creates the database if needed and applies `db/schema.sql` |
| `API/`    | `npm run db:seed`  | Adds demo data, or resets it. Add `-- --remove` to remove it |
| `CLIENT/` | `npm start`        | Runs the React development server |
| `CLIENT/` | `npm run build`    | Builds the production bundle into `CLIENT/build/` |

## Deployment

The API and the frontend deploy separately:

- **Database:** create a hosted PostgreSQL database and run `API/db/schema.sql` against it once.
- **API:** set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_URL` (the deployed frontend's address). Start it with `npm start`, which uses plain Node; nodemon is only for development.
- **Frontend:** set `REACT_APP_SERVER_URL` to the deployed API's address *before* running `npm run build`, because Create React App bakes it into the bundle. Then serve `CLIENT/build/` from any static host.

## Credits

The user interface is built on [Argon Dashboard React](https://github.com/creativetimofficial/argon-dashboard-react) by Creative Tim, used under the MIT License (see [`CLIENT/LICENSE`](CLIENT/LICENSE)).

## Author

[@MML711](https://github.com/MML711)
