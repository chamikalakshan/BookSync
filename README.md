# 📚 Modern Book Management System

A full-stack book catalog management application built with **ASP.NET Core 9** (backend) and **Angular 19 + Angular Material** (frontend).

---

## ✨ Features

| Feature | Details |
|---|---|
| RESTful API | Full CRUD with consistent `ServiceResponse<T>` wrapper |
| Thread-Safe Store | `lock`-based in-memory list, pre-seeded with 5 books |
| Data Validation | Data Annotations (backend) + Reactive Form validators (frontend) |
| Sortable Table | Angular Material table with `MatSort` on all columns |
| Live Search | Client-side filtering by title, author, or ISBN |
| Add / Edit Modals | Angular Material Dialog with datepicker |
| Toast Notifications | `ngx-toastr` for all CRUD success/error messages |
| Loading Spinner | Global overlay via HTTP interceptor |
| Global Error Handler | HTTP interceptor extracts backend error messages |
| CORS | Strict policy: `http://localhost:4200` only |
| OpenAPI Spec | Available at `http://localhost:5030/openapi/v1.json` |

---

## 🛠 Prerequisites

| Tool | Version |
|---|---|
| .NET SDK | 9.x (`dotnet --version`) |
| Node.js | 18+ |
| Angular CLI | 19+ (`npm install -g @angular/cli`) |

---

## 🚀 Running the Application

### 1. Start the Backend API

```bash
cd BookApi
dotnet run --launch-profile http
```

The API will be available at: **`http://localhost:5030`**  
OpenAPI spec at: **`http://localhost:5030/openapi/v1.json`**

### 2. Start the Angular Frontend

```bash
cd book-app
npm install
ng serve
```

The app will be available at: **`http://localhost:4200`**

---

## 📁 Project Structure

```
Enhanzer Assignment/
├── BookApi/                    # ASP.NET Core 9 Web API
│   ├── Controllers/
│   │   └── BooksController.cs  # CRUD endpoints
│   ├── Models/
│   │   ├── Book.cs             # Model + Data Annotations
│   │   └── ServiceResponse.cs  # Generic response wrapper
│   ├── Services/
│   │   └── BookStore.cs        # Thread-safe in-memory store
│   └── Program.cs              # CORS, OpenAPI, middleware
│
└── book-app/                   # Angular 19 app
    └── src/app/
        ├── core/
        │   ├── interceptors/   # loading.interceptor, error.interceptor
        │   └── models/         # book.model.ts, service-response.model.ts
        ├── services/
        │   ├── book.service.ts     # BehaviorSubject state + HTTP
        │   └── loading.service.ts  # Request counter
        └── components/
            ├── book-list/      # Main dashboard (table + search)
            ├── book-modal/     # Add/Edit modal
            └── loading-spinner/# Overlay spinner
```

---

## 🔌 API Reference

**Base URL:** `http://localhost:5030/api`

All responses use the `ServiceResponse<T>` wrapper:
```json
{
  "success": true,
  "message": "Success",
  "data": { ... }
}
```

| Method | Endpoint | Description | Body | Response Codes |
|---|---|---|---|---|
| `GET` | `/books` | List all books | — | 200 |
| `GET` | `/books?search=&sortBy=title&desc=false` | Filtered & sorted list | — | 200 |
| `GET` | `/books/{id}` | Get single book | — | 200, 404 |
| `POST` | `/books` | Create a book | `Book` JSON | 201, 400 |
| `PUT` | `/books/{id}` | Update a book | `Book` JSON | 200, 400, 404 |
| `DELETE` | `/books/{id}` | Delete a book | — | 200, 404 |

### Book Model

```json
{
  "id": 1,
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "9780132350884",
  "publicationDate": "2008-08-01"
}
```

**Validation Rules:**
- `title` — Required, max 200 chars
- `author` — Required, max 100 chars
- `isbn` — Required, exactly 13 digits
- `publicationDate` — Required, ISO date `yyyy-MM-dd`

### Example Requests

```bash
# Get all books
curl http://localhost:5030/api/books

# Get filtered + sorted
curl "http://localhost:5030/api/books?search=clean&sortBy=title&desc=false"

# Create a book
curl -X POST http://localhost:5030/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Clean Architecture",
    "author": "Robert C. Martin",
    "isbn": "9780134494166",
    "publicationDate": "2017-09-12"
  }'

# Update a book
curl -X PUT http://localhost:5030/api/books/1 \
  -H "Content-Type: application/json" \
  -d '{ "title": "Updated Title", "author": "...", "isbn": "9780132350884", "publicationDate": "2008-08-01" }'

# Delete a book
curl -X DELETE http://localhost:5030/api/books/1
```

---

## 🏗 Architecture Decisions

- **No database** — Thread-safe static `List<Book>` with `lock()`, pre-seeded with 5 books
- **ServiceResponse<T>** — All API responses share a consistent `{ success, message, data }` shape
- **BehaviorSubject** — Angular service holds the canonical book list; updates propagate reactively without re-fetching
- **Functional Interceptors** — `loadingInterceptor` counts in-flight requests; `errorInterceptor` extracts backend error messages for toast display
- **Angular Material dialogs** — Used for both the Add/Edit modal and the delete confirmation, avoiding browser `confirm()` popups
