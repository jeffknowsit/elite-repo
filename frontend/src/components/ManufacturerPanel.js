import React, { useState } from 'react';
import axios from 'axios';

const ManufacturerPanel = ({ onDrugCreated }) => {
  const [formData, setFormData] = useState({
    batchId: '',
    drugName: '',
    manufacturer: '',
    expiryDate: ''
  });
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const generateBatchId = () => {
    const timestamp = Date.now().toString().slice(-6);
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const batchId = `BATCH${timestamp}${randomNum}`;
    setFormData(prev => ({ ...prev, batchId }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setQrCode('');

    try {
      // Create drug record
      const createResponse = await axios.post('/api/drug', formData);
      
      if (createResponse.data.success) {
        // Generate QR code
        const qrResponse = await axios.post('/api/generate-qr', {
          batchId: formData.batchId
        });

        setQrCode(qrResponse.data.qrCode);
        setMessage('Drug created successfully and QR code generated!');
        setMessageType('success');
        
        // Reset form
        setFormData({
          batchId: '',
          drugName: '',
          manufacturer: '',
          expiryDate: ''
        });

        // Notify parent to refresh drug list
        if (onDrugCreated) {
          onDrugCreated();
        }
      }
    } catch (error) {
      console.error('Error creating drug:', error);
      setMessage(error.response?.data?.error || 'Error creating drug');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    if (!qrCode) return;

    const link = document.createElement('a');
    link.download = `QR_${formData.batchId || 'drug'}.png`;
    link.href = qrCode;
    link.click();
  };

  return (
    <div>
      <h2>🏭 Manufacturer Panel</h2>
      <p>Create new drug batches and generate QR codes for tracking</p>

      <div className="drug-info">
        <h3>➕ Create New Drug Batch</h3>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="batchId">Batch ID:</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                id="batchId"
                name="batchId"
                value={formData.batchId}
                onChange={handleInputChange}
                placeholder="Enter batch ID or generate one"
                required
                style={{ flex: 1 }}
              />
              <button 
                type="button" 
                className="btn btn-success"
                onClick={generateBatchId}
              >
                🎲 Generate ID
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="drugName">Drug Name:</label>
            <input
              type="text"
              id="drugName"
              name="drugName"
              value={formData.drugName}
              onChange={handleInputChange}
              placeholder="e.g., Paracetamol 500mg"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="manufacturer">Manufacturer:</label>
            <input
              type="text"
              id="manufacturer"
              name="manufacturer"
              value={formData.manufacturer}
              onChange={handleInputChange}
              placeholder="e.g., PharmaCorp Manufacturing"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="expiryDate">Expiry Date:</label>
            <input
              type="date"
              id="expiryDate"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleInputChange}
              required
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <button 
            type="submit" 
            className="btn"
            disabled={loading}
          >
            {loading ? 'Creating...' : '🏭 Create Drug & Generate QR'}
          </button>
        </form>

        {message && (
          <div className={messageType === 'success' ? 'success' : 'error'}>
            {message}
          </div>
        )}

        {qrCode && (
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <h4>📱 Generated QR Code</h4>
            <div className="qr-code">
              <img src={qrCode} alt="Drug QR Code" style={{ maxWidth: '100%' }} />
            </div>
            <div style={{ marginTop: '15px' }}>
              <button className="btn btn-success" onClick={downloadQR}>
                💾 Download QR Code
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
              Print this QR code and attach it to the drug packaging
            </p>
          </div>
        )}
      </div>

      <div className="drug-info">
        <h3>📋 Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <button 
            className="btn"
            onClick={() => setFormData({
              batchId: 'BATCH004',
              drugName: 'Aspirin 100mg',
              manufacturer: 'PharmaCorp Manufacturing',
              expiryDate: '2026-12-31'
            })}
          >
            📝 Fill Sample Data
          </button>
          
          <button 
            className="btn"
            onClick={() => setFormData({
              batchId: '',
              drugName: '',
              manufacturer: '',
              expiryDate: ''
            })}
          >
            🔄 Clear Form
          </button>
        </div>
      </div>

      <div style={{ background: '#f0fff4', padding: '20px', borderRadius: '10px', margin: '20px 0' }}>
        <h4>ℹ️ Manufacturing Process:</h4>
        <ol style={{ textAlign: 'left', paddingLeft: '20px' }}>
          <li>Create drug batch with unique ID and details</li>
          <li>System generates blockchain record and QR code</li>
          <li>Print and attach QR code to drug packaging</li>
          <li>Register batch in blockchain before distribution</li>
          <li>Track movement through supply chain</li>
        </ol>
      </div>
    </div>
  );
};

export default ManufacturerPanel;
