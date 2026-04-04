import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Users, Box, Home, PlusCircle, CheckCircle, Search, AlertOctagon, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  const headers = { Authorization: `Bearer ${token}` };

  // Explorer Data Models
  const [activeDisasters, setActiveDisasters] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [teams, setTeams] = useState([]);
  const [resources, setResources] = useState([]);
  
  // Search and Filter states
  const [teamSearch, setTeamSearch] = useState('');
  const [shelterFilter, setShelterFilter] = useState('all');
  const [disasterFilter, setDisasterFilter] = useState('active');

  // Initialization Form State
  const [initForm, setInitForm] = useState({
    type: '',
    date: new Date().toISOString().split('T')[0],
    severity: 'Medium',
    description: '',
    location_name: '',
    district: '',
  });
  
  const [stagedDeployments, setStagedDeployments] = useState([]);
  
  const [shelterForm, setShelterForm] = useState({ shelter_name: '', capacity: '', location: '' });
  const [editShelterId, setEditShelterId] = useState(null);
  const [editCapacityVal, setEditCapacityVal] = useState('');
  
  const [resourceForm, setResourceForm] = useState({ resource_name: '', type: 'Supplies', quantity: 0 });
  const [teamForm, setTeamForm] = useState({ team_name: '', leader: '', contact: '', specialization: '', total_members: 10 });
  const [restockAmts, setRestockAmts] = useState({});

  useEffect(() => {
    fetchStats();
    if (activeTab === 'overview') fetchDisastersAndTeams();
    if (activeTab === 'shelters') fetchShelters();
    if (activeTab === 'teams') fetchTeams();
    if (activeTab === 'resources') fetchResources();
  }, [activeTab, disasterFilter]);

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/dashboard/stats', { headers });
      setStats(res.data.data);
    } catch (err) { }
  };

  const fetchDisastersAndTeams = async () => {
    try {
      const [disRes, teamRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/admin/disasters?status=${disasterFilter}`, { headers }),
        axios.get('http://localhost:5000/api/admin/teams', { headers })
      ]);
      setActiveDisasters(disRes.data.data);
      setTeams(teamRes.data.data);
    } catch (err) { }
  };

  const fetchShelters = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/shelters', { headers });
      setShelters(res.data.data);
    } catch (err) { }
  };

  const fetchTeams = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/teams', { headers });
      setTeams(res.data.data);
    } catch (err) { }
  };

  const fetchResources = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/resources', { headers });
      setResources(res.data.data);
    } catch (err) { }
  };

  const handleInitialize = async (e) => {
    e.preventDefault();
    if (stagedDeployments.length === 0) return alert('Select at least one Rescue Team to deploy.');
    setLoading(true);

    try {
      const payload = { ...initForm, deployments: stagedDeployments };
      const res = await axios.post('http://localhost:5000/api/admin/disaster/initialize', payload, { headers });
      if (res.data.success) {
        alert('Disaster initialized successfully!');
        setInitForm({ type: '', date: new Date().toISOString().split('T')[0], severity: 'Medium', description: '', location_name: '', district: '' });
        setStagedDeployments([]);
        fetchStats();
        fetchDisastersAndTeams();
        
        let codesStr = 'Distribute these specific Mission Codes to the teams so they can log into the Field Portal:\n\n';
        res.data.data.dispatches.forEach(d => {
            codesStr += `${d.team_name}: ${d.mission_code}\n`;
        });
        alert(codesStr);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error executing initialization.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSquad = (e) => {
      const team_id = parseInt(e.target.value);
      if (!team_id) return;
      const team = teams.find(t => t.team_id === team_id);
      if(!team || stagedDeployments.some(d => d.team_id === team_id)) {
          e.target.value = "";
          return;
      }
      setStagedDeployments([...stagedDeployments, { 
          team_id, 
          team_name: team.team_name, 
          specialization: team.specialization,
          members: Math.min(10, team.available_members),
          max_members: team.available_members
      }]);
      e.target.value = "";
  };

  const handleUpdateStagedMembers = (team_id, membersVal) => {
      setStagedDeployments(prev => prev.map(d => {
          if(d.team_id === team_id) return { ...d, members: Math.max(1, Math.min(d.max_members, parseInt(membersVal) || 1)) };
          return d;
      }));
  };

  const handleRemoveStaged = (team_id) => {
      setStagedDeployments(prev => prev.filter(d => d.team_id !== team_id));
  };

  const resolveDisaster = async (id) => {
    if (!window.confirm('Resolving this disaster will revoke all active clearances for rescue teams in this zone. Proceed?')) return;
    try {
      await axios.patch(`http://localhost:5000/api/admin/disaster/${id}/resolve`, {}, { headers });
      fetchStats();
      fetchDisastersAndTeams();
      alert('Disaster resolved. It has been moved to history and team codes invalidated.');
    } catch (err) { alert('Failed to resolve.'); }
  };
  
  const handleCreateShelter = async (e) => {
      e.preventDefault();
      try {
          const res = await axios.post('http://localhost:5000/api/admin/shelter', shelterForm, { headers });
          if(res.data.success) {
              alert(`Shelter created securely. Facility Manager Code: ${res.data.data.facility_code}`);
              setShelterForm({ shelter_name: '', capacity: '', location: '' });
              fetchShelters();
          }
      } catch(err) { alert('Failed to create shelter'); }
  };

  const handleEditShelterSave = async (id) => {
      try {
          await axios.patch(`http://localhost:5000/api/admin/shelter/${id}`, { capacity: parseInt(editCapacityVal) }, { headers });
          setEditShelterId(null);
          fetchShelters();
          fetchStats();
      } catch(err) { alert('Failed to update capacity'); }
  };

  const handleCreateResource = async (e) => {
      e.preventDefault();
      try {
          const res = await axios.post('http://localhost:5000/api/admin/resource', resourceForm, { headers });
          if(res.data.success) {
              alert('Resource type logged into global inventory.');
              setResourceForm({ resource_name: '', type: 'Supplies', quantity: 0 });
              fetchResources();
          }
      } catch(err) { alert('Failed to log resource'); }
  };

  const handleRestock = async (id, currentQty) => {
      const added = parseInt(restockAmts[id] || 0);
      if(added <= 0) return;
      try {
          await axios.patch(`http://localhost:5000/api/admin/resource/${id}`, { quantity: currentQty + added }, { headers });
          setRestockAmts({...restockAmts, [id]: ''});
          fetchResources();
      } catch(err) { alert('Failed to update inventory'); }
  };

  const handleRevokeTeam = async (team_id) => {
      if(!window.confirm('Revoke all clearances for this team? They will be locked out of the Field Portal immediately.')) return;
      try {
          await axios.delete(`http://localhost:5000/api/admin/team/${team_id}/revoke`, { headers });
          fetchTeams();
          fetchStats();
      } catch(err) { alert('Failed to revoke team.'); }
  };

  const handleCreateTeam = async (e) => {
      e.preventDefault();
      try {
          const res = await axios.post('http://localhost:5000/api/admin/team', teamForm, { headers });
          if(res.data.success) {
              alert('Rescue Team registered successfully in the roster!');
              setTeamForm({ team_name: '', leader: '', contact: '', specialization: '', total_members: 10 });
              fetchTeams();
          }
      } catch (err) { alert('Failed to register team.'); }
  };

  const handleDeleteTeam = async (id) => {
      if(!window.confirm('Are you absolutely sure you want to permanently delete this team from the Roster?')) return;
      try {
          await axios.delete(`http://localhost:5000/api/admin/team/${id}`, { headers });
          fetchTeams();
      } catch(err) { alert(err.response?.data?.message || 'Failed to delete team.'); }
  };

  const filteredTeams = teams.filter(t => 
      t.team_name.toLowerCase().includes(teamSearch.toLowerCase()) || 
      t.specialization.toLowerCase().includes(teamSearch.toLowerCase())
  );
  
  const filteredShelters = shelters.filter(s => {
      if(shelterFilter === 'critical') return s.capacity === 0;
      return true;
  });

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h2>HQ Control Center</h2>
          <p>Global perspective on resource distribution, active catastrophes, and field squads.</p>
        </div>
      </div>

      <div className="tabs-container">
        <div className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          Live Overview
        </div>
        <div className={`tab ${activeTab === 'shelters' ? 'active' : ''}`} onClick={() => setActiveTab('shelters')}>
          Shelter Management
        </div>
        <div className={`tab ${activeTab === 'teams' ? 'active' : ''}`} onClick={() => setActiveTab('teams')}>
          Rescue Operations
        </div>
        <div className={`tab ${activeTab === 'resources' ? 'active' : ''}`} onClick={() => setActiveTab('resources')}>
          Logistics HQ
        </div>
      </div>

      {/* DASHBOARD WIDGETS (Visible on all tabs) */}
      {stats && (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Activity size={32} color="var(--danger-color)" />
            <div>
              <h3 style={{ margin: 0 }}>{stats.active_disasters}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Active Disasters</p>
            </div>
          </div>
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Users size={32} color="var(--secondary-color)" />
            <div>
              <h3 style={{ margin: 0 }}>{stats.recent_victims}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Logged Victims</p>
            </div>
          </div>
           <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Home size={32} color="#f59e0b" />
            <div>
              <h3 style={{ margin: 0 }}>{stats.total_shelter_capacity}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Total System Capacity</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB OVERVIEW: DISASTERS */}
      {activeTab === 'overview' && (
        <div className="grid-2">
            <div className="glass-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <PlusCircle size={20} color="var(--danger-color)" /> Deploy Emergency Protocol
                </h3>
                <form onSubmit={handleInitialize}>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Disaster Type</label>
                            <input type="text" className="form-input" required value={initForm.type} onChange={e => setInitForm({...initForm, type: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Severity Level</label>
                            <select className="form-input" value={initForm.severity} onChange={e => setInitForm({...initForm, severity: e.target.value})}>
                            <option value="Critical">Critical</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                            </select>
                        </div>
                        <div className="form-group" style={{gridColumn: '1 / -1'}}>
                            <label className="form-label">Strike Location Name & Zone</label>
                            <div style={{display: 'flex', gap: '1rem'}}>
                                <input type="text" className="form-input" placeholder="e.g. South End" required value={initForm.location_name} onChange={e => setInitForm({...initForm, location_name: e.target.value})} style={{flex: 2}}/>
                                <input type="text" className="form-input" placeholder="Sector 1" required value={initForm.district} onChange={e => setInitForm({...initForm, district: e.target.value})} style={{flex: 1}}/>
                            </div>
                        </div>
                    </div>
                    
                    <div className="form-group" style={{marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem'}}>
                        <label className="form-label" style={{marginBottom: '0.5rem'}}>Draft Rescue Squads for Deployment:</label>
                        <select className="form-input" style={{marginBottom: '1rem'}} onChange={handleAddSquad} defaultValue="">
                            <option value="" disabled>-- Select a Rescue Squad from Available Roster --</option>
                            {teams.filter(t => t.available_members > 0).map(t => (
                                <option key={t.team_id} value={t.team_id}>
                                    {t.team_name} ({t.specialization}) - {t.available_members} operatives available
                                </option>
                            ))}
                        </select>

                        {stagedDeployments.length > 0 && (
                            <div style={{background: 'rgba(255,255,255,0.05)', borderRadius: '4px', padding: '0.5rem'}}>
                                <p style={{margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Staged Units</p>
                                {stagedDeployments.map(d => (
                                    <div key={d.team_id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', background: 'rgba(0,0,0,0.3)', padding: '0.4rem 0.8rem', borderRadius: '4px'}}>
                                        <div style={{flex: 1}}>
                                            <strong style={{fontSize: '0.9rem'}}>{d.team_name}</strong>
                                            <p style={{margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)'}}>{d.specialization}</p>
                                        </div>
                                        <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                                            <label style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>Deploying Personnel:</label>
                                            <input 
                                                type="number" 
                                                className="form-input" 
                                                style={{width: '70px', padding: '0.2rem'}}
                                                value={d.members} 
                                                min="1"
                                                max={d.max_members}
                                                onChange={e => handleUpdateStagedMembers(d.team_id, e.target.value)}
                                            />
                                            <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)', marginRight: '1rem'}}> / {d.max_members}</span>
                                            <button type="button" className="btn btn-secondary" style={{padding: '0.2rem 0.4rem', color: 'var(--danger-color)'}} onClick={() => handleRemoveStaged(d.team_id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
                        {loading ? 'Executing Transaction...' : 'Initialize & Generate Dispatch Codes'}
                    </button>
                </form>
            </div>

            <div className="glass-card">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                    <h3 style={{margin: 0}}>Logged Catastrophes</h3>
                    <select className="form-input" style={{width: '180px', padding: '0.3rem'}} value={disasterFilter} onChange={e => setDisasterFilter(e.target.value)}>
                        <option value="active">Active Ones Only</option>
                        <option value="all">View Historical</option>
                    </select>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Zone</th><th>Type</th><th>Severity</th><th>Active Codes</th><th>Action</th></tr></thead>
                        <tbody>
                            {activeDisasters.map(d => (
                                <tr key={d.disaster_id}>
                                    <td><strong>{d.location_name}</strong><br/><small>{d.district}</small></td>
                                    <td>{d.type}</td>
                                    <td>
                                        <span className={`badge badge-${d.severity === 'Critical' ? 'red' : (d.severity === 'Resolved' ? 'green' : 'orange')}`}>{d.severity}</span>
                                    </td>
                                    <td>
                                        {d.team_codes ? d.team_codes.split(', ').map((code, idx) => (
                                            <div key={idx}><small><code>{code}</code></small></div>
                                        )) : <small style={{color: 'var(--text-secondary)'}}>No codes assigned</small>}
                                    </td>
                                    <td>
                                        {d.severity !== 'Resolved' && (
                                            <button className="btn btn-secondary" onClick={() => resolveDisaster(d.disaster_id)} style={{padding: '0.3rem 0.6rem'}}>
                                                <CheckCircle size={14} color="var(--secondary-color)"/> Resolve
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {activeDisasters.length === 0 && <tr><td colSpan="5">No active disasters globally.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}

      {/* TAB: SHELTERS */}
      {activeTab === 'shelters' && (
        <div className="grid-2">
             <div className="glass-card">
                <h3><Home size={18} /> Establish Sub-Command Shelter</h3>
                <form onSubmit={handleCreateShelter}>
                    <div className="form-group"><label className="form-label">Facility Name</label><input type="text" className="form-input" required value={shelterForm.shelter_name} onChange={e => setShelterForm({...shelterForm, shelter_name: e.target.value})}/></div>
                    <div className="form-group"><label className="form-label">Location Address</label><input type="text" className="form-input" required value={shelterForm.location} onChange={e => setShelterForm({...shelterForm, location: e.target.value})}/></div>
                    <div className="form-group"><label className="form-label">Estimated Capacity limit</label><input type="number" className="form-input" required value={shelterForm.capacity} onChange={e => setShelterForm({...shelterForm, capacity: parseInt(e.target.value)})}/></div>
                    <button type="submit" className="btn btn-secondary" style={{width: '100%'}}>Secure Location</button>
                </form>
            </div>
            <div className="glass-card">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                    <h3 style={{margin: 0}}>Shelter Network</h3>
                    <select className="form-input" style={{width: '180px', padding: '0.3rem'}} value={shelterFilter} onChange={e => setShelterFilter(e.target.value)}>
                        <option value="all">View All</option>
                        <option value="critical">Critical (Full Capacity)</option>
                    </select>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Facility Code</th><th>Name</th><th>Capacity</th></tr></thead>
                        <tbody>
                            {filteredShelters.map(s => (
                                <tr key={s.shelter_id}>
                                    <td><code>{s.facility_code}</code></td>
                                    <td>{s.shelter_name}<br/><small>{s.location}</small></td>
                                    <td>
                                        {editShelterId === s.shelter_id ? (
                                            <div style={{display: 'flex', gap: '0.4rem', alignItems: 'center'}}>
                                                <input type="number" className="form-input" style={{width: '80px', padding: '0.2rem'}} autoFocus value={editCapacityVal} onChange={e => setEditCapacityVal(e.target.value)}/>
                                                <button className="btn btn-primary" style={{padding: '0.2rem 0.5rem'}} onClick={() => handleEditShelterSave(s.shelter_id)}>Save</button>
                                                <button className="btn btn-secondary" style={{padding: '0.2rem 0.5rem'}} onClick={() => setEditShelterId(null)}>Cancel</button>
                                            </div>
                                        ) : (
                                            <div style={{display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer'}} onClick={() => { setEditCapacityVal(s.capacity); setEditShelterId(s.shelter_id); }}>
                                                {s.capacity === 0 ? <span className="badge badge-red">Critical / Full</span> : s.capacity}
                                                <small style={{color: 'var(--primary-color)'}}>Edit</small>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}

      {/* TAB: TEAMS */}
      {activeTab === 'teams' && (
        <div className="grid-2">
            <div className="glass-card">
                <h3><Users size={18} /> Register Rescue Operatives</h3>
                <form onSubmit={handleCreateTeam}>
                    <div className="form-group"><label className="form-label">Team Callsign / Name</label><input type="text" className="form-input" required value={teamForm.team_name} onChange={e => setTeamForm({...teamForm, team_name: e.target.value})}/></div>
                    <div className="form-group"><label className="form-label">Unit Leader Name</label><input type="text" className="form-input" required value={teamForm.leader} onChange={e => setTeamForm({...teamForm, leader: e.target.value})}/></div>
                    <div className="form-group"><label className="form-label">Contact Relay</label><input type="text" className="form-input" placeholder="e.g. VHF Channel 4" value={teamForm.contact} onChange={e => setTeamForm({...teamForm, contact: e.target.value})}/></div>
                    <div className="grid-2">
                        <div className="form-group"><label className="form-label">Specialization</label><input type="text" className="form-input" placeholder="e.g. Search & Rescue, Medical" value={teamForm.specialization} onChange={e => setTeamForm({...teamForm, specialization: e.target.value})}/></div>
                        <div className="form-group"><label className="form-label">Total Operative Count</label><input type="number" className="form-input" min="1" value={teamForm.total_members} onChange={e => setTeamForm({...teamForm, total_members: parseInt(e.target.value) || 1})}/></div>
                    </div>
                    <button type="submit" className="btn btn-secondary" style={{width: '100%'}}>Register Unit to Database</button>
                </form>
            </div>

            <div className="glass-card">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                    <h3 style={{margin: 0}}>Field Operatives Roster</h3>
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                        <Search size={18} color="var(--text-secondary)" />
                        <input type="text" className="form-input" placeholder="Search team..." value={teamSearch} onChange={e => setTeamSearch(e.target.value)} style={{width: '150px', padding: '0.4rem'}} />
                    </div>
                </div>
                
                <div className="table-container">
                <table className="table">
                    <thead><tr><th>Callsign</th><th>Specialization / Leader</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                    {filteredTeams.map(t => (
                        <tr key={t.team_id}>
                            <td><strong>{t.team_name}</strong></td>
                            <td>{t.specialization}<br/>
                                <span className={`badge badge-${t.available_members > 0 ? 'green' : 'red'}`} style={{fontSize: '0.7em', marginTop: '4px', display: 'inline-block'}}>
                                    {t.available_members} / {t.total_members} Available
                                </span>
                            </td>
                            <td>{t.active_deployments > 0 ? <span className="badge badge-orange">{t.active_deployments} Active Missions</span> : <span className="badge badge-green">Standby</span>}</td>
                            <td>
                                <div style={{display: 'flex', gap: '0.5rem'}}>
                                    {t.active_deployments > 0 && (
                                        <button className="btn" style={{padding: '0.2rem 0.5rem', fontSize: '0.8rem', background: 'var(--danger-color)', color: 'white'}} onClick={() => handleRevokeTeam(t.team_id)}>
                                            Evac
                                        </button>
                                    )}
                                    <button className="btn btn-secondary" style={{padding: '0.2rem 0.5rem', fontSize: '0.8rem'}} onClick={() => handleDeleteTeam(t.team_id)}>
                                        <Trash2 size={12}/> Delete
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            </div>
        </div>
      )}

      {/* TAB: LOGISTICS */}
      {activeTab === 'resources' && (
         <div className="grid-2">
             <div className="glass-card">
                <h3><Box size={18}/> Requisition New Resource Line</h3>
                <form onSubmit={handleCreateResource}>
                     <div className="form-group"><label className="form-label">Material Name</label><input type="text" className="form-input" required value={resourceForm.resource_name} onChange={e => setResourceForm({...resourceForm, resource_name: e.target.value})}/></div>
                     <div className="form-group"><label className="form-label">Category</label><input type="text" className="form-input" required value={resourceForm.type} onChange={e => setResourceForm({...resourceForm, type: e.target.value})}/></div>
                     <div className="form-group"><label className="form-label">Initial Volume</label><input type="number" className="form-input" required value={resourceForm.quantity} onChange={e => setResourceForm({...resourceForm, quantity: parseInt(e.target.value) || 0})}/></div>
                     <button type="submit" className="btn btn-secondary" style={{width: '100%'}}>Log Asset</button>
                </form>
             </div>
             
             <div className="glass-card">
                 <h3>Global Inventory Tracking</h3>
                 <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Asset</th><th>Volume Available</th><th>Restock</th></tr></thead>
                        <tbody>
                            {resources.map(r => (
                                <tr key={r.resource_id}>
                                    <td>
                                        {r.resource_name} {r.quantity < 50 && <AlertOctagon size={14} color="var(--danger-color)" style={{marginLeft: '0.5rem'}}/>} <br/><small>{r.type}</small>
                                    </td>
                                    <td>
                                        <span style={{ fontSize: '1.2rem', color: r.quantity < 50 ? 'var(--danger-color)' : 'var(--text-primary)'}}>
                                            {r.quantity}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{display: 'flex', gap: '0.4rem'}}>
                                            <input type="number" className="form-input" placeholder="+qty" value={restockAmts[r.resource_id] || ''} onChange={e => setRestockAmts({...restockAmts, [r.resource_id]: e.target.value})} style={{width: '60px', padding: '0.2rem'}}/>
                                            <button className="btn btn-primary" style={{padding: '0.2rem 0.5rem'}} onClick={() => handleRestock(r.resource_id, r.quantity)}>+</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
             </div>
         </div>
      )}
    </div>
  );
};

export default AdminDashboard;
