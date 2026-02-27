// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title TenderManager
 * @dev Manages government tender lifecycle on-chain
 */
contract TenderManager is Ownable, ReentrancyGuard {
    enum TenderStatus { Open, Closed, Awarded, Completed }

    struct Tender {
        uint256 id;
        string title;
        string description;
        uint256 budget;
        uint256 deadline;
        string requirements;
        address creator;
        TenderStatus status;
        address winner;
        uint256 createdAt;
    }

    uint256 public tenderCount;
    mapping(uint256 => Tender) public tenders;
    uint256[] public tenderIds;

    event TenderCreated(uint256 indexed tenderId, string title, uint256 budget, address indexed creator);
    event TenderClosed(uint256 indexed tenderId, address indexed closedBy);
    event TenderAwarded(uint256 indexed tenderId, address indexed winner, address indexed awardedBy);
    event TenderCompleted(uint256 indexed tenderId);

    constructor() Ownable(msg.sender) {}

    /**
     * @dev Create a new tender
     */
    function createTender(
        string memory _title,
        string memory _description,
        uint256 _budget,
        uint256 _deadline,
        string memory _requirements
    ) external returns (uint256) {
        tenderCount++;
        uint256 tenderId = tenderCount;

        tenders[tenderId] = Tender({
            id: tenderId,
            title: _title,
            description: _description,
            budget: _budget,
            deadline: _deadline,
            requirements: _requirements,
            creator: msg.sender,
            status: TenderStatus.Open,
            winner: address(0),
            createdAt: block.timestamp
        });

        tenderIds.push(tenderId);

        emit TenderCreated(tenderId, _title, _budget, msg.sender);
        return tenderId;
    }

    /**
     * @dev Close tender bidding - only tender creator
     */
    function closeTender(uint256 _tenderId) external {
        Tender storage tender = tenders[_tenderId];
        require(tender.id != 0, "Tender does not exist");
        require(tender.creator == msg.sender, "Only tender creator can close");
        require(tender.status == TenderStatus.Open, "Tender is not open");

        tender.status = TenderStatus.Closed;
        emit TenderClosed(_tenderId, msg.sender);
    }

    /**
     * @dev Award tender to a winning bidder
     */
    function awardTender(uint256 _tenderId, address _winner) external {
        Tender storage tender = tenders[_tenderId];
        require(tender.id != 0, "Tender does not exist");
        require(tender.creator == msg.sender, "Only tender creator can award");
        require(
            tender.status == TenderStatus.Open || tender.status == TenderStatus.Closed,
            "Tender cannot be awarded"
        );

        tender.status = TenderStatus.Awarded;
        tender.winner = _winner;
        emit TenderAwarded(_tenderId, _winner, msg.sender);
    }

    /**
     * @dev Mark tender as completed
     */
    function completeTender(uint256 _tenderId) external {
        Tender storage tender = tenders[_tenderId];
        require(tender.id != 0, "Tender does not exist");
        require(tender.creator == msg.sender, "Only tender creator can complete");
        require(tender.status == TenderStatus.Awarded, "Tender must be awarded first");

        tender.status = TenderStatus.Completed;
        emit TenderCompleted(_tenderId);
    }

    /**
     * @dev Get tender details
     */
    function getTender(uint256 _tenderId) external view returns (Tender memory) {
        require(tenders[_tenderId].id != 0, "Tender does not exist");
        return tenders[_tenderId];
    }

    /**
     * @dev Get all tender IDs
     */
    function getAllTenderIds() external view returns (uint256[] memory) {
        return tenderIds;
    }

    /**
     * @dev Get tender status
     */
    function getTenderStatus(uint256 _tenderId) external view returns (TenderStatus) {
        require(tenders[_tenderId].id != 0, "Tender does not exist");
        return tenders[_tenderId].status;
    }

    /**
     * @dev Check if tender is open for bidding
     */
    function isTenderOpen(uint256 _tenderId) external view returns (bool) {
        return tenders[_tenderId].status == TenderStatus.Open;
    }

    /**
     * @dev Get tender creator
     */
    function getTenderCreator(uint256 _tenderId) external view returns (address) {
        require(tenders[_tenderId].id != 0, "Tender does not exist");
        return tenders[_tenderId].creator;
    }
}
