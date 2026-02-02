#!/usr/bin/env node

/**
 * Deployment Helper Script for EVM Developer Skill
 * 
 * Provides utilities for streamlined contract deployment and record keeping
 */

const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

/**
 * Deploy a contract with automatic record keeping
 * @param {Object} config - Deployment configuration
 */
async function deployContract(config) {
    const {
        contractName,
        constructorArgs = [],
        projectName = contractName,
        saveDeployment = true,
        extractAbi = true,
        verify = false
    } = config;

    console.log(`\n🚀 Deploying ${contractName} to ${hre.network.name}...\n`);

    try {
        // Get contract factory
        const ContractFactory = await hre.ethers.getContractFactory(contractName);

        // Deploy contract
        console.log('📝 Deploying contract...');
        const contract = await ContractFactory.deploy(...constructorArgs);

        await contract.waitForDeployment();
        const contractAddress = await contract.getAddress();

        console.log(`✅ ${contractName} deployed to: ${contractAddress}`);

        // Get deployment details
        const deployTx = contract.deploymentTransaction();
        const receipt = await deployTx.wait();
        const [deployer] = await hre.ethers.getSigners();

        const deploymentInfo = {
            network: hre.network.name,
            chainId: hre.network.config.chainId || 31337,
            rpcUrl: hre.network.config.url || 'hardhat',
            explorerUrl: getExplorerUrl(hre.network.name),
            contractAddress,
            deployer: deployer.address,
            deploymentTx: deployTx.hash,
            blockNumber: receipt.blockNumber,
            timestamp: new Date().toISOString(),
            gasUsed: receipt.gasUsed.toString(),
            effectiveGasPrice: receipt.gasPrice ? receipt.gasPrice.toString() : '0',
            deploymentCost: receipt.gasUsed && receipt.gasPrice 
                ? hre.ethers.formatEther(receipt.gasUsed * receipt.gasPrice)
                : '0',
            verified: false,
            constructorArgs: constructorArgs.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg) : arg.toString()
            ),
            notes: ''
        };

        console.log(`\n📊 Deployment Details:`);
        console.log(`   Network: ${deploymentInfo.network}`);
        console.log(`   Address: ${deploymentInfo.contractAddress}`);
        console.log(`   Deployer: ${deploymentInfo.deployer}`);
        console.log(`   Gas Used: ${deploymentInfo.gasUsed}`);
        console.log(`   Cost: ${deploymentInfo.deploymentCost} ETH`);
        console.log(`   Block: ${deploymentInfo.blockNumber}`);
        console.log(`   Tx Hash: ${deploymentInfo.deploymentTx}`);

        // Save deployment record
        if (saveDeployment) {
            await saveDeploymentRecord(projectName, contractName, deploymentInfo);
        }

        // Extract ABI
        if (extractAbi) {
            await extractContractAbi(contractName);
        }

        // Verification instructions
        if (hre.network.name !== 'hardhat' && hre.network.name !== 'localhost') {
            console.log(`\n🔍 To verify the contract, run:`);
            const argsString = constructorArgs.length > 0 
                ? ' ' + constructorArgs.map(a => `"${a}"`).join(' ')
                : '';
            console.log(`   npx hardhat verify --network ${hre.network.name} ${contractAddress}${argsString}`);
        }

        return {
            contract,
            address: contractAddress,
            deploymentInfo
        };

    } catch (error) {
        console.error(`\n❌ Deployment failed:`, error.message);
        throw error;
    }
}

/**
 * Save deployment record to file
 */
async function saveDeploymentRecord(projectName, contractName, deploymentInfo) {
    const deploymentsDir = path.join(process.cwd(), 'deployments');
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const networkFile = path.join(deploymentsDir, `${deploymentInfo.network}.json`);
    
    let fileData = {
        projectName,
        contractName,
        solFileName: `${contractName}.sol`,
        deployments: []
    };

    // Load existing deployments
    if (fs.existsSync(networkFile)) {
        try {
            const existing = JSON.parse(fs.readFileSync(networkFile, 'utf8'));
            if (existing.deployments && Array.isArray(existing.deployments)) {
                fileData.deployments = existing.deployments;
            }
        } catch (error) {
            console.warn('⚠️  Could not read existing deployment file, creating new one');
        }
    }

    // Add new deployment
    fileData.deployments.push(deploymentInfo);

    // Save to file
    fs.writeFileSync(networkFile, JSON.stringify(fileData, null, 2));
    console.log(`\n💾 Deployment record saved to: ${networkFile}`);

    // Also save to history file
    await saveDeploymentHistory(projectName, contractName, deploymentInfo);
}

/**
 * Save to deployment history
 */
async function saveDeploymentHistory(projectName, contractName, deploymentInfo) {
    const deploymentsDir = path.join(process.cwd(), 'deployments');
    const historyFile = path.join(deploymentsDir, 'history.json');

    let history = [];

    if (fs.existsSync(historyFile)) {
        try {
            history = JSON.parse(fs.readFileSync(historyFile, 'utf8'));
        } catch (error) {
            console.warn('⚠️  Could not read deployment history');
        }
    }

    history.push({
        projectName,
        contractName,
        ...deploymentInfo
    });

    fs.writeFileSync(historyFile, JSON.stringify(history, null, 2));
}

/**
 * Extract contract ABI
 */
async function extractContractAbi(contractName) {
    const artifactPath = path.join(
        process.cwd(),
        'artifacts',
        'contracts',
        `${contractName}.sol`,
        `${contractName}.json`
    );

    if (!fs.existsSync(artifactPath)) {
        console.warn(`⚠️  Artifact not found: ${artifactPath}`);
        return;
    }

    try {
        const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
        
        const abiDir = path.join(process.cwd(), 'abi');
        if (!fs.existsSync(abiDir)) {
            fs.mkdirSync(abiDir, { recursive: true });
        }

        const abiFile = path.join(abiDir, `${contractName}.json`);
        fs.writeFileSync(abiFile, JSON.stringify(artifact.abi, null, 2));

        console.log(`📄 ABI extracted to: ${abiFile}`);
    } catch (error) {
        console.warn(`⚠️  Could not extract ABI: ${error.message}`);
    }
}

/**
 * Get block explorer URL for network
 */
function getExplorerUrl(network) {
    const explorers = {
        mainnet: 'https://etherscan.io',
        sepolia: 'https://sepolia.etherscan.io',
        goerli: 'https://goerli.etherscan.io',
        polygon: 'https://polygonscan.com',
        mumbai: 'https://mumbai.polygonscan.com',
        bsc: 'https://bscscan.com',
        bscTestnet: 'https://testnet.bscscan.com',
        arbitrum: 'https://arbiscan.io',
        arbitrumSepolia: 'https://sepolia.arbiscan.io',
        optimism: 'https://optimistic.etherscan.io',
        optimismSepolia: 'https://sepolia-optimism.etherscan.io',
        avalanche: 'https://snowtrace.io',
        avalancheFuji: 'https://testnet.snowtrace.io'
    };

    return explorers[network] || '';
}

/**
 * Get deployment info for a network
 */
function getDeploymentInfo(network) {
    const networkFile = path.join(process.cwd(), 'deployments', `${network}.json`);
    
    if (!fs.existsSync(networkFile)) {
        return null;
    }

    try {
        return JSON.parse(fs.readFileSync(networkFile, 'utf8'));
    } catch (error) {
        console.error(`Error reading deployment file: ${error.message}`);
        return null;
    }
}

/**
 * List all deployments
 */
function listDeployments() {
    const deploymentsDir = path.join(process.cwd(), 'deployments');
    
    if (!fs.existsSync(deploymentsDir)) {
        console.log('No deployments found.');
        return;
    }

    const files = fs.readdirSync(deploymentsDir).filter(f => f.endsWith('.json') && f !== 'history.json');

    if (files.length === 0) {
        console.log('No deployments found.');
        return;
    }

    console.log('\n📋 Deployments:\n');

    files.forEach(file => {
        const data = JSON.parse(fs.readFileSync(path.join(deploymentsDir, file), 'utf8'));
        const network = file.replace('.json', '');
        
        console.log(`Network: ${network}`);
        if (data.deployments && data.deployments.length > 0) {
            data.deployments.forEach((d, i) => {
                console.log(`  ${i + 1}. ${data.contractName}`);
                console.log(`     Address: ${d.contractAddress}`);
                console.log(`     Deployed: ${new Date(d.timestamp).toLocaleString()}`);
                console.log(`     Verified: ${d.verified ? '✅' : '❌'}`);
            });
        }
        console.log('');
    });
}

// Export functions
module.exports = {
    deployContract,
    saveDeploymentRecord,
    extractContractAbi,
    getDeploymentInfo,
    listDeployments,
    getExplorerUrl
};

// CLI usage
if (require.main === module) {
    const command = process.argv[2];

    if (command === 'list') {
        listDeployments();
    } else {
        console.log(`
Deployment Helper Utilities

Usage:
  node deploy-helper.js list              - List all deployments
  
This script is primarily used as a module in deployment scripts.
For deployment, use: npx hardhat run scripts/deploy.js --network <network>
`);
    }
}
