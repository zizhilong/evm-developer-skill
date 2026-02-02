# Solidity Development Conventions

## Code Style and Naming

### Naming Conventions

#### Contracts and Interfaces
- **Contracts**: PascalCase
  ```solidity
  contract MyToken { }
  contract NFTMarketplace { }
  contract StakingRewards { }
  ```
- **Interfaces**: PascalCase with `I` prefix
  ```solidity
  interface IERC20 { }
  interface IUniswapV2Router { }
  ```
- **Libraries**: PascalCase with `Lib` suffix (optional)
  ```solidity
  library SafeMath { }
  library AddressUtils { }
  ```

#### Functions and Variables
- **Public/External Functions**: camelCase
  ```solidity
  function transferFrom(address from, address to, uint256 amount) external { }
  function balanceOf(address account) public view returns (uint256) { }
  ```
- **Internal/Private Functions**: camelCase with leading underscore
  ```solidity
  function _transfer(address from, address to, uint256 amount) internal { }
  function _validateInput(uint256 value) private pure { }
  ```
- **State Variables**: camelCase
  ```solidity
  uint256 public totalSupply;
  mapping(address => uint256) public balances;
  ```
- **Private State Variables**: Leading underscore
  ```solidity
  uint256 private _maxSupply;
  mapping(address => uint256) private _balances;
  ```
- **Constants**: UPPER_SNAKE_CASE
  ```solidity
  uint256 public constant MAX_SUPPLY = 1000000 * 10**18;
  bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
  ```
- **Immutable Variables**: UPPER_SNAKE_CASE or camelCase
  ```solidity
  address public immutable FACTORY;
  uint256 public immutable deploymentTime;
  ```

#### Events and Errors
- **Events**: PascalCase
  ```solidity
  event Transfer(address indexed from, address indexed to, uint256 value);
  event RoleGranted(bytes32 indexed role, address indexed account);
  ```
- **Custom Errors**: PascalCase with descriptive names
  ```solidity
  error InsufficientBalance(uint256 available, uint256 required);
  error UnauthorizedAccess(address caller);
  ```

#### Modifiers
- **Modifiers**: camelCase
  ```solidity
  modifier onlyOwner() { }
  modifier whenNotPaused() { }
  modifier validAddress(address addr) { }
  ```

### File Organization

#### Directory Structure
```
contracts/
├── MyToken.sol              # Main contracts
├── NFTMarketplace.sol
├── interfaces/              # Interface definitions
│   ├── IERC20Extended.sol
│   └── IMarketplace.sol
├── libraries/               # Reusable libraries
│   ├── SafeMath.sol
│   └── StringUtils.sol
├── abstract/                # Abstract contracts
│   └── TokenBase.sol
└── mocks/                   # Testing mocks
    └── MockERC20.sol
```

#### File Structure
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// 1. Imports (grouped logically)
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./interfaces/IMyToken.sol";

// 2. Interfaces (if defined in same file)
interface IHelper {
    function helperFunction() external;
}

// 3. Libraries (if defined in same file)
library MyLibrary {
    function libraryFunction() internal pure returns (uint256) {
        return 42;
    }
}

// 4. Contract
/**
 * @title MyToken
 * @notice ERC20 token with additional features
 * @dev Extends OpenZeppelin's ERC20 implementation
 */
contract MyToken is ERC20, Ownable {
    // 4.1 Type declarations
    using SafeMath for uint256;
    
    // 4.2 State variables (grouped by visibility)
    uint256 public constant MAX_SUPPLY = 1000000 * 10**18;
    
    uint256 public totalMinted;
    mapping(address => bool) public blacklisted;
    
    uint256 private _lastMintTime;
    
    // 4.3 Events
    event Minted(address indexed to, uint256 amount);
    event Blacklisted(address indexed account);
    
    // 4.4 Errors
    error ExceedsMaxSupply();
    error AccountBlacklisted();
    
    // 4.5 Modifiers
    modifier notBlacklisted(address account) {
        if (blacklisted[account]) revert AccountBlacklisted();
        _;
    }
    
    // 4.6 Constructor
    constructor(string memory name, string memory symbol) ERC20(name, symbol) {
        _lastMintTime = block.timestamp;
    }
    
    // 4.7 External functions
    function mint(address to, uint256 amount) external onlyOwner {
        if (totalMinted + amount > MAX_SUPPLY) revert ExceedsMaxSupply();
        _mint(to, amount);
        totalMinted += amount;
        emit Minted(to, amount);
    }
    
    // 4.8 Public functions
    function transfer(address to, uint256 amount) 
        public 
        override 
        notBlacklisted(msg.sender) 
        notBlacklisted(to) 
        returns (bool) 
    {
        return super.transfer(to, amount);
    }
    
    // 4.9 Internal functions
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal override {
        super._beforeTokenTransfer(from, to, amount);
        // Additional logic
    }
    
    // 4.10 Private functions
    function _updateMintTime() private {
        _lastMintTime = block.timestamp;
    }
}
```

## Documentation Standards

### NatSpec Comments

All public and external functions must have NatSpec documentation:

```solidity
/// @title A title for the contract
/// @author Developer name
/// @notice Explains what the contract does to end users
/// @dev Explains technical details to developers

/**
 * @notice Transfer tokens to a recipient
 * @dev Implements ERC20 transfer with additional checks
 * @param to The recipient address
 * @param amount The amount to transfer
 * @return success Whether the transfer succeeded
 */
function transfer(address to, uint256 amount) public returns (bool success) {
    // Implementation
}

/**
 * @notice Mint new tokens
 * @dev Only owner can mint, respects max supply
 * @param to Address to receive tokens
 * @param amount Amount to mint
 * @custom:security Only callable by owner
 * @custom:emits Minted event
 */
function mint(address to, uint256 amount) external onlyOwner {
    // Implementation
}
```

### Inline Comments

```solidity
function complexCalculation(uint256 input) public pure returns (uint256) {
    // Calculate base value with multiplier
    uint256 base = input * 1000;
    
    // Apply discount for large amounts
    if (base > 100000) {
        base = base * 90 / 100; // 10% discount
    }
    
    // Add fixed fee
    return base + 500;
}
```

## Code Formatting

### Indentation and Spacing
- Use 4 spaces for indentation (no tabs)
- Maximum line length: 120 characters
- One blank line between functions
- No trailing whitespace

### Function Declarations
```solidity
// Single line if short
function simpleFunction() external pure returns (uint256) {
    return 42;
}

// Multi-line for complex signatures
function complexFunction(
    address param1,
    uint256 param2,
    bytes memory param3
) 
    external 
    payable 
    onlyOwner 
    whenNotPaused 
    returns (bool) 
{
    // Implementation
}
```

### Imports
```solidity
// Group by source
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

import "./interfaces/IMyInterface.sol";
import "./libraries/MyLibrary.sol";
```

## Gas Optimization Patterns

### Storage vs Memory vs Calldata
```solidity
// Use calldata for read-only external parameters (saves gas)
function processData(bytes calldata data) external pure {
    // data is read-only
}

// Use memory for function parameters that need modification
function modifyData(uint256[] memory numbers) public pure returns (uint256[] memory) {
    numbers[0] = 42;
    return numbers;
}

// Cache storage variables in memory for multiple reads
function multipleReads() public view returns (uint256) {
    uint256 supply = totalSupply; // Cache in memory
    return supply * supply * supply; // Uses memory variable
}
```

### Storage Packing
```solidity
// GOOD: Packed into two slots (64 bytes)
struct PackedStruct {
    uint128 a;  // 16 bytes
    uint128 b;  // 16 bytes - fits in first slot
    uint64 c;   // 8 bytes
    uint64 d;   // 8 bytes
    uint128 e;  // 16 bytes - fits in second slot
}

// BAD: Uses three slots (96 bytes)
struct UnpackedStruct {
    uint128 a;  // Slot 1
    uint256 b;  // Slot 2 (needs full slot)
    uint64 c;   // Slot 3
}
```

### Loops and Arrays
```solidity
// Cache array length
function sumArray(uint256[] memory numbers) public pure returns (uint256) {
    uint256 total = 0;
    uint256 length = numbers.length; // Cache length
    for (uint256 i = 0; i < length; i++) {
        total += numbers[i];
    }
    return total;
}

// Use unchecked for loop counters (if safe)
function efficientLoop(uint256[] memory numbers) public pure returns (uint256) {
    uint256 total = 0;
    uint256 length = numbers.length;
    for (uint256 i = 0; i < length;) {
        total += numbers[i];
        unchecked { ++i; } // Safe because i < length
    }
    return total;
}
```

### Use Custom Errors (Solidity 0.8.4+)
```solidity
// More gas efficient than require strings
error Unauthorized(address caller);
error InsufficientBalance(uint256 available, uint256 required);

function withdraw(uint256 amount) external {
    if (msg.sender != owner) revert Unauthorized(msg.sender);
    if (balances[msg.sender] < amount) {
        revert InsufficientBalance(balances[msg.sender], amount);
    }
    // Continue...
}
```

## Testing Conventions

### Test File Structure
```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyToken", function () {
    let token;
    let owner;
    let addr1;
    let addr2;
    
    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();
        const Token = await ethers.getContractFactory("MyToken");
        token = await Token.deploy("MyToken", "MTK");
    });
    
    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await token.owner()).to.equal(owner.address);
        });
        
        it("Should assign the total supply to owner", async function () {
            const ownerBalance = await token.balanceOf(owner.address);
            expect(await token.totalSupply()).to.equal(ownerBalance);
        });
    });
    
    describe("Transactions", function () {
        it("Should transfer tokens between accounts", async function () {
            await token.transfer(addr1.address, 50);
            expect(await token.balanceOf(addr1.address)).to.equal(50);
        });
        
        it("Should fail if sender doesn't have enough tokens", async function () {
            await expect(
                token.connect(addr1).transfer(owner.address, 1)
            ).to.be.revertedWith("ERC20: transfer amount exceeds balance");
        });
    });
});
```

## Version Control

### Git Commit Messages
```
feat: Add minting functionality to MyToken
fix: Resolve reentrancy vulnerability in withdraw
docs: Update NatSpec for transfer functions
test: Add comprehensive tests for staking contract
refactor: Optimize gas usage in batch transfer
```

### .gitignore
```
node_modules/
.env
coverage/
coverage.json
cache/
artifacts/
typechain-types/
```

## License Headers

Always include SPDX license identifier:

```solidity
// SPDX-License-Identifier: MIT
// or
// SPDX-License-Identifier: GPL-3.0
// or
// SPDX-License-Identifier: UNLICENSED
```

## Common Patterns

### Checks-Effects-Interactions
```solidity
function withdraw(uint256 amount) external {
    // Checks
    require(balances[msg.sender] >= amount, "Insufficient balance");
    
    // Effects
    balances[msg.sender] -= amount;
    
    // Interactions
    (bool success, ) = msg.sender.call{value: amount}("");
    require(success, "Transfer failed");
}
```

### Pull Over Push
```solidity
// GOOD: Pull pattern
mapping(address => uint256) public pendingWithdrawals;

function withdraw() external {
    uint256 amount = pendingWithdrawals[msg.sender];
    pendingWithdrawals[msg.sender] = 0;
    payable(msg.sender).transfer(amount);
}

// BAD: Push pattern (can cause DoS)
function distributeToAll() external {
    for (uint i = 0; i < users.length; i++) {
        payable(users[i]).transfer(1 ether); // Can fail and block function
    }
}
```

## Constants and Magic Numbers

```solidity
// GOOD: Named constants
uint256 private constant PERCENTAGE_DENOMINATOR = 10000; // 100% = 10000
uint256 private constant OWNER_FEE = 250; // 2.5% = 250/10000

function calculateFee(uint256 amount) public pure returns (uint256) {
    return (amount * OWNER_FEE) / PERCENTAGE_DENOMINATOR;
}

// BAD: Magic numbers
function calculateFee(uint256 amount) public pure returns (uint256) {
    return (amount * 250) / 10000; // What do these numbers mean?
}
```

## Summary Checklist

- [ ] Follow naming conventions (PascalCase, camelCase, UPPER_SNAKE_CASE)
- [ ] Organize code logically (imports, state, events, functions)
- [ ] Document all public/external functions with NatSpec
- [ ] Use custom errors for gas efficiency
- [ ] Apply Checks-Effects-Interactions pattern
- [ ] Optimize storage packing
- [ ] Use appropriate data locations (calldata, memory, storage)
- [ ] Include SPDX license identifier
- [ ] Write comprehensive tests
- [ ] Follow git commit conventions
