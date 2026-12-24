# CareerPilot API

Base URL: `http://localhost:5000/api/v1`. All JSON responses use `{ "success": true, "data": ... }` or `{ "success": false, "error": { "message": "..." } }`. Delete endpoints return `204 No Content`.

Protected endpoints require `Authorization: Bearer <accessToken>`. Access tokens expire after 15 minutes. Registration and login return an access token in the JSON body and set a seven-day rotating refresh token in an `HttpOnly` cookie. The refresh and logout POST requests require an `Origin` header matching `CLIENT_URL` and credentials/cookies enabled.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health response |
| POST | `/auth/register` | Public | Create user, sign in |
| POST | `/auth/login` | Public | Sign in |
| POST | `/auth/refresh` | Cookie + same origin | Rotate refresh session |
| POST | `/auth/logout` | Cookie + same origin | Revoke refresh session |
| GET | `/auth/me` | Bearer | Get current user |
| PATCH | `/auth/me` | Bearer | Update name |
| GET | `/applications` | Bearer | Search, filter, sort, paginate |
| POST | `/applications` | Bearer | Create application |
| GET | `/applications/:id` | Bearer | Get owned application |
| PATCH | `/applications/:id` | Bearer | Update owned application |
| DELETE | `/applications/:id` | Bearer | Delete application and linked interviews |
| GET | `/interviews` | Bearer | List interviews |
| POST | `/interviews` | Bearer | Create interview for owned application |
| GET | `/interviews/:id` | Bearer | Get owned interview |
| PATCH | `/interviews/:id` | Bearer | Update owned interview |
| DELETE | `/interviews/:id` | Bearer | Delete owned interview |
| GET | `/analytics/overview` | Bearer | Dashboard totals, status counts, trend, upcoming and recent records |

## Request examples

Registration: `{ "name": "Alex Morgan", "email": "alex@example.com", "password": "StrongPassword123" }`. Passwords require at least 12 characters, lowercase, uppercase, and a digit.

Application: `{ "company": "Example Inc", "title": "Frontend Engineer", "status": "Applied", "employmentType": "Full-time", "appliedDate": "2026-12-24" }`. Optional fields are `description`, `location`, `salaryMin`, `salaryMax`, `jobUrl`, `source`, `notes`, and `followUpDate`. Dates use `YYYY-MM-DD`; nullable fields may be `null`. Status values: `Interested`, `Applied`, `Assessment`, `Interview`, `Shortlisted`, `Offered`, `Rejected`, `Withdrawn`. Employment types: `Full-time`, `Part-time`, `Contract`, `Internship`, `Freelance`, `Other`.

`GET /applications` accepts `page` (default 1), `limit` (1–100, default 10), `search` (company/title), `status`, `sort` (`updatedAt`, `createdAt`, `appliedDate`, `company`, `title`) and `order` (`asc` or `desc`). Response data includes `items` and `pagination`.

Interview: `{ "application": "<application id>", "scheduledAt": "2027-01-15T15:00:00.000Z", "round": "Technical", "type": "Video", "outcome": "Scheduled" }`. Optional `meetingLink` and `notes` are supported. Company and position are copied from the owned application by the server. Rounds: `Recruiter`, `Technical`, `Hiring Manager`, `Final`, `Other`. Types: `Video`, `Phone`, `In person`, `Other`. Outcomes: `Scheduled`, `Completed`, `Passed`, `Rejected`, `Cancelled`.

`GET /interviews` accepts `upcoming=true`, `application=<id>`, and `limit` (1–100, default 50).

## Errors

Common status codes: `400` invalid input, `401` missing/expired authentication, `403` invalid origin, `404` missing or unowned record, `409` duplicate email, `429` rate limit, `500` internal error. The API deliberately returns `404` for another user's record to avoid disclosing its existence.
