# Smart Contract Security Best Practices

## Critical Security Patterns

### 1. Reentrancy Protection

**Problem**: External calls can call back into your contract before state updates complete.

**Solution**: Use Checks-Effects-Interactions pattern and ReentrancyGuard.

```solidity
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Vault is ReentrancyGuard {
    mapping(address => uint256) public balances;
    
    // BAD: Vulnerable to reentrancy
    function withdrawBad() external {
        uint256 amount = balances[msg.sender];
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
        balances[msg.sender] = 0; // State update AFTER external call
    }
    
    // GOOD: Protected against reentrancy
    function withdrawGood() external nonReentrant {
        uint256 amount = balances[msg.sender];
        balances[msg.sender] = 0; // State update BEFORE external call
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
    }
}
```

### 2. Integer Overflow/Underflow

**Problem**: Arithmetic operations can overflow/underflow (pre-0.8 Solidity).

**Solution**: Use Solidity 0.8+ (built-in checks) or SafeMath library.

```solidity
// Solidity 0.8+ automatically checks for overflow
pragma solidity ^0.8.0;

contract SafeArithmetic {
    function add(uint256 a, uint256 b) public pure returns (uint256) {
        return a + b; // Will revert on overflow
    }
    
    // For gas optimization in trusted code, use unchecked
    function unsafeAdd(uint256 a, uint256 b) public pure returns (uint256) {
        unchecked {
            return a + b; // No overflow check - use carefully!
        }
    }
}
```

### 3. Access Control

**Problem**: Unauthorized users can call sensitive functions.

**Solution**: Use OpenZeppelin's Ownable or AccessControl.

```solidity
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

// Simple owner-based control
contract SimpleAccess is Ownable {
    function sensitiveFunction() external onlyOwner {
        // Only owner can call
    }
}

// Role-based access control
contract RoleBasedAccess is AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }
    
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        // Only minters can call
    }
    
    function burn(uint256 amount) external onlyRole(BURNER_ROLE) {
        // Only burners can call
    }
}
```

### 4. Pausable Contracts

**Problem**: Need emergency stop mechanism for critical issues.

**Solution**: Use OpenZeppelin's Pausable pattern.

```solidity
import "@openzeppelin/contracts/security/Pausable.sol";

contract EmergencyStop is Pausable, Ownable {
    function criticalOperation() external whenNotPaused {
        // Function pauses during emergency
    }
    
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }
}
```

### 5. Safe External Calls

**Problem**: External calls can fail silently or consume excessive gas.

**Solution**: Check return values and use safe transfer methods.

```solidity
// BAD: Ignores return value
function unsafeTransfer(address token, address to, uint256 amount) external {
    IERC20(token).transfer(to, amount); // Return value not checked
}

// GOOD: Checks return value
function safeTransfer(address token, address to, uint256 amount) external {
    bool success = IERC20(token).transfer(to, amount);
    require(success, "Transfer failed");
}

// BETTER: Use SafeERC20
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

function bestTransfer(address token, address to, uint256 amount) external {
    SafeERC20.safeTransfer(IERC20(token), to, amount);
}
```

## Common Vulnerabilities

### 1. tx.origin Authentication

**Problem**: `tx.origin` can be exploited in phishing attacks.

```solidity
// VULNERABLE
function withdraw() external {
    require(tx.origin == owner, "Not owner"); // BAD!
    // ...
}

// SECURE
function withdraw() external {
    require(msg.sender == owner, "Not owner"); // GOOD!
    // ...
}
```

### 2. Unprotected Ether Transfers

**Problem**: `send()` and `transfer()` can fail silently or run out of gas.

```solidity
// RISKY: transfer() uses fixed gas (2300)
payable(recipient).transfer(amount);

// BETTER: call() with return value check
(bool success, ) = payable(recipient).call{value: amount}("");
require(success, "Transfer failed");
```

### 3. Unchecked Call Return Values

**Problem**: Low-level calls can fail without reverting.

```solidity
// BAD
address(target).call(data);

// GOOD
(bool success, bytes memory result) = address(target).call(data);
require(success, "Call failed");
```

### 4. Denial of Service (DoS)

**Problem**: Loops over unbounded arrays or reliance on external calls.

```solidity
// VULNERABLE: Unbounded loop
address[] public users;

function payAll() external {
    for (uint256 i = 0; i < users.length; i++) {
        payable(users[i]).transfer(1 ether); // Can run out of gas
    }
}

// BETTER: Pull pattern instead of push
mapping(address => uint256) public balances;

function withdraw() external {
    uint256 amount = balances[msg.sender];
    balances[msg.sender] = 0;
    payable(msg.sender).transfer(amount);
}
```

### 5. Front-Running

**Problem**: Transactions visible in mempool before execution.

**Solution**: Use commit-reveal schemes or MEV protection.

```solidity
// Commit-reveal pattern
mapping(address => bytes32) public commits;

function commit(bytes32 hash) external {
    commits[msg.sender] = hash;
}

function reveal(uint256 value, bytes32 salt) external {
    require(commits[msg.sender] == keccak256(abi.encodePacked(value, salt)), "Invalid reveal");
    // Process value
}
```

## Security Checklist

Before deploying, verify:

- [ ] **Reentrancy**: All external calls use nonReentrant or follow CEI pattern
- [ ] **Access Control**: Sensitive functions have proper modifiers
- [ ] **Integer Safety**: Using Solidity 0.8+ or SafeMath
- [ ] **External Calls**: All calls check return values
- [ ] **Events**: All state changes emit events
- [ ] **Visibility**: All functions have explicit visibility
- [ ] **Input Validation**: All inputs validated and sanitized
- [ ] **Gas Limits**: No unbounded loops or operations
- [ ] **Randomness**: No use of block.timestamp or blockhash for critical randomness
- [ ] **Upgradability**: If using proxies, initialization is protected
- [ ] **Dependencies**: All imported contracts are from trusted sources
- [ ] **Testing**: Comprehensive test coverage (>80%)
- [ ] **Documentation**: All functions documented with NatSpec
- [ ] **Audit**: Consider professional audit for high-value contracts

## Recommended Tools

### Static Analysis
- **Slither**: `pip install slither-analyzer && slither .`
- **Mythril**: `pip install mythril && myth analyze contracts/MyContract.sol`

### Testing
- **Hardhat**: Built-in testing framework
- **Foundry**: Fast testing with fuzz testing support

### Formal Verification
- **Certora**: Formal verification platform
- **K Framework**: Formal semantics for EVM

## Common Attack Vectors

1. **Reentrancy**: External calls before state updates
2. **Overflow/Underflow**: Arithmetic without checks (pre-0.8)
3. **Front-Running**: Transaction ordering exploitation
4. **Access Control**: Missing or improper permission checks
5. **DoS**: Gas limit attacks, unbounded operations
6. **Logic Errors**: Flawed business logic
7. **Timestamp Dependence**: Using block.timestamp for critical logic
8. **Delegatecall**: Incorrect context preservation
9. **Signature Replay**: Reusing valid signatures
10. **Flash Loan Attacks**: Price manipulation in DeFi

## Best Practices Summary

1. **Use Latest Solidity**: Version 0.8+ for built-in overflow checks
2. **Use OpenZeppelin**: Battle-tested contract libraries
3. **Follow Patterns**: Checks-Effects-Interactions, Pull over Push
4. **Test Thoroughly**: Unit tests, integration tests, fuzz testing
5. **Limit Complexity**: Keep contracts simple and modular
6. **Audit Code**: Internal and external reviews
7. **Plan Upgrades**: Consider upgradeability from the start
8. **Monitor Deployed Contracts**: Watch for suspicious activity
9. **Have Emergency Plans**: Pause mechanisms, circuit breakers
10. **Stay Updated**: Follow security advisories and best practices

## Resources

- [OpenZeppelin Security](https://docs.openzeppelin.com/contracts/security)
- [ConsenSys Smart Contract Best Practices](https://consensys.github.io/smart-contract-best-practices/)
- [Solidity Security Considerations](https://docs.soliditylang.org/en/latest/security-considerations.html)
- [SWC Registry](https://swcregistry.io/) - Smart Contract Weakness Classification
