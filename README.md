# Express.js — Routes & Installation

This README describes how to install dependencies and configure routes for an Express.js app.

## Quick setup

1. Initialize project
```bash
npm init -y
```

2. Install runtime dependencies
```bash
npm install 
```

3. Install dev dependencies (optional)
```bash
npm install --save-dev nodemon
```

4. Add scripts to `package.json`
```json
{
    "scripts": {
        "start": "node src/index.js",
        "dev": "nodemon src/index.js"
    }
}
```

## Suggested project structure
```
.
├─ package.json
├─ .env
├─ controller
     ├─ authController.js
     ├─ notesController.js
├─ helper
     ├─ refreshExp.js
├─ middleware
     ├─ authTokens.js   #for request in notes
├─ routes
     ├─ authRotes.js
     ├─ notesRoutes.js
└─ index.js     
```
# url base
http://localhost:4000

## api for auth users
```
/* -------------------------
   AUTH endpoints
   /auth/register (optional)
   /auth/login
   /auth/refresh
   /auth/logout
   -------------------------*/
```

## api for notes
```
/* -------------------------
   NOTES endpoints (protegidos)
   GET /notes
   POST /notes
   PUT /notes/:id
   DELETE /notes/:id
   -------------------------*/
```

# example for api request in local
http://localhost:4000/auth/login

## Notes and best practices
- Use express.Router() to keep routes modular and testable.
- Keep business logic out of route handlers; delegate to services/controllers.
- Validate request data (use libraries like Joi or express-validator).
- Use environment variables for configuration (`.env` + dotenv).
- Protect sensitive endpoints and enable CORS as needed.
- Use versioned APIs (e.g., `/api/v1/users`) for future compatibility.

## Quick test with curl
```bash
# Start server
npm run dev

# List users
curl http://localhost:3000/users

# Create user
curl -X POST -H "Content-Type: application/json" -d '{"name":"Eve"}' http://localhost:3000/users
```