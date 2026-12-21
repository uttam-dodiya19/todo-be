# MERN Todo API

The backend for the TaskFlow todo app: a REST API built with Express 5, TypeScript and MongoDB (Mongoose). Users register and log in, receive a JSON Web Token (JWT), and can only see and change their own todos.

The web client is in [`../todo-fe`](../todo-fe/README.md).

## Requirements

- Node.js 20.19+, 22.13+ or 24+
- MongoDB, local or hosted

## Setup

```sh
npm install
cp .env.example .env
```

Fill in `.env`. All five values are required:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/mern-todo
PORT=3000
FRONT_END_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=1d
```

| Variable | Meaning |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `PORT` | Port the API listens on |
| `FRONT_END_URL` | Web app addresses that may call the API (CORS). Separate several with commas. No trailing slash, quotes or brackets |
| `JWT_SECRET` | Secret used to sign tokens. Keep it private |
| `JWT_EXPIRES_IN` | How long a login lasts. **Include a unit**, such as `1h` or `7d`. Without one the number counts as milliseconds, so `3600` expires after about 3 seconds |

To generate a secret:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Run

| Command | What it does |
| --- | --- |
| `npm run server` | Development: runs `src/app.ts` and restarts on code changes |
| `npm run build` | Compiles `src/` into `dist/` |
| `npm start` | Runs the compiled `dist/app.js` (build first) |

A good start prints both `Server running on port 3000` and `MongoDB connected successfully`. If the second line is missing, check `MONGO_URI`: the server stays up without a database, but requests that need it fail.

Restart the server after editing `.env`.

## API

The base URL is `http://localhost:3000`. Requests and responses are JSON, so send `Content-Type: application/json` with a body.

### Authentication

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | `{ "name", "email", "password" }` | `201` |
| `POST` | `/auth/login` | `{ "email", "password" }` | `200` |

Both return the user and a token:

```json
{
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "Ann", "email": "ann@example.com" },
    "token": "..."
  }
}
```

Send the token with every `/todos` request:

```http
Authorization: Bearer <token>
```

### Todos

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/todos` | List your todos | `200` |
| `POST` | `/todos` | Create a todo from `title` and optional `priority` | `201` |
| `GET` | `/todos/:id` | Get one todo | `200` |
| `PUT` | `/todos/:id` | Change any of `title`, `completed`, `priority` | `200` |
| `DELETE` | `/todos/:id` | Delete a todo | `200` |

Query parameters for `GET /todos`, all optional:

| Parameter | Behavior |
| --- | --- |
| `completed` | `true` for done, `false` for not done |
| `priority` | `low`, `medium` or `high` |
| `search` | Title contains this text, ignoring case (first 100 characters are used) |
| `page` | Page number, default `1` |
| `limit` | Items per page, default `10`, maximum `50` |
| `sortBy` | `createdAt` (default), `title`, `priority` or `completed`. `priority` sorts alphabetically, not by importance |
| `order` | `asc` for ascending, otherwise descending |

The list response:

```json
{
  "message": "Todos fetched successfully",
  "data": [
    {
      "_id": "...",
      "title": "Review the API",
      "completed": false,
      "priority": "high",
      "user": "...",
      "createdAt": "2026-12-21T12:00:00.000Z",
      "updatedAt": "2026-12-21T12:00:00.000Z",
      "__v": 0
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

Create, get and update return `{ "message", "data" }` with one todo. Delete returns `{ "message" }`.

### Errors

The `/auth` and `/todos` routes report errors as `{ "message": "..." }`.

| Status | When |
| --- | --- |
| `400` | Invalid input, badly formed ID or JSON |
| `401` | Token missing, invalid or expired, or wrong email or password |
| `404` | No todo with that ID among your own |
| `409` | Email already registered |
| `500` | Unexpected error. A `POST` or `PUT` sent without a JSON body also ends up here for now |

### Try it

```sh
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ann","email":"ann@example.com","password":"secret123"}'

curl "http://localhost:3000/todos?completed=false" \
  -H "Authorization: Bearer <token from the first command>"
```

## Data models

**User:** `name`, `email` (unique, stored lowercase; its format is not checked), `password` (at least 6 characters, stored as a bcrypt hash and left out of queries by default).

**Todo:** `title` (required, trimmed, at least 3 characters), `completed` (default `false`), `priority` (`low`, `medium` or `high`, default `low`), `user` (the owner).

Both have `createdAt` and `updatedAt`. Todos are indexed by owner and creation date.

## Project structure

```text
src/
├── app.ts                  # CORS, JSON parsing, logging, database, routes, error handler
├── controllers/
│   ├── authController.ts   # Register and log in
│   └── todoController.ts   # Todo operations, always limited to the logged-in user
├── middleware/
│   ├── errorHandler.ts     # Turns errors into { message } responses
│   └── protect.ts          # Checks the token and sets req.user
├── models/
│   ├── Todo.ts
│   └── User.ts             # Hashes the password before saving
├── routes/
│   ├── auth.ts
│   └── todos.ts
├── types/
│   └── express.d.ts        # Adds req.user to the Express types
└── utils/
    ├── AppError.ts         # An error with an HTTP status code
    └── config.ts           # Reads the environment variables
```

## Adding to the API

- Put paths in `routes/`, request logic in `controllers/` and stored rules in `models/`.
- Express 5 passes errors from `async` handlers to `errorHandler` for you. To choose the status, use `next(new AppError(message, status))`.
- Limit every todo query to `user: req.user!._id`.

## Not included yet

- Automated tests and a health-check endpoint.
- Rate limiting. Add it to the `/auth` routes before making the API public.
- A request validation library. Input is checked by the Mongoose models and a few manual checks.
