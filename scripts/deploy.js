const hre = require("hardhat");

/**
 * Deployment script for VotingSystem smart contract
 * 
 * This script:
 * 1. Deploys the contract to the blockchain (local Hardhat network)
 * 2. Adds sample candidates for demonstration
 * 3. Saves contract address for frontend integration
 */
async function main() {
  console.log("🚀 Starting VotingSystem deployment...\n");

  // Get the contract factory
  const VotingSystem = await hre.ethers.getContractFactory("VotingSystem");
  
  // Deploy the contract
  console.log("📝 Deploying VotingSystem contract...");
  const votingSystem = await VotingSystem.deploy();
  
  await votingSystem.waitForDeployment();
  
  const contractAddress = await votingSystem.getAddress();
  console.log("✅ VotingSystem deployed to:", contractAddress);
  
  // Add sample candidates
  console.log("\n📋 Adding sample candidates...");
  
  const candidates = [
    "Alice Johnson - Independent",
    "Bob Smith - Progressive Party",
    "Carol White - Green Alliance",
    "David Brown - Liberty Party"
  ];
  
  for (const candidate of candidates) {
    const tx = await votingSystem.addCandidate(candidate);
    await tx.wait();
    console.log(`   ✓ Added: ${candidate}`);
  }
  
  console.log("\n📊 Deployment Summary:");
  console.log("=====================================");
  console.log("Contract Address:", contractAddress);
  console.log("Network:", hre.network.name);
  console.log("Total Candidates:", candidates.length);
  console.log("=====================================");
  
  console.log("\n💡 Next Steps:");
  console.log("1. Copy the contract address above");
  console.log("2. Update frontend/.env.local with this address");
  console.log("3. Start the frontend: cd frontend && npm run dev");
  console.log("\n✨ Deployment complete!\n");

  // Save contract address and ABI for frontend
  const fs = require('fs');
  const contractsDir = './frontend/contracts';

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  fs.writeFileSync(
    contractsDir + '/contract-address.json',
    JSON.stringify({ VotingSystem: contractAddress }, undefined, 2)
  );

  const VotingSystemArtifact = await hre.artifacts.readArtifact('VotingSystem');

  fs.writeFileSync(
    contractsDir + '/VotingSystem.json',
    JSON.stringify(VotingSystemArtifact, null, 2)
  );

  console.log("📁 Contract artifacts saved to frontend/contracts/\n");
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
