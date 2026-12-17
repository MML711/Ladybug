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
| ![The sign-in page](docs/screenshots/sign-in.png) | ![The dashboard: every project with its open tickets and team, and charts of your tickets by type, priority and status](docs/screenshots/dashboard.png) |
| **Project** | **My tickets** |
| ![A project's team and tickets, with who opened each ticket and when, and the selected ticket highlighted](docs/screenshots/project.png) | ![My tickets: every ticket you've opened, across your projects, with its status, age and priority](docs/screenshots/my-tickets.png) |
| **Profile** | **Administration** |
| ![The profile page: your photo (your initials until you upload one), name and phone number, and your email and role, which an admin changes](docs/screenshots/profile.png) | ![The Administration page: a list of people, and the selected person's details and role](docs/screenshots/administration.png) |

The screenshots use the demo data from `npm run db:seed` (see [Getting started](#getting-started)).

## Features

- **Accounts**: sign up and log in. Passwords are hashed with bcrypt, and the API issues a JSON Web Token (JWT) on login. Every endpoint except sign-up and login requires that token. Failed sign-ins and wrong current passwords are rate-limited, so passwords can't be guessed by brute force.
- **Roles**: every user is an admin, a project manager or a developer, and new accounts are always developers. See [Roles and permissions](#roles-and-permissions).
- **Projects**: admins and project managers create projects and pick each project's team. Only a project's team (and admins) can open it.
- **Tickets**: log tickets with a type (bug, error, feature request and more), a priority, a status and a time estimate, and assign people from the project's team. Each ticket shows who opened it and when ("2 days ago", with the exact date on hover).
- **Comments**: discuss a ticket in its comment thread. Only a comment's author can edit it.
- **Dashboard**: the projects you're on (admins see every project) with how many tickets each has open, plus charts of your own tickets by type, priority and status, with a count for each.
- **My tickets**: every ticket you have opened, across your projects, with its status, its priority and when you opened it.
- **Profile**: change your name and phone number, change your password, and upload a profile photo (PNG, JPEG, GIF or WebP, up to 5 MB, stored in Firebase Storage; until then, your initials are shown). Changing your password signs you out everywhere else.
- **Administration**: admins can edit any user's details and role, and remove users.

**Creating a ticket:** give it a title and description, pick its type and priority, and tick who works on it. It goes to the top of the project's list.

![Creating a ticket: filling in the form, ticking two people to assign, then opening the new ticket from the top of the list](docs/screenshots/create-ticket.gif)

**Commenting:** each ticket has its own thread, shown beside the ticket's details.

![Commenting: opening a ticket, writing a reply to a question in its thread, and posting it](docs/screenshots/comment.gif)

## Roles and permissions

Admins manage people and can step into any project; project managers run the projects they're on; developers work on tickets.

Each project has a team, and only its team can see it. Admins see every project.

| | Admin | Project manager | Developer |
| --- | :---: | :---: | :---: |
| See a project, its team, tickets and comments | Every project | Projects they're on | Projects they're on |
| Create tickets and comment | Every project | Projects they're on | Projects they're on |
| Edit a ticket and its assignees | Any | Any, on projects they're on | Tickets they opened or are assigned to |
| Delete tickets and comments | Any | Any, on projects they're on | Their own |
| Create projects | ✓ | ✓, and they join its team | |
| Edit and delete projects, add and remove team members | Every project | Projects they're on | |
| See everyone's details and change roles (Administration page) | ✓ | | |

Only a comment's author can edit it, and only people on a project's team can be assigned to its tickets. Everyone edits their own name, phone, photo and password on their profile; email and role are changed on the Administration page, admins' own included. There is always at least one admin: the last one can't be given another role or removed.

The API checks these rules on every request, reading the user's role and the project's team from the database. With each project, ticket and comment it sends what the signed-in user may do with it (`can_manage`, `can_edit`, `can_delete`), and the interface uses that to hide the buttons you can't use. That is only for convenience: the API refuses the request either way, and changing the role stored in the browser gets you nothing.

## Tech stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | React 18, React Router 6, Reactstrap (Bootstrap 4), Google Charts, Firebase Storage |
| Backend  | Node.js, Express 4, node-postgres (`pg`), JSON Web Tokens (`jsonwebtoken`), bcryptjs, express-rate-limit |
| Database | PostgreSQL |

## How it works

The React app in `CLIENT/` is a single-page app that calls the REST API in `API/`. On login the API returns a signed JWT, which the app stores and sends back in a `token` header on later requests. The API checks the token, runs plain parameterized SQL queries against PostgreSQL, and returns JSON. Tokens last 15 hours, but the API also looks the account up on every request, so deleting an account, changing someone's role or changing your password takes effect at once. Profile photos are uploaded straight from the browser to Firebase Storage, and only the photo's URL is saved in the database.

```
Ladybug/
├── API/                    Express REST API
│   ├── index.js            Server entry point: middleware, CORS, routes
│   ├── connect.js          PostgreSQL connection pool, and transactions
│   ├── http.js             Error responses and id checks
│   ├── roles.js            The roles, and which of them manage projects
│   ├── accounts.js         Rules for names, phone numbers and passwords, and login tokens
│   ├── ticket-fields.js    A ticket's types, priorities and statuses
│   ├── routes/             URL → controller mapping, one file per resource
│   ├── controllers/        Request handlers and SQL queries
│   ├── middleware/         Login (JWT), role and project-team checks, rate limits
│   └── db/
│       ├── schema.sql      Database tables
│       ├── setup.js        Creates the database and applies the schema
│       └── seed.js         Demo data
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

- [Node.js](https://nodejs.org/) 22 or later, which includes npm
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

It's safe to run again, and it also updates a database made by an older version (for example, adding a column), so run it after pulling changes too.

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

The project manager and the developer are each on two of the four projects, so signing in as them shows what a team member sees. Run it again to reset the demo data, or run `npm run db:seed -- --remove` to remove it. It never touches other accounts or projects.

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

3. Reload the page. The app asks the API for your role each time it loads.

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
| `TRUST_PROXY`  | `1`                     | Production only, behind a hosting proxy: how many proxies are in front of the API, so the sign-in limits see each visitor's address. Leave unset otherwise. |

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
        int token_version "goes up when the password changes"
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

Deleting a project also deletes its tickets, their comments and assignments, and the project's team list. Removing someone from a project's team also unassigns them from its tickets.

A project is saved together with its team, and a ticket with its assignees, in one transaction: if any part fails, nothing changes.

## API reference

All endpoints are under `/api`. Every endpoint except sign-up and login needs the JWT from login in a `token` request header. Without a valid token the API answers `401`, and without the required role, or to someone not on the project's team, it answers `403`.

In the table, **its team** means the project's team and admins, and **the project's managers** means admins and the project managers on its team.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST   | `/auth/register` | Create an account (always as a developer); passwords need at least 8 characters |
| POST   | `/auth/login` | Log in; returns a token and the user's role. After 10 failed attempts for one account from one address, or 50 from one address, it answers `429` for 15 minutes. |
| GET    | `/users` | **Admins and project managers.** List everyone (project managers get only names and emails) |
| GET    | `/users/me` | Your own profile |
| PUT    | `/users/me` | Change your name and phone number (your email and role are left alone) |
| PUT    | `/users/me/photo` | Change your profile photo (only a Firebase Storage link is accepted) |
| PUT    | `/users/me/password` | Change your password, given the current one. Answers with a new token; your other tokens stop working. After 5 wrong current passwords it answers `429` for 15 minutes. |
| PUT    | `/users/:id` | **Admin only.** Update a user's details and role (not the last admin's role) |
| DELETE | `/users/:id` | **Admin only.** Delete a user who has no tickets or comments (not the last admin) |
| GET    | `/projects` | List the projects you're on (admins: every project), each with `can_manage` and `open_tickets` (tickets not yet resolved) |
| POST   | `/projects` | **Admins and project managers.** Create a project, with an optional `team` (a list of user ids). A project manager is added to its team. |
| GET    | `/projects/:id` | **Its team.** Get one project, with `can_manage` |
| PUT    | `/projects/:id` | **The project's managers.** Update a project's name and description, and its team if `team` is sent |
| DELETE | `/projects/:id` | **The project's managers.** Delete a project and everything in it |
| GET    | `/userProjects/:projectId` | **Its team.** List a project's team |
| POST   | `/userProjects/:projectId` | **The project's managers.** Add a user to a project's team |
| DELETE | `/userProjects/:projectId/:userId` | **The project's managers.** Remove a user from a project's team and unassign them from its tickets |
| GET    | `/availableUsers/:projectId` | **The project's managers.** List users who aren't on a project's team yet |
| GET    | `/tickets` | List the tickets you've opened, on projects you can see |
| GET    | `/tickets/:projectId` | **Its team.** List a project's tickets, each with `can_edit` and `can_delete` |
| POST   | `/tickets/:projectId` | **Its team.** Create a ticket, with `assignees` (user ids from the project's team) |
| GET    | `/tickets/:projectId/:ticketId` | **Its team.** Get one ticket, with `can_edit` and `can_delete` |
| PUT    | `/tickets/:projectId/:ticketId` | Update a ticket and its assignees (its author, its assignees and the project's managers) |
| DELETE | `/tickets/:projectId/:ticketId` | Delete a ticket (its author and the project's managers) |
| GET    | `/devAssignments/:ticketId` | **Its team.** List the people assigned to a ticket |
| GET    | `/comments/:ticketId` | **Its team.** List a ticket's comments, each with `can_delete` |
| POST   | `/comments/:ticketId` | **Its team.** Add a comment |
| PUT    | `/comments/:ticketId/:commentId` | Edit a comment (its author only) |
| DELETE | `/comments/:ticketId/:commentId` | Delete a comment (its author and the project's managers) |

## Scripts

| Folder    | Command            | What it does |
| --------- | ------------------ | ------------ |
| `API/`    | `npm run dev`      | Runs the API in Node's watch mode, restarting when a file changes |
| `API/`    | `npm start`        | Runs the API with Node, as a host does |
| `API/`    | `npm run db:setup` | Creates the database if needed and applies `db/schema.sql` |
| `API/`    | `npm run db:seed`  | Adds demo data, or resets it. Add `-- --remove` to remove it |
| `CLIENT/` | `npm start`        | Runs the React development server |
| `CLIENT/` | `npm run build`    | Builds the production bundle into `CLIENT/build/` |

## Deployment

The API and the frontend deploy separately:

- **Database:** create a hosted PostgreSQL database and apply `API/db/schema.sql` to it, for example with `psql "$DATABASE_URL" -f API/db/schema.sql`. Apply it again after updating Ladybug; it's safe to re-run.
- **API:** set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` (the deployed frontend's address) and, behind the host's proxy, `TRUST_PROXY=1`. Start it with `npm start`, which runs it once; `npm run dev` restarts on file changes and is only for development.
- **Frontend:** set `REACT_APP_SERVER_URL` to the deployed API's address *before* running `npm run build`, because Create React App bakes it into the bundle. Then serve `CLIENT/build/` from any static host.

## Credits

The user interface is built on [Argon Dashboard React](https://github.com/creativetimofficial/argon-dashboard-react) by Creative Tim, used under the MIT License (see [`CLIENT/LICENSE`](CLIENT/LICENSE)). Files that are still mostly the template's code, such as the sidebar, navbar, footer, page layout and theme styles, keep its copyright header.

## License

Ladybug is released under the [MIT License](LICENSE). The Argon Dashboard React template it builds on keeps its own MIT licence in [`CLIENT/LICENSE`](CLIENT/LICENSE).

## Author

[@MML711](https://github.com/MML711)

Built in 2023; in 2026 I reworked its security, reliability and documentation with the help of Claude Code.
