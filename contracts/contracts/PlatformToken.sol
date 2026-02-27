// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title PlatformToken - ERC-20 Token for a Procurement Platform
/// @notice This token is used for payments within the procurement ecosystem
/// @dev Implements controlled minting via Ownable access control
contract PlatformToken is ERC20, Ownable {
    /// @notice Emitted when new tokens are minted
    /// @param to The address receiving the minted tokens
    /// @param amount The amount of tokens minted
    event TokensMinted(address indexed to, uint256 amount);

    /// @notice Initializes the token with name and symbol
    /// @dev Sets the deployer as the initial owner
    constructor() ERC20("PlatformToken", "PTKN") Ownable(msg.sender) {}

    /// @notice Mints new tokens to a specified address
    /// @dev Only the contract owner can mint new tokens
    /// @param to The address to receive the minted tokens
    /// @param amount The amount of tokens to mint (in wei units)
    /// @return success Boolean indicating if the mint was successful
    function mint(address to, uint256 amount) external onlyOwner returns (bool success) {
        require(to != address(0), "Token: cannot mint to zero address");
        require(amount > 0, "Token: amount must be greater than zero");
        
        _mint(to, amount);
        emit TokensMinted(to, amount);
        
        return true;
    }

    /// @notice Returns the number of decimals used for token amounts
    /// @dev Overrides ERC20 default to use 18 decimals
    /// @return The number of decimals (18)
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}

