# API Contract Notes

## Auth model

Most endpoints require a valid Supabase user session. Integration endpoints require `x-api-key`.

## Payment

### POST /api/payments/mollie/create

Request body:

```json
{
  "courseId": "uuid",
  "couponCode": "OPTIONAL"
}
```

Response includes checkout URL and purchase metadata.

### POST /api/payments/mollie/webhook

Mollie webhook endpoint. Must include `?secret=<MOLLIE_WEBHOOK_SECRET>`.

## Access code

### POST /api/access-codes/redeem

Request body:

```json
{ "code": "ABC12345" }
```

Creates/updates enrollment if code is valid and unused.

## Courses

### GET /api/courses

Returns enrolled courses (if logged in) and published catalog.

### GET /api/courses/:id

Returns course workspace data (modules, lessons, progress, notes, discussions).

### POST /api/lessons/:id/progress

Request body:

```json
{ "progressPercent": 100 }
```

### GET|PUT|DELETE /api/lessons/:id/notes

`PUT` request body:

```json
{ "noteText": "Mijn notitie" }
```

### GET|PUT /api/lessons/:id/assignment

`PUT` request body:

```json
{
  "submissionText": "Beschrijving van wat is opgeleverd",
  "submissionLink": "https://...",
  "commentText": "Extra opmerkingen",
  "status": "draft"
}
```

`status` ondersteunt `draft` en `submitted`.

## Discussions

### GET|POST /api/discussions/threads

- `GET` requires `courseId` query parameter.
- `POST` creates thread + first post.

### GET /api/discussions/threads/:id

Returns thread and all posts.

### GET|POST /api/discussions/posts

- `GET` requires `threadId` query parameter.
- `POST` adds a post to a thread.

## Integration API

### GET /api/integration/v1/courses

Required scope: `reports:courses:read`

### GET /api/integration/v1/enrollments

Required scope: `reports:enrollments:read`
