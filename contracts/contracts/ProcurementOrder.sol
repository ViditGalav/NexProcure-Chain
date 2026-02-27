// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title ProcurementOrder - Escrow and Order Management for a Procurement Platform
/// @notice Manages procurement orders between buyers and sellers
/// @dev Implements secure escrow with state machine for order lifecycle management
/// @custom:security-contact security@example.com
contract ProcurementOrder is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    /// @notice Enum representing the possible states of an order
    /// @dev Orders progress through these states: Created -> Confirmed -> Delivered
    enum OrderState {
        Created,    // Order created, tokens in escrow
        Confirmed,  // Seller confirmed, ready for delivery
        Delivered,  // Delivered, payment released
        Cancelled   // Order cancelled, tokens refunded
    }

    /// @notice Structure representing a procurement order
    /// @dev No personal data stored on-chain for compliance
    struct Order {
        uint256 orderId;        // Unique order identifier
        address buyer;          // Address of the buyer
        address seller;         // Address of the seller
        uint256 amount;         // Token amount held in escrow
        bytes32 productHash;    // Hash reference for off-chain product data
        OrderState state;       // Current state of the order
        uint256 createdAt;      // Timestamp of order creation
        uint256 updatedAt;      // Timestamp of last state change
    }

    /// @notice The ERC-20 token used for payments
    IERC20 public immutable paymentToken;

    /// @notice Counter for generating unique order IDs
    uint256 private _orderIdCounter;

    /// @notice Mapping of order ID to Order struct
    mapping(uint256 => Order) private _orders;

    /// @notice Mapping of buyer address to their order IDs
    mapping(address => uint256[]) private _buyerOrders;

    /// @notice Mapping of seller address to their order IDs
    mapping(address => uint256[]) private _sellerOrders;

    /// @notice Emitted when a new order is created
    event OrderCreated(
        uint256 indexed orderId,
        address indexed buyer,
        address indexed seller,
        uint256 amount,
        bytes32 productHash
    );

    /// @notice Emitted when an order is confirmed by the seller
    event OrderConfirmed(uint256 indexed orderId, address indexed seller);

    /// @notice Emitted when an order is marked as delivered
    event OrderDelivered(
        uint256 indexed orderId,
        address indexed seller,
        uint256 amount
    );

    /// @notice Emitted when an order is cancelled
    event OrderCancelled(
        uint256 indexed orderId,
        address indexed cancelledBy,
        uint256 refundAmount
    );

    /// @notice Thrown when caller is not the order buyer
    error NotBuyer();
    /// @notice Thrown when caller is not the order seller
    error NotSeller();
    /// @notice Thrown when order is not in expected state
    error InvalidOrderState(OrderState current, OrderState expected);
    /// @notice Thrown when order does not exist
    error OrderNotFound(uint256 orderId);
    /// @notice Thrown when amount is zero
    error ZeroAmount();
    /// @notice Thrown when address is zero
    error ZeroAddress();
    /// @notice Thrown when buyer and seller are the same
    error SameAddress();

    modifier onlyBuyer(uint256 orderId) {
        if (_orders[orderId].buyer != msg.sender) revert NotBuyer();
        _;
    }

    modifier onlySeller(uint256 orderId) {
        if (_orders[orderId].seller != msg.sender) revert NotSeller();
        _;
    }

    modifier orderExists(uint256 orderId) {
        if (_orders[orderId].buyer == address(0)) revert OrderNotFound(orderId);
        _;
    }

    modifier inState(uint256 orderId, OrderState expectedState) {
        OrderState currentState = _orders[orderId].state;
        if (currentState != expectedState) {
            revert InvalidOrderState(currentState, expectedState);
        }
        _;
    }

    /// @notice Initializes the ProcurementOrder contract
    /// @param _paymentToken Address of the ERC-20 token used for payments
    constructor(address _paymentToken) Ownable(msg.sender) {
        if (_paymentToken == address(0)) revert ZeroAddress();
        paymentToken = IERC20(_paymentToken);
    }

    /// @notice Creates a new procurement order with token escrow
    /// @param seller The address of the seller
    /// @param amount The token amount to be held in escrow
    /// @param productHash Hash reference for off-chain product data
    function createOrder(
        address seller,
        uint256 amount,
        bytes32 productHash
    ) external nonReentrant returns (uint256 orderId) {
        if (seller == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (seller == msg.sender) revert SameAddress();

        orderId = _orderIdCounter++;

        _orders[orderId] = Order({
            orderId: orderId,
            buyer: msg.sender,
            seller: seller,
            amount: amount,
            productHash: productHash,
            state: OrderState.Created,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        _buyerOrders[msg.sender].push(orderId);
        _sellerOrders[seller].push(orderId);

        paymentToken.safeTransferFrom(msg.sender, address(this), amount);

        emit OrderCreated(orderId, msg.sender, seller, amount, productHash);
    }

    /// @notice Seller confirms the order, indicating readiness to fulfill
    function confirmOrder(uint256 orderId)
        external
        orderExists(orderId)
        onlySeller(orderId)
        inState(orderId, OrderState.Created)
    {
        _orders[orderId].state = OrderState.Confirmed;
        _orders[orderId].updatedAt = block.timestamp;
        emit OrderConfirmed(orderId, msg.sender);
    }

    /// @notice Marks order as delivered and releases payment to seller
    function markDelivered(uint256 orderId)
        external
        nonReentrant
        orderExists(orderId)
        onlySeller(orderId)
        inState(orderId, OrderState.Confirmed)
    {
        Order storage order = _orders[orderId];

        order.state = OrderState.Delivered;
        order.updatedAt = block.timestamp;

        uint256 paymentAmount = order.amount;
        address sellerAddress = order.seller;

        paymentToken.safeTransfer(sellerAddress, paymentAmount);

        emit OrderDelivered(orderId, sellerAddress, paymentAmount);
    }

    /// @notice Cancels an order and refunds the buyer
    function cancelOrder(uint256 orderId)
        external
        nonReentrant
        orderExists(orderId)
    {
        Order storage order = _orders[orderId];

        bool isBuyer = msg.sender == order.buyer;
        bool isOwner = msg.sender == owner();

        if (isBuyer && order.state != OrderState.Created) {
            revert InvalidOrderState(order.state, OrderState.Created);
        }

        if (isOwner && order.state != OrderState.Created && order.state != OrderState.Confirmed) {
            revert InvalidOrderState(order.state, OrderState.Created);
        }

        if (!isBuyer && !isOwner) {
            revert NotBuyer();
        }

        order.state = OrderState.Cancelled;
        order.updatedAt = block.timestamp;

        uint256 refundAmount = order.amount;
        address buyerAddress = order.buyer;

        paymentToken.safeTransfer(buyerAddress, refundAmount);

        emit OrderCancelled(orderId, msg.sender, refundAmount);
    }

    /// @notice Retrieves the details of an order
    function getOrder(uint256 orderId)
        external
        view
        orderExists(orderId)
        returns (Order memory order)
    {
        return _orders[orderId];
    }

    /// @notice Retrieves all order IDs for a specific buyer
    function getBuyerOrders(address buyer)
        external
        view
        returns (uint256[] memory orderIds)
    {
        return _buyerOrders[buyer];
    }

    /// @notice Retrieves all order IDs for a specific seller
    function getSellerOrders(address seller)
        external
        view
        returns (uint256[] memory orderIds)
    {
        return _sellerOrders[seller];
    }

    /// @notice Returns the total number of orders created
    function getOrderCount() external view returns (uint256 count) {
        return _orderIdCounter;
    }

    /// @notice Returns the current state of an order as a string
    function getOrderStateString(uint256 orderId)
        external
        view
        orderExists(orderId)
        returns (string memory stateName)
    {
        OrderState state = _orders[orderId].state;

        if (state == OrderState.Created) return "Created";
        if (state == OrderState.Confirmed) return "Confirmed";
        if (state == OrderState.Delivered) return "Delivered";
        if (state == OrderState.Cancelled) return "Cancelled";

        return "Unknown";
    }
}

