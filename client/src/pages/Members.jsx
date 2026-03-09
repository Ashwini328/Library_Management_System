import { useState, useEffect } from 'react';
import { api } from '../utils/api';

function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    loadMembers();
  }, [searchQuery]);

  const loadMembers = async () => {
    try {
      setLoading(true);
      const query = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : '';
      const { data } = await api.get(`/members${query}`);
      
      if (data.ok) {
        setMembers(data.data.items);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const { data } = await api.post('/members', formData);
      
      if (data.ok) {
        setFormData({ name: '', email: '', phone: '' });
        loadMembers();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to create member');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this member?')) {
      return;
    }

    try {
      const { data } = await api.delete(`/members/${id}`);
      
      if (data.ok) {
        loadMembers();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to delete member');
    }
  };

  return (
    <div className="container">
      <h1>Members</h1>
      
      {error && <div className="error">{error}</div>}

      <div className="card">
        <h2>Add New Member</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="Member name"
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="member@example.com"
            />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Phone number"
            />
          </div>
          <button type="submit" className="btn btn-primary">Add Member</button>
        </form>
      </div>

      <div className="card">
        <h2>Member List</h2>
        <input
          type="text"
          placeholder="Search by name..."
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
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>No members found</td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member._id}>
                    <td>{member.name}</td>
                    <td>{member.email || '-'}</td>
                    <td>{member.phone || '-'}</td>
                    <td>{member.active ? 'Yes' : 'No'}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(member._id)}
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

export default Members;








