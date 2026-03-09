import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

function Layout({ children }) {
  const { email, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <h1 className="nav-title">Library Management System</h1>
          <div className="nav-links">
            <Link to="/" className={isActive('/') ? 'active' : ''}>
              Dashboard
            </Link>
            <Link to="/members" className={isActive('/members') ? 'active' : ''}>
              Members
            </Link>
            <Link to="/books" className={isActive('/books') ? 'active' : ''}>
              Books
            </Link>
            <Link to="/issues" className={isActive('/issues') ? 'active' : ''}>
              Issues
            </Link>
          </div>
          <div className="nav-user">
            <span>{email}</span>
            <button onClick={logout} className="btn btn-danger" style={{ marginLeft: '10px' }}>
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default Layout;








