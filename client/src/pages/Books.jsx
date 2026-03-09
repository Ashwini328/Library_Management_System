import { useState, useEffect } from 'react';
import { api } from '../utils/api';

function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    totalCopies: 1
  });

  useEffect(() => {
    loadBooks();
  }, [searchQuery]);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const query = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : '';
      const { data } = await api.get(`/books${query}`);
      
      if (data.ok) {
        setBooks(data.data.items);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const { data } = await api.post('/books', formData);
      
      if (data.ok) {
        setFormData({ title: '', author: '', isbn: '', totalCopies: 1 });
        loadBooks();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to create book');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return;
    }

    try {
      const { data } = await api.delete(`/books/${id}`);
      
      if (data.ok) {
        loadBooks();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to delete book');
    }
  };

  return (
    <div className="container">
      <h1>Books</h1>
      
      {error && <div className="error">{error}</div>}

      <div className="card">
        <h2>Add New Book</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="Book title"
            />
          </div>
          <div className="form-group">
            <label>Author</label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              placeholder="Author name"
            />
          </div>
          <div className="form-group">
            <label>ISBN</label>
            <input
              type="text"
              value={formData.isbn}
              onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
              placeholder="ISBN number"
            />
          </div>
          <div className="form-group">
            <label>Total Copies</label>
            <input
              type="number"
              min="1"
              value={formData.totalCopies}
              onChange={(e) => setFormData({ ...formData, totalCopies: parseInt(e.target.value) || 1 })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Add Book</button>
        </form>
      </div>

      <div className="card">
        <h2>Book List</h2>
        <input
          type="text"
          placeholder="Search by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ marginBottom: '20px' }}
        />
        
        {loading ? (
          <div>Loading...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Total Copies</th>
                <th>Available</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>No books found</td>
                </tr>
              ) : (
                books.map((book) => (
                  <tr key={book._id}>
                    <td>{book.title}</td>
                    <td>{book.author || '-'}</td>
                    <td>{book.isbn || '-'}</td>
                    <td>{book.totalCopies}</td>
                    <td>{book.availableCopies}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(book._id)}
                        className="btn btn-danger"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Books;








