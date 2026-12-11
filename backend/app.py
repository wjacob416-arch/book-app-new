from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
# Allow your React app to talk to this backend
CORS(app)

def get_db():
    conn = sqlite3.connect('books.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            published_date DATE,
            isbn TEXT UNIQUE
        )
    """)
    conn.commit()
    conn.close()

init_db()

@app.route("/books", methods=["GET"])
def get_books():
    conn = get_db()
    books = conn.execute("SELECT * FROM books").fetchall()
    conn.close()
    return jsonify([dict(book) for book in books])


@app.route("/books", methods=["POST"])
def add_books():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Expected a JSON object"}), 400

    title = data.get("title")
    author = data.get("author")

    if not isinstance(title, str) or not title.strip():
        return jsonify({"error": "Title is required"}), 400

    if not isinstance(author, str) or not author.strip():
        return jsonify({"error": "Author is required"}), 400

    isbn = data.get("isbn")
    published_date = data.get("published_date")

    if any(value is not None and not isinstance(value, str)
           for value in (isbn, published_date)):
        return jsonify({"error": "Invalid field type"}), 400

    conn = get_db()

    try:
        conn.execute(
            """INSERT INTO books
               (title, author, published_date, isbn)
               VALUES (?, ?, ?, ?)""",
            (
                title.strip(),
                author.strip(),
                (published_date or "").strip() or None,
                (isbn or "").strip() or None
            )
        )

        conn.commit()
        return jsonify({"status": "success"}), 201

    except sqlite3.IntegrityError:
        conn.rollback()
        return jsonify({"error": "Duplicate ISBN"}), 409

    except sqlite3.Error:
        conn.rollback()
        return jsonify({"error": "Unable to add book"}), 500

    finally:
        conn.close()
@app.route("/books/<int:id>", methods=["DELETE"])
def delete_book(id):
    conn = get_db()
    book = conn.execute("SELECT * FROM books WHERE id = ?", (id,)).fetchone()
    if not book:
        conn.close()
        return jsonify({"error": "Book not found"}), 404
    conn.execute("DELETE FROM books WHERE id = ?", (id,))
    conn.commit()
    conn.close()
    return jsonify({"status": "deleted"}), 200

@app.route("/books/<int:id>", methods=["PUT"])
def update_book(id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Expected a JSON object"}), 400

    title = data.get("title")
    author = data.get("author")

    if not isinstance(title, str) or not title.strip():
        return jsonify({"error": "Title is required"}), 400

    if not isinstance(author, str) or not author.strip():
        return jsonify({"error": "Author is required"}), 400

    isbn = data.get("isbn")
    published_date = data.get("published_date")

    if any(value is not None and not isinstance(value, str)
           for value in (isbn, published_date)):
        return jsonify({"error": "Invalid field type"}), 400

    conn = get_db()

    try:
        result = conn.execute(
            """UPDATE books
               SET title = ?, author = ?,
                   published_date = ?, isbn = ?
               WHERE id = ?""",
            (
                title.strip(),
                author.strip(),
                (published_date or "").strip() or None,
                (isbn or "").strip() or None,
                id
            )
        )

        if result.rowcount == 0:
            return jsonify({"error": "Book not found"}), 404

        conn.commit()
        return jsonify({"status": "updated"}), 200

    except sqlite3.IntegrityError:
        conn.rollback()
        return jsonify({"error": "Duplicate ISBN"}), 409

    except sqlite3.Error:
        conn.rollback()
        return jsonify({"error": "Unable to update book"}), 500

    finally:
        conn.close()



if __name__ == "__main__":
    app.run(debug=True, port=5000)