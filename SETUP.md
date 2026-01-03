# Setup Guide - Decentralized Voting System

This guide will walk you through setting up the complete development environment for the Decentralized Voting System.

## 📋 Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **MetaMask** browser extension - [Install here](https://metamask.io/)
- **Git** - [Download here](https://git-scm.com/)

---

## 🚀 Step 1: Initial Setup

### 1.1 Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js, React, and Tailwind CSS
- Hardhat and Ethers.js
- OpenZeppelin contracts
- TypeScript

---

## 🔗 Step 2: Start Local Blockchain

### 2.1 Open a New Terminal

Open your first terminal window and run:

```bash
npx hardhat node
```

**What this does:**
- Starts a local Ethereum blockchain on `http://127.0.0.1:8545`
- Creates 20 test accounts with 10,000 ETH each
- Displays account addresses and private keys

**Expected Output:**
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
...
```

⚠️ **Keep this terminal running!** Don't close it.

---

## 📝 Step 3: Deploy Smart Contract

### 3.1 Open a Second Terminal

In a **new terminal** window (keep the first one running), navigate to the project:


### 3.1 Deploy the Voting Contract

```bash
npx hardhat run scripts/deploy.js --network localhost
```

**What this does:**
- Compiles the `Voting.sol` smart contract
- Deploys it to your local blockchain
- Verifies role assignments
- Creates a `deployment.json` file with contract details

**Expected Output:**
```
🚀 Starting Deployment of Decentralized Voting System...
Deploying Voting Contract...
✅ Voting Contract Deployed: 0x5FbDB2315678afecb367f032d93F642f64180aa3
Deployer address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
⚙️  Verifying Roles...
   - Deployer has ADMIN_ROLE: true
   - Deployer has ORGANIZER_ROLE: true
----------------------------------------------------
🎉 Deployment Complete!
----------------------------------------------------
```

### 3.2 Update Contract Address

**IMPORTANT:** Copy the deployed contract address and update it in:

**File:** `src/utils/abis.ts`

```typescript
// Replace this line:
export const VOTING_CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

// With your actual deployed address from the terminal output
```

---

## 🦊 Step 4: Configure MetaMask

### 4.1 Add Hardhat Network to MetaMask

1. **Open MetaMask** in your browser
2. Click the **network dropdown** (usually shows "Ethereum Mainnet")
3. Click **"Add Network"** or **"Add a network manually"**
4. Enter the following details:

| Field | Value |
|-------|-------|
| **Network Name** | Hardhat Localhost |
| **RPC URL** | `http://127.0.0.1:8545` |
| **Chain ID** | `31337` |
| **Currency Symbol** | ETH |
| **Block Explorer URL** | (Leave empty) |

5. Click **"Save"**
6. Switch to the **"Hardhat Localhost"** network

### 4.2 Import Test Account

To interact with the dApp, import one of the test accounts:

1. In MetaMask, click the **account icon** (top right)
2. Select **"Import Account"**
3. Choose **"Private Key"** as the import method
4. **Copy a private key** from the Hardhat node terminal output

**Example Private Key (Account #0):**
```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

5. Paste the private key and click **"Import"**

✅ You should now see **10,000 ETH** in your MetaMask wallet!

### 4.3 Import Additional Accounts (Optional)

For testing multiple voters, repeat step 4.2 with different private keys:

- **Account #1:** `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d`
- **Account #2:** `0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a`
- **Account #3:** `0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6`

---

## 💻 Step 5: Run the Frontend

### 5.1 Start the Development Server

In the **same terminal** where you deployed (or a third terminal), run:

```bash
cd frontend/ && npm run dev
```

**Expected Output:**
```
   ▲ Next.js 16.1.1
   - Local:        http://localhost:3000
   - Ready in 2.3s
```

### 5.2 Open the Application

Open your browser and navigate to:

```
http://localhost:3000
```

You should see the **Decentralized Voting System** landing page!

---

## ✅ Step 6: Verify Setup

### 6.1 Connect Your Wallet

1. Click **"Connect Wallet"** button on the homepage
2. MetaMask popup should appear
3. Select your imported account
4. Click **"Connect"**

### 6.2 Test the Application

1. Navigate to **"Dashboard"** or **"Voter Dashboard"**
2. View active elections
3. Try registering for an election (if integrated with blockchain)
4. Cast a test vote

---

## 🔧 Troubleshooting

### Problem: "Nonce too high" error in MetaMask

**Solution:**
1. Open MetaMask
2. Go to **Settings → Advanced**
3. Click **"Clear activity tab data"** or **"Reset Account"**
4. Try again

### Problem: "Network not found" error

**Solution:**
- Make sure Hardhat node is running (`npx hardhat node`)
- Verify MetaMask is on "Hardhat Localhost" network
- Check RPC URL is `http://127.0.0.1:8545` (not `localhost`)

### Problem: Contract not found error

**Solution:**
- Redeploy the contract: `npx hardhat run scripts/deploy.js --network localhost`
- Update the contract address in `src/utils/abis.ts`
- Restart the frontend server

### Problem: MetaMask doesn't show test ETH

**Solution:**
- Make sure you're on the "Hardhat Localhost" network
- Verify you imported the correct private key
- Try switching networks and switching back

---

## 🧪 Testing the Smart Contract

### Run Tests

```bash
npx hardhat test
```

This will run the comprehensive test suite for the Voting contract.

### Check Test Coverage

```bash
npx hardhat coverage
```

---

## 🔄 Restarting the Environment

If you restart your computer or close terminals, follow these steps:

1. **Start Hardhat Node**
   ```bash
   npx hardhat node
   ```

2. **Deploy Contract** (in new terminal)
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

3. **Update Contract Address** in `src/utils/abis.ts`

4. **Clear MetaMask Activity**
   - Settings → Advanced → Reset Account

5. **Start Frontend**
   ```bash
   npm run dev
   ```

---

## 📦 Quick Start Script

Create a file called `start.sh` for quick startup:

```bash
#!/bin/bash

# Start Hardhat node in background
npx hardhat node &
HARDHAT_PID=$!

# Wait for node to start
sleep 3

# Deploy contract
npx hardhat run scripts/deploy.js --network localhost

# Start frontend
npm run dev

# Cleanup on exit
trap "kill $HARDHAT_PID" EXIT
```

Make it executable:
```bash
chmod +x start.sh
./start.sh
```

---

## 🎓 Next Steps

Once your environment is set up:

1. **Create Elections** - Use the organizer panel at `/admin`
2. **Add Candidates** - Register candidates for each election
3. **Register Voters** - Voters register for elections they want to participate in
4. **Cast Votes** - Test the voting functionality
5. **View Results** - Check election results after voting ends

---

## 📚 Additional Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [MetaMask Documentation](https://docs.metamask.io/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)

---

## 🆘 Need Help?

If you encounter issues:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Review terminal output for error messages
3. Ensure all prerequisites are installed
4. Try restarting all services

---

**Happy Voting! 🗳️✨**
