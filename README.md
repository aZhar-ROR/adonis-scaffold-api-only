# AdonisJS API Only - User Module

This project is an API-only AdonisJS app using PostgreSQL, Lucid ORM, and access token authentication.

## 1) Setup

```bash
cp .env.example .env
npm install
node ace generate:key
```

Update `.env` with your PostgreSQL credentials.

## 2) Run Migrations

```bash
node ace migration:run
```

## 3) Start Server

```bash
npm run dev
```

Base URL: `http://localhost:3333/api`

## 4) Routes

### Auth
- `POST /api/register`
- `POST /api/login`
- `POST /api/logout` (auth required)
- `GET /api/me` (auth required)

### Users
- `POST /api/users` (auth + admin)
- `GET /api/users` (auth + admin)
- `GET /api/users/:id` (auth, self or admin)
- `PUT /api/users/:id` (auth, self or admin)
- `DELETE /api/users/:id` (auth, self or admin, soft delete)

## 5) Example Requests/Responses

### Register

```bash
curl -X POST http://localhost:3333/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName":"John Doe",
    "email":"john@example.com",
    "password":"StrongPass123"
  }'
```

Response:

```json
{
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "createdAt": "2026-02-21T00:00:00.000Z",
      "updatedAt": "2026-02-21T00:00:00.000Z"
    },
    "token": "oat_xxxxxxxxx"
  }
}
```

### Login

```bash
curl -X POST http://localhost:3333/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"StrongPass123"}'
```

### Get Current User

```bash
curl http://localhost:3333/api/me \
  -H "Authorization: Bearer <TOKEN>"
```

### Admin Create User

```bash
curl -X POST http://localhost:3333/api/users \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName":"Admin User",
    "email":"admin2@example.com",
    "password":"StrongPass123",
    "role":"admin",
    "isActive":true
  }'
```

### Logout

```bash
curl -X POST http://localhost:3333/api/logout \
  -H "Authorization: Bearer <TOKEN>"
```

## 6) Postman Tips

1. Create an environment variable `base_url=http://localhost:3333/api`.
2. Save token from login/register to `token` variable.
3. Add `Authorization: Bearer {{token}}` to protected requests.

## 7) Security Notes

- Passwords are hashed using Adonis hash service (scrypt).
- Access tokens are stored hashed in `auth_access_tokens`.
- Admin-only routes enforced via `is_admin_middleware`.
- Request validation enforced via Vine validators.
- Soft delete handled via `deleted_at` and filtered queries.
