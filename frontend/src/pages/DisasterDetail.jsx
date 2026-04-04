import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Search, MapPin, AlertCircle, FileWarning, ArrowLeft, CheckCircle, ShieldAlert, Activity, Users } from 'lucide-react';

const DisasterDetail = () => {
  const { id } = useParams();
  const [disaster, setDisaster] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showMissingForm, setShowMissingForm] = useState(false);
  const [missingForm, setMissingForm] = useState({
      reporter_name: '', reporter_contact: '', victim_name: '', victim_age: '', victim_gender: 'Unknown', last_known_location: ''
  });

  useEffect(() => {
    fetchDisasterDetails();
  }, [id]);

  const fetchDisasterDetails = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/public/disaster/${id}`);
      setDisaster(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
      e.preventDefault();
      if(!searchQuery) return;
      setHasSearched(true);
      setShowMissingForm(false);
      try {
          const res = await axios.get(`http://localhost:5000/api/public/disaster/${id}/search-victim?name=${searchQuery}`);
          setSearchResults(res.data.data);
      } catch(e) {
          setSearchResults([]);
      }
  };

  const handleMissingReportSubmit = async (e) => {
      e.preventDefault();
      try {
          const res = await axios.post(`http://localhost:5000/api/public/disaster/${id}/missing-person`, missingForm);
          if(res.data.success) {
              alert('Official Missing Person report has been permanently filed to authorities.');
              setShowMissingForm(false);
              setMissingForm({ reporter_name: '', reporter_contact: '', victim_name: '', victim_age: '', victim_gender: 'Unknown', last_known_location: '' });
          }
      } catch (err) {
          alert('Failed to file report. Please try again.');
      }
  };

  if (loading) return <div className="fade-in" style={{padding: '2rem'}}>Loading Secure Data...</div>;
  if (!disaster) return <div className="fade-in" style={{padding: '2rem'}}>Disaster configuration not found or access denied.</div>;

  return (
    <div className="fade-in" style={{paddingBottom: '2rem'}}>
      <Link to="/" className="btn btn-secondary" style={{display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', textDecoration: 'none'}}>
          <ArrowLeft size={16} /> Back to Public Tracker
      </Link>
        
      <div className="dashboard-header">
        <div>
          <h2 style={{display: 'flex', alignItems: 'center', gap: '0.8rem'}}>
             <AlertCircle color={disaster.severity === 'Resolved' ? 'var(--secondary-color)' : 'var(--danger-color)'}/> 
             {disaster.type} Protocol
             <span className={`badge badge-${disaster.severity === 'Resolved' ? 'green' : disaster.severity === 'Critical' ? 'red' : 'orange'}`} style={{fontSize: '0.4em', verticalAlign: 'middle'}}>
                {disaster.severity}
             </span>
          </h2>
          <p>{disaster.description}</p>
          <div style={{marginTop: '0.5rem', display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem'}}>
              <span><strong>Logged:</strong> {new Date(disaster.date).toLocaleDateString()}</span>
              <span><strong>Zones Affected:</strong> {disaster.locations ? disaster.locations.map(l => l.name).join(', ') : 'Unknown'}</span>
          </div>
        </div>
      </div>

      {/* ANALYTICS HUD OVERLAY */}
      <div className="grid-3" style={{marginBottom: '2rem'}}>
          <div className="glass-card" style={{display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: `2px solid ${disaster.severity === 'Resolved' ? 'var(--secondary-color)' : disaster.severity === 'Critical' || disaster.severity === 'High' ? 'var(--danger-color)' : 'var(--warning-color)'}`}}>
              <h4 style={{display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', margin: 0, fontSize: '0.8rem', textTransform: 'uppercase'}}><Activity size={14}/> Threat Level Diagnostic</h4>
              
              <div style={{width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', marginTop: 'auto', marginBottom: '0.5rem'}}>
                  <div style={{
                      height: '100%', 
                      width: disaster.severity === 'Resolved' ? '100%' : disaster.severity === 'High' || disaster.severity === 'Critical' ? '25%' : '60%', 
                      background: disaster.severity === 'Resolved' ? 'var(--secondary-color)' : disaster.severity === 'Critical' || disaster.severity === 'High' ? 'var(--danger-color)' : 'var(--warning-color)',
                      transition: 'width 1.5s cubic-bezier(0.16, 1, 0.3, 1)',
                      boxShadow: '0 0 10px currentColor'
                  }}></div>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)'}}>
                  <span>{disaster.severity === 'Resolved' ? '100% Contained' : 'Tracking Protocol Active'}</span>
                  <span style={{fontFamily: "'JetBrains Mono', monospace", fontWeight: 'bold'}}>{disaster.severity}</span>
              </div>
          </div>

          <div className="glass-card" style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
              <h4 style={{display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', margin: 0, fontSize: '0.8rem', textTransform: 'uppercase'}}><Users size={14}/> Civilians Evacuated</h4>
              <div style={{fontFamily: "'JetBrains Mono', monospace", fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1}}>{disaster.stats?.total_victims || 0}</div>
              <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>Total safe verifications in this zone.</div>
          </div>

          <div className="glass-card" style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
              <h4 style={{display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', margin: 0, fontSize: '0.8rem', textTransform: 'uppercase'}}><ShieldAlert size={14}/> Active Operatives</h4>
              <div style={{fontFamily: "'JetBrains Mono', monospace", fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)', lineHeight: 1}}>{disaster.stats?.total_deployed || 0}</div>
              <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>Rescue Units physically deployed.</div>
          </div>
      </div>

      <div className="grid-2">
          {/* SEARCH MODULE */}
          <div className="glass-card">
              <h3><Search size={18} style={{verticalAlign: 'middle', marginRight: '0.4rem'}} /> Victim Locator Terminal</h3>
              <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>Search the global database to locate evacuated citizens operating under this specific disaster.</p>
              
              <form onSubmit={handleSearch} style={{display: 'flex', gap: '0.5rem', marginTop: '1rem'}}>
                  <input type="text" className="form-input" placeholder="Enter Full or Partial Name..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{flex: 1}} required />
                  <button type="submit" className="btn btn-primary">Scan Records</button>
              </form>

              {hasSearched && (
                  <div style={{marginTop: '1.5rem'}}>
                      {searchResults.length > 0 ? (
                          <div className="table-container">
                              <table className="table">
                                  <thead><tr><th>Citizen</th><th>Safety Status</th><th>Shelter Location</th></tr></thead>
                                  <tbody>
                                      {searchResults.map((v, i) => (
                                          <tr key={i}>
                                              <td>{v.name} {v.age && <small>({v.age}y)</small>}</td>
                                              <td>{v.status}</td>
                                              <td>
                                                  {v.shelter_name ? (
                                                      <div>
                                                          <MapPin size={12} color="var(--primary-color)"/> {v.shelter_name}<br />
                                                          <small style={{color: 'var(--text-secondary)'}}>{v.shelter_location}</small>
                                                      </div>
                                                  ) : <small style={{color: 'var(--text-secondary)'}}>Unassigned/Field</small>}
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      ) : (
                          <div style={{background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '4px', borderLeft: '4px solid var(--danger-color)'}}>
                              <h4 style={{margin: '0 0 0.5rem 0', color: 'var(--danger-color)'}}>Citizen Not Found in System</h4>
                              <p style={{margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
                                  We could not match that name to any safely evacuated citizens inside this disaster zone. If you believe they are in present danger or missing, you may file an official report.
                              </p>
                              <button className="btn btn-secondary" style={{marginTop: '1rem'}} onClick={() => {setShowMissingForm(true); setMissingForm({...missingForm, victim_name: searchQuery})}}>
                                  <FileWarning size={14} style={{marginRight: '0.3rem'}}/> File Missing Person Report
                              </button>
                          </div>
                      )}
                  </div>
              )}
          </div>

          {/* MISSING PERSON FORM MODULE */}
          {showMissingForm ? (
              <div className="glass-card" style={{border: '1px solid var(--danger-color)'}}>
                  <h3 style={{color: 'var(--danger-color)', display: 'flex', alignItems: 'center', gap: '0.4rem'}}>
                      <FileWarning size={18} /> Official Incident Report
                  </h3>
                  <form onSubmit={handleMissingReportSubmit}>
                      <div className="form-group">
                          <label className="form-label">Your Details (Reporter)</label>
                          <div style={{display: 'flex', gap: '0.5rem'}}>
                              <input type="text" className="form-input" placeholder="Your Name" value={missingForm.reporter_name} onChange={e => setMissingForm({...missingForm, reporter_name: e.target.value})} style={{flex: 1}}/>
                              <input type="text" className="form-input" placeholder="Your Contact Number *" required value={missingForm.reporter_contact} onChange={e => setMissingForm({...missingForm, reporter_contact: e.target.value})} style={{flex: 1}}/>
                          </div>
                      </div>
                      
                      <div className="form-group" style={{marginTop: '1rem'}}>
                          <label className="form-label">Missing Citizen Details</label>
                          <input type="text" className="form-input" placeholder="Full Name *" required value={missingForm.victim_name} onChange={e => setMissingForm({...missingForm, victim_name: e.target.value})} style={{marginBottom: '0.5rem'}}/>
                          <div style={{display: 'flex', gap: '0.5rem', marginBottom: '0.5rem'}}>
                              <input type="number" className="form-input" placeholder="Age" value={missingForm.victim_age} onChange={e => setMissingForm({...missingForm, victim_age: e.target.value})} style={{flex: 1}}/>
                              <select className="form-input" value={missingForm.victim_gender} onChange={e => setMissingForm({...missingForm, victim_gender: e.target.value})} style={{flex: 1}}>
                                  <option value="Unknown">Unknown</option>
                                  <option value="Male">Male</option>
                                  <option value="Female">Female</option>
                                  <option value="Other">Other</option>
                              </select>
                          </div>
                          <input type="text" className="form-input" placeholder="Last Known Location/Zone" value={missingForm.last_known_location} onChange={e => setMissingForm({...missingForm, last_known_location: e.target.value})}/>
                      </div>

                      <button type="submit" className="btn btn-primary" style={{width: '100%', background: 'var(--danger-color)'}}>
                          Submit Directive to Recon Network
                      </button>
                      <button type="button" className="btn" style={{width: '100%', marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)'}} onClick={() => setShowMissingForm(false)}>
                          Cancel Filing
                      </button>
                  </form>
              </div>
          ) : (
              <div className="glass-card" style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', opacity: 0.5}}>
                 <CheckCircle size={48} color="var(--primary-color)" style={{marginBottom: '1rem'}} />
                 <h3>System Operative</h3>
                 <p style={{fontSize: '0.9rem', maxWidth: '300px'}}>The citizen locator is fully connected to the Central Shelter database.</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default DisasterDetail;
