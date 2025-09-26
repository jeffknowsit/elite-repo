// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DrugTracker {
    
    struct Drug {
        string batchId;
        string drugName;
        string manufacturer;
        uint256 manufactureDate;
        uint256 expiryDate;
        string currentLocation;
        address currentOwner;
        bool isActive;
        string[] movementHistory;
        address[] ownerHistory;
    }

    struct Participant {
        string name;
        string role; // "manufacturer", "distributor", "pharmacy", "consumer"
        bool isActive;
    }

    mapping(string => Drug) public drugs;
    mapping(address => Participant) public participants;
    string[] public drugBatches;
    
    event DrugCreated(string batchId, string drugName, string manufacturer);
    event DrugTransferred(string batchId, address from, address to, string location);
    event ParticipantRegistered(address participant, string name, string role);
    event DrugExpired(string batchId);
    
    modifier onlyActiveParticipant() {
        require(participants[msg.sender].isActive, "Not an active participant");
        _;
    }
    
    modifier onlyDrugOwner(string memory batchId) {
        require(drugs[batchId].currentOwner == msg.sender, "Not the current owner");
        _;
    }
    
    modifier drugExists(string memory batchId) {
        require(bytes(drugs[batchId].batchId).length > 0, "Drug does not exist");
        _;
    }

    function registerParticipant(
        address _address,
        string memory _name,
        string memory _role
    ) external {
        participants[_address] = Participant({
            name: _name,
            role: _role,
            isActive: true
        });
        
        emit ParticipantRegistered(_address, _name, _role);
    }

    function createDrug(
        string memory _batchId,
        string memory _drugName,
        string memory _manufacturer,
        uint256 _expiryDate
    ) external onlyActiveParticipant {
        require(bytes(drugs[_batchId].batchId).length == 0, "Drug already exists");
        require(keccak256(abi.encodePacked(participants[msg.sender].role)) == keccak256(abi.encodePacked("manufacturer")), "Only manufacturers can create drugs");
        
        string[] memory initialHistory = new string[](1);
        initialHistory[0] = string(abi.encodePacked("Created by ", _manufacturer));
        
        address[] memory initialOwners = new address[](1);
        initialOwners[0] = msg.sender;
        
        drugs[_batchId] = Drug({
            batchId: _batchId,
            drugName: _drugName,
            manufacturer: _manufacturer,
            manufactureDate: block.timestamp,
            expiryDate: _expiryDate,
            currentLocation: "Manufacturing Facility",
            currentOwner: msg.sender,
            isActive: true,
            movementHistory: initialHistory,
            ownerHistory: initialOwners
        });
        
        drugBatches.push(_batchId);
        
        emit DrugCreated(_batchId, _drugName, _manufacturer);
    }

    function transferDrug(
        string memory _batchId,
        address _newOwner,
        string memory _newLocation
    ) external onlyActiveParticipant onlyDrugOwner(_batchId) drugExists(_batchId) {
        require(participants[_newOwner].isActive, "New owner is not an active participant");
        require(drugs[_batchId].isActive, "Drug is not active");
        
        Drug storage drug = drugs[_batchId];
        
        // Update movement history
        string memory movementRecord = string(abi.encodePacked(
            "Transferred from ", participants[msg.sender].name,
            " to ", participants[_newOwner].name,
            " at ", _newLocation
        ));
        drug.movementHistory.push(movementRecord);
        drug.ownerHistory.push(_newOwner);
        
        // Update current state
        drug.currentOwner = _newOwner;
        drug.currentLocation = _newLocation;
        
        emit DrugTransferred(_batchId, msg.sender, _newOwner, _newLocation);
    }

    function getDrugInfo(string memory _batchId) external view drugExists(_batchId) returns (
        string memory batchId,
        string memory drugName,
        string memory manufacturer,
        uint256 manufactureDate,
        uint256 expiryDate,
        string memory currentLocation,
        address currentOwner,
        bool isActive,
        bool isExpired
    ) {
        Drug storage drug = drugs[_batchId];
        bool expired = block.timestamp > drug.expiryDate;
        
        return (
            drug.batchId,
            drug.drugName,
            drug.manufacturer,
            drug.manufactureDate,
            drug.expiryDate,
            drug.currentLocation,
            drug.currentOwner,
            drug.isActive,
            expired
        );
    }

    function getDrugHistory(string memory _batchId) external view drugExists(_batchId) returns (
        string[] memory movementHistory,
        address[] memory ownerHistory
    ) {
        Drug storage drug = drugs[_batchId];
        return (drug.movementHistory, drug.ownerHistory);
    }

    function checkExpiry(string memory _batchId) external drugExists(_batchId) returns (bool) {
        Drug storage drug = drugs[_batchId];
        if (block.timestamp > drug.expiryDate && drug.isActive) {
            drug.isActive = false;
            emit DrugExpired(_batchId);
            return true;
        }
        return false;
    }

    function getAllDrugs() external view returns (string[] memory) {
        return drugBatches;
    }

    function getParticipantInfo(address _address) external view returns (
        string memory name,
        string memory role,
        bool isActive
    ) {
        Participant storage participant = participants[_address];
        return (participant.name, participant.role, participant.isActive);
    }
}
