---
name: evm-developer
description: Comprehensive Solidity smart contract development and deployment workflow for EVM-compatible chains. Handles project creation, contract development, compilation, testing, deployment, and verification with structured project management.
---

# EVM Developer Skill

This skill provides a complete workflow for developing, testing, and deploying Solidity smart contracts on EVM-compatible blockchains with proper project structure and documentation.

## Core Capabilities

- **Smart Contract Development**: Write Solidity contracts with best practices and security patterns
- **Project Management**: Structured project organization with templates and documentation
- **Deployment Pipeline**: Automated deployment to multiple networks with complete tracking
- **Contract Verification**: Automatic verification on block explorers
- **ABI Management**: Automatic extraction and organization of contract ABIs
- **Security Best Practices**: Built-in security patterns and checks

## Development Workflow

### 1. Initial Assessment

When a user requests smart contract development:

1. **Check for Existing Project**: Ask if this is a new project or modification to existing one
2. **If New Project**: Initiate requirements gathering
3. **If Existing**: List available projects in `projects/` directory and ask which to work on

### 2. Requirements Gathering (New Projects Only)

Ask the following questions systematically:

#### Basic Information
- **Project Name**: What should the project be called? (will be used as directory name)
- **Project Description**: Brief description of the project's purpose

#### Contract Type
- ERC20 Token
- ERC721 NFT
- ERC1155 Multi-Token
- DeFi Protocol (DEX/Staking/Lending)
- DAO Governance
- Custom Contract Logic

#### Feature Requirements
- **Core Functions**: What are the main functions needed?
- **Access Control**: 
  - [ ] Ownable (single owner)
  - [ ] AccessControl (role-based)
  - [ ] No special permissions
- **Security Features**:
  - [ ] Pausable (emergency stop)
  - [ ] ReentrancyGuard (prevent reentrancy attacks)
  - [ ] Upgradeable (proxy pattern)
- **Additional Features**: Any other specific requirements

#### Technical Parameters
- **Solidity Version**: Default to `^0.8.20` unless specified
- **Use OpenZeppelin**: Yes (recommended) / No
- **Gas Optimization Level**: Low / Medium / High

#### Deployment Target
- **Target Blockchain**: Ethereum / BSC / Polygon / Arbitrum / Optimism / Other
- **Network Type**: Mainnet / Testnet / Local
- **Verification Required**: Yes / No

### 3. Project Initialization

For new projects, execute the following steps:

1. **Create Project Directory Structure**:
   ```
   projects/<project-name>/
   ├── README.md
   ├── requirements.md
   ├── contracts/
   ├── scripts/
   │   └── deploy.js
   ├── test/
   ├── abi/
   ├── deployments/
   ├── hardhat.config.js
   ├── package.json
   └── .env.example
   ```

2. **Initialize Hardhat Project**:
   ```bash
   cd projects/<project-name>
   npm init -y
   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
   npm install @openzeppelin/contracts dotenv
   ```

3. **Generate Requirements Document**: Create `requirements.md` from gathered information

4. **Update Project Index**: Add entry to `projects/README.md`

### 4. Contract Development

1. **Write Solidity Code**: Create contracts following conventions in [`references/conventions.md`](references/conventions.md)

2. **Apply Security Patterns**:
   - Use Checks-Effects-Interactions pattern
   - Add ReentrancyGuard for external calls
   - Include proper access control
   - Add events for all state changes
   - Use NatSpec documentation

3. **Compile Contract**:
   ```bash
   npx hardhat compile
   ```

4. **Extract ABI**: After successful compilation, copy ABI from `artifacts/contracts/<ContractName>.sol/<ContractName>.json` to `abi/<ContractName>.json`

### 5. Testing

1. **Generate Test File**: Create basic test in `test/<ContractName>.test.js`
2. **Run Tests**: 
   ```bash
   npx hardhat test
   ```
3. **Ensure Coverage**: All core functions should be tested

### 6. Deployment

1. **Configure Network**: Update `hardhat.config.js` with target network settings

2. **Set Environment Variables**: Guide user to create `.env` file:
   ```
   PRIVATE_KEY=<deployer_private_key>
   SEPOLIA_RPC_URL=<rpc_url>
   ETHERSCAN_API_KEY=<api_key>
   ```

3. **Execute Deployment**:
   ```bash
   npx hardhat run scripts/deploy.js --network <network_name>
   ```

4. **Record Deployment Information**: Save to `deployments/<network>.json` with format:
   ```json
   {
     "projectName": "ProjectName",
     "contractName": "ContractName",
     "solFileName": "ContractName.sol",
     "deployments": [{
       "network": "sepolia",
       "chainId": 11155111,
       "contractAddress": "0x...",
       "deployer": "0x...",
       "deploymentTx": "0x...",
       "blockNumber": 123456,
       "timestamp": "2026-02-02T03:00:00.000Z",
       "gasUsed": "500000",
       "verified": false,
       "constructorArgs": [],
       "notes": "Initial deployment"
     }]
   }
   ```

### 7. Contract Verification

1. **Verify on Block Explorer**:
   ```bash
   npx hardhat verify --network <network> <contract_address> <constructor_args>
   ```

2. **Update Deployment Record**: Set `verified: true` and add `verificationUrl`

3. **Update Project README**: Add deployment information and contract addresses

### 8. Project Documentation

After deployment, ensure the following are updated:

1. **Project README**: Include contract addresses, network info, and usage instructions
2. **Project Index** (`projects/README.md`): Update with deployment status
3. **Deployment History**: Maintain complete deployment records

## Development Standards

### Naming Conventions

- **Contracts**: PascalCase (e.g., `MyToken`, `NFTMarketplace`)
- **Functions**: camelCase (e.g., `transferFrom`, `mintToken`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_SUPPLY`, `MINTER_ROLE`)
- **Private Variables**: _leadingUnderscore (e.g., `_balances`, `_owner`)
- **Files**: Match contract name (e.g., `MyToken.sol`)

### File Organization

- One contract per file
- Interfaces in `contracts/interfaces/`
- Libraries in `contracts/libraries/`
- Abstract contracts in `contracts/abstract/`

### Code Documentation

- All public/external functions must have NatSpec comments
- Complex logic requires inline comments
- Contract-level documentation with license and description

Example:
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title MyToken
/// @notice ERC20 token with pausable functionality
/// @dev Extends OpenZeppelin's ERC20 and Pausable contracts
contract MyToken is ERC20, Pausable, Ownable {
    /// @notice Mints new tokens to specified address
    /// @dev Only owner can mint
    /// @param to Address to receive tokens
    /// @param amount Amount of tokens to mint
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
```

### Security Checklist

Before deployment, verify:

- [ ] No reentrancy vulnerabilities (use ReentrancyGuard)
- [ ] Proper access control (Ownable/AccessControl)
- [ ] Integer overflow protection (use Solidity 0.8+)
- [ ] External calls checked for failures
- [ ] Events emitted for state changes
- [ ] No use of `tx.origin` for authentication
- [ ] Randomness uses secure method (if applicable)
- [ ] Gas optimization considerations applied
- [ ] All functions have proper visibility
- [ ] Private keys never hardcoded

### Gas Optimization Patterns

- Use `calldata` instead of `memory` for read-only function parameters
- Pack storage variables efficiently
- Use events instead of storage for logs
- Batch operations when possible
- Use `unchecked` for safe arithmetic (carefully)
- Short-circuit boolean operations

## Network Configuration

Common EVM networks:

### Testnets
- **Ethereum Sepolia**: ChainID 11155111
- **Polygon Mumbai**: ChainID 80001
- **BSC Testnet**: ChainID 97
- **Arbitrum Sepolia**: ChainID 421614
- **Optimism Sepolia**: ChainID 11155420

### Mainnets
- **Ethereum**: ChainID 1
- **Polygon**: ChainID 137
- **BSC**: ChainID 56
- **Arbitrum One**: ChainID 42161
- **Optimism**: ChainID 10

## Error Handling

When compilation or deployment fails:

1. **Parse Error Messages**: Extract relevant information
2. **Suggest Fixes**: Based on common patterns
3. **Retry**: After fixes are applied
4. **Log Issues**: Document in project for reference

## Automation Tools

This skill uses helper scripts in `scripts/`:

- **create-project.js**: Automates project creation
- **deploy-helper.js**: Streamlines deployment and record keeping
- **verify-contract.js**: Automates contract verification

## Resources

- **Deployment Guide**: [`references/deployment-guide.md`](references/deployment-guide.md)
- **Security Best Practices**: [`references/security.md`](references/security.md)
- **Development Conventions**: [`references/conventions.md`](references/conventions.md)
- **Complete Workflow**: [`references/workflow.md`](references/workflow.md)

## Best Practices

1. **Always test locally first**: Use Hardhat Network before testnet deployment
2. **Test on testnet**: Deploy to testnet before mainnet
3. **Security audit**: For mainnet deployments, recommend professional audit
4. **Verify contracts**: Always verify on block explorers for transparency
5. **Document everything**: Maintain comprehensive documentation
6. **Version control**: Track all changes and deployments
7. **Environment security**: Never commit `.env` files or private keys

## Project Lifecycle

```
User Request → Requirements → Project Setup → Development → 
Compilation → Testing → Testnet Deployment → Verification → 
(Optional: Audit) → Mainnet Deployment → Documentation
```

Each step should be confirmed successful before proceeding to the next.
