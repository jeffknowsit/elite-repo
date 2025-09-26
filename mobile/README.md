# Mobile Drug Scanner App

## Overview
A React Native mobile application for scanning QR codes and verifying drug authenticity.

## Features
- QR Code Scanner using device camera
- Real-time drug verification
- Blockchain integration
- Offline mode with sync capability
- Push notifications for expiry alerts

## Demo Implementation
For the hackathon demo, we can simulate the mobile app using the web interface with the following features:

### 1. QR Scanner Simulation
```javascript
// Simulated QR scan result
const simulateQRScan = (batchId) => {
  return {
    batchId: batchId,
    timestamp: new Date().toISOString(),
    scannedBy: "mobile-app",
    location: "consumer-location"
  };
};
```

### 2. Key Mobile Features to Demo
- **Instant Verification**: Scan → Verify → Result in under 3 seconds
- **Visual Indicators**: Green (Safe), Yellow (Expiring), Red (Expired/Counterfeit)
- **Supply Chain View**: Complete history from manufacturer to consumer
- **Offline Capability**: Cache recent scans for offline verification

### 3. Demo Flow
1. Consumer opens mobile app
2. Points camera at QR code on drug package
3. App automatically scans and sends batch ID to blockchain
4. Returns verification status with clear visual indicators
5. Shows full supply chain history
6. Allows reporting of issues

### 4. Technology Stack (For Full Implementation)
- **React Native** for cross-platform mobile development
- **React Native Camera** for QR scanning
- **Web3.js** for blockchain interaction
- **AsyncStorage** for offline data
- **Push Notifications** for alerts

## Installation (Future Development)
```bash
cd mobile
npm install
npx react-native run-android
# or
npx react-native run-ios
```

## Demo Data
The mobile app will connect to the same backend API and demonstrate:
- Real-time QR scanning
- Instant blockchain verification
- Consumer-friendly interface
- Alert system for unsafe drugs
