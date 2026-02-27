// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ReputationSystem
 * @dev Manages contractor profiles and reputation scoring on-chain
 */
contract ReputationSystem is Ownable {
    struct Contractor {
        address walletAddress;
        string name;
        string registrationId;
        uint256 reputationScore; // Stored as score * 100 (e.g., 850 = 8.50)
        uint256 pastProjects;
        uint256 completionRate;  // Stored as rate * 100 (e.g., 9500 = 95.00%)
        uint256 averageRating;   // Stored as rating * 100 (e.g., 450 = 4.50)
        bool registered;
        uint256 registeredAt;
    }

    mapping(address => Contractor) public contractors;
    address[] public contractorAddresses;
    uint256 public contractorCount;

    event ContractorRegistered(address indexed walletAddress, string name, string registrationId);
    event ReputationUpdated(address indexed walletAddress, uint256 newScore, uint256 newProjects, uint256 newCompletionRate);

    constructor() Ownable(msg.sender) {}

    /**
     * @dev Register a new contractor
     */
    function registerContractor(
        address _walletAddress,
        string memory _name,
        string memory _registrationId,
        uint256 _reputationScore,
        uint256 _pastProjects,
        uint256 _completionRate,
        uint256 _averageRating
    ) external {
        require(!contractors[_walletAddress].registered, "Contractor already registered");
        require(_reputationScore <= 1000, "Reputation score max is 10.00 (1000)");
        require(_completionRate <= 10000, "Completion rate max is 100.00% (10000)");
        require(_averageRating <= 500, "Average rating max is 5.00 (500)");

        contractors[_walletAddress] = Contractor({
            walletAddress: _walletAddress,
            name: _name,
            registrationId: _registrationId,
            reputationScore: _reputationScore,
            pastProjects: _pastProjects,
            completionRate: _completionRate,
            averageRating: _averageRating,
            registered: true,
            registeredAt: block.timestamp
        });

        contractorAddresses.push(_walletAddress);
        contractorCount++;

        emit ContractorRegistered(_walletAddress, _name, _registrationId);
    }

    /**
     * @dev Update contractor reputation after project completion
     */
    function updateReputation(
        address _walletAddress,
        uint256 _newReputationScore,
        uint256 _completedProjects,
        uint256 _newCompletionRate,
        uint256 _newAverageRating
    ) external onlyOwner {
        require(contractors[_walletAddress].registered, "Contractor not registered");
        
        Contractor storage contractor = contractors[_walletAddress];
        contractor.reputationScore = _newReputationScore;
        contractor.pastProjects = _completedProjects;
        contractor.completionRate = _newCompletionRate;
        contractor.averageRating = _newAverageRating;

        emit ReputationUpdated(_walletAddress, _newReputationScore, _completedProjects, _newCompletionRate);
    }

    /**
     * @dev Get contractor details
     */
    function getContractor(address _walletAddress) external view returns (Contractor memory) {
        require(contractors[_walletAddress].registered, "Contractor not registered");
        return contractors[_walletAddress];
    }

    /**
     * @dev Get all contractor addresses
     */
    function getAllContractorAddresses() external view returns (address[] memory) {
        return contractorAddresses;
    }

    /**
     * @dev Check if contractor is registered
     */
    function isRegistered(address _walletAddress) external view returns (bool) {
        return contractors[_walletAddress].registered;
    }

    /**
     * @dev Get reputation score
     */
    function getReputationScore(address _walletAddress) external view returns (uint256) {
        require(contractors[_walletAddress].registered, "Contractor not registered");
        return contractors[_walletAddress].reputationScore;
    }
}
