# Campus Bazaar

## Overview

A full-stack student campus marketplace web application. Students can list items to sell/rent/offer as services, browse listings, message sellers directly, and save items to a wishlist.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/campus-bazaar)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (bcryptjs for passwords, jsonwebtoken for tokens)
- **File uploads**: Multer (stored in /uploads, served at /api/uploads/)
- **State management**: Zustand (auth store)
- **Validation**: Zod, drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- Register/Login with email & password
- Browse listings with search, category, and type filters
- Create listings with multi-image upload (up to 5 images)
- Listing detail page with image gallery and "Message Seller" button
- Discord-style messaging: sidebar with conversations, real-time polling, correct buyer/seller display
- Wishlist (save/unsave listings)
- My Listings page (manage your own listings)
- Responsive design with pink/rose theme

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/       # Express API server (auth, listings, conversations, wishlist)
│   └── campus-bazaar/    # React+Vite frontend
├── lib/
│   ├── api-spec/         # OpenAPI spec + Orval codegen config
│   ├── api-client-react/ # Generated React Query hooks (with auth token injection)
│   ├── api-zod/          # Generated Zod schemas
│   └── db/               # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── users.ts
│           ├── listings.ts
│           └── conversations.ts (+ messages, wishlist)
```

## API Endpoints

- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `GET /api/listings` - List all (search, category, type filters)
- `POST /api/listings` - Create (multipart/form-data with images)
- `GET /api/listings/:id` - Get one
- `PUT /api/listings/:id` - Update
- `DELETE /api/listings/:id` - Delete
- `POST /api/listings/:id/start-conversation` - Start/get chat with seller
- `GET /api/conversations` - Get all user conversations
- `GET /api/conversations/:id/messages` - Get messages
- `POST /api/conversations/:id/messages` - Send message
- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist/:listingId` - Add to wishlist
- `DELETE /api/wishlist/:listingId` - Remove from wishlist
- `GET /api/uploads/:filename` - Serve uploaded images

## Auth

JWT token stored in localStorage as `campus_bazaar_token`. The custom fetch client auto-injects `Authorization: Bearer <token>` header on all API requests.

## Demo Users

- `ksr@campus.edu` / password123 (seller: Ksr from Delhi University)
- `alex@campus.edu` / password123 (buyer: Alex Kumar from IIT Delhi)
