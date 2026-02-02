# EVM Deployment Guide

## Using Hardhat

1. **Install Dependencies**:
   ```bash
   npm install --save-dev @nomicfoundation/hardhat-toolbox
   ```
2. **Environment Variables**:
   Create a `.env` file for `PRIVATE_KEY` and `RPC_URL`.
3. **Deployment Script** (`scripts/deploy.js`):
   ```javascript
   async function main() {
     const Contract = await ethers.getContractFactory("YourContract");
     const contract = await Contract.deploy();
     console.log("Deployed to:", contract.address);
   }
   main();
   ```
4. **Run**:
   ```bash
   npx hardhat run scripts/deploy.js --network <network_name>
   ```

## Using Foundry

1. **Create Script** (`script/Deploy.s.sol`):
   ```solidity
   contract MyScript is Script {
     function run() external {
       vm.startBroadcast();
       new YourContract();
       vm.stopBroadcast();
     }
   }
   ```
2. **Execute**:
   ```bash
   forge script script/Deploy.s.sol --rpc-url $RPC_URL --broadcast --verify
   ```
