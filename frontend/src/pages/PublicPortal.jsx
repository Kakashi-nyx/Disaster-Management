import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, MapPin, Users } from 'lucide-react';

const PublicPortal = () => {
  const [disasters, setDisasters] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Active');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [disastersRes, sheltersRes] = await Promise.all([
          axios.get('http://localhost:5000/api/public/disasters').catch(() => ({ data: { data: [] } })),
          axios.get('http://localhost:5000/api/public/shelters').catch(() => ({ data: { data: [] } }))
        ]);
        setDisasters(disastersRes.data.data || []);
        setShelters(sheltersRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h2>Active Crisis Tracker</h2>
          <p>Real-time updates on disasters and active recovery shelters.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="glass-card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <AlertTriangle color="var(--danger-color)" /> Security Protocols
            </h3>
            <div style={{display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.3)', padding: '0.25rem', borderRadius: 'var(--radius-md)'}}>
                <button 
                  className="btn" 
                  style={{padding: '0.3rem 0.6rem', fontSize: '0.75rem', background: activeTab === 'Active' ? 'var(--primary-color)' : 'transparent', color: activeTab === 'Active' ? 'white' : 'var(--text-secondary)', border: 'none'}}
                  onClick={() => setActiveTab('Active')}
                >Active</button>
                <button 
                  className="btn" 
                  style={{padding: '0.3rem 0.6rem', fontSize: '0.75rem', background: activeTab === 'Historical' ? 'var(--surface-color-light)' : 'transparent', color: activeTab === 'Historical' ? 'white' : 'var(--text-secondary)', border: 'none'}}
                  onClick={() => setActiveTab('Historical')}
                >Historical</button>
            </div>
          </div>

          {loading ? <p>Loading...</p> : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Protocol</th>
                    <th>Date</th>
                    <th>Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {disasters.filter(d => activeTab === 'Active' ? d.severity !== 'Resolved' : d.severity === 'Resolved').length > 0 ? 
                    disasters.filter(d => activeTab === 'Active' ? d.severity !== 'Resolved' : d.severity === 'Resolved').map((d, i) => (
                    <tr key={i} style={{cursor: 'pointer'}} onClick={() => window.location.href = `/disaster/${d.disaster_id}`}>
                      <td style={{fontWeight: '500', color: 'var(--text-primary)'}}>{d.type}</td>
                      <td>{new Date(d.date).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge-${d.severity === 'High' ? 'red' : d.severity === 'Medium' ? 'orange' : d.severity === 'Critical' ? 'red' : 'green'}`}>
                          {d.severity}
                        </span>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="3">No {activeTab.toLowerCase()} protocols logged in the system.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin color="var(--secondary-color)" /> Open Shelters
          </h3>
          {loading ? <p>Loading...</p> : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Available Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  {shelters.length > 0 ? shelters.map((s, i) => (
                    <tr key={i}>
                      <td>{s.name}</td>
                      <td>{s.location}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 'bold' }}>
                           <Users size={16} /> {s.capacity}
                        </span>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="3">No shelters currently open.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicPortal;
