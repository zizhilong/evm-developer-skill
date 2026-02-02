# EVM Smart Contract Development Workflow

This document outlines the complete workflow for developing and deploying smart contracts using the EVM Developer skill.

## Workflow Overview

```
┌─────────────────┐
│  User Request   │
└────────┬────────┘
         │
         ▼
    ┌────────────────────┐
    │ Project Assessment │ ──► Existing Project? ──► Load Project
    └────────┬───────────┘
             │ New Project
             ▼
    ┌─────────────────────┐
    │ Requirements Inquiry │
    └────────┬────────────┘
             │
             ▼
    ┌──────────────────┐
    │ Project Creation │
    └────────┬─────────┘
             │
             ▼
    ┌────────────────────┐
    │ Contract Development│
    └────────┬───────────┘
             │
             ▼
    ┌─────────────┐
    │ Compilation │ ──► Failed? ──► Debug & Fix
    └────────┬────┘
             │ Success
             ▼
    ┌──────────────┐
    │  Extract ABI │
    └────────┬─────┘
             │
             ▼
    ┌─────────────┐
    │   Testing   │ ──► Failed? ──► Fix & Retest
    └────────┬────┘
             │ Passed
             ▼
    ┌─────────────────┐
    │ Deploy to Testnet│
    └────────┬────────┘
             │
             ▼
    ┌──────────────────┐
    │ Verify Contract  │
    └────────┬─────────┘
             │
             ▼
    ┌───────────────────┐
    │  Update Records   │
    └────────┬──────────┘
             │
             ▼
    ┌─────────────────┐
    │ Deploy to Mainnet│ (Optional)
    └────────┬────────┘
             │
             ▼
    ┌──────────────┐
    │   Complete   │
    └──────────────┘
```

## Phase 1: Project Assessment

### Step 1.1: Understand User Request

**Questions to Ask:**
- What type of smart contract do you need?
- Is this a new project or modification to an existing one?
- What blockchain network will you deploy to?

### Step 1.2: Check Existing Projects

**Action:**
```bash
# List all existing projects
ls projects/
# or read the project index
cat projects/README.md
```

**Decision:**
- If existing project → Load project configuration and skip to Phase 3
- If new project → Continue to Phase 2

## Phase 2: Requirements Gathering (New Projects)

### Step 2.1: Basic Information

**Questions:**
1. **Project Name**: What should the project be called?
   - Must be valid directory name (no spaces, special chars)
   - Example: `my-token`, `nft-marketplace`, `staking-contract`

2. **Project Description**: What does this contract do?
   - Brief 1-2 sentence description
   - Example: "ERC20 token with pausable functionality and minting limits"

### Step 2.2: Contract Type Selection

**Options:**
- [ ] **ERC20 Token** - Fungible token (like USDC, DAI)
- [ ] **ERC721 NFT** - Non-fungible token (unique items)
- [ ] **ERC1155** - Multi-token standard (fungible + non-fungible)
- [ ] **DeFi Protocol** - DEX, Staking, Lending, Yield Farming
- [ ] **DAO Governance** - Voting, proposals, treasury management
- [ ] **Custom Contract** - Unique business logic

**Follow-up Questions Based on Type:**

**For ERC20:**
- Token name and symbol?
- Initial supply or mintable?
- Max supply limit?
- Burnable?
- Transfer restrictions?

**For ERC721:**
- NFT collection name and symbol?
- Max supply?
- Minting mechanism (public, whitelist, owner-only)?
- Royalties (EIP-2981)?
- Metadata URI pattern?

**For DeFi:**
- What tokens will be used?
- What's the core mechanism (swap, stake, lend)?
- Fee structure?
- Oracle requirements?

### Step 2.3: Feature Requirements

**Security Features:**
- [ ] **Ownable** - Single owner with special permissions
- [ ] **AccessControl** - Multiple roles (minter, burner, admin)
- [ ] **Pausable** - Emergency stop mechanism
- [ ] **ReentrancyGuard** - Prevent reentrancy attacks
- [ ] **Upgradeable** - Proxy pattern for future upgrades

**Additional Features:**
- [ ] Token burning capability
- [ ] Whitelist/blacklist
- [ ] Transfer fees/taxes
- [ ] Timelock mechanisms
- [ ] Snapshot capability
- [ ] Batch operations

### Step 2.4: Technical Parameters

**Solidity Version:**
- Default: `^0.8.20` (latest stable)
- Custom version if needed for compatibility

**Dependencies:**
- OpenZeppelin Contracts (recommended: Yes)
- Other libraries?

**Gas Optimization:**
- Low - Prioritize readability
- Medium - Balance optimization and readability (default)
- High - Maximum optimization, may reduce readability

### Step 2.5: Deployment Planning

**Target Blockchain:**
- [ ] Ethereum
- [ ] Polygon
- [ ] BSC (Binance Smart Chain)
- [ ] Arbitrum
- [ ] Optimism
- [ ] Avalanche C-Chain
- [ ] Other EVM chain

**Network Type:**
- [ ] Local (Hardhat Network)
- [ ] Testnet (Sepolia, Mumbai, etc.)
- [ ] Mainnet

**Verification:**
- Verify on block explorer? (Yes/No)
- API keys available? (Etherscan, Polygonscan, etc.)

### Step 2.6: Generate Requirements Document

**Action:** Create `projects/<project-name>/requirements.md` with all gathered information.

## Phase 3: Project Setup

### Step 3.1: Create Directory Structure

```bash
mkdir -p projects/<project-name>/{contracts,scripts,test,abi,deployments}
```

### Step 3.2: Initialize Node.js Project

```bash
cd projects/<project-name>
npm init -y
```

### Step 3.3: Install Dependencies

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npm install @openzeppelin/contracts dotenv
```

### Step 3.4: Initialize Hardhat

```bash
npx hardhat init
# Select "Create a JavaScript project"
```

### Step 3.5: Create Configuration Files

**hardhat.config.js:**
```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {},
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || ""
  }
};
```

**.env.example:**
```
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
ETHERSCAN_API_KEY=your_etherscan_api_key
```

### Step 3.6: Create Project README

Template with project information, deployment instructions, and usage guide.

### Step 3.7: Update Project Index

Add entry to `projects/README.md`.

## Phase 4: Contract Development

### Step 4.1: Create Contract File

**File:** `contracts/<ContractName>.sol`

**Template Structure:**
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/...";

/**
 * @title ContractName
 * @notice Brief description
 * @dev Technical details
 */
contract ContractName {
    // Implementation
}
```

### Step 4.2: Implement Contract Logic

**Follow:**
- Naming conventions from [`conventions.md`](conventions.md)
- Security patterns from [`security.md`](security.md)
- Code organization standards

**Include:**
- NatSpec documentation
- Event emissions
- Error handling
- Access control

### Step 4.3: Add Safety Checks

**Checklist:**
- [ ] Reentrancy protection where needed
- [ ] Access control on sensitive functions
- [ ] Input validation
- [ ] Overflow protection (Solidity 0.8+)
- [ ] Proper error messages

## Phase 5: Compilation

### Step 5.1: Compile Contract

```bash
npx hardhat compile
```

### Step 5.2: Handle Compilation Errors

**If errors occur:**
1. Read error messages carefully
2. Identify the issue (syntax, type, import, etc.)
3. Fix the problem
4. Recompile
5. Repeat until successful

**Common Issues:**
- Missing imports
- Type mismatches
- Syntax errors
- Version incompatibilities

### Step 5.3: Extract ABI

**After successful compilation:**

```bash
# ABI is in artifacts/contracts/<ContractName>.sol/<ContractName>.json
```

**Action:** Copy ABI to `abi/<ContractName>.json` for easy access.

## Phase 6: Testing

### Step 6.1: Create Test File

**File:** `test/<ContractName>.test.js`

**Structure:**
```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ContractName", function () {
    let contract;
    let owner, addr1, addr2;
    
    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();
        const Contract = await ethers.getContractFactory("ContractName");
        contract = await Contract.deploy();
    });
    
    describe("Feature Tests", function () {
        it("Should test basic functionality", async function () {
            // Test implementation
        });
    });
});
```

### Step 6.2: Write Test Cases

**Cover:**
- Deployment state
- Core functionality
- Access control
- Edge cases
- Failure scenarios
- Events emission

### Step 6.3: Run Tests

```bash
npx hardhat test
```

**Target:** 80%+ code coverage

### Step 6.4: Fix Issues

If tests fail:
1. Identify the problem
2. Update contract or tests
3. Recompile if contract changed
4. Re-run tests

## Phase 7: Deployment

### Step 7.1: Create Deployment Script

**File:** `scripts/deploy.js`

```javascript
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    const contractName = "ContractName";
    
    console.log(`Deploying ${contractName}...`);
    
    const Contract = await hre.ethers.getContractFactory(contractName);
    const contract = await Contract.deploy(/* constructor args */);
    
    await contract.waitForDeployment();
    const address = await contract.getAddress();
    
    console.log(`${contractName} deployed to: ${address}`);
    
    // Save deployment info
    const deploymentInfo = {
        network: hre.network.name,
        contractAddress: address,
        deployer: (await hre.ethers.getSigners())[0].address,
        timestamp: new Date().toISOString()
    };
    
    const deploymentsDir = path.join(__dirname, "..", "deployments");
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir);
    }
    
    fs.writeFileSync(
        path.join(deploymentsDir, `${hre.network.name}.json`),
        JSON.stringify(deploymentInfo, null, 2)
    );
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
```

### Step 7.2: Configure Network

Update `hardhat.config.js` with network details.

### Step 7.3: Set Environment Variables

Create `.env` file (never commit this):
```
PRIVATE_KEY=0x...
SEPOLIA_RPC_URL=https://...
ETHERSCAN_API_KEY=...
```

### Step 7.4: Test on Local Network

```bash
npx hardhat run scripts/deploy.js
```

### Step 7.5: Deploy to Testnet

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### Step 7.6: Record Deployment Information

Save to `deployments/<network>.json`:
```json
{
  "projectName": "MyToken",
  "contractName": "MyToken",
  "solFileName": "MyToken.sol",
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

## Phase 8: Verification

### Step 8.1: Verify Contract on Block Explorer

```bash
npx hardhat verify --network sepolia <contract_address> <constructor_args>
```

### Step 8.2: Update Deployment Record

Update `deployments/<network>.json`:
```json
{
  "verified": true,
  "verificationUrl": "https://sepolia.etherscan.io/address/0x..."
}
```

### Step 8.3: Test Verified Contract

Visit block explorer and test read/write functions.

## Phase 9: Documentation

### Step 9.1: Update Project README

Include:
- Contract description
- Deployment addresses
- How to interact
- Function documentation
- Security considerations

### Step 9.2: Update Project Index

Update `projects/README.md` with:
- Project status
- Deployment networks
- Contract addresses
- Last update date

### Step 9.3: Create Usage Examples

Add interaction examples for common operations.

## Phase 10: Mainnet Deployment (Optional)

### Step 10.1: Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Testnet deployment successful
- [ ] Contract verified on testnet
- [ ] Security audit completed (recommended)
- [ ] Team review completed
- [ ] Mainnet RPC and API keys configured
- [ ] Deployer wallet funded with gas

### Step 10.2: Deploy to Mainnet

```bash
npx hardhat run scripts/deploy.js --network mainnet
```

### Step 10.3: Verify on Mainnet

```bash
npx hardhat verify --network mainnet <address> <args>
```

### Step 10.4: Final Documentation

Update all documentation with mainnet addresses and status.

## Error Handling Strategies

### Compilation Errors
1. Read error message carefully
2. Check line numbers
3. Verify imports and versions
4. Fix syntax/type issues
5. Recompile

### Deployment Errors
1. Check network connectivity
2. Verify gas and balance
3. Check constructor arguments
4. Review network configuration
5. Check for contract size limits (24KB)

### Verification Errors
1. Ensure compiler version matches
2. Check optimization settings
3. Verify constructor arguments format
4. Flatten contract if using imports
5. Try manual verification on block explorer

## Best Practices Summary

1. **Always start with testnet** - Never deploy directly to mainnet
2. **Test thoroughly** - Aim for high test coverage
3. **Document everything** - Code comments and external docs
4. **Follow security patterns** - Use established patterns
5. **Version control** - Commit frequently with clear messages
6. **Keep records** - Track all deployments
7. **Verify contracts** - For transparency and trust
8. **Plan for upgrades** - Even if not immediately needed
9. **Monitor deployments** - Watch for unusual activity
10. **Have emergency plans** - Pause mechanisms, multisig controls

## Quick Reference Commands

```bash
# Compile
npx hardhat compile

# Test
npx hardhat test

# Deploy (local)
npx hardhat run scripts/deploy.js

# Deploy (network)
npx hardhat run scripts/deploy.js --network <network>

# Verify
npx hardhat verify --network <network> <address> <args>

# Clean
npx hardhat clean

# Node (local blockchain)
npx hardhat node
```

## Resources

- Architecture Plan: [`plans/evm-developer-architecture.md`](../plans/evm-developer-architecture.md)
- Security Guide: [`security.md`](security.md)
- Coding Conventions: [`conventions.md`](conventions.md)
- Deployment Guide: [`deployment-guide.md`](deployment-guide.md)
