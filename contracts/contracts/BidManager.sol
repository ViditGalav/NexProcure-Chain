// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface ITenderManager {
    function isTenderOpen(uint256 _tenderId) external view returns (bool);
    function getTenderCreator(uint256 _tenderId) external view returns (address);
}

/**
 * @title BidManager
 * @dev Manages bid submissions and evaluations for tenders
 */
contract BidManager is Ownable, ReentrancyGuard {
    struct Bid {
        uint256 id;
        uint256 tenderId;
        address bidder;
        uint256 bidAmount;
        string proposalHash;
        uint256 estimatedDays;
        uint256 aiScore; // Stored as score * 100 (e.g., 850 = 8.50)
        bool evaluated;
        uint256 submittedAt;
    }

    ITenderManager public tenderManager;
    uint256 public bidCount;
    
    mapping(uint256 => Bid) public bids;
    mapping(uint256 => uint256[]) public tenderBids; // tenderId => bidId[]
    mapping(uint256 => mapping(address => bool)) public hasBid; // tenderId => bidder => bool

    event BidSubmitted(uint256 indexed bidId, uint256 indexed tenderId, address indexed bidder, uint256 amount);
    event BidEvaluated(uint256 indexed bidId, uint256 aiScore);
    event BidWon(uint256 indexed bidId, uint256 indexed tenderId, address indexed bidder);
    event BidRejected(uint256 indexed bidId, uint256 indexed tenderId);

    constructor(address _tenderManagerAddress) Ownable(msg.sender) {
        tenderManager = ITenderManager(_tenderManagerAddress);
    }

    /**
     * @dev Submit a bid for a tender
     */
    function submitBid(
        uint256 _tenderId,
        uint256 _bidAmount,
        string memory _proposalHash,
        uint256 _estimatedDays
    ) external nonReentrant returns (uint256) {
        require(tenderManager.isTenderOpen(_tenderId), "Tender is not open for bidding");
        require(!hasBid[_tenderId][msg.sender], "Already submitted a bid for this tender");
        require(_bidAmount > 0, "Bid amount must be greater than 0");
        require(_estimatedDays > 0, "Estimated days must be greater than 0");

        bidCount++;
        uint256 bidId = bidCount;

        bids[bidId] = Bid({
            id: bidId,
            tenderId: _tenderId,
            bidder: msg.sender,
            bidAmount: _bidAmount,
            proposalHash: _proposalHash,
            estimatedDays: _estimatedDays,
            aiScore: 0,
            evaluated: false,
            submittedAt: block.timestamp
        });

        tenderBids[_tenderId].push(bidId);
        hasBid[_tenderId][msg.sender] = true;

        emit BidSubmitted(bidId, _tenderId, msg.sender, _bidAmount);
        return bidId;
    }

    /**
     * @dev Store AI evaluation score for a bid (only owner/backend)
     */
    function setAIScore(uint256 _bidId, uint256 _aiScore) external onlyOwner {
        require(bids[_bidId].id != 0, "Bid does not exist");
        require(_aiScore <= 1000, "Score must be between 0 and 1000 (10.00 max)");

        bids[_bidId].aiScore = _aiScore;
        bids[_bidId].evaluated = true;

        emit BidEvaluated(_bidId, _aiScore);
    }

    /**
     * @dev Mark a bid as won
     */
    function markBidWon(uint256 _bidId) external onlyOwner {
        Bid storage bid = bids[_bidId];
        require(bid.id != 0, "Bid does not exist");
        
        emit BidWon(_bidId, bid.tenderId, bid.bidder);
    }

    /**
     * @dev Get bid details
     */
    function getBid(uint256 _bidId) external view returns (Bid memory) {
        require(bids[_bidId].id != 0, "Bid does not exist");
        return bids[_bidId];
    }

    /**
     * @dev Get all bid IDs for a tender
     */
    function getTenderBidIds(uint256 _tenderId) external view returns (uint256[] memory) {
        return tenderBids[_tenderId];
    }

    /**
     * @dev Get bid count for a tender
     */
    function getTenderBidCount(uint256 _tenderId) external view returns (uint256) {
        return tenderBids[_tenderId].length;
    }

    /**
     * @dev Check if address has bid on a tender
     */
    function hasSubmittedBid(uint256 _tenderId, address _bidder) external view returns (bool) {
        return hasBid[_tenderId][_bidder];
    }
}
