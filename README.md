# EVM Developer Skill

Professional toolkit for Solidity smart contract development and deployment on EVM-compatible blockchains.

## Overview

The EVM Developer skill provides a comprehensive, structured workflow for developing, testing, and deploying smart contracts with:

- **Standardized Project Structure**: Consistent organization across all projects
- **Automated Workflows**: Scripts for project creation, deployment, and verification
- **Best Practices**: Security patterns, coding conventions, and optimization techniques
- **Complete Documentation**: Guides, templates, and references
- **Multi-Chain Support**: Deploy to any EVM-compatible blockchain

## Quick Start

### Prerequisites

- Node.js (v16+)
- npm or yarn
- Code editor (VS Code recommended)

### Create a New Project

```bash
node scripts/create-project.js <project-name> "<description>" <contract-type>
```

### Development Workflow

1. **Write Contract**: Add Solidity code to `contracts/`
2. **Compile**: `npx hardhat compile`
3. **Test**: `npx hardhat test`
4. **Deploy**: `npx hardhat run scripts/deploy.js --network <network>`
5. **Verify**: `npx hardhat verify --network <network> <address>`

## Directory Structure

```
evm-developer/
├── SKILL.md                 # This file - skill documentation
├── README.md                # Project overview
├── projects/                # All smart contract projects
│   └── README.md           # Project index
├── templates/              # Project and contract templates
│   ├── contract-templates/ # Reusable contract templates
│   └── project-structure.json
├── references/             # Development guides
│   ├── deployment-guide.md
│   ├── security.md
│   ├── conventions.md
│   └── workflow.md
├── scripts/                # Automation scripts
│   ├── create-project.js
│   ├── deploy-helper.js
│   └── verify-contract.js
└── plans/                  # Architecture documentation
```

## Key Features

### 1. Project Management
- Automated project creation with standard structure
- Project indexing and tracking
- Deployment record keeping
- ABI extraction and management

### 2. Development Standards
- Solidity coding conventions
- Security best practices
- Gas optimization patterns
- Comprehensive documentation requirements

### 3. Deployment Pipeline
- Multi-network configuration
- Automated deployment scripts
- Deployment tracking and history
- Contract verification support

### 4. Security Focus
- Built-in security patterns
- Access control templates
- Reentrancy protection
- Emergency pause mechanisms

## Resources

### Documentation
- **[Workflow Guide](references/workflow.md)** - Complete development workflow
- **[Security Best Practices](references/security.md)** - Security patterns and checklists
- **[Coding Conventions](references/conventions.md)** - Code style and standards
- **[Deployment Guide](references/deployment-guide.md)** - Deployment instructions

### Templates
- **ERC20 Token** - Standard fungible token
- **ERC721 NFT** - Non-fungible token implementation
- **Project Templates** - Standard project structure

### Automation Scripts
- **create-project.js** - Automated project creation
- **deploy-helper.js** - Deployment utilities
- **verify-contract.js** - Contract verification

## Supported Networks

### Testnets
- Ethereum Sepolia
- Polygon Mumbai
- BSC Testnet
- Arbitrum Sepolia
- Optimism Sepolia

### Mainnets
- Ethereum Mainnet
- Polygon
- BNB Smart Chain
- Arbitrum One
- Optimism
- Avalanche C-Chain

## Common Tasks

### Creating a New Token
```bash
node scripts/create-project.js my-token "My ERC20 Token" ERC20
cd projects/my-token
# Edit contracts/MyToken.sol
npx hardhat compile
npx hardhat test
```

### Deploying to Testnet
```bash
# Configure .env with PRIVATE_KEY and RPC_URL
npx hardhat run scripts/deploy.js --network sepolia
```

### Verifying Contract
```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

## Best Practices

1. **Always test locally first** - Use Hardhat Network for initial testing
2. **Deploy to testnet** - Verify functionality before mainnet
3. **Security audit** - Review code and consider professional audit for high-value contracts
4. **Verify contracts** - Ensure transparency by verifying on block explorers
5. **Document thoroughly** - Maintain clear documentation for all contracts
6. **Version control** - Use git to track all changes
7. **Environment security** - Never commit private keys or `.env` files

## Development Principles

### Security First
- Use OpenZeppelin contracts as base
- Follow Checks-Effects-Interactions pattern
- Implement access control and emergency stops
- Test extensively with edge cases

### Code Quality
- Write clear, readable code
- Use NatSpec documentation
- Follow naming conventions
- Keep functions focused and modular

### Gas Efficiency
- Optimize storage layout
- Use appropriate data locations (calldata, memory, storage)
- Batch operations where possible
- Profile gas usage in tests

## Support & Resources

- **OpenZeppelin Contracts**: https://docs.openzeppelin.com/contracts
- **Hardhat Documentation**: https://hardhat.org/docs
- **Solidity Documentation**: https://docs.soliditylang.org
- **Ethereum Development**: https://ethereum.org/developers

## Contributing

When adding new templates or improving workflows:
1. Follow existing conventions
2. Update relevant documentation
3. Test thoroughly
4. Update this README if needed

## License

MIT License - See individual project licenses for specific contracts.

---

**Version**: 1.0.0  
**Last Updated**: 2026-02-02  
**Maintained by**: EVM Developer Skill Contributors
