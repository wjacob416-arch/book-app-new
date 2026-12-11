
# Book Tracker App

A full-stack web application for managing a personal
book collection with complete CRUD functionality
and Open Library API integration.

## Tech Stack

- Frontend: React, CSS
- Backend: Python, Flask
- Database: SQLite
- External API: Open Library Search API

## Features

- Search for books using the Open Library API.
- Automatically populate book details from search results.
- Manually add books to a personal collection.
- View saved books.
- Edit titles, authors, ISBNs, and publication dates.
- Delete books from the collection.
- Prevent duplicate ISBN records.
- Validate required fields and display API errors.
- Persist collection changes in SQLite.

## Project Structure

    book-app/
    ├── backend/
    │   └── app.py
    ├── frontend/
    │   └── src/
    │       ├── App.js
    │       └── App.css
    └── README.md

## Getting Started

### Prerequisites

- Python 3
- Node.js and npm

### Backend Setup

    cd backend
    python -m pip install flask flask-cors
    python app.py

Backend: http://127.0.0.1:5000

### Frontend Setup

    cd frontend
    npm install
    npm start

Frontend: http://localhost:3000

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /books | Retrieve all books |
| POST | /books | Create a book |
| PUT | /books/<id> | Update a book |
| DELETE | /books/<id> | Delete a book |

## HTTP Status Codes

- 200: Successful request
- 201: Book created
- 400: Invalid input
- 404: Book not found
- 409: Duplicate ISBN conflict
- 500: Internal server error

## Database Schema

    CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        published_date DATE,
        isbn TEXT UNIQUE
    );

Parameterized SQL queries are used for database
operations.

## Testing

### December 10, 2026

Manual browser testing verified all four CRUD
operations and persistence after page refresh.

Automated Flask API testing using an isolated
temporary SQLite database: 10/10 checks passed.

| Test | Result |
|------|--------|
| Create book | PASS |
| Duplicate ISBN | PASS |
| Missing title | PASS |
| No duplicate records | PASS |
| Update book | PASS |
| Update persists | PASS |
| Create second book | PASS |
| Conflicting update | PASS |
| Delete book | PASS |
| Missing record | PASS |

## Author

Jacob Williams

GitHub: https://github.com/wjacob416-arch
