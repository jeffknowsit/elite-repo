import React, { useState } from 'react';
import axios from 'axios';

const DrugVerification = () => {
  const [batchId, setBatchId] = useState('');
  const [drugInfo, setDrugInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verificationStep, setVerificationStep] = useState('input'); // input, verified, transfer

  const [transferData, setTransferData] = useState({
    newOwner: '',
    newLocation: ''
  });

  const participants = [
    { id: 'manufacturer1', name: 'PharmaCorp Manufacturing', role: 'manufacturer' },
    { id: 'distributor1', name: 'MedDistribution Inc', role: 'distributor' },
    { id: 'pharmacy1', name: 'HealthPlus Pharmacy', role: 'pharmacy' }
  ];

  const handleVerification = async () => {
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
      setVerificationStep('verified');
    } catch (error) {
      if (error.response?.status === 404) {
        setError('Drug not found. This may be a counterfeit product.');
      } else {
        setError('Error retrieving drug information.');
      }
      console.error('Verification error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!transferData.newOwner || !transferData.newLocation) {
      setError('Please select new owner and enter location');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`/api/drug/${batchId}/transfer`, transferData);
      
      if (response.data.success) {
        setDrugInfo(response.data.drug);
        setTransferData({ newOwner: '', newLocation: '' });
        alert('Drug transferred successfully!');
      }
    } catch (error) {
      setError('Error transferring drug ownership');
      console.error('Transfer error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAuthenticityStatus = () => {
    if (!drugInfo) return null;

    const isAuthentic = drugInfo.batchId && drugInfo.manufacturer;
    
    if (isAuthentic) {
      return (
        <div style={{ background: '#c6f6d5', color: '#2f855a', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>✅ AUTHENTIC DRUG</h3>
          <p>This drug has been verified on the blockchain and is authentic.</p>
        </div>
      );
    } else {
      return (
        <div style={{ background: '#fed7d7', color: '#c53030', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>❌ POTENTIALLY COUNTERFEIT</h3>
          <p>This drug could not be verified. Do not use this product.</p>
        </div>
      );
    }
  };

  const getSafetyStatus = () => {
    if (!drugInfo) return null;

    if (drugInfo.isExpired) {
      return (
        <div style={{ background: '#fed7d7', color: '#c53030', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>⚠️ EXPIRED - UNSAFE</h3>
          <p>This drug expired on {new Date(drugInfo.expiryDate).toLocaleDateString()}. Do not use.</p>
        </div>
      );
    } else if (drugInfo.daysUntilExpiry <= 30) {
      return (
        <div style={{ background: '#fefcbf', color: '#b7791f', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>⚠️ EXPIRING SOON</h3>
          <p>This drug will expire in {drugInfo.daysUntilExpiry} days. Use with caution.</p>
        </div>
      );
    } else {
      return (
        <div style={{ background: '#c6f6d5', color: '#2f855a', padding: '15px', borderRadius: '5px', margin: '15px 0' }}>
          <h3>✅ SAFE TO USE</h3>
          <p>This drug is within its validity period and safe to use.</p>
        </div>
      );
    }
  };

  return (
    <div>
      <h2>✅ Drug Verification & Transfer</h2>
      <p>Verify drug authenticity and transfer ownership in the supply chain</p>

      {verificationStep === 'input' && (
        <div className="drug-info">
          <h3>🔍 Step 1: Verify Drug Authenticity</h3>
          
          <div className="form-group">
            <label htmlFor="batchId">Batch ID to Verify:</label>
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
            onClick={handleVerification}
            disabled={loading}
          >
            {loading ? 'Verifying...' : '🔍 Verify Authenticity'}
          </button>

          {error && (
            <div className="error">
              {error}
            </div>
          )}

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
      )}

      {verificationStep === 'verified' && drugInfo && (
        <div>
          {getAuthenticityStatus()}
          {getSafetyStatus()}

          <div className="drug-info">
            <h3>📋 Drug Details</h3>
            <div style={{ textAlign: 'left' }}>
              <p><strong>Batch ID:</strong> {drugInfo.batchId}</p>
              <p><strong>Drug Name:</strong> {drugInfo.drugName}</p>
              <p><strong>Manufacturer:</strong> {drugInfo.manufacturer}</p>
              <p><strong>Manufacture Date:</strong> {new Date(drugInfo.manufactureDate).toLocaleDateString()}</p>
              <p><strong>Expiry Date:</strong> {new Date(drugInfo.expiryDate).toLocaleDateString()}</p>
              <p><strong>Current Location:</strong> {drugInfo.currentLocation}</p>
            </div>
          </div>

          <div className="drug-info">
            <h3>📍 Supply Chain History</h3>
            {drugInfo.movementHistory && drugInfo.movementHistory.map((movement, index) => (
              <div key={index} className="history-item">
                <strong>Step {index + 1}:</strong> {movement}
              </div>
            ))}
          </div>

          <div className="drug-info">
            <h3>🔄 Transfer Ownership</h3>
            <p>Transfer this drug to the next participant in the supply chain:</p>
            
            <div className="form-group">
              <label htmlFor="newOwner">Transfer To:</label>
              <select
                id="newOwner"
                value={transferData.newOwner}
                onChange={(e) => setTransferData(prev => ({ ...prev, newOwner: e.target.value }))}
              >
                <option value="">Select new owner...</option>
                {participants.map(participant => (
                  <option key={participant.id} value={participant.id}>
                    {participant.name} ({participant.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="newLocation">New Location:</label>
              <input
                type="text"
                id="newLocation"
                value={transferData.newLocation}
                onChange={(e) => setTransferData(prev => ({ ...prev, newLocation: e.target.value }))}
                placeholder="e.g., Distribution Center, Pharmacy Store"
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button 
                className="btn btn-success" 
                onClick={handleTransfer}
                disabled={loading}
              >
                {loading ? 'Transferring...' : '📦 Transfer Drug'}
              </button>
              
              <button 
                className="btn" 
                onClick={() => {
                  setVerificationStep('input');
                  setDrugInfo(null);
                  setBatchId('');
                  setError('');
                }}
              >
                🔍 Verify Another Drug
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ background: '#f0fff4', padding: '20px', borderRadius: '10px', margin: '20px 0' }}>
        <h4>ℹ️ Verification Process:</h4>
        <ol style={{ textAlign: 'left', paddingLeft: '20px' }}>
          <li><strong>Scan QR Code:</strong> Use mobile app or enter batch ID manually</li>
          <li><strong>Blockchain Lookup:</strong> System verifies drug exists on blockchain</li>
          <li><strong>Authenticity Check:</strong> Confirms manufacturer and batch details</li>
          <li><strong>Expiry Validation:</strong> Checks if drug is still within validity period</li>
          <li><strong>Supply Chain History:</strong> Shows complete movement history</li>
          <li><strong>Transfer (Optional):</strong> Update ownership for supply chain tracking</li>
        </ol>
      </div>
    </div>
  );
};

export default DrugVerification;
