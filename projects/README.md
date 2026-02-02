# Smart Contract Projects Index

This directory contains all smart contract projects developed using the EVM Developer skill.

## Overview

Each project follows a standardized structure with:
- Solidity smart contracts
- Deployment scripts and configuration
- Comprehensive testing
- Deployment records and ABIs
- Complete documentation

## Projects

| Project Name | Contract Type | Created | Status | Network |
|--------------|---------------|---------|--------|---------|

## Quick Start

To create a new project:

```bash
# From the evm-developer skill directory
node scripts/create-project.js <project-name> "<description>" <contract-type>
```

## Project Structure

Each project follows this structure:

```
project-name/
├── contracts/          # Solidity smart contracts
│   └── interfaces/    # Contract interfaces
├── scripts/           # Deployment and interaction scripts
│   └── deploy.js     # Main deployment script
├── test/              # Test files
├── abi/               # Extracted contract ABIs
├── deployments/       # Deployment records by network
├── hardhat.config.js  # Hardhat configuration
├── requirements.md    # Project requirements
├── README.md          # Project documentation
└── .env.example       # Environment variables template
```

## Deployment Records

Deployment information is stored in JSON format:

- **Network files**: `deployments/<network>.json` - Current deployments per network
- **History**: `deployments/history.json` - Complete deployment history

## Development Workflow

1. **Create Project**: Use create-project script or manual setup
2. **Develop Contract**: Write Solidity code in `contracts/`
3. **Test**: Create tests in `test/` and run with `npx hardhat test`
4. **Deploy**: Run deployment script for target network
5. **Verify**: Verify contract on block explorer
6. **Document**: Update project README and this index

## Networks Supported

- **Ethereum**: Mainnet, Sepolia
- **Polygon**: Mainnet, Mumbai
- **BSC**: Mainnet, Testnet
- **Arbitrum**: One, Sepolia
- **Optimism**: Mainnet, Sepolia
- **Avalanche**: C-Chain, Fuji

## Resources

- [EVM Developer Skill Documentation](../SKILL.md)
- [Development Workflow](../references/workflow.md)
- [Security Best Practices](../references/security.md)
- [Coding Conventions](../references/conventions.md)
- [Deployment Guide](../references/deployment-guide.md)

---

*Last Updated: 2026-02-02*
