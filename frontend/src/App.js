
import { useState, useEffect, useCallback } from "react";
import './App.css';

const API_URL = "http://127.0.0.1:5000/books";

function SearchBar({ setTitle, setAuthor, setIsbn, setPublishedDate }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  function handleSearch() {
    fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5`)
      .then((res) => res.json())
      .then((data) => setResults(data.docs || []))
      .catch((err) => console.error("Search failed:", err));
  }

  return (
    <div className="search-box">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Find on Open Library..."
      />
      <button className="submit-btn" onClick={handleSearch}>
        Search
      </button>

      <ul className="search-results">
        {results.map((book, i) => (
          <li key={i} onClick={() => {
            setTitle(book.title || "");
            setAuthor(book.author_name?.[0] || "");
            setIsbn(book.isbn?.[0] || "");
            setPublishedDate(book.first_publish_year?.toString() || "");
          }} style={{ cursor: "pointer", borderBottom: "1px solid #ddd", padding: "10px" }}>
            <strong>{book.title}</strong> (Click to Fill Form)
          </li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [publishedDate, setPublishedDate] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [collectionError, setCollectionError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchbooks = useCallback(async () => {
    try {
      const res = await fetch(API_URL);

      if (!res.ok) throw new Error("Unable to load books.");

      setBooks(await res.json());
      setCollectionError("");
    } catch {
      setCollectionError("Unable to load books. Check the Flask server.");
    }
  }, []);

  useEffect(() => {
    fetchbooks();
  }, [fetchbooks]);

  function resetForm() {
    setTitle("");
    setAuthor("");
    setIsbn("");
    setPublishedDate("");
    setEditingId(null);
    setError("");
  }

  function handleEdit(book) {
    setEditingId(book.id);
    setTitle(book.title || "");
    setAuthor(book.author || "");
    setIsbn(String(book.isbn ?? ""));
    setPublishedDate(String(book.published_date ?? ""));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim() || !author.trim()) {
      setError("Title and author are required.");
      return;
    }

    setSaving(true);
    setError("");

    const isEditing = editingId !== null;
    const url = isEditing ? `${API_URL}/${editingId}` : API_URL;

    try {
      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          isbn: isbn.trim(),
          published_date: publishedDate.trim()
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Unable to save book.");
      }

      resetForm();
      await fetchbooks();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(bookId) {
    try {
      const res = await fetch(`${API_URL}/${bookId}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Unable to delete book.");

      if (editingId === bookId) resetForm();

      await fetchbooks();
    } catch (err) {
      setCollectionError(err.message);
    }
  }

  return (
    <div className="dashboard-grid">
      <div className="manual-entry-box">
        <form onSubmit={handleSubmit}>
          <h2>
            {editingId !== null ? "Edit Book" : "Add Manually"}
          </h2>

          <input placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={saving} />

          <input placeholder="Author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            disabled={saving} />

          <input placeholder="ISBN"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            disabled={saving} />

          <input placeholder="Published Date"
            value={publishedDate}
            onChange={(e) => setPublishedDate(e.target.value)}
            disabled={saving} />

          {error && <p role="alert">{error}</p>}

          <button className="addBook-Btn"
            type="submit" disabled={saving}>
            {saving ? "Saving..." :
              editingId !== null ? "Save Changes" : "Add Book"}
          </button>

          {editingId !== null && (
            <button className="delete-btn"
              type="button"
              onClick={resetForm}
              disabled={saving}
              style={{ marginTop: "10px" }}>
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="main-content">
        {editingId === null && !saving && (
          <div className="search-section">
            <SearchBar
              setTitle={setTitle}
              setAuthor={setAuthor}
              setIsbn={setIsbn}
              setPublishedDate={setPublishedDate}
            />
          </div>
        )}

        <div className="collection-section">
          <h2>Your Collection</h2>

          {collectionError && (
            <p role="alert">{collectionError}</p>
          )}

          <ul>
            {books.map((b) => (
              <li key={b.id}>
                <span>
                  <strong>{b.title}</strong> by {b.author}
                </span>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="submit-btn"
                    onClick={() => handleEdit(b)}
                    disabled={saving}>
                    Edit
                  </button>

                  <button className="delete-btn"
                    onClick={() => handleDelete(b.id)}
                    disabled={saving}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
