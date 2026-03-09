import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState({
    members: 0,
    issuedActive: 0,
    returnedCount: 0,
    availableBooks: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/issues/stats');
      
      if (data.ok) {
        setStats(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (error) {
    return <div className="container error">{error}</div>;
  }

  return (
    <div className="container">
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.members}</div>
          <div className="stat-label">Total Members</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.issuedActive}</div>
          <div className="stat-label">Issued (Active)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.returnedCount}</div>
          <div className="stat-label">Returned (All-time)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.availableBooks}</div>
          <div className="stat-label">Available Copies</div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;








