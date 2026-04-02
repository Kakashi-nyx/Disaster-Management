import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [activeTab, setActiveTab] = useState('official');
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleOfficialLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/auth/official-login', { code });
      if (res.data.success) {
        localStorage.setItem('token', res.data.data.token);
        localStorage.setItem('role', res.data.data.role);
        if (res.data.data.role === 'RescueLeader') navigate('/rescue');
        else if (res.data.data.role === 'ShelterManager') navigate('/shelter');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Official Code');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/auth/admin-login', { username, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.data.token);
        localStorage.setItem('role', res.data.data.role);
        navigate('/admin');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '450px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Secure Portal Access</h2>
        
        <div className="tabs-container">
          <div 
            className={`tab ${activeTab === 'official' ? 'active' : ''}`}
            onClick={() => setActiveTab('official')}
            style={{ flex: 1, textAlign: 'center' }}
          >
            Field Official
          </div>
          <div 
            className={`tab ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
            style={{ flex: 1, textAlign: 'center' }}
          >
            HQ Admin
          </div>
        </div>

        {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

        {activeTab === 'official' ? (
          <form onSubmit={handleOfficialLogin}>
            <div className="form-group">
              <label className="form-label">Mission or Facility Code</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Enter 6-char access code" 
                value={code} 
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Authenticating...' : 'Access Portal'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleAdminLogin}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Authenticating...' : 'Secure Login'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
