# JWT Login Tester — Angular Frontend

A polished Angular 17 frontend to test your Spring Boot JWT authentication system.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm start

# 3. Open in browser
# → http://localhost:4200
```

---

## Configuration

All config lives in **one file**: `src/app/services/auth.service.ts`

```typescript
// ── YOUR SPRING BOOT SERVER ──────────────────────────────────
private readonly BASE_URL   = 'http://localhost:8080';  // ← change port if needed
private readonly LOGIN_PATH = '/api/auth/login';         // ← change endpoint if needed
```

### Supported JWT Response Shapes

The service auto-detects all common Spring Boot response formats:

| Spring Boot returns      | Detected automatically |
|--------------------------|------------------------|
| `{ token: "..." }`       | ✅                     |
| `{ accessToken: "..." }` | ✅                     |
| `{ jwt: "..." }`         | ✅                     |
| `+ refreshToken: "..." ` | ✅ (stored separately) |

---

## CORS (Spring Boot side)

Make sure your Spring Boot app allows requests from `http://localhost:4200`.

**Quick fix** — add this to your Spring Boot controller or config:

```java
@CrossOrigin(origins = "http://localhost:4200")
```

Or globally in a config class:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
```

---

## Features

- **Login page** — username + password form with real-time validation
- **JWT interceptor** — automatically attaches `Authorization: Bearer <token>` to all subsequent requests
- **Auth guard** — protects `/dashboard`, redirects to `/login` if no valid token
- **Dashboard** — shows the raw JWT split into color-coded parts (header / payload / signature) and the fully decoded payload with all claims
- **Token expiry** — displays how long until the token expires (read from `exp` claim)
- **Logout** — clears token from localStorage and redirects to login

---

## Project Structure

```
src/app/
├── models/
│   └── auth.model.ts          # LoginRequest, AuthResponse, DecodedToken interfaces
├── services/
│   └── auth.service.ts        # ← CONFIGURE YOUR ENDPOINT HERE
├── interceptors/
│   └── jwt.interceptor.ts     # Attaches Bearer token to all HTTP requests
├── guards/
│   └── auth.guard.ts          # Route protection
├── pages/
│   ├── login/                 # Login page
│   └── dashboard/             # JWT decode viewer
├── app.routes.ts
├── app.config.ts
└── app.component.ts
```
