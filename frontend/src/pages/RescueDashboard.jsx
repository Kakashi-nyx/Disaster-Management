import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Package } from 'lucide-react';

const RescueDashboard = () => {
  const [missionInfo, setMissionInfo] = useState(null);
  const [victimData, setVictimData] = useState({ name: '', age: '', gender: '', injury: '', status: 'Pending' });
  const [resourceId, setResourceId] = useState('');
  const [disasterId, setDisasterId] = useState('');
  const [missingReports, setMissingReports] = useState([]);

  useEffect(() => {
    const fetchMission = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/rescue/mission', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setMissionInfo(res.data.data);
          setDisasterId(res.data.data.disaster_id);
          fetchMissingReports(token);
        }
      } catch (err) {
        console.error('Failed to load mission details');
      }
    };
    fetchMission();
  }, []);

  const fetchMissingReports = async (token) => {
      try {
          const res = await axios.get('http://localhost:5000/api/rescue/missing-reports', {
              headers: { Authorization: `Bearer ${token}` }
          });
          if(res.data.success) setMissingReports(res.data.data);
      } catch (err) {}
  };

  const handleLogVictim = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/rescue/victim', victimData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        alert(`Victim logged successfully. ID: ${res.data.data.victim_id}`);
        setVictimData({ name: '', age: '', gender: '', injury: '', status: 'Pending' });
      }
    } catch (err) {
      alert('Failed to log victim');
    }
  };

  const handleUtilizeResource = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/rescue/resource/utilize', 
        { resource_id: resourceId, disaster_id: disasterId }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        alert('Resource log updated.');
        setResourceId('');
      }
    } catch (err) {
      alert('Failed to update resource log');
    }
  };

  const handleMarkFound = async (id) => {
      if(!window.confirm('Mark this missing person as safely found?')) return;
      try {
          const token = localStorage.getItem('token');
          await axios.patch(`http://localhost:5000/api/rescue/missing-reports/${id}/found`, {}, {
              headers: { Authorization: `Bearer ${token}` }
          });
          fetchMissingReports(token);
      } catch (err) {
          alert('Failed to update status.');
      }
  };

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h2>Field Operations Base</h2>
          {missionInfo ? (
            <p>Active deployment at: <strong>{missionInfo.location_name}, {missionInfo.district}</strong></p>
          ) : <p>Loading mission datalink...</p>}
        </div>
      </div>

      <div className="grid-2">
        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><UserPlus size={20} color="var(--primary-color)" /> Log Victim Encounter</h3>
          <form onSubmit={handleLogVictim}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-input" required value={victimData.name} onChange={(e) => setVictimData({...victimData, name: e.target.value})} />
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input type="number" className="form-input" required value={victimData.age} onChange={(e) => setVictimData({...victimData, age: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <input type="text" className="form-input" required value={victimData.gender} onChange={(e) => setVictimData({...victimData, gender: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Injury / Condition</label>
              <input type="text" className="form-input" required value={victimData.injury} onChange={(e) => setVictimData({...victimData, injury: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Report</button>
          </form>
        </div>

        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Package size={20} color="var(--secondary-color)" /> Resource Requisition</h3>
          <form onSubmit={handleUtilizeResource}>
            <div className="form-group">
              <label className="form-label">Resource ID Used</label>
              <input type="number" className="form-input" required value={resourceId} onChange={(e) => setResourceId(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>Log Usage</button>
          </form>
        </div>
      </div>

      {missingReports.length > 0 && (
          <div className="glass-card" style={{marginTop: '2rem'}}>
             <h3 style={{color: 'var(--danger-color)'}}>Active Missing Citizen Directives</h3>
             <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>Reports filed securely from the Public Tracker interface mapping your specific Disaster command zone.</p>
             <div className="table-container" style={{marginTop: '1rem'}}>
                 <table className="table">
                     <thead>
                         <tr><th>Target Missing Citizen</th><th>Filed By</th><th>Last Protocol Location</th><th>Directive Status</th></tr>
                     </thead>
                     <tbody>
                         {missingReports.map(m => (
                             <tr key={m.report_id} style={{opacity: m.status === 'Found' ? 0.6 : 1}}>
                                 <td>
                                     <strong>{m.victim_name}</strong> {m.victim_age && <small>({m.victim_age}y/o)</small>}
                                     <br/><small>{m.victim_gender}</small>
                                 </td>
                                 <td>{m.reporter_name}<br/><small>{m.reporter_contact}</small></td>
                                 <td>{m.last_known_location}</td>
                                 <td>
                                     {m.status === 'Found' ? (
                                         <span className="badge badge-green">Secured / Found</span>
                                     ) : (
                                         <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                                             <span className="badge badge-red">{m.status}</span>
                                             <button className="btn btn-primary" style={{padding: '0.3rem 0.6rem'}} onClick={() => handleMarkFound(m.report_id)}>
                                                 Tick Found
                                             </button>
                                         </div>
                                     )}
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                 </table>
             </div>
          </div>
      )}
    </div>
  );
};

export default RescueDashboard;
