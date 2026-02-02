#!/usr/bin/env node

/**
 * Project Creation Script for EVM Developer Skill
 * 
 * This script automates the creation of a new smart contract project
 * with proper directory structure, configuration files, and templates.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const PROJECTS_DIR = path.join(__dirname, '..', 'projects');
const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');

/**
 * Create a new project with the given configuration
 * @param {Object} config - Project configuration
 */
function createProject(config) {
    const {
        projectName,
        description,
        contractType,
        solidityVersion = '^0.8.20',
        useOpenZeppelin = true,
        features = {},
        targetNetwork = 'sepolia'
    } = config;

    console.log(`\n🚀 Creating project: ${projectName}\n`);

    // Create project directory
    const projectPath = path.join(PROJECTS_DIR, projectName);
    if (fs.existsSync(projectPath)) {
        throw new Error(`Project "${projectName}" already exists!`);
    }

    // Create directory structure
    console.log('📁 Creating directory structure...');
    createDirectoryStructure(projectPath);

    // Initialize npm project
    console.log('📦 Initializing npm project...');
    initializeNpmProject(projectPath, projectName, description);

    // Install dependencies
    console.log('⬇️  Installing dependencies...');
    installDependencies(projectPath, useOpenZeppelin);

    // Create configuration files
    console.log('⚙️  Creating configuration files...');
    createConfigFiles(projectPath, solidityVersion, targetNetwork);

    // Create requirements document
    console.log('📝 Creating requirements document...');
    createRequirementsDoc(projectPath, config);

    // Create deployment script template
    console.log('🔧 Creating deployment script...');
    createDeploymentScript(projectPath, projectName);

    // Create README
    console.log('📄 Creating README...');
    createProjectReadme(projectPath, config);

    // Update project index
    console.log('📋 Updating project index...');
    updateProjectIndex(projectName, contractType, description);

    console.log(`\n✅ Project "${projectName}" created successfully!`);
    console.log(`\n📍 Location: ${projectPath}`);
    console.log(`\n🎯 Next steps:`);
    console.log(`   1. cd projects/${projectName}`);
    console.log(`   2. Copy .env.example to .env and fill in your values`);
    console.log(`   3. Write your contract in contracts/`);
    console.log(`   4. Run: npx hardhat compile`);
    console.log(`   5. Run: npx hardhat test`);
    console.log(`   6. Deploy: npx hardhat run scripts/deploy.js --network ${targetNetwork}\n`);
}

/**
 * Create project directory structure
 */
function createDirectoryStructure(projectPath) {
    const directories = [
        'contracts',
        'contracts/interfaces',
        'scripts',
        'test',
        'abi',
        'deployments'
    ];

    fs.mkdirSync(projectPath, { recursive: true });
    directories.forEach(dir => {
        fs.mkdirSync(path.join(projectPath, dir), { recursive: true });
    });
}

/**
 * Initialize npm project
 */
function initializeNpmProject(projectPath, projectName, description) {
    const packageJson = {
        name: projectName,
        version: '1.0.0',
        description: description || 'Smart contract project',
        scripts: {
            compile: 'hardhat compile',
            test: 'hardhat test',
            deploy: 'hardhat run scripts/deploy.js',
            'deploy:sepolia': 'hardhat run scripts/deploy.js --network sepolia',
            verify: 'hardhat verify'
        },
        keywords: ['solidity', 'smart-contract', 'ethereum', 'hardhat'],
        author: '',
        license: 'MIT'
    };

    fs.writeFileSync(
        path.join(projectPath, 'package.json'),
        JSON.stringify(packageJson, null, 2)
    );
}

/**
 * Install project dependencies
 */
function installDependencies(projectPath, useOpenZeppelin) {
    const devDeps = [
        'hardhat',
        '@nomicfoundation/hardhat-toolbox',
        '@nomicfoundation/hardhat-verify'
    ];

    const deps = ['dotenv'];
    if (useOpenZeppelin) {
        deps.push('@openzeppelin/contracts');
    }

    try {
        // Install dev dependencies
        execSync(`npm install --save-dev ${devDeps.join(' ')}`, {
            cwd: projectPath,
            stdio: 'inherit'
        });

        // Install regular dependencies
        execSync(`npm install ${deps.join(' ')}`, {
            cwd: projectPath,
            stdio: 'inherit'
        });
    } catch (error) {
        console.warn('⚠️  Warning: Could not install dependencies automatically.');
        console.warn('   Please run: npm install');
    }
}

/**
 * Create configuration files
 */
function createConfigFiles(projectPath, solidityVersion, targetNetwork) {
    // hardhat.config.js
    const hardhatConfig = `require("@nomicfoundation/hardhat-toolbox");
require("@nomicfoundation/hardhat-verify");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "${solidityVersion}",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      chainId: 31337
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 11155111
    },
    polygon: {
      url: process.env.POLYGON_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 137
    },
    mumbai: {
      url: process.env.MUMBAI_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 80001
    },
    bsc: {
      url: process.env.BSC_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 56
    },
    arbitrum: {
      url: process.env.ARBITRUM_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 42161
    }
  },
  etherscan: {
    apiKey: {
      sepolia: process.env.ETHERSCAN_API_KEY || "",
      polygon: process.env.POLYGONSCAN_API_KEY || "",
      polygonMumbai: process.env.POLYGONSCAN_API_KEY || "",
      bsc: process.env.BSCSCAN_API_KEY || "",
      arbitrumOne: process.env.ARBISCAN_API_KEY || ""
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};
`;

    fs.writeFileSync(path.join(projectPath, 'hardhat.config.js'), hardhatConfig);

    // .env.example
    const envExample = `# Private key for deployment (DO NOT COMMIT .env FILE!)
PRIVATE_KEY=your_private_key_here

# RPC URLs
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
BSC_RPC_URL=https://bsc-dataseed.binance.org
ARBITRUM_RPC_URL=https://arb1.arbitrum.io/rpc

# Block Explorer API Keys (for contract verification)
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
BSCSCAN_API_KEY=your_bscscan_api_key
ARBISCAN_API_KEY=your_arbiscan_api_key
`;

    fs.writeFileSync(path.join(projectPath, '.env.example'), envExample);

    // .gitignore
    const gitignore = `node_modules
.env
coverage
coverage.json
cache
artifacts
typechain-types

# Hardhat files
cache
artifacts

# TypeChain files
typechain
typechain-types

# Misc
.DS_Store
*.log
`;

    fs.writeFileSync(path.join(projectPath, '.gitignore'), gitignore);
}

/**
 * Create requirements document
 */
function createRequirementsDoc(projectPath, config) {
    const {
        projectName,
        description,
        contractType,
        features = {},
        solidityVersion,
        targetNetwork
    } = config;

    const requirementsContent = `# ${projectName}

## Project Overview
${description || 'Smart contract project'}

## Contract Type
- [${contractType === 'ERC20' ? 'x' : ' '}] ERC20 Token
- [${contractType === 'ERC721' ? 'x' : ' '}] ERC721 NFT
- [${contractType === 'ERC1155' ? 'x' : ' '}] ERC1155 Multi-Token
- [${contractType === 'DeFi' ? 'x' : ' '}] DeFi Protocol
- [${contractType === 'DAO' ? 'x' : ' '}] DAO Governance
- [${contractType === 'Custom' ? 'x' : ' '}] Custom Contract

## Functional Requirements

### Core Features
1. [Feature description here]
2. [Feature description here]

### Security Features
- [${features.ownable ? 'x' : ' '}] Ownable (Owner permissions)
- [${features.accessControl ? 'x' : ' '}] AccessControl (Role-based permissions)
- [${features.pausable ? 'x' : ' '}] Pausable (Emergency stop)
- [${features.reentrancyGuard ? 'x' : ' '}] ReentrancyGuard (Prevent reentrancy)
- [${features.upgradeable ? 'x' : ' '}] Upgradeable (Proxy pattern)

### Technical Parameters
- Solidity Version: ${solidityVersion || '^0.8.20'}
- Use OpenZeppelin: Yes
- Gas Optimization Level: Medium

## Deployment Target

### Target Networks
- Primary: ${targetNetwork || 'Ethereum Sepolia'}
- Additional: [List other networks if any]

### Deployment Plan
1. [ ] Local testing (Hardhat Network)
2. [ ] Testnet deployment
3. [ ] Contract verification
4. [ ] Security audit (if needed)
5. [ ] Mainnet deployment (if applicable)

## Acceptance Criteria
- [ ] All core functions implemented
- [ ] Comprehensive test coverage (>80%)
- [ ] Security checks passed
- [ ] Gas optimization reviewed
- [ ] Contract verified on block explorer
- [ ] Documentation complete

## Notes
[Additional notes and considerations]

---
*Created: ${new Date().toISOString().split('T')[0]}*
`;

    fs.writeFileSync(path.join(projectPath, 'requirements.md'), requirementsContent);
}

/**
 * Create deployment script
 */
function createDeploymentScript(projectPath, projectName) {
    const deployScript = `const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  // Replace with your contract name
  const contractName = "YourContract";
  
  console.log(\`Deploying \${contractName} to \${hre.network.name}...\`);
  
  // Get contract factory
  const Contract = await hre.ethers.getContractFactory(contractName);
  
  // Deploy contract (add constructor arguments if needed)
  const contract = await Contract.deploy(/* constructor args */);
  
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();
  
  console.log(\`\${contractName} deployed to: \${contractAddress}\`);
  
  // Get deployment transaction details
  const deployTx = contract.deploymentTransaction();
  const receipt = await deployTx.wait();
  
  // Get signer (deployer)
  const [deployer] = await hre.ethers.getSigners();
  
  // Prepare deployment information
  const deploymentInfo = {
    projectName: "${projectName}",
    contractName: contractName,
    solFileName: \`\${contractName}.sol\`,
    deployments: [{
      network: hre.network.name,
      chainId: hre.network.config.chainId,
      rpcUrl: hre.network.config.url || "hardhat",
      explorerUrl: getExplorerUrl(hre.network.name),
      contractAddress: contractAddress,
      deployer: deployer.address,
      deploymentTx: deployTx.hash,
      blockNumber: receipt.blockNumber,
      timestamp: new Date().toISOString(),
      gasUsed: receipt.gasUsed.toString(),
      verified: false,
      constructorArgs: [], // Add your constructor args here
      notes: "Initial deployment"
    }]
  };
  
  // Save deployment information
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  
  const deploymentFile = path.join(deploymentsDir, \`\${hre.network.name}.json\`);
  
  // Merge with existing deployments if file exists
  let allDeployments = deploymentInfo;
  if (fs.existsSync(deploymentFile)) {
    const existing = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));
    if (existing.deployments && Array.isArray(existing.deployments)) {
      allDeployments.deployments = [...existing.deployments, ...deploymentInfo.deployments];
    }
  }
  
  fs.writeFileSync(deploymentFile, JSON.stringify(allDeployments, null, 2));
  console.log(\`Deployment info saved to: \${deploymentFile}\`);
  
  // Extract and save ABI
  const abiDir = path.join(__dirname, "..", "abi");
  if (!fs.existsSync(abiDir)) {
    fs.mkdirSync(abiDir, { recursive: true });
  }
  
  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    \`\${contractName}.sol\`,
    \`\${contractName}.json\`
  );
  
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    fs.writeFileSync(
      path.join(abiDir, \`\${contractName}.json\`),
      JSON.stringify(artifact.abi, null, 2)
    );
    console.log(\`ABI saved to: abi/\${contractName}.json\`);
  }
  
  // Verification instructions
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log(\`\\nTo verify the contract, run:\`);
    console.log(\`npx hardhat verify --network \${hre.network.name} \${contractAddress}\`);
  }
}

function getExplorerUrl(network) {
  const explorers = {
    sepolia: "https://sepolia.etherscan.io",
    mainnet: "https://etherscan.io",
    polygon: "https://polygonscan.com",
    mumbai: "https://mumbai.polygonscan.com",
    bsc: "https://bscscan.com",
    bscTestnet: "https://testnet.bscscan.com",
    arbitrum: "https://arbiscan.io",
    arbitrumSepolia: "https://sepolia.arbiscan.io",
    optimism: "https://optimistic.etherscan.io"
  };
  return explorers[network] || "";
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
`;

    fs.writeFileSync(path.join(projectPath, 'scripts', 'deploy.js'), deployScript);
}

/**
 * Create project README
 */
function createProjectReadme(projectPath, config) {
    const { projectName, description, contractType, targetNetwork } = config;

    const readme = `# ${projectName}

${description || 'Smart contract project built with Hardhat'}

## Overview

Contract Type: **${contractType}**

## Project Structure

\`\`\`
${projectName}/
├── contracts/          # Solidity smart contracts
├── scripts/           # Deployment and interaction scripts
├── test/              # Test files
├── abi/               # Contract ABIs
├── deployments/       # Deployment records
├── hardhat.config.js  # Hardhat configuration
└── requirements.md    # Detailed requirements
\`\`\`

## Setup

1. **Install Dependencies**
   \`\`\`bash
   npm install
   \`\`\`

2. **Configure Environment**
   \`\`\`bash
   cp .env.example .env
   # Edit .env with your private key and RPC URLs
   \`\`\`

3. **Compile Contracts**
   \`\`\`bash
   npx hardhat compile
   \`\`\`

## Testing

Run tests:
\`\`\`bash
npx hardhat test
\`\`\`

Run tests with gas reporting:
\`\`\`bash
REPORT_GAS=true npx hardhat test
\`\`\`

## Deployment

### Local Network
\`\`\`bash
npx hardhat run scripts/deploy.js
\`\`\`

### Testnet (${targetNetwork})
\`\`\`bash
npx hardhat run scripts/deploy.js --network ${targetNetwork}
\`\`\`

### Mainnet
\`\`\`bash
npx hardhat run scripts/deploy.js --network mainnet
\`\`\`

## Verification

After deployment, verify the contract:
\`\`\`bash
npx hardhat verify --network ${targetNetwork} <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
\`\`\`

## Deployment Addresses

### Testnet
- Network: ${targetNetwork}
- Address: [To be deployed]

### Mainnet
- Network: Ethereum Mainnet
- Address: [Not deployed yet]

## Security

- [ ] Code reviewed
- [ ] Tests passing with >80% coverage
- [ ] Testnet deployment successful
- [ ] Security audit (if required)
- [ ] Verified on block explorer

## License

MIT

## Contact

For questions and support, please refer to the documentation in the \`references/\` directory.

---
*Created: ${new Date().toISOString().split('T')[0]}*
`;

    fs.writeFileSync(path.join(projectPath, 'README.md'), readme);
}

/**
 * Update the project index
 */
function updateProjectIndex(projectName, contractType, description) {
    const indexPath = path.join(PROJECTS_DIR, 'README.md');
    const now = new Date().toISOString().split('T')[0];

    // Create index if it doesn't exist
    if (!fs.existsSync(indexPath)) {
        const initialContent = `# Smart Contract Projects Index

This directory contains all smart contract projects developed using the EVM Developer skill.

## Projects

| Project Name | Contract Type | Created | Status | Network |
|--------------|---------------|---------|--------|---------|
`;
        fs.writeFileSync(indexPath, initialContent);
    }

    // Read current content
    let content = fs.readFileSync(indexPath, 'utf8');

    // Add new project entry
    const newEntry = `| [${projectName}](./${projectName}) | ${contractType} | ${now} | In Development | - |\n`;

    // Insert after the table header
    const headerEndIndex = content.indexOf('|---------|');
    if (headerEndIndex !== -1) {
        const insertPosition = content.indexOf('\n', headerEndIndex) + 1;
        content = content.slice(0, insertPosition) + newEntry + content.slice(insertPosition);
    } else {
        content += newEntry;
    }

    fs.writeFileSync(indexPath, content);
}

// Export for use as module
module.exports = { createProject };

// CLI usage
if (require.main === module) {
    // Example usage - in practice, this would be called with actual config
    const exampleConfig = {
        projectName: process.argv[2] || 'my-contract',
        description: process.argv[3] || 'Example smart contract project',
        contractType: process.argv[4] || 'Custom',
        solidityVersion: '^0.8.20',
        useOpenZeppelin: true,
        features: {
            ownable: true,
            pausable: false,
            reentrancyGuard: false
        },
        targetNetwork: 'sepolia'
    };

    try {
        createProject(exampleConfig);
    } catch (error) {
        console.error('❌ Error creating project:', error.message);
        process.exit(1);
    }
}
