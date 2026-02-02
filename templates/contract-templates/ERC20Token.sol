// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MyToken
 * @notice ERC20 token with pausable and burnable features
 * @dev Extends OpenZeppelin's ERC20 implementation with additional features
 */
contract MyToken is ERC20, ERC20Burnable, ERC20Pausable, Ownable {
    /// @notice Maximum supply of tokens
    uint256 public constant MAX_SUPPLY = 1_000_000 * 10**18;

    /// @notice Total number of tokens minted
    uint256 public totalMinted;

    /// @notice Emitted when tokens are minted
    /// @param to Address receiving the minted tokens
    /// @param amount Amount of tokens minted
    event TokensMinted(address indexed to, uint256 amount);

    /// @notice Error thrown when minting would exceed max supply
    error ExceedsMaxSupply();

    /**
     * @notice Constructor to initialize the token
     * @param name Token name
     * @param symbol Token symbol
     * @param initialOwner Address of the initial owner
     */
    constructor(
        string memory name,
        string memory symbol,
        address initialOwner
    ) ERC20(name, symbol) Ownable(initialOwner) {
        // Initial mint can be done here if needed
        // _mint(initialOwner, INITIAL_SUPPLY);
    }

    /**
     * @notice Mint new tokens
     * @dev Only owner can mint. Respects MAX_SUPPLY limit
     * @param to Address to receive the tokens
     * @param amount Amount of tokens to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        if (totalMinted + amount > MAX_SUPPLY) {
            revert ExceedsMaxSupply();
        }
        
        totalMinted += amount;
        _mint(to, amount);
        
        emit TokensMinted(to, amount);
    }

    /**
     * @notice Pause all token transfers
     * @dev Only owner can pause
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpause token transfers
     * @dev Only owner can unpause
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @notice Hook that is called before any transfer of tokens
     * @dev Combines pausable and standard transfer logic
     */
    function _update(
        address from,
        address to,
        uint256 value
    ) internal virtual override(ERC20, ERC20Pausable) {
        super._update(from, to, value);
    }
}
