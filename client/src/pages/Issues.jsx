import { useState, useEffect } from 'react';
import { api } from '../utils/api';

function Issues() {
  const [issues, setIssues] = useState([]);
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [issueForm, setIssueForm] = useState({
    memberId: '',
    bookId: '',
    days: 14
  });

  useEffect(() => {
    loadIssues();
    loadMembers();
    loadBooks();
  }, []);

  const loadIssues = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/issues?status=active');
      
      if (data.ok) {
        setIssues(data.data.items);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

  const loadMembers = async () => {
    try {
      const { data } = await api.get('/members');
      if (data.ok) {
        setMembers(data.data.items);
      }
    } catch (err) {
      console.error('Failed to load members');
    }
  };

  const loadBooks = async () => {
    try {
      const { data } = await api.get('/books');
      if (data.ok) {
        // Filter books with available copies > 0
        setBooks(data.data.items.filter(book => book.availableCopies > 0));
      }
    } catch (err) {
      console.error('Failed to load books');
    }
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    setError('');

    if (!issueForm.memberId || !issueForm.bookId) {
      setError('Please select both member and book');
      return;
    }

    try {
      const { data } = await api.post('/issues/issue', {
        memberId: issueForm.memberId,
        bookId: issueForm.bookId,
        days: parseInt(issueForm.days) || 14
      });
      
      if (data.ok) {
        setIssueForm({ memberId: '', bookId: '', days: 14 });
        loadIssues();
        loadBooks(); // Refresh to update available copies
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to issue book');
    }
  };

  const handleReturn = async (issueId) => {
    if (!window.confirm('Mark this book as returned?')) {
      return;
    }

    try {
      const { data } = await api.post('/issues/return', { issueId });
      
      if (data.ok) {
        loadIssues();
        loadBooks(); // Refresh to update available copies
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to return book');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="container">
      <h1>Book Issues</h1>
      
      {error && <div className="error">{error}</div>}

      <div className="card">
        <h2>Issue New Book</h2>
        <form onSubmit={handleIssue}>
          <div className="form-group">
            <label>Member *</label>
            <select
              value={issueForm.memberId}
              onChange={(e) => setIssueForm({ ...issueForm, memberId: e.target.value })}
              required
            >
              <option value="">Select a member</option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} {member.email ? `(${member.email})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Book *</label>
            <select
              value={issueForm.bookId}
              onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
              required
            >
              <option value="">Select a book</option>
              {books.map((book) => (
                <option key={book._id} value={book._id}>
                  {book.title} {book.author ? `by ${book.author}` : ''} (Available: {book.availableCopies})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Days (default: 14)</label>
            <input
              type="number"
              min="1"
              value={issueForm.days}
              onChange={(e) => setIssueForm({ ...issueForm, days: parseInt(e.target.value) || 14 })}
            />
          </div>
          <button type="submit" className="btn btn-primary">Issue Book</button>
        </form>
      </div>

      <div className="card">
        <h2>Active Issues</h2>
        
        {loading ? (
          <div>Loading...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Book</th>
                <th>Issued At</th>
                <th>Due At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>No active issues</td>
                </tr>
              ) : (
                issues.map((issue) => (
                  <tr key={issue._id}>
                    <td>{issue.member?.name || 'N/A'}</td>
                    <td>{issue.book?.title || 'N/A'}</td>
                    <td>{formatDate(issue.issuedAt)}</td>
                    <td>{formatDate(issue.dueAt)}</td>
                    <td>
                      <button
                        onClick={() => handleReturn(issue._id)}
                        className="btn btn-success"
                      >
                        Return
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

export default Issues;








