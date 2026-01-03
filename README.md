# 🗳️ Decentralized Voting System

An educational blockchain project demonstrating fundamental concepts through a simple, transparent voting system built on Ethereum.

---

## 📚 Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Blockchain Concepts Demonstrated](#blockchain-concepts-demonstrated)
4. [Security Analysis](#security-analysis)
5. [Setup Instructions](#setup-instructions)
6. [Usage Guide](#usage-guide)
7. [Course Concepts Mapping](#course-concepts-mapping)
8. [Project Structure](#project-structure)

---

## 🎯 Project Overview

This project is a **decentralized voting system** that allows users to:
- Vote for candidates using their Ethereum wallet
- View real-time vote counts on the blockchain
- Ensure each address can only vote once
- Demonstrate transparency, immutability, and decentralization

**Key Technologies:**
- **Smart Contract:** Solidity 0.8.19
- **Blockchain:** Ethereum (Hardhat local network)
- **Frontend:** Next.js 14 + Tailwind CSS
- **Web3 Integration:** Ethers.js v6
- **Wallet:** MetaMask

---

## 🏗️ System Architecture

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         USER LAYER                          │
│  ┌──────────────┐              ┌──────────────┐            │
│  │   Browser    │◄────────────►│   MetaMask   │            │
│  │  (Next.js)   │              │   Wallet     │            │
│  └──────────────┘              └──────────────┘            │
└────────────┬────────────────────────────┬───────────────────┘
             │                            │
             │ HTTP                       │ Web3/Ethers.js
             │                            │
             ▼                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     BLOCKCHAIN LAYER                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Ethereum Network (Hardhat Local)             │  │
│  │                                                       │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │       VotingSystem Smart Contract              │ │  │
│  │  │  ┌──────────────────────────────────────────┐  │ │  │
│  │  │  │  State Variables:                        │  │ │  │
│  │  │  │  - candidates[]                          │  │ │  │
│  │  │  │  - hasVoted mapping                      │  │ │  │
│  │  │  │  - voterChoice mapping                   │  │ │  │
│  │  │  │  - totalVotes                            │  │ │  │
│  │  │  └──────────────────────────────────────────┘  │ │  │
│  │  │  ┌──────────────────────────────────────────┐  │ │  │
│  │  │  │  Functions:                              │  │ │  │
│  │  │  │  - addCandidate()                        │  │ │  │
│  │  │  │  - vote()                                │  │ │  │
│  │  │  │  - getCandidate()                        │  │ │  │
│  │  │  │  - getAllCandidates()                    │  │ │  │
│  │  │  └──────────────────────────────────────────┘  │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  │                                                       │  │
│  └──────────────────────────────────────────────────────┘  │
│           ▲                                                 │
│           │ Consensus (Block Mining)                        │
│           ▼                                                 │
│  ┌────────────────────────────────────────┐                │
│  │  Blockchain (Immutable Ledger)         │                │
│  │  Block 1 → Block 2 → Block 3 → ...     │                │
│  └────────────────────────────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

### Component Flow

1. **User Authentication**: User connects MetaMask wallet
2. **Identity**: Ethereum address serves as voter identity (derived from public key)
3. **Transaction Creation**: User votes, MetaMask signs with private key
4. **Blockchain Validation**: Network nodes validate the transaction
5. **Smart Contract Execution**: Vote is recorded permanently
6. **State Update**: Vote counts update, preventing double voting
7. **Frontend Sync**: UI reflects updated blockchain state

---

## 🔗 Blockchain Concepts Demonstrated

### 1. **Decentralization**
- **No Central Authority**: No single entity controls the votes
- **Distributed Network**: Hardhat simulates multiple blockchain nodes
- **Consensus Mechanism**: Transactions must be validated by the network
- **Implementation**: Smart contract logic runs on blockchain, not on any server

### 2. **Transparency**
- **Public Ledger**: All votes are visible on the blockchain
- **Verifiable Results**: Anyone can check vote counts
- **Event Logs**: `VoteCast` events provide audit trail
- **Implementation**: Public functions allow anyone to read vote data

### 3. **Immutability**
- **Permanent Records**: Votes cannot be changed once cast
- **Blockchain History**: Complete voting history preserved forever
- **Tamper-Proof**: Cryptographic hashing prevents data modification
- **Implementation**: State variables store data on blockchain permanently

### 4. **Public/Private Key Cryptography**

#### How It Works:
```
┌─────────────────────────────────────────────────────────────┐
│                    KEY GENERATION                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
              ┌──────────────────────────┐
              │   Private Key (Secret)   │
              │   256-bit random number  │
              └──────────────────────────┘
                            │
                            │ Elliptic Curve
                            │ Cryptography (ECDSA)
                            ▼
              ┌──────────────────────────┐
              │   Public Key             │
              │   Derived from private   │
              └──────────────────────────┘
                            │
                            │ Keccak-256 Hash
                            ▼
              ┌──────────────────────────┐
              │   Ethereum Address       │
              │   0x742d35Cc6634C0532...│
              └──────────────────────────┘
```

#### In Our Voting System:

1. **Authentication**: 
   - Each voter has a unique Ethereum address
   - Address is derived from their public key
   - Only the owner of the private key can authorize votes

2. **Transaction Signing**:
   - User clicks "Vote" button
   - MetaMask prompts for confirmation
   - User's **private key** signs the transaction
   - Signed transaction is broadcast to network

3. **Verification**:
   - Network nodes verify signature using **public key**
   - If valid, transaction is accepted
   - Smart contract records the vote under user's address

4. **Security**:
   - Private key never leaves MetaMask
   - Website cannot access private key
   - Only valid signatures are accepted

### 5. **Block Structure & Merkle Trees**
- **Block Components**: Each block contains transactions, timestamp, previous block hash
- **Hashing**: Every transaction and block is hashed for integrity
- **Chain Structure**: Blocks linked via cryptographic hashes
- **Merkle Trees**: (Implicit in Ethereum) Efficient verification of transaction inclusion

### 6. **Smart Contracts**
- **Self-Executing Code**: Rules enforced automatically
- **Trustless**: No intermediary needed
- **Deterministic**: Same input always produces same output
- **Gas Costs**: Computational work costs ETH

### 7. **Consensus**
- **Transaction Pool**: Pending votes wait in mempool
- **Mining**: Hardhat instantly mines blocks (simulated)
- **Finality**: Once mined, transactions are permanent

---

## 🔒 Security Analysis

### Attacks Addressed

#### 1. **Double Voting Attack** ✅ PREVENTED
- **Attack**: Malicious user tries to vote multiple times
- **Prevention**: `hasVoted` mapping tracks each address
- **Code**: `modifier hasNotVoted()` enforces single vote
- **Result**: Transaction reverts if address already voted

#### 2. **Unauthorized Candidate Addition** ✅ PREVENTED
- **Attack**: Anyone adding fake candidates
- **Prevention**: `onlyOwner` modifier restricts access
- **Code**: Only contract deployer can add candidates
- **Result**: Other addresses cannot modify candidate list

#### 3. **Invalid Candidate ID** ✅ PREVENTED
- **Attack**: Voting for non-existent candidate
- **Prevention**: Input validation in `vote()` function
- **Code**: `require(_candidateId < candidates.length)`
- **Result**: Transaction reverts for invalid IDs

### Limitations & Advanced Attacks

#### 1. **Sybil Attack** ⚠️ NOT FULLY ADDRESSED
- **Attack**: One person creates multiple Ethereum addresses to vote multiple times
- **Current Limitation**: This simple contract cannot prevent Sybil attacks
- **Why**: Creating Ethereum addresses is free and unlimited
- **Real-World Solutions**:
  - Identity verification (KYC)
  - Proof-of-personhood protocols
  - Reputation systems
  - Stake-based voting (costs ETH to vote)

#### 2. **Front-Running** ⚠️ NOT ADDRESSED
- **Attack**: Miners see pending votes and manipulate transaction order
- **Current Limitation**: Simple contract doesn't prevent front-running
- **Real-World Solutions**:
  - Commit-reveal schemes
  - Zero-knowledge proofs
  - Threshold encryption

#### 3. **Gas Price Manipulation**
- **Attack**: Setting extremely high gas prices to prioritize votes
- **Limitation**: Possible in this system
- **Note**: More relevant in competitive scenarios

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js**: v18 or higher ([Download](https://nodejs.org/))
- **MetaMask**: Browser extension ([Install](https://metamask.io/))
- **Git**: For cloning (optional)

### Step 1: Install Dependencies

```bash
# Navigate to project directory
cd decentralized-voting-system

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 2: Start Local Blockchain

```bash
# Start Hardhat local blockchain (Terminal 1)
npm run node
```

**Expected Output:**
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts:
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
...
```

⚠️ **Keep this terminal running!**

### Step 3: Compile & Deploy Smart Contract

```bash
# In a new terminal (Terminal 2)

# Compile the Solidity contract
npm run compile

# Deploy to local blockchain
npm run deploy
```

**Expected Output:**
```
🚀 Starting VotingSystem deployment...
✅ VotingSystem deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
📋 Adding sample candidates...
   ✓ Added: Alice Johnson - Independent
   ✓ Added: Bob Smith - Progressive Party
   ✓ Added: Carol White - Green Alliance
   ✓ Added: David Brown - Liberty Party
```

**📝 Copy the contract address!** (e.g., `0x5FbDB2315678afecb367f032d93F642f64180aa3`)

### Step 4: Configure Frontend

```bash
# Navigate to frontend directory
cd frontend

# Create environment file
cp .env.local.example .env.local

# Edit .env.local and add your contract address
# NEXT_PUBLIC_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Step 5: Configure MetaMask

1. Open MetaMask extension
2. Click network dropdown → "Add Network" → "Add a network manually"
3. Enter details:
   ```
   Network Name: Hardhat Local
   RPC URL: http://127.0.0.1:8545
   Chain ID: 1
   Currency Symbol: ETH
   ```
4. Import a test account:
   - Click account icon → "Import Account"
   - Paste private key from Step 2 (e.g., `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`)
   - **⚠️ NEVER use this private key on mainnet!**

### Step 6: Start Frontend

```bash
# From frontend directory
npm run dev
```

**Expected Output:**
```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

### Step 7: Use the Application

1. Open browser: `http://localhost:3000`
2. Click "Connect MetaMask"
3. Approve connection in MetaMask
4. View candidates and vote!

---

## 📖 Usage Guide

### Voting Process

1. **Connect Wallet**:
   - Click "Connect MetaMask" button
   - Approve connection in MetaMask popup
   - Your Ethereum address will be displayed

2. **View Candidates**:
   - See list of candidates with current vote counts
   - Real-time data fetched from blockchain

3. **Cast Vote**:
   - Click "Vote" button next to your chosen candidate
   - MetaMask will prompt you to confirm transaction
   - Review gas fees and click "Confirm"
   - Wait for transaction to be mined (~instant on local network)
   - Success message will appear

4. **Verify Vote**:
   - Your vote count updates immediately
   - "Already Voted" status appears
   - Transaction is permanently recorded on blockchain

### Testing the System

#### Test Double Voting Prevention:
```bash
# Try voting twice with same account
# Second vote should fail with "Already Voted" error
```

#### Test Multiple Voters:
```bash
# Import another test account from Hardhat output
# Switch account in MetaMask
# Vote with different account
```

#### View Blockchain State:
```bash
# In Hardhat console
npx hardhat console --network localhost

# Get contract instance
const VotingSystem = await ethers.getContractFactory("VotingSystem");
const contract = await VotingSystem.attach("YOUR_CONTRACT_ADDRESS");

# Check vote counts
await contract.getAllCandidates();

# Check if address voted
await contract.hasVoted("0xYOUR_ADDRESS");
```

---

## 🎓 Course Concepts Mapping

### How Each Course Topic is Demonstrated

#### 1. **Blockchain Concepts**

| Concept | Implementation | Code Location |
|---------|---------------|---------------|
| **Decentralization** | No central server; smart contract on distributed network | `VotingSystem.sol` - entire contract |
| **Transparency** | All votes publicly visible via `getAllCandidates()` | `VotingSystem.sol` lines 147-149 |
| **Immutability** | Votes stored in blockchain state, cannot be modified | `VotingSystem.sol` lines 122-123 |

#### 2. **Blockchain Architecture**

| Component | Implementation | Location |
|-----------|---------------|----------|
| **Nodes** | Hardhat local network simulates Ethereum nodes | `hardhat.config.js` |
| **Miners** | Hardhat auto-mines blocks when transactions occur | Implicit in Hardhat |
| **Ledger** | Blockchain stores all transactions permanently | Ethereum blockchain state |

#### 3. **Block Structure**

| Element | Implementation | Explanation |
|---------|---------------|-------------|
| **Hashes** | Each transaction and block is cryptographically hashed | Ethereum protocol |
| **Merkle Trees** | Transactions organized in Merkle tree within blocks | Ethereum protocol |
| **Previous Hash** | Each block references previous block's hash | Ethereum protocol |

#### 4. **Public/Private Key Cryptography**

| Aspect | Implementation | Code Location |
|--------|---------------|---------------|
| **Private Key** | Stored securely in MetaMask | MetaMask wallet |
| **Public Key** | Derived from private key | Ethereum protocol |
| **Address** | Hashed public key used as voter ID | `msg.sender` in contract |
| **Signing** | User signs vote transaction with private key | `frontend/pages/index.js` line 139 |
| **Verification** | Network verifies signature with public key | Ethereum protocol |

#### 5. **Smart Contracts**

| Feature | Implementation | Code Location |
|---------|---------------|---------------|
| **Self-Execution** | Vote automatically recorded when transaction confirmed | `VotingSystem.sol` lines 112-131 |
| **State Variables** | Permanent storage of votes and candidates | `VotingSystem.sol` lines 24-50 |
| **Functions** | `vote()`, `addCandidate()`, etc. | `VotingSystem.sol` |
| **Events** | `VoteCast`, `CandidateAdded` for logging | `VotingSystem.sol` lines 59-68 |
| **Modifiers** | `onlyOwner`, `hasNotVoted` for access control | `VotingSystem.sol` lines 73-85 |

#### 6. **Ethereum & Solidity**

| Concept | Implementation | Details |
|---------|---------------|---------|
| **Solidity Language** | Smart contract written in Solidity 0.8.19 | `VotingSystem.sol` |
| **EVM** | Contract compiled to EVM bytecode | `npm run compile` |
| **Gas** | Voting costs gas (free on local network) | Paid when calling `vote()` |
| **Ether** | Currency used for gas fees | Hardhat accounts have 10000 ETH |

#### 7. **Cryptocurrencies (Bitcoin Concepts)**

| Bitcoin Concept | Ethereum Equivalent | Our Implementation |
|-----------------|---------------------|-------------------|
| **Transactions** | State-changing operations | Casting a vote |
| **Mining** | Block creation & validation | Hardhat auto-mining |
| **Addresses** | Public key hashes | Voter identification |
| **Blockchain** | Distributed ledger | Stores all votes |

---

## 📁 Project Structure

```
decentralized-voting-system/
│
├── contracts/                      # Smart Contracts
│   └── VotingSystem.sol           # Main voting contract (heavily commented)
│
├── scripts/                        # Deployment Scripts
│   └── deploy.js                  # Deploy contract & add candidates
│
├── test/                          # Smart Contract Tests
│   └── VotingSystem.test.js       # Unit tests for contract
│
├── frontend/                      # Next.js Frontend
│   ├── pages/
│   │   ├── _app.js               # Next.js app wrapper
│   │   └── index.js              # Main voting UI (heavily commented)
│   ├── styles/
│   │   └── globals.css           # Tailwind CSS styles
│   ├── contracts/                # Auto-generated after deployment
│   │   ├── VotingSystem.json     # Contract ABI
│   │   └── contract-address.json # Deployed contract address
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── hardhat.config.js              # Hardhat configuration
├── package.json                   # Project dependencies
├── .gitignore
└── README.md                      # This file
```

---

## 🧪 Running Tests

```bash
# Run smart contract tests
npm test
```

**Expected Output:**
```
  VotingSystem Contract
    Deployment
      ✓ Should set the right owner
      ✓ Should start with zero votes
    Candidates
      ✓ Should add candidates correctly
      ✓ Should retrieve candidate details
      ✓ Should only allow owner to add candidates
    Voting
      ✓ Should allow a voter to vote
      ✓ Should increment candidate vote count
      ✓ Should prevent double voting
      ✓ Should record voter choice
      ✓ Should reject invalid candidate ID
      ✓ Should emit VoteCast event

  11 passing
```

---

## 🎯 Learning Outcomes

After completing this project, you will understand:

✅ How smart contracts enforce rules without intermediaries  
✅ How public/private key cryptography authenticates users  
✅ How blockchain achieves transparency and immutability  
✅ How Ethereum transactions work (signing, gas, mining)  
✅ How to interact with blockchain using Web3 libraries  
✅ Common security vulnerabilities (double voting, Sybil attacks)  
✅ The limitations of simple blockchain applications  

---

## 🔮 Future Enhancements (Beyond Course Scope)

1. **Commit-Reveal Voting**: Hide votes until election ends
2. **Time-Locked Voting**: Set start/end times for voting period
3. **Delegate Voting**: Allow vote delegation
4. **Weighted Voting**: Give different voting power based on stake
5. **Multi-Signature Admin**: Require multiple approvals for candidate addition
6. **IPFS Integration**: Store candidate information off-chain
7. **Token-Based Voting**: Issue voting tokens to verified users

---

## 📚 Additional Resources

### Blockchain Fundamentals
- [Ethereum Whitepaper](https://ethereum.org/en/whitepaper/)
- [How Bitcoin Works (Video)](https://www.youtube.com/watch?v=bBC-nXj3Ng4)
- [Public Key Cryptography Explained](https://www.cloudflare.com/learning/ssl/how-does-public-key-encryption-work/)

### Solidity & Smart Contracts
- [Solidity Documentation](https://docs.soliditylang.org/)
- [Ethereum Smart Contract Best Practices](https://consensys.github.io/smart-contract-best-practices/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)

### Development Tools
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [MetaMask Documentation](https://docs.metamask.io/)

### Security
- [Smart Contract Security Verification Standard](https://github.com/securing/SCSVS)
- [Ethereum Attack Vectors](https://github.com/kadenzipfel/smart-contract-vulnerabilities)

---

## 🐛 Troubleshooting

### MetaMask Connection Issues
- Ensure you're on the Hardhat network (Chain ID: 1337)
- Try resetting MetaMask account (Settings → Advanced → Reset Account)
- Clear browser cache and reload

### "Nonce too high" Error
- Reset your MetaMask account to clear transaction history
- Restart Hardhat node (it resets on each restart)

### Contract Not Found
- Ensure contract is deployed: `npm run deploy`
- Check contract address in `frontend/.env.local`
- Verify `frontend/contracts/` folder exists with ABI files

### Transaction Fails
- Check you haven't already voted
- Ensure you have enough ETH for gas (test accounts start with 10000 ETH)
- Verify candidate ID is valid

---

## 👨‍🏫 Educational Notes for Instructors

This project is designed for **beginner to intermediate** blockchain students. Key pedagogical features:

1. **Extensive Comments**: Every concept is explained in code comments
2. **Visual Architecture**: Diagrams show system flow
3. **Security Discussion**: Covers both addressed and unaddressed attacks
4. **Concept Mapping**: Explicit links to course topics
5. **Hands-On**: Students deploy and interact with real blockchain
6. **Simplicity**: Avoids over-engineering; focuses on fundamentals

**Suggested Teaching Flow:**
1. Review smart contract code together
2. Deploy to local network as a class
3. Have students vote and observe blockchain state
4. Discuss security implications
5. Ask students to identify limitations
6. Challenge: Modify contract to add new features

---

## 📄 License

MIT License - Feel free to use for educational purposes

---

## 🙏 Acknowledgments

Built as an educational project to demonstrate blockchain fundamentals for university students.

**Technologies Used:**
- Solidity
- Hardhat
- Ethers.js
- Next.js
- Tailwind CSS
- MetaMask

---

## 📧 Questions?

This project is designed to be self-explanatory for learning purposes. Review the extensive comments in:
- `contracts/VotingSystem.sol` - Smart contract logic
- `frontend/pages/index.js` - Frontend integration
- This README - System architecture and concepts

**Happy Learning! 🎓**
