import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, MapPin, Users } from 'lucide-react';

const PublicPortal = () => {
  const [disasters, setDisasters] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);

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
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle color="var(--danger-color)" /> Recent Disasters
          </h3>
          {loading ? <p>Loading...</p> : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {disasters.length > 0 ? disasters.map((d, i) => (
                    <tr key={i}>
                      <td>{d.type}</td>
                      <td>{new Date(d.date).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge-${d.severity === 'High' ? 'red' : d.severity === 'Medium' ? 'orange' : 'green'}`}>
                          {d.severity}
                        </span>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="3">No active disasters reported. (API currently offline or empty)</td></tr>}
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
