import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

// Components
import Dashboard from './components/Dashboard';
import DrugScanner from './components/DrugScanner';
import ManufacturerPanel from './components/ManufacturerPanel';
import DrugVerification from './components/DrugVerification';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrugs();
  }, []);

  const fetchDrugs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/drugs');
      setDrugs(response.data);
    } catch (error) {
      console.error('Error fetching drugs:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard drugs={drugs} loading={loading} onRefresh={fetchDrugs} />;
      case 'scanner':
        return <DrugScanner />;
      case 'manufacturer':
        return <ManufacturerPanel onDrugCreated={fetchDrugs} />;
      case 'verify':
        return <DrugVerification />;
      default:
        return <Dashboard drugs={drugs} loading={loading} onRefresh={fetchDrugs} />;
    }
  };

  return (
    <div className="App">
      <div className="header">
        <h1>🏥 Safe Drug Distribution System</h1>
        <p>Blockchain-powered drug tracking with QR code verification</p>
      </div>
      
      <div className="navigation">
        <button 
          className={`nav-button ${currentView === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentView('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={`nav-button ${currentView === 'scanner' ? 'active' : ''}`}
          onClick={() => setCurrentView('scanner')}
        >
          📱 QR Scanner
        </button>
        <button 
          className={`nav-button ${currentView === 'manufacturer' ? 'active' : ''}`}
          onClick={() => setCurrentView('manufacturer')}
        >
          🏭 Manufacturer
        </button>
        <button 
          className={`nav-button ${currentView === 'verify' ? 'active' : ''}`}
          onClick={() => setCurrentView('verify')}
        >
          ✅ Verify Drug
        </button>
      </div>

      <div className="container">
        {renderContent()}
      </div>

      <footer style={{ 
        background: '#2d3748', 
        color: 'white', 
        padding: '20px', 
        marginTop: '50px',
        textAlign: 'center'
      }}>
        <p>© 2024 VIT Hackathon - Safe Drug Distribution System</p>
        <p>Built with React, Node.js, Solidity & ❤️</p>
      </footer>
    </div>
  );
}

export default App;
