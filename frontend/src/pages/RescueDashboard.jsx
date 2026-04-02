import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Package } from 'lucide-react';

const RescueDashboard = () => {
  const [missionInfo, setMissionInfo] = useState(null);
  const [victimData, setVictimData] = useState({ name: '', age: '', gender: '', injury: '', status: 'Pending' });
  const [resourceId, setResourceId] = useState('');
  const [disasterId, setDisasterId] = useState('');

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
        }
      } catch (err) {
        console.error('Failed to load mission details');
      }
    };
    fetchMission();
  }, []);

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
    </div>
  );
};

export default RescueDashboard;
