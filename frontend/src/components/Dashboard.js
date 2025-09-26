import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = ({ drugs, loading, onRefresh }) => {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({
    totalDrugs: 0,
    activeDrugs: 0,
    expiredDrugs: 0,
    expiringDrugs: 0
  });

  useEffect(() => {
    if (drugs.length > 0) {
      calculateStats();
      fetchAlerts();
    }
  }, [drugs]);

  const calculateStats = () => {
    const total = drugs.length;
    const active = drugs.filter(drug => drug.isActive && !drug.isExpired).length;
    const expired = drugs.filter(drug => drug.isExpired).length;
    const expiring = drugs.filter(drug => !drug.isExpired && drug.daysUntilExpiry <= 30).length;

    setStats({
      totalDrugs: total,
      activeDrugs: active,
      expiredDrugs: expired,
      expiringDrugs: expiring
    });
  };

  const fetchAlerts = async () => {
    try {
      const response = await axios.get('/api/alerts/expiring?days=30');
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const getStatusBadge = (drug) => {
    if (drug.isExpired) {
      return <span className="status-badge status-expired">Expired</span>;
    } else if (drug.daysUntilExpiry <= 30) {
      return <span className="status-badge status-warning">Expiring Soon</span>;
    } else {
      return <span className="status-badge status-active">Active</span>;
    }
  };

  const getDrugCardClass = (drug) => {
    if (drug.isExpired) return 'drug-card expired';
    if (drug.daysUntilExpiry <= 30) return 'drug-card warning';
    return 'drug-card';
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>📊 System Dashboard</h2>
        <button className="btn" onClick={onRefresh}>
          🔄 Refresh Data
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalDrugs}</div>
          <div>Total Drugs</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.activeDrugs}</div>
          <div>Active Drugs</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.expiredDrugs}</div>
          <div>Expired Drugs</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.expiringDrugs}</div>
          <div>Expiring Soon</div>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="alert-section">
          <h3>⚠️ Expiry Alerts</h3>
          <p>The following drugs will expire within 30 days:</p>
          {alerts.map(drug => (
            <div key={drug.batchId} className="history-item">
              <strong>{drug.drugName}</strong> (Batch: {drug.batchId}) - 
              Expires in {drug.daysUntilExpiry} days
            </div>
          ))}
        </div>
      )}

      <h3>📦 All Drugs in System</h3>
      {drugs.length === 0 ? (
        <div className="drug-info">
          <p>No drugs registered in the system yet.</p>
        </div>
      ) : (
        drugs.map(drug => (
          <div key={drug.batchId} className={getDrugCardClass(drug)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ textAlign: 'left' }}>
                <h4>{drug.drugName}</h4>
                <p><strong>Batch ID:</strong> {drug.batchId}</p>
                <p><strong>Manufacturer:</strong> {drug.manufacturer}</p>
                <p><strong>Current Location:</strong> {drug.currentLocation}</p>
                <p><strong>Expiry Date:</strong> {new Date(drug.expiryDate).toLocaleDateString()}</p>
                {!drug.isExpired && (
                  <p><strong>Days Until Expiry:</strong> {drug.daysUntilExpiry}</p>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                {getStatusBadge(drug)}
                <br /><br />
                <div style={{ fontSize: '12px', color: '#666' }}>
                  Manufactured: {new Date(drug.manufactureDate).toLocaleDateString()}
                </div>
              </div>
            </div>
            
            <div style={{ marginTop: '15px' }}>
              <h5>Movement History:</h5>
              {drug.movementHistory.map((movement, index) => (
                <div key={index} className="history-item">
                  {movement}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Dashboard;
