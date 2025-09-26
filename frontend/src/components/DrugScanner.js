import React, { useState } from 'react';
import axios from 'axios';

const DrugScanner = () => {
  const [batchId, setBatchId] = useState('');
  const [drugInfo, setDrugInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleManualScan = async () => {
    if (!batchId.trim()) {
      setError('Please enter a batch ID');
      return;
    }

    setLoading(true);
    setError('');
    setDrugInfo(null);

    try {
      const response = await axios.get(`/api/drug/${batchId}`);
      setDrugInfo(response.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setError('Drug not found. Please check the batch ID.');
      } else {
        setError('Error retrieving drug information.');
      }
      console.error('Scan error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getVerificationStatus = () => {
    if (!drugInfo) return null;

    if (drugInfo.isExpired) {
      return (
        <div style={{ background: '#fed7d7', color: '#c53030', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>❌ DRUG EXPIRED - DO NOT USE</h3>
          <p>This drug expired on {new Date(drugInfo.expiryDate).toLocaleDateString()}</p>
        </div>
      );
    } else if (drugInfo.daysUntilExpiry <= 30) {
      return (
        <div style={{ background: '#fefcbf', color: '#b7791f', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>⚠️ WARNING - EXPIRING SOON</h3>
          <p>This drug will expire in {drugInfo.daysUntilExpiry} days</p>
        </div>
      );
    } else {
      return (
        <div style={{ background: '#c6f6d5', color: '#2f855a', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>✅ DRUG VERIFIED - SAFE TO USE</h3>
          <p>This drug is authentic and safe to use</p>
        </div>
      );
    }
  };

  return (
    <div>
      <h2>📱 QR Code Scanner / Drug Verification</h2>
      
      <div className="scanner-container">
        <div style={{ background: '#f7fafc', padding: '20px', borderRadius: '10px', margin: '20px 0' }}>
          <h3>📷 Camera Scanner</h3>
          <p style={{ color: '#666', marginBottom: '15px' }}>
            QR Camera scanning would be implemented here using device camera API
          </p>
          <div style={{ 
            background: '#e2e8f0', 
            height: '200px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            borderRadius: '5px',
            color: '#666'
          }}>
            [QR Camera Scanner Placeholder]
            <br />
            Point camera at QR code to scan
          </div>
        </div>

        <div className="drug-info">
          <h3>🔍 Manual Batch Lookup</h3>
          <p>Enter batch ID to verify drug information:</p>
          
          <div className="form-group">
            <label htmlFor="batchId">Batch ID:</label>
            <input
              type="text"
              id="batchId"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              placeholder="Enter batch ID (e.g., BATCH001)"
            />
          </div>

          <button 
            className="btn" 
            onClick={handleManualScan}
            disabled={loading}
          >
            {loading ? 'Verifying...' : '🔍 Verify Drug'}
          </button>

          {error && (
            <div className="error">
              {error}
            </div>
          )}

          {drugInfo && (
            <div style={{ marginTop: '20px' }}>
              {getVerificationStatus()}

              <div className="drug-info">
                <h4>📋 Drug Information</h4>
                <div style={{ textAlign: 'left' }}>
                  <p><strong>Batch ID:</strong> {drugInfo.batchId}</p>
                  <p><strong>Drug Name:</strong> {drugInfo.drugName}</p>
                  <p><strong>Manufacturer:</strong> {drugInfo.manufacturer}</p>
                  <p><strong>Manufacture Date:</strong> {new Date(drugInfo.manufactureDate).toLocaleDateString()}</p>
                  <p><strong>Expiry Date:</strong> {new Date(drugInfo.expiryDate).toLocaleDateString()}</p>
                  <p><strong>Current Location:</strong> {drugInfo.currentLocation}</p>
                  <p><strong>Status:</strong> 
                    <span className={`status-badge ${
                      drugInfo.isExpired ? 'status-expired' : 
                      drugInfo.daysUntilExpiry <= 30 ? 'status-warning' : 
                      'status-active'
                    }`}>
                      {drugInfo.isExpired ? 'Expired' : 
                       drugInfo.daysUntilExpiry <= 30 ? 'Expiring Soon' : 
                       'Active'}
                    </span>
                  </p>
                </div>

                <h5>📍 Supply Chain History</h5>
                {drugInfo.movementHistory && drugInfo.movementHistory.map((movement, index) => (
                  <div key={index} className="history-item">
                    <strong>Step {index + 1}:</strong> {movement}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ background: '#e6fffa', padding: '20px', borderRadius: '10px', margin: '20px 0' }}>
          <h4>🎯 Try These Sample Batch IDs:</h4>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {['BATCH001', 'BATCH002', 'BATCH003'].map(id => (
              <button 
                key={id}
                className="btn-success btn" 
                onClick={() => setBatchId(id)}
                style={{ margin: '5px' }}
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrugScanner;
