// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AuditTrail
 * @dev Immutable on-chain audit log for all system actions
 */
contract AuditTrail {
    struct AuditEntry {
        uint256 id;
        string action;        // CREATE, UPDATE, AWARD, BID, DELETE
        string entityType;    // tender, bid, contractor
        uint256 entityId;
        address performer;
        string detailsHash;   // Hash of the detailed JSON data
        uint256 timestamp;
    }

    uint256 public entryCount;
    mapping(uint256 => AuditEntry) public entries;
    uint256[] public entryIds;

    // Index by entity type + id
    mapping(string => mapping(uint256 => uint256[])) public entityEntries;
    // Index by performer
    mapping(address => uint256[]) public performerEntries;

    event AuditLogCreated(
        uint256 indexed entryId,
        string action,
        string entityType,
        uint256 entityId,
        address indexed performer,
        uint256 timestamp
    );

    /**
     * @dev Log an action - anyone can log (public transparency)
     */
    function logAction(
        string memory _action,
        string memory _entityType,
        uint256 _entityId,
        string memory _detailsHash
    ) external returns (uint256) {
        entryCount++;
        uint256 entryId = entryCount;

        entries[entryId] = AuditEntry({
            id: entryId,
            action: _action,
            entityType: _entityType,
            entityId: _entityId,
            performer: msg.sender,
            detailsHash: _detailsHash,
            timestamp: block.timestamp
        });

        entryIds.push(entryId);
        entityEntries[_entityType][_entityId].push(entryId);
        performerEntries[msg.sender].push(entryId);

        emit AuditLogCreated(entryId, _action, _entityType, _entityId, msg.sender, block.timestamp);
        return entryId;
    }

    /**
     * @dev Get audit entry by ID
     */
    function getEntry(uint256 _entryId) external view returns (AuditEntry memory) {
        require(entries[_entryId].id != 0, "Entry does not exist");
        return entries[_entryId];
    }

    /**
     * @dev Get all entry IDs
     */
    function getAllEntryIds() external view returns (uint256[] memory) {
        return entryIds;
    }

    /**
     * @dev Get entries for a specific entity
     */
    function getEntityEntries(string memory _entityType, uint256 _entityId) external view returns (uint256[] memory) {
        return entityEntries[_entityType][_entityId];
    }

    /**
     * @dev Get entries by performer
     */
    function getPerformerEntries(address _performer) external view returns (uint256[] memory) {
        return performerEntries[_performer];
    }

    /**
     * @dev Get total entry count
     */
    function getEntryCount() external view returns (uint256) {
        return entryCount;
    }
}
