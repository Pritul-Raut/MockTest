# API Documentation & Guide

This document explains the API structure of the Online Test Platform and how to safely extend it with new routes.

## Existing API Structure

The `src/app/api` directory is divided into domain-specific folders:
- `/api/auth/login` - Secure admin login yielding a JWT cookie.
- `/api/admin/*` - Protected APIs for creating/managing tests and submissions.
- `/api/external/*` - Public integration APIs for third-party websites to activate tests and register users securely.
- `/api/test/[testId]/*` - User-facing APIs for viewing, submitting, and grading test data.

## Adding a New API Endpoint

When extending the platform, ensure you follow these standards to maintain security and consistency:

### 1. File Naming
Next.js App Router uses folder-based routing. To create an endpoint at `/api/feature`, create the file `src/app/api/feature/route.ts`.

### 2. Basic Skeleton
Always ensure you export a standard uppercase HTTP method (e.g., `GET`, `POST`, `PUT`).

```typescript
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
// Import necessary models

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json();
        
        // ... logic ...
        
        return NextResponse.json({ success: true, data: {} }, { status: 200 });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
```

### 3. Database Connection
Always call `await connectDB()` at the very top of your routing function to ensure the singleton MongoDB connection is hydrated before querying Mongoose models.

### 4. Admin API Protection
If creating an API just for Admin capabilities (inside `/api/admin/`), no manual verification function is needed in the route itself! 
**Why?** The Edge middleware `src/proxy.ts` automatically intercepts all requests to `/admin/*` and guarantees that the request only passes if there is a valid `jose` JWT cookie proving the user is an `admin`.
(Note: older APIs mapping to `/api/admin/tests/route.ts` may check `x-admin-key`, but going forward, rely on the JWT proxy protection or migrate them).

### 5. User API Protection
For standard test-taking endpoints, use Next.js headers or the `UserTestAccess` validation.
```typescript
const userId = req.headers.get('x-user-id');
if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
```

### 6. Error Handling
Always wrap primary logic blocks in `try/catch`. For validation failures, return `status: 400`. For not found, return `status: 404`. Any exceptions should be caught and return a safe `status: 500` error without exposing internal schemas.
