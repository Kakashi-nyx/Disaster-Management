import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Shield, Home, LogIn } from 'lucide-react';

// Pages
import PublicPortal from './pages/PublicPortal';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import RescueDashboard from './pages/RescueDashboard';
import ShelterDashboard from './pages/ShelterDashboard';
import DisasterDetail from './pages/DisasterDetail';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Shield size={24} />
        Disaster Sync
      </Link>
      <div className="nav-links">
        <Link to="/" className="nav-link"><Home size={18} /> Public</Link>
        {!token ? (
          <Link to="/login" className="btn btn-primary">
            <LogIn size={18} /> Official Login
          </Link>
        ) : (
          <>
            {role === 'Admin' && <Link to="/admin" className="nav-link">Admin Dashboard</Link>}
            {role === 'RescueLeader' && <Link to="/rescue" className="nav-link">Rescue Dashboard</Link>}
            {role === 'ShelterManager' && <Link to="/shelter" className="nav-link">Shelter Dashboard</Link>}
            <button onClick={handleLogout} className="btn btn-secondary" style={{ marginLeft: '1rem' }}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<PublicPortal />} />
            <Route path="/disaster/:id" element={<DisasterDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/rescue" element={<RescueDashboard />} />
            <Route path="/shelter" element={<ShelterDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
