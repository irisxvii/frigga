# API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |
| GET | `/api/health/ready` | Check API and database readiness |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user and receive JWT |
| GET | `/api/auth/me` | Get currently authenticated user's profile |
| POST | `/api/monitors` | Create a monitor |
| GET | `/api/monitors` | List user's monitors |
| GET | `/api/monitors/:id` | Get monitor details |
| PATCH | `/api/monitors/:id` | Update monitor settings |
| PATCH | `/api/monitors/:id/toggle` | Pause/resume monitor |
| DELETE | `/api/monitors/:id` | Delete monitor |
| GET | `/api/analytics/overview` | Get monitor overview statistics |
| GET | `/api/analytics/uptime` | Get uptime statistics (24h or 7d) |
| GET | `/api/analytics/response-times` | Get response-time history |
| GET | `/api/analytics/incidents` | Get incident history and downtime |