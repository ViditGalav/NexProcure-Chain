// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ProcurementApproval {
    address public immutable owner;

    enum Role { NONE, PROCUREMENT, APPROVER, AUDITOR }
    mapping(address => Role) public roles;

    struct ProcurementContract {
        uint256 id;
        string title;
        string description;
        string supplierName;
        address creator;
        uint256 value;
        string fileHash;
        uint256 approvals;
        bool isApproved;
        uint256 lastModified;
        uint256 startDate;
        uint256 deliveryDate;
        bool isRejected;
        string rejectionReason;
    }

    struct ContractModificationRequest {
        uint256 contractId;
        string newTitle;
        string newDescription;
        uint256 newValue;
        uint256 newDeliveryDate;
        string newFileHash;
        address submittedBy;
        bool isReviewed;
        bool isApproved;
        uint256 approvals;
        uint256 timestamp;
    }

    struct AuditLog {
        uint256 timestamp;
        string action;
        address actor;
        string notes;
    }

    struct FraudFlag {
        bool flagged;
        string reason;
        uint256 timestamp;
    }

    uint256 public contractCounter;
    address[] public approvers;

    mapping(uint256 => ProcurementContract) private contractStorage;
    mapping(uint256 => ContractModificationRequest) private modificationRequests;
    uint256[] private modificationRequestIds;
    mapping(uint256 => bool) private hasPendingModification;
    mapping(uint256 => mapping(address => bool)) public approvedBy;
    mapping(uint256 => mapping(address => bool)) public reviewedBy;
    mapping(uint256 => AuditLog[]) private auditLogs;
    mapping(uint256 => FraudFlag) public fraudFlags;

    uint256 public constant MAX_VALUE_INCREASE_PERCENT = 10;
    uint256 public constant MAX_MODIFICATION_VALUE_INCREASE_PERCENT = 25;
    uint256 public constant MAX_TIME_EXTENSION_DAYS = 30;

    constructor(address[] memory _approvers, address[] memory _auditors) {
        owner = msg.sender;
        if (roles[msg.sender] == Role.NONE) {
            roles[msg.sender] = Role.PROCUREMENT;
        }

        for (uint256 i = 0; i < _approvers.length; i++) {
            require(roles[_approvers[i]] == Role.NONE, "Approver already assigned");
            roles[_approvers[i]] = Role.APPROVER;
            approvers.push(_approvers[i]);
        }

        for (uint256 i = 0; i < _auditors.length; i++) {
            require(roles[_auditors[i]] == Role.NONE, "Auditor already assigned");
            roles[_auditors[i]] = Role.AUDITOR;
        }
    }

    function hasModificationRequest(uint256 _contractId) external view returns (bool) {
        return hasPendingModification[_contractId];
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner allowed");
        _;
    }

    modifier onlyApprover() {
        require(roles[msg.sender] == Role.APPROVER, "Only approvers allowed");
        _;
    }

    modifier onlyProcurementOfficer() {
        require(roles[msg.sender] == Role.PROCUREMENT, "Only procurement officers allowed");
        _;
    }

    modifier onlyAuditor() {
        require(roles[msg.sender] == Role.AUDITOR, "Only auditors allowed");
        _;
    }

    modifier onlyReviewer() {
        require(
            roles[msg.sender] == Role.APPROVER || roles[msg.sender] == Role.AUDITOR,
            "Only reviewers allowed"
        );
        _;
    }

    modifier validContract(uint256 _id) {
        require(_id > 0 && _id <= contractCounter, "Contract does not exist");
        _;
    }

    function contractExists(uint256 id) public view returns (bool) {
        return id > 0 && id <= contractCounter && contractStorage[id].id != 0;
    }

    function createContract(
        string memory _title,
        string memory _description,
        string memory _supplierName,
        uint256 _value,
        string memory _fileHash,
        uint256 _startDate,
        uint256 _deliveryDate
    ) public onlyProcurementOfficer returns (uint256) {
        require(bytes(_title).length > 0, "Title required");
        require(bytes(_description).length > 0, "Description required");
        require(bytes(_supplierName).length > 0, "Supplier name required");
        require(_value > 0, "Value must be > 0");
        require(bytes(_fileHash).length > 0, "File hash required");
        require(_deliveryDate > block.timestamp, "Delivery must be in future");
        require(_startDate >= block.timestamp, "Start date must be now or future");
        require(_deliveryDate > _startDate, "End date must be after start date");

        contractCounter += 1;
        uint256 newId = contractCounter;

        contractStorage[newId] = ProcurementContract({
            id: newId,
            title: _title,
            description: _description,
            supplierName: _supplierName,
            creator: msg.sender,
            value: _value,
            fileHash: _fileHash,
            approvals: 0,
            isApproved: false,
            lastModified: block.timestamp,
            startDate: _startDate,
            deliveryDate: _deliveryDate,
            isRejected: false,
            rejectionReason: ""
        });

        emit ContractCreated(newId, _title, msg.sender);
        _logAudit(newId, "Contract Created", msg.sender, _title);
        return newId;
    }

    function approveContract(uint256 _id) public onlyApprover validContract(_id) {
        ProcurementContract storage c = contractStorage[_id];
        require(!c.isApproved, "Already fully approved");
        require(!c.isRejected, "Contract has been rejected");
        require(!approvedBy[_id][msg.sender], "Already approved");

        approvedBy[_id][msg.sender] = true;
        c.approvals++;
        c.lastModified = block.timestamp;

        emit ContractApproved(_id, msg.sender);
        _logAudit(_id, "Contract Approved", msg.sender, "");

        if (c.approvals >= approvers.length) {
            c.isApproved = true;
            emit ContractFullyApproved(_id);
            _logAudit(_id, "Contract Fully Approved", msg.sender, "");
        }
    }

    function rejectContract(uint256 _id, string memory reason) public onlyApprover validContract(_id) {
        ProcurementContract storage c = contractStorage[_id];
        require(!c.isApproved, "Cannot reject an approved contract");
        require(!c.isRejected, "Contract already rejected");

        c.isRejected = true;
        c.rejectionReason = reason;
        c.lastModified = block.timestamp;

        emit ContractRejected(_id, msg.sender, reason);
        _logAudit(_id, "Contract Rejected", msg.sender, reason);
    }

    function modifyContractValue(uint256 _id, uint256 _newValue) public onlyProcurementOfficer validContract(_id) {
        ProcurementContract storage c = contractStorage[_id];
        require(!c.isApproved, "Cannot modify approved contract");
        require(!c.isRejected, "Contract has been rejected");
        uint256 maxAllowedValue = c.value + (c.value * MAX_VALUE_INCREASE_PERCENT) / 100;
        require(_newValue <= maxAllowedValue, "Value increase exceeds 10% limit");

        c.value = _newValue;
        c.lastModified = block.timestamp;

        emit ContractModified(_id, _newValue, msg.sender);
        _logAudit(_id, "Direct Value Modified", msg.sender, "Within 10% limit");
    }

    function modifyContract(
        uint256 _id,
        string memory newTitle,
        string memory newDescription,
        string memory newSupplierName,
        uint256 newValue,
        string memory newFileHash,
        uint256 newDeliveryDate
    ) public onlyProcurementOfficer validContract(_id) {
        ProcurementContract storage c = contractStorage[_id];
        require(!c.isApproved, "Cannot modify approved contract");

        c.title = newTitle;
        c.description = newDescription;
        c.supplierName = newSupplierName;
        c.value = newValue;
        c.fileHash = newFileHash;
        c.deliveryDate = newDeliveryDate;
        c.lastModified = block.timestamp;

        emit ContractModified(_id, newValue, msg.sender);
        _logAudit(_id, "Contract Modified", msg.sender, "Full direct update");
    }

    function submitModificationRequest(
        uint256 _contractId,
        string memory _newTitle,
        string memory _newDescription,
        uint256 _newValue,
        uint256 _newDeliveryDate,
        string memory _newFileHash
    ) public onlyProcurementOfficer validContract(_contractId) {
        require(!hasPendingModification[_contractId], "Pending modification exists");

        ProcurementContract storage c = contractStorage[_contractId];
        require(!c.isRejected, "Contract has been rejected");
        uint256 maxAllowedValue = c.value + (c.value * MAX_MODIFICATION_VALUE_INCREASE_PERCENT) / 100;
        require(_newValue <= maxAllowedValue, "Value increase exceeds 25% limit");

        uint256 maxAllowedDeliveryDate = c.deliveryDate + (MAX_TIME_EXTENSION_DAYS * 1 days);
        require(_newDeliveryDate <= maxAllowedDeliveryDate, "Delivery extension exceeds 30 days");

        bool suspicious = false;
        string memory reason = "";

        if (_newValue >= maxAllowedValue - (c.value / 100)) {
            suspicious = true;
            reason = "Value increase is very close to 25% limit";
        }

        if (_newDeliveryDate >= maxAllowedDeliveryDate - 1 days) {
            suspicious = true;
            if (bytes(reason).length > 0) {
                reason = string(abi.encodePacked(reason, " + delivery extension near 30-day max"));
            } else {
                reason = "Delivery extension is very close to 30-day limit";
            }
        }

        if (suspicious) {
            fraudFlags[_contractId] = FraudFlag({
                flagged: true,
                reason: reason,
                timestamp: block.timestamp
            });
            emit FraudDetected(_contractId, reason);
        }

        for (uint256 i = 0; i < approvers.length; i++) {
            reviewedBy[_contractId][approvers[i]] = false;
        }

        modificationRequests[_contractId] = ContractModificationRequest({
            contractId: _contractId,
            newTitle: _newTitle,
            newDescription: _newDescription,
            newValue: _newValue,
            newDeliveryDate: _newDeliveryDate,
            newFileHash: _newFileHash,
            submittedBy: msg.sender,
            isReviewed: false,
            isApproved: false,
            approvals: 0,
            timestamp: block.timestamp
        });

        modificationRequestIds.push(_contractId);
        hasPendingModification[_contractId] = true;

        emit ModificationRequested(_contractId, _newValue, msg.sender);
        _logAudit(_contractId, "Modification Requested", msg.sender, _newDescription);
    }

    function reviewModificationRequest(uint256 _contractId, bool approve) public onlyApprover validContract(_contractId) {
        require(hasPendingModification[_contractId], "No pending modification");
        require(!reviewedBy[_contractId][msg.sender], "Already reviewed");

        reviewedBy[_contractId][msg.sender] = true;
        ContractModificationRequest storage req = modificationRequests[_contractId];
        if (approve) {
            req.approvals++;
        }

        emit ModificationReviewed(_contractId, msg.sender, approve);
        _logAudit(_contractId, "Modification Reviewed", msg.sender, approve ? "Approved" : "Rejected");

        if (req.approvals >= approvers.length) {
            ProcurementContract storage c = contractStorage[_contractId];
            c.title = req.newTitle;
            c.description = req.newDescription;
            c.value = req.newValue;
            c.deliveryDate = req.newDeliveryDate;
            c.fileHash = req.newFileHash;
            c.lastModified = block.timestamp;

            req.isReviewed = true;
            req.isApproved = true;
            hasPendingModification[_contractId] = false;

            emit ModificationApplied(_contractId, req.newValue, msg.sender);
            _logAudit(_contractId, "Modification Applied", msg.sender, "");
        } else if (req.approvals <= approvers.length / 2 && countReviewed(_contractId) == approvers.length) {
            req.isReviewed = true;
            req.isApproved = false;
            hasPendingModification[_contractId] = false;
            emit ModificationRejected(_contractId, msg.sender);
            _logAudit(_contractId, "Modification Rejected", msg.sender, "");
        }
    }

    function countReviewed(uint256 _contractId) internal view returns (uint256 count) {
        for (uint256 i = 0; i < approvers.length; i++) {
            if (reviewedBy[_contractId][approvers[i]]) {
                count++;
            }
        }
    }

    function getAuditLogs(uint256 _contractId) public view onlyAuditor returns (AuditLog[] memory) {
        return auditLogs[_contractId];
    }

    function getModificationRequest(uint256 contractId) public view onlyReviewer returns (
        uint256 contractId_,
        string memory newTitle,
        string memory newDescription,
        uint256 newValue,
        uint256 newDeliveryDate,
        string memory newFileHash,
        address submittedBy,
        bool isReviewed,
        bool isApproved,
        uint256 approvals
    ) {
        ContractModificationRequest storage r = modificationRequests[contractId];
        return (
            r.contractId,
            r.newTitle,
            r.newDescription,
            r.newValue,
            r.newDeliveryDate,
            r.newFileHash,
            r.submittedBy,
            r.isReviewed,
            r.isApproved,
            r.approvals
        );
    }

    function getContract(uint256 _id) public view validContract(_id) returns (
        uint256, string memory, string memory, string memory,
        address, uint256, string memory, uint256, bool, uint256,
        uint256, uint256,
        bool, string memory
    ) {
        ProcurementContract storage c = contractStorage[_id];
        return (
            c.id, c.title, c.description, c.supplierName,
            c.creator, c.value, c.fileHash,
            c.approvals, c.isApproved, c.lastModified,
            c.startDate, c.deliveryDate,
            c.isRejected, c.rejectionReason
        );
    }

    function getContractByIndex(uint256 id) public view returns (
        uint256, string memory, string memory, string memory,
        address, uint256, string memory, uint256, bool, uint256,
        uint256, uint256,
        bool, string memory
    ) {
        require(contractExists(id), "Invalid contract ID");
        ProcurementContract storage c = contractStorage[id];
        return (
            c.id, c.title, c.description, c.supplierName,
            c.creator, c.value, c.fileHash,
            c.approvals, c.isApproved, c.lastModified,
            c.startDate, c.deliveryDate,
            c.isRejected, c.rejectionReason
        );
    }

    function getTotalContracts() public view returns (uint256) {
        return contractCounter;
    }

    function getUserRole(address _user) public view returns (Role) {
        return roles[_user];
    }

    function getFraudFlag(uint256 _contractId) public view onlyAuditor returns (bool, string memory, uint256) {
        FraudFlag storage flag = fraudFlags[_contractId];
        return (flag.flagged, flag.reason, flag.timestamp);
    }

    function hasApproved(uint256 _contractId, address _user) public view returns (bool) {
        return approvedBy[_contractId][_user];
    }
    
    function isApprover(address _user) public view returns (bool) {
        return roles[_user] == Role.APPROVER;
    }

    function hasReviewed(uint256 _contractId, address _user) public view returns (bool) {
        return reviewedBy[_contractId][_user];
    }

    function isModificationPending(uint256 _contractId) public view returns (bool) {
        require(contractExists(_contractId), "Invalid contract ID");
        return hasPendingModification[_contractId];
    }

    function getTotalModificationRequests() public view returns (uint256) {
        return modificationRequestIds.length;
    }

    function getModificationRequestByIndex(uint256 index) public view onlyAuditor returns (
        uint256 contractId,
        address submittedBy,
        uint256 newValue,
        uint256 originalValue,
        uint256 timestamp,
        bool isApproved
    ) {
        require(index < modificationRequestIds.length, "Invalid modification index");

        uint256 id = modificationRequestIds[index];
        ContractModificationRequest storage req = modificationRequests[id];
        ProcurementContract storage c = contractStorage[id];

        return (
            req.contractId,
            req.submittedBy,
            req.newValue,
            c.value,
            req.timestamp,
            req.isApproved
        );
    }

    function _logAudit(uint256 _contractId, string memory action, address actor, string memory notes) internal {
        auditLogs[_contractId].push(AuditLog(block.timestamp, action, actor, notes));
        emit AuditLogEvent(_contractId, block.timestamp, actor, action, notes);
    }

    event ContractCreated(uint256 id, string title, address indexed creator);
    event ContractApproved(uint256 id, address indexed approver);
    event ContractFullyApproved(uint256 id);
    event ContractModified(uint256 id, uint256 newValue, address indexed modifiedBy);
    event ModificationRequested(uint256 contractId, uint256 newValue, address indexed requestedBy);
    event ModificationReviewed(uint256 contractId, address indexed reviewer, bool approved);
    event ModificationApplied(uint256 contractId, uint256 newValue, address indexed appliedBy);
    event ModificationRejected(uint256 contractId, address indexed rejectedBy);
    event FraudDetected(uint256 contractId, string reason);
    event ContractRejected(uint256 id, address indexed rejectedBy, string reason);
    event AuditLogEvent(uint256 indexed contractId,uint256 timestamp,address actor,string action,string notes);
}

