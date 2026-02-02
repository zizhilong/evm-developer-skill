# Hardhat Project Template

This directory contains templates for creating new smart contract projects.

## Available Templates

### 1. Contract Templates

Common contract implementations:

- **ERC20 Token**: Standard fungible token
- **ERC721 NFT**: Non-fungible token (NFT)
- **ERC1155**: Multi-token standard
- **Ownable**: Access control pattern
- **Pausable**: Emergency stop mechanism

### 2. Project Structure Template

See [`project-structure.json`](project-structure.json) for the standard project layout.

### 3. Configuration Templates

- Hardhat configuration
- Environment variables
- Deployment scripts
- Test templates

## Usage

Templates are automatically used by the [`create-project.js`](../scripts/create-project.js) script when creating new projects.

## Template Guidelines

All templates should:
- Follow conventions in [`references/conventions.md`](../references/conventions.md)
- Include comprehensive NatSpec documentation
- Implement security best practices
- Use OpenZeppelin contracts where appropriate
- Include example tests
