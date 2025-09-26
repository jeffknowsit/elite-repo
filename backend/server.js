const express = require('express');
const cors = require('cors');
const QRCode = require('qrcode');
const { ethers } = require('ethers');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Mock blockchain connection (for demo purposes)
const mockDrugs = new Map();
const mockParticipants = new Map();

// Initialize some demo data
function initializeDemoData() {
  // Sample participants
  mockParticipants.set('manufacturer1', {
    name: 'PharmaCorp Manufacturing',
    role: 'manufacturer',
    address: '0x1234...abc'
  });
  
  mockParticipants.set('distributor1', {
    name: 'MedDistribution Inc',
    role: 'distributor',
    address: '0x5678...def'
  });
  
  mockParticipants.set('pharmacy1', {
    name: 'HealthPlus Pharmacy',
    role: 'pharmacy',
    address: '0x9abc...ghi'
  });

  // Sample drugs
  const sampleDrugs = [
    {
      batchId: 'BATCH001',
      drugName: 'Paracetamol 500mg',
      manufacturer: 'PharmaCorp Manufacturing',
      manufactureDate: new Date('2024-01-15').toISOString(),
      expiryDate: new Date('2026-01-15').toISOString(),
      currentLocation: 'Manufacturing Facility',
      currentOwner: 'manufacturer1',
      isActive: true,
      movementHistory: ['Created by PharmaCorp Manufacturing'],
      ownerHistory: ['manufacturer1']
    },
    {
      batchId: 'BATCH002',
      drugName: 'Amoxicillin 250mg',
      manufacturer: 'PharmaCorp Manufacturing',
      manufactureDate: new Date('2024-02-01').toISOString(),
      expiryDate: new Date('2025-02-01').toISOString(),
      currentLocation: 'Distribution Center',
      currentOwner: 'distributor1',
      isActive: true,
      movementHistory: [
        'Created by PharmaCorp Manufacturing',
        'Transferred to MedDistribution Inc'
      ],
      ownerHistory: ['manufacturer1', 'distributor1']
    },
    {
      batchId: 'BATCH003',
      drugName: 'Ibuprofen 200mg',
      manufacturer: 'PharmaCorp Manufacturing',
      manufactureDate: new Date('2024-03-01').toISOString(),
      expiryDate: new Date('2025-12-31').toISOString(),
      currentLocation: 'HealthPlus Pharmacy',
      currentOwner: 'pharmacy1',
      isActive: true,
      movementHistory: [
        'Created by PharmaCorp Manufacturing',
        'Transferred to MedDistribution Inc',
        'Transferred to HealthPlus Pharmacy'
      ],
      ownerHistory: ['manufacturer1', 'distributor1', 'pharmacy1']
    }
  ];

  sampleDrugs.forEach(drug => {
    mockDrugs.set(drug.batchId, drug);
  });
}

// Routes

// Generate QR Code for a batch
app.post('/api/generate-qr', async (req, res) => {
  try {
    const { batchId } = req.body;
    
    if (!batchId) {
      return res.status(400).json({ error: 'Batch ID is required' });
    }

    // Create QR data with verification URL
    const qrData = {
      batchId: batchId,
      verifyUrl: `http://localhost:3000/verify/${batchId}`,
      timestamp: new Date().toISOString()
    };

    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData));
    
    res.json({
      success: true,
      qrCode: qrCodeDataURL,
      batchId: batchId,
      verifyUrl: qrData.verifyUrl
    });
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Get drug information by batch ID
app.get('/api/drug/:batchId', (req, res) => {
  try {
    const { batchId } = req.params;
    const drug = mockDrugs.get(batchId);
    
    if (!drug) {
      return res.status(404).json({ error: 'Drug not found' });
    }

    // Check if expired
    const isExpired = new Date() > new Date(drug.expiryDate);
    
    res.json({
      ...drug,
      isExpired,
      daysUntilExpiry: isExpired ? 0 : Math.ceil((new Date(drug.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
    });
  } catch (error) {
    console.error('Drug lookup error:', error);
    res.status(500).json({ error: 'Failed to retrieve drug information' });
  }
});

// Get all drugs
app.get('/api/drugs', (req, res) => {
  try {
    const drugs = Array.from(mockDrugs.values()).map(drug => {
      const isExpired = new Date() > new Date(drug.expiryDate);
      return {
        ...drug,
        isExpired,
        daysUntilExpiry: isExpired ? 0 : Math.ceil((new Date(drug.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
      };
    });
    
    res.json(drugs);
  } catch (error) {
    console.error('Drugs listing error:', error);
    res.status(500).json({ error: 'Failed to retrieve drugs' });
  }
});

// Create new drug (manufacturer only)
app.post('/api/drug', (req, res) => {
  try {
    const { batchId, drugName, manufacturer, expiryDate } = req.body;
    
    if (!batchId || !drugName || !manufacturer || !expiryDate) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (mockDrugs.has(batchId)) {
      return res.status(409).json({ error: 'Drug batch already exists' });
    }

    const newDrug = {
      batchId,
      drugName,
      manufacturer,
      manufactureDate: new Date().toISOString(),
      expiryDate: new Date(expiryDate).toISOString(),
      currentLocation: 'Manufacturing Facility',
      currentOwner: 'manufacturer1', // Default for demo
      isActive: true,
      movementHistory: [`Created by ${manufacturer}`],
      ownerHistory: ['manufacturer1']
    };

    mockDrugs.set(batchId, newDrug);
    
    res.status(201).json({
      success: true,
      drug: newDrug
    });
  } catch (error) {
    console.error('Drug creation error:', error);
    res.status(500).json({ error: 'Failed to create drug' });
  }
});

// Transfer drug ownership
app.post('/api/drug/:batchId/transfer', (req, res) => {
  try {
    const { batchId } = req.params;
    const { newOwner, newLocation } = req.body;
    
    const drug = mockDrugs.get(batchId);
    if (!drug) {
      return res.status(404).json({ error: 'Drug not found' });
    }

    if (!newOwner || !newLocation) {
      return res.status(400).json({ error: 'New owner and location are required' });
    }

    const participant = mockParticipants.get(newOwner);
    if (!participant) {
      return res.status(400).json({ error: 'Invalid participant' });
    }

    // Update drug record
    const currentOwnerData = mockParticipants.get(drug.currentOwner);
    drug.movementHistory.push(`Transferred from ${currentOwnerData?.name || 'Unknown'} to ${participant.name} at ${newLocation}`);
    drug.ownerHistory.push(newOwner);
    drug.currentOwner = newOwner;
    drug.currentLocation = newLocation;

    mockDrugs.set(batchId, drug);
    
    res.json({
      success: true,
      drug: drug
    });
  } catch (error) {
    console.error('Drug transfer error:', error);
    res.status(500).json({ error: 'Failed to transfer drug' });
  }
});

// Get participants
app.get('/api/participants', (req, res) => {
  try {
    const participants = Array.from(mockParticipants.entries()).map(([id, data]) => ({
      id,
      ...data
    }));
    
    res.json(participants);
  } catch (error) {
    console.error('Participants listing error:', error);
    res.status(500).json({ error: 'Failed to retrieve participants' });
  }
});

// Check for expiring drugs (alert system)
app.get('/api/alerts/expiring', (req, res) => {
  try {
    const daysThreshold = parseInt(req.query.days) || 30;
    const now = new Date();
    const thresholdDate = new Date(now.getTime() + (daysThreshold * 24 * 60 * 60 * 1000));
    
    const expiringDrugs = Array.from(mockDrugs.values()).filter(drug => {
      const expiryDate = new Date(drug.expiryDate);
      return expiryDate <= thresholdDate && expiryDate > now && drug.isActive;
    });
    
    res.json(expiringDrugs);
  } catch (error) {
    console.error('Expiring drugs check error:', error);
    res.status(500).json({ error: 'Failed to check expiring drugs' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    totalDrugs: mockDrugs.size,
    totalParticipants: mockParticipants.size
  });
});

// Initialize demo data
initializeDemoData();

app.listen(PORT, () => {
  console.log(`🚀 Drug Tracker Backend running on port ${PORT}`);
  console.log(`📊 Demo data initialized: ${mockDrugs.size} drugs, ${mockParticipants.size} participants`);
  console.log(`🔗 API endpoints available at http://localhost:${PORT}/api`);
});
