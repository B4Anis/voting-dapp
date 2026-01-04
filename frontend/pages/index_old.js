'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Link from 'next/link';

// Import contract ABI and address (will be generated after deployment)
let contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';
let contractABI = [];

// Fallback: try to load the deployed address written by scripts/deploy.js
// (Useful if Next.js didn't pick up .env.local or the user forgot to set it)
try {
  if (!contractAddress) {
    const addrJson = require('../contracts/contract-address.json');
    contractAddress = addrJson?.VotingSystem || '';
  }
} catch (_) {
  // ignore; we'll show a friendly error later
}

// Try to load contract ABI
try {
  const VotingSystemArtifact = require('../contracts/VotingSystem.json');
  contractABI = VotingSystemArtifact.abi;
} catch (error) {
  console.log('Contract ABI not loaded yet. Deploy contract first.');
}

export default function Home() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [networkError, setNetworkError] = useState('');
  const [detectedChainId, setDetectedChainId] = useState(null);
  const [debugInfo, setDebugInfo] = useState({
    contractAddress: contractAddress || '',
    abiLoaded: contractABI.length > 0,
  });

  // ============================================
  // BLOCKCHAIN CONNECTION (Using MetaMask)
  // Demonstrates: Web3 wallet integration
  // ============================================
  
  /**
   * Connect to MetaMask wallet
   * 
   * CRYPTOGRAPHY CONCEPT:
   * - MetaMask stores user's private key securely
   * - Public key is derived from private key
   * - Ethereum address is derived from public key
   * - User never exposes their private key to the app
   */
  const connectWallet = async () => {
    try {
      setError('');
      setNetworkError('');
      
      // Check if MetaMask is installed
      if (!window.ethereum) {
        setError('Please install MetaMask to use this dApp!');
        return;
      }

      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      const userAccount = accounts[0];
      setAccount(userAccount);

      // Create ethers provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // Check if we're on the right network (Hardhat local network)
      const network = await provider.getNetwork();
      const expectedChainId = BigInt(process.env.NEXT_PUBLIC_CHAIN_ID || '1');
      setDetectedChainId(network.chainId);

      if (network.chainId !== expectedChainId) {
        setNetworkError(
          `Please connect to Hardhat local network (Chain ID: ${expectedChainId.toString()}). You are on: ${network.chainId.toString()}`
        );
        return;
      }

      // Connect to smart contract
      if (contractAddress && contractABI.length > 0) {
        setDebugInfo({ contractAddress, abiLoaded: true });
        const votingContract = new ethers.Contract(
          contractAddress,
          contractABI,
          signer
        );
        setContract(votingContract);
        
        // Load initial data
        await loadBlockchainData(votingContract, userAccount);
      } else {
        setDebugInfo({ contractAddress, abiLoaded: contractABI.length > 0 });
        setError('Contract not deployed yet. Please run deployment first.');
      }

    } catch (err) {
      console.error('Connection error:', err);
      setError('Failed to connect wallet: ' + err.message);
    }
  };

  /**
   * Load data from blockchain
   * Demonstrates: Reading state from smart contract
   */
  const loadBlockchainData = async (votingContract, userAccount) => {
    try {
      setLoading(true);

      // Get all candidates from blockchain
      const candidatesList = await votingContract.getAllCandidates();
      
      // Convert BigInt to regular numbers for display
      const formattedCandidates = candidatesList.map(c => ({
        id: Number(c.id),
        name: c.name,
        voteCount: Number(c.voteCount)
      }));
      
      setCandidates(formattedCandidates);

      // Check if current user has voted
      const voted = await votingContract.hasVoted(userAccount);
      setHasVoted(voted);

      // Get total votes
      const total = await votingContract.totalVotes();
      setTotalVotes(Number(total));

    } catch (err) {
      console.error('Error loading blockchain data:', err);
      setError('Failed to load data from blockchain');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cast a vote
   * 
   * BLOCKCHAIN CONCEPTS DEMONSTRATED:
   * 1. TRANSACTION: State-changing operation that costs gas
   * 2. SIGNATURE: User's private key signs the transaction
   * 3. IMMUTABILITY: Once mined, vote cannot be changed
   * 4. TRANSPARENCY: Anyone can verify the vote on blockchain
   */
  const castVote = async (candidateId) => {
    if (!contract) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Call smart contract vote function
      // This creates a transaction that will be:
      // 1. Signed by user's private key (via MetaMask)
      // 2. Broadcast to the network
      // 3. Validated by nodes
      // 4. Included in a block
      // 5. Permanently stored on blockchain
      const tx = await contract.vote(candidateId);
      
      // Wait for transaction to be mined
      console.log('Transaction sent:', tx.hash);
      await tx.wait();
      console.log('Transaction mined!');

      // Reload data to show updated vote counts
      await loadBlockchainData(contract, account);
      
      alert('Vote cast successfully! ✅');

    } catch (err) {
      console.error('Voting error:', err);
      if (err.message.includes('already voted')) {
        setError('You have already voted!');
      } else {
        setError('Failed to cast vote: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          if (contract) {
            loadBlockchainData(contract, accounts[0]);
          }
        } else {
          setAccount('');
          setContract(null);
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, [contract]);

  // ============================================
  // USER INTERFACE
  // ============================================
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Admin Link */}
        <div className="mb-4 text-right">
          <Link 
            href="/admin" 
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            🔐 Admin Dashboard
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            🗳️ Decentralized Voting System
          </h1>
          <p className="text-gray-600 text-lg">
            Transparent • Immutable • Decentralized
          </p>
          <div className="mt-4 inline-block bg-blue-100 px-4 py-2 rounded-lg">
            <p className="text-sm text-blue-800">
              Powered by Ethereum Smart Contracts
            </p>
          </div>
        </div>

        {/* Education Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 border-l-4 border-blue-500">
          <h2 className="text-xl font-bold text-gray-800 mb-3">
            🎓 How This Demonstrates Blockchain Concepts:
          </h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start">
              <span className="text-2xl mr-3">🔐</span>
              <div>
                <strong>Cryptography:</strong> Your MetaMask wallet uses your private key to sign votes. Only you can authorize transactions from your address.
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-2xl mr-3">🌐</span>
              <div>
                <strong>Decentralization:</strong> No single authority controls the votes. The blockchain network validates everything.
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-2xl mr-3">👁️</span>
              <div>
                <strong>Transparency:</strong> All votes are publicly visible on the blockchain. Anyone can verify the results.
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-2xl mr-3">🔒</span>
              <div>
                <strong>Immutability:</strong> Once cast, your vote is permanently recorded and cannot be changed or deleted.
              </div>
            </div>
          </div>
        </div>

        {/* Connection Section */}
        {!account ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-6xl mb-4">🦊</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Connect Your Wallet
            </h2>
            <p className="text-gray-600 mb-6">
              Connect MetaMask to participate in the voting
            </p>
            <button
              onClick={connectWallet}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition duration-200 transform hover:scale-105"
            >
              Connect MetaMask
            </button>
            {error && (
              <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg">
                {error}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Account Info */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Connected Account:</p>
                  <p className="font-mono text-sm bg-gray-100 px-3 py-2 rounded">
                    {account}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-1">Total Votes Cast:</p>
                  <p className="text-3xl font-bold text-blue-600">{totalVotes}</p>
                </div>
              </div>

              {/* Debug info (educational + helps troubleshooting local dev) */}
              <div className="mt-4 p-3 bg-gray-50 border rounded-lg">
                <p className="text-xs text-gray-600 mb-2 font-semibold">Debug</p>
                <div className="text-xs text-gray-700 space-y-1">
                  <div>
                    <span className="font-semibold">Expected Chain ID:</span>{' '}
                    {process.env.NEXT_PUBLIC_CHAIN_ID || '1'}
                  </div>
                  <div>
                    <span className="font-semibold">Detected Chain ID:</span>{' '}
                    {detectedChainId ? detectedChainId.toString() : 'unknown'}
                  </div>
                  <div>
                    <span className="font-semibold">Contract Address:</span>{' '}
                    <span className="font-mono">{debugInfo.contractAddress || '(empty)'}</span>
                  </div>
                  <div>
                    <span className="font-semibold">ABI Loaded:</span>{' '}
                    {debugInfo.abiLoaded ? 'yes' : 'no'}
                  </div>
                </div>
              </div>

              {hasVoted && (
                <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-lg text-center">
                  ✅ You have already voted
                </div>
              )}
              {networkError && (
                <div className="mt-4 p-3 bg-yellow-100 text-yellow-800 rounded-lg text-center">
                  ⚠️ {networkError}
                </div>
              )}
            </div>

            {/* Candidates List */}
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                📋 Candidates
              </h2>
              
              {loading && (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <p className="mt-4 text-gray-600">Loading blockchain data...</p>
                </div>
              )}

              {!loading && candidates.length === 0 && (
                <div className="bg-yellow-100 text-yellow-800 p-6 rounded-lg text-center">
                  No candidates found. Please deploy the contract first.
                </div>
              )}

              <div className="space-y-4">
                {candidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition duration-200"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          {candidate.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Votes:</span>
                          <span className="text-2xl font-bold text-blue-600">
                            {candidate.voteCount}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => castVote(candidate.id)}
                        disabled={hasVoted || loading || networkError}
                        className={`px-6 py-3 rounded-lg font-bold transition duration-200 ${
                          hasVoted || loading || networkError
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700 text-white transform hover:scale-105'
                        }`}
                      >
                        {hasVoted ? 'Already Voted' : 'Vote'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="mt-6 p-4 bg-red-100 text-red-700 rounded-lg">
                ❌ {error}
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-gray-600 text-sm">
          <p>Built with Solidity, Hardhat, Next.js, and Ethers.js</p>
          <p className="mt-2">Educational project demonstrating blockchain fundamentals</p>
        </div>
      </div>
    </div>
  );
}
