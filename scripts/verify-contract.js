#!/usr/bin/env node

/**
 * Contract Verification Script for EVM Developer Skill
 * 
 * Automates the verification of deployed smart contracts on block explorers
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Verify a deployed contract on block explorer
 * @param {Object} config - Verification configuration
 */
async function verifyContract(config) {
    const {
        network,
        contractAddress,
        contractName,
        constructorArgs = [],
        projectPath = process.cwd()
    } = config;

    console.log(`\n🔍 Verifying ${contractName} on ${network}...\n`);

    // Build verification command
    let command = `npx hardhat verify --network ${network} ${contractAddress}`;

    // Add constructor arguments if provided
    if (constructorArgs.length > 0) {
        // If args is an array, join them
        if (Array.isArray(constructorArgs)) {
            command += ' ' + constructorArgs.join(' ');
        } else {
            command += ' ' + constructorArgs;
        }
    }

    try {
        // Execute verification
        console.log(`Running: ${command}\n`);
        const output = execSync(command, {
            cwd: projectPath,
            encoding: 'utf8',
            stdio: 'pipe'
        });

        console.log(output);

        // Update deployment record with verification status
        updateDeploymentRecord(projectPath, network, contractAddress, true);

        console.log(`\n✅ Contract verified successfully!`);
        return true;

    } catch (error) {
        console.error(`\n❌ Verification failed:`);
        console.error(error.stdout || error.message);

        // Try to provide helpful error messages
        if (error.message.includes('Already Verified')) {
            console.log('\n✅ Contract is already verified!');
            updateDeploymentRecord(projectPath, network, contractAddress, true);
            return true;
        } else if (error.message.includes('does not have bytecode')) {
            console.error('\n💡 Tip: Make sure the contract address is correct and the contract is deployed.');
        } else if (error.message.includes('Fail - Unable to verify')) {
            console.error('\n💡 Tip: Check that:');
            console.error('   - Constructor arguments are correct');
            console.error('   - Compiler version matches deployment');
            console.error('   - Optimization settings match hardhat.config.js');
        }

        return false;
    }
}

/**
 * Update deployment record with verification status
 */
function updateDeploymentRecord(projectPath, network, contractAddress, verified) {
    const deploymentFile = path.join(projectPath, 'deployments', `${network}.json`);

    if (!fs.existsSync(deploymentFile)) {
        console.warn(`⚠️  Deployment file not found: ${deploymentFile}`);
        return;
    }

    try {
        const data = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));

        // Find and update the deployment record
        if (data.deployments && Array.isArray(data.deployments)) {
            const deployment = data.deployments.find(d => d.contractAddress === contractAddress);
            if (deployment) {
                deployment.verified = verified;
                deployment.verificationUrl = getVerificationUrl(network, contractAddress);
                deployment.verifiedAt = new Date().toISOString();

                fs.writeFileSync(deploymentFile, JSON.stringify(data, null, 2));
                console.log(`\n📝 Updated deployment record in ${deploymentFile}`);
            }
        }
    } catch (error) {
        console.warn(`⚠️  Could not update deployment record: ${error.message}`);
    }
}

/**
 * Get block explorer verification URL
 */
function getVerificationUrl(network, address) {
    const explorers = {
        mainnet: `https://etherscan.io/address/${address}#code`,
        sepolia: `https://sepolia.etherscan.io/address/${address}#code`,
        polygon: `https://polygonscan.com/address/${address}#code`,
        mumbai: `https://mumbai.polygonscan.com/address/${address}#code`,
        bsc: `https://bscscan.com/address/${address}#code`,
        bscTestnet: `https://testnet.bscscan.com/address/${address}#code`,
        arbitrum: `https://arbiscan.io/address/${address}#code`,
        arbitrumSepolia: `https://sepolia.arbiscan.io/address/${address}#code`,
        optimism: `https://optimistic.etherscan.io/address/${address}#code`,
        optimismSepolia: `https://sepolia-optimism.etherscan.io/address/${address}#code`
    };

    return explorers[network] || '';
}

/**
 * Batch verify multiple contracts
 */
async function batchVerify(contracts, projectPath) {
    console.log(`\n📋 Verifying ${contracts.length} contracts...\n`);

    const results = [];

    for (const contract of contracts) {
        const result = await verifyContract({
            ...contract,
            projectPath
        });

        results.push({
            contractName: contract.contractName,
            network: contract.network,
            success: result
        });

        // Wait a bit between verifications to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('Verification Summary:');
    console.log('='.repeat(50));

    results.forEach(r => {
        const status = r.success ? '✅' : '❌';
        console.log(`${status} ${r.contractName} on ${r.network}`);
    });

    const successCount = results.filter(r => r.success).length;
    console.log(`\n${successCount}/${results.length} contracts verified successfully\n`);

    return results;
}

/**
 * Load deployment info and verify
 */
function verifyFromDeploymentFile(network, projectPath = process.cwd()) {
    const deploymentFile = path.join(projectPath, 'deployments', `${network}.json`);

    if (!fs.existsSync(deploymentFile)) {
        throw new Error(`Deployment file not found: ${deploymentFile}`);
    }

    const data = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));

    if (!data.deployments || !Array.isArray(data.deployments)) {
        throw new Error('Invalid deployment file format');
    }

    // Get the latest deployment
    const latestDeployment = data.deployments[data.deployments.length - 1];

    if (latestDeployment.verified) {
        console.log(`\n✅ Contract is already verified!`);
        console.log(`   ${latestDeployment.verificationUrl}\n`);
        return true;
    }

    return verifyContract({
        network: latestDeployment.network,
        contractAddress: latestDeployment.contractAddress,
        contractName: data.contractName,
        constructorArgs: latestDeployment.constructorArgs || [],
        projectPath
    });
}

// Export for use as module
module.exports = {
    verifyContract,
    batchVerify,
    verifyFromDeploymentFile
};

// CLI usage
if (require.main === module) {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.log(`
Usage:
  node verify-contract.js <network> <address> [constructorArgs...]
  or
  node verify-contract.js --from-deployment <network>

Examples:
  node verify-contract.js sepolia 0x1234567890123456789012345678901234567890
  node verify-contract.js sepolia 0x1234... "My Token" MTK
  node verify-contract.js --from-deployment sepolia
`);
        process.exit(1);
    }

    // Check if using deployment file
    if (args[0] === '--from-deployment') {
        const network = args[1];
        verifyFromDeploymentFile(network).catch(error => {
            console.error('❌ Error:', error.message);
            process.exit(1);
        });
    } else {
        // Manual verification
        const [network, address, ...constructorArgs] = args;

        verifyContract({
            network,
            contractAddress: address,
            contractName: 'Contract',
            constructorArgs,
            projectPath: process.cwd()
        }).catch(error => {
            console.error('❌ Error:', error.message);
            process.exit(1);
        });
    }
}
