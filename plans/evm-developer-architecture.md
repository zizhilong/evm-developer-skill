# EVM 智能合约开发技能架构方案

## 一、项目目录结构规范

### 1.1 技能目录结构
```
evm-developer/
├── SKILL.md                          # 技能定义文件
├── README.md                         # 技能说明
├── projects/                         # 所有智能合约项目的主目录
│   └── README.md                     # 项目索引（记录所有开发过的项目）
├── templates/                        # 项目模板
│   ├── hardhat-template/            # Hardhat 项目模板
│   ├── contract-templates/          # 常用合约模板（ERC20, ERC721等）
│   └── project-structure.json       # 项目结构配置
├── references/                       # 参考文档
│   ├── deployment-guide.md          # 部署指南
│   ├── security.md                  # 安全检查清单
│   ├── conventions.md               # 开发约定和规范
│   └── workflow.md                  # 工作流程文档
├── scripts/                          # 工具脚本
│   ├── create-project.js            # 创建新项目脚本
│   ├── deploy-helper.js             # 部署辅助脚本
│   └── verify-contract.js           # 合约验证脚本
└── plans/                            # 架构和规划文档
```

### 1.2 单个项目目录结构
```
projects/<project-name>/
├── README.md                         # 项目说明
├── requirements.md                   # 需求说明文档
├── contracts/                        # Solidity 合约源码
│   ├── <ContractName>.sol
│   └── interfaces/                  # 接口定义
├── artifacts/                        # 编译产物（Hardhat自动生成）
│   └── contracts/
│       └── <ContractName>.sol/
│           ├── <ContractName>.json  # 包含ABI和字节码
│           └── <ContractName>.dbg.json
├── abi/                              # 独立的ABI文件（从artifacts提取）
│   └── <ContractName>.json
├── deployments/                      # 部署信息
│   ├── <network-name>.json          # 按网络分类的部署记录
│   └── history.json                 # 所有部署历史
├── scripts/                          # 项目专属脚本
│   ├── deploy.js                    # 部署脚本
│   └── interact.js                  # 合约交互脚本
├── test/                             # 测试文件
│   └── <ContractName>.test.js
├── hardhat.config.js                 # Hardhat 配置
├── package.json                      # 依赖管理
└── .env.example                      # 环境变量示例
```

### 1.3 部署信息记录格式（JSON）
```json
{
  "projectName": "MyToken",
  "contractName": "MyToken",
  "solFileName": "MyToken.sol",
  "deployments": [
    {
      "network": "sepolia",
      "chainId": 11155111,
      "rpcUrl": "https://sepolia.infura.io/v3/YOUR_KEY",
      "explorerUrl": "https://sepolia.etherscan.io",
      "contractAddress": "0x1234567890123456789012345678901234567890",
      "deployer": "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      "deploymentTx": "0x...",
      "blockNumber": 1234567,
      "timestamp": "2026-02-02T01:54:43.203Z",
      "gasUsed": "500000",
      "verified": true,
      "verificationUrl": "https://sepolia.etherscan.io/address/0x1234...",
      "constructorArgs": [],
      "notes": "Initial deployment"
    }
  ]
}
```

## 二、智能合约开发工作流程

```mermaid
graph TD
    A[用户提出需求] --> B{是否已有项目?}
    B -->|否| C[需求问询流程]
    B -->|是| D[选择现有项目]
    
    C --> C1[询问项目名称]
    C1 --> C2[询问合约类型]
    C2 --> C3[询问功能需求]
    C3 --> C4[询问目标链]
    C4 --> C5[生成需求文档]
    C5 --> E[创建项目目录]
    
    D --> F[读取项目配置]
    E --> F
    
    F --> G[编写/修改合约代码]
    G --> H[自动编译]
    H --> I{编译成功?}
    
    I -->|否| J[分析错误]
    J --> G
    
    I -->|是| K[提取ABI]
    K --> L[生成部署脚本]
    L --> M{是否需要部署?}
    
    M -->|否| N[保存并记录]
    M -->|是| O[配置网络参数]
    
    O --> P[执行部署]
    P --> Q{部署成功?}
    
    Q -->|否| R[诊断问题]
    R --> P
    
    Q -->|是| S[记录部署信息]
    S --> T[验证合约]
    T --> U[更新项目README]
    U --> V[更新项目索引]
    V --> W[完成]
```

## 三、需求问询流程设计

### 3.1 问询问题清单

1. **项目基本信息**
   - 项目名称是什么？
   - 这是新项目还是已有项目？
   - 简要描述项目目的

2. **合约类型选择**
   - 代币合约（ERC20/ERC721/ERC1155）
   - DeFi 合约（DEX/Staking/Lending）
   - NFT 合约
   - DAO 治理合约
   - 自定义逻辑合约

3. **功能需求**
   - 核心功能列表
   - 是否需要权限控制（Ownable/AccessControl）
   - 是否需要暂停机制（Pausable）
   - 是否需要升级能力（Proxy）
   - 特殊安全要求

4. **技术参数**
   - Solidity 版本偏好（默认 ^0.8.20）
   - 是否使用 OpenZeppelin
   - Gas 优化级别

5. **部署目标**
   - 目标区块链（Ethereum/BSC/Polygon等）
   - 网络类型（主网/测试网/本地）
   - 是否需要验证合约

### 3.2 问询流程实现

使用交互式问答，每个问题提供默认选项和自定义输入，生成完整的 [`requirements.md`](requirements.md) 文档。

## 四、统一开发约定

### 4.1 代码规范

1. **命名约定**
   - 合约名：PascalCase（如 `MyToken`）
   - 函数名：camelCase（如 `transferFrom`）
   - 常量：UPPER_SNAKE_CASE（如 `MAX_SUPPLY`）
   - 私有变量：_leadingUnderscore（如 `_balances`）

2. **文件组织**
   - 每个合约单独文件
   - 接口放在 `interfaces/` 目录
   - 库放在 `libraries/` 目录

3. **注释规范**
   - 所有公共函数必须有 NatSpec 注释
   - 复杂逻辑必须添加行内注释
   - 合约顶部必须有许可证和描述

### 4.2 安全规范

1. **必须使用的模式**
   - Checks-Effects-Interactions 模式
   - ReentrancyGuard 用于外部调用
   - SafeMath（0.8版本以下）

2. **必须避免的问题**
   - 重入攻击
   - 整数溢出
   - 未检查的外部调用
   - 不安全的随机数

3. **Gas 优化**
   - 使用 `calldata` 替代 `memory`（只读参数）
   - 打包存储变量
   - 使用事件而非存储日志

### 4.3 部署规范

1. **环境变量管理**
   - 私钥绝不硬编码
   - 使用 `.env` 文件（不提交到 git）
   - 提供 `.env.example` 模板

2. **部署流程**
   - 本地测试 → 测试网部署 → 主网部署
   - 每次部署记录完整信息
   - 主网部署前必须审计

3. **验证要求**
   - 测试网和主网合约必须验证
   - 验证后记录 URL

## 五、项目索引管理（projects/README.md）

### 5.1 索引文件格式

```markdown
# 智能合约项目索引

本文档记录所有通过 EVM Developer 技能开发的智能合约项目。

## 项目列表

| 项目名称 | 合约类型 | 创建时间 | 最后更新 | 状态 | 主网部署 |
|---------|---------|---------|---------|------|---------|
| MyToken | ERC20 | 2026-01-15 | 2026-01-20 | 已部署 | ✓ |
| NFTCollection | ERC721 | 2026-01-25 | 2026-01-28 | 测试中 | ✗ |

## 详细信息

### MyToken
- **路径**: [`./MyToken`](./MyToken)
- **描述**: 可暂停的 ERC20 代币合约
- **部署网络**: Ethereum Sepolia, Polygon Mumbai
- **合约地址**: 
  - Sepolia: `0x1234...`
  - Mumbai: `0x5678...`
- **需求文档**: [`./MyToken/requirements.md`](./MyToken/requirements.md)

---

*最后更新: 2026-02-02*
```

## 六、自动化工具设计

### 6.1 项目创建工具（scripts/create-project.js）

功能：
- 根据问询结果创建项目目录
- 初始化 Hardhat 项目
- 安装必要依赖
- 复制模板文件
- 生成初始合约代码
- 更新项目索引

### 6.2 部署辅助工具（scripts/deploy-helper.js）

功能：
- 读取网络配置
- 执行部署
- 自动提取部署信息
- 保存到 `deployments/` 目录
- 更新部署历史

### 6.3 ABI 提取工具

功能：
- 从 Hardhat artifacts 提取 ABI
- 保存到 `abi/` 目录
- 格式化 JSON 输出

## 七、模板设计

### 7.1 Hardhat 配置模板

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
    },
    polygon: {
      url: process.env.POLYGON_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    }
  },
  etherscan: {
    apiKey: {
      sepolia: process.env.ETHERSCAN_API_KEY || "",
      polygon: process.env.POLYGONSCAN_API_KEY || ""
    }
  }
};
```

### 7.2 需求文档模板

```markdown
# 项目名称

## 项目概述
[项目的简要描述]

## 合约类型
- [ ] ERC20 代币
- [ ] ERC721 NFT
- [ ] ERC1155 多代币
- [ ] DeFi 协议
- [ ] DAO 治理
- [ ] 自定义合约

## 功能需求

### 核心功能
1. [功能1]
2. [功能2]

### 安全特性
- [ ] Ownable（所有者权限）
- [ ] Pausable（紧急暂停）
- [ ] ReentrancyGuard（防重入）
- [ ] AccessControl（角色权限）

### 技术参数
- Solidity 版本: ^0.8.20
- 使用 OpenZeppelin: 是
- Gas 优化级别: 中

## 部署目标

### 目标网络
- [ ] Ethereum Mainnet
- [ ] Ethereum Sepolia (测试网)
- [ ] Polygon
- [ ] BSC
- [ ] Arbitrum
- [ ] Optimism

### 部署计划
1. 本地测试
2. 测试网部署
3. 审计（如需要）
4. 主网部署

## 验收标准
- [ ] 所有功能测试通过
- [ ] Gas 费用在预期范围内
- [ ] 安全检查通过
- [ ] 代码已验证

## 备注
[其他说明]
```

### 7.3 部署脚本模板

```javascript
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const contractName = "ContractName";
  
  console.log(`部署 ${contractName}...`);
  
  const Contract = await hre.ethers.getContractFactory(contractName);
  const contract = await Contract.deploy(/* constructor args */);
  
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  
  console.log(`${contractName} 已部署到: ${address}`);
  
  // 保存部署信息
  const network = hre.network.name;
  const deploymentInfo = {
    projectName: "ProjectName",
    contractName: contractName,
    solFileName: `${contractName}.sol`,
    deployments: [{
      network: network,
      chainId: hre.network.config.chainId,
      rpcUrl: hre.network.config.url,
      explorerUrl: getExplorerUrl(network),
      contractAddress: address,
      deployer: (await hre.ethers.getSigners())[0].address,
      deploymentTx: contract.deploymentTransaction().hash,
      blockNumber: contract.deploymentTransaction().blockNumber,
      timestamp: new Date().toISOString(),
      gasUsed: (await contract.deploymentTransaction().wait()).gasUsed.toString(),
      verified: false,
      constructorArgs: [],
      notes: "Initial deployment"
    }]
  };
  
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }
  
  const filePath = path.join(deploymentsDir, `${network}.json`);
  fs.writeFileSync(filePath, JSON.stringify(deploymentInfo, null, 2));
  
  console.log(`部署信息已保存到: ${filePath}`);
}

function getExplorerUrl(network) {
  const explorers = {
    sepolia: "https://sepolia.etherscan.io",
    polygon: "https://polygonscan.com",
    mumbai: "https://mumbai.polygonscan.com",
    bsc: "https://bscscan.com",
    // 添加更多网络...
  };
  return explorers[network] || "";
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

## 八、实施步骤总结

1. **准备阶段**
   - 创建目录结构
   - 编写参考文档
   - 创建项目模板

2. **工具开发**
   - 项目创建脚本
   - 部署辅助脚本
   - ABI 提取工具

3. **文档完善**
   - 更新 SKILL.md
   - 编写开发规范
   - 创建使用示例

4. **测试验证**
   - 创建示例项目
   - 测试完整流程
   - 验证自动化工具

## 九、AI 工作流集成

### 9.1 AI 友好的设计要点

1. **清晰的输出格式**
   - 使用 JSON 格式记录所有关键信息
   - 编译错误输出易于解析
   - 部署结果结构化

2. **自动化优先**
   - 最小化人工干预
   - 所有步骤可编程
   - 失败自动重试

3. **状态追踪**
   - 每个项目有明确状态
   - 部署历史完整记录
   - 错误日志详细保存

### 9.2 推荐使用 Hardhat 的原因

1. **更好的工具链集成**
   - JavaScript/TypeScript 生态成熟
   - 插件系统丰富
   - 调试工具完善

2. **AI 友好的特性**
   - JSON 格式的编译输出
   - 清晰的错误消息
   - 易于自动化的部署流程

3. **丰富的文档和社区**
   - 问题解决方案容易找到
   - 标准化的项目结构
   - 大量示例代码

## 十、未来扩展

1. **测试自动化**
   - 自动生成基础测试用例
   - 集成测试覆盖率报告

2. **安全审计集成**
   - 集成 Slither 静态分析
   - 自动化安全检查清单

3. **前端集成**
   - 自动生成合约交互代码
   - ABI 到 TypeScript 类型

4. **多链支持**
   - 扩展更多 EVM 兼容链
   - 跨链部署工具

5. **版本管理**
   - 合约版本控制
   - 升级路径管理
