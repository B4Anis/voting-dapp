'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Link from 'next/link';

// Import contract ABI and address
let contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';
let contractABI = [];

// Fallback: try to load the deployed address
try {
  if (!contractAddress) {
    const addrJson = require('../contracts/contract-address.json');
    contractAddress = addrJson?.VotingSystem || '';
  }
} catch (_) {
  // ignore
}

// Try to load contract ABI
try {
  const VotingSystemArtifact = require('../contracts/VotingSystem.json');
  contractABI = VotingSystemArtifact.abi;
} catch (error) {
  console.log('Contract ABI not loaded yet. Deploy contract first.');
}

export default function AdminDashboard() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [owner, setOwner] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [newCandidateName, setNewCandidateName] = useState('');
  const [newCandidateParty, setNewCandidateParty] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ============================================
  // BLOCKCHAIN CONNECTION
  // ============================================
  
  useEffect(() => {
    connectWallet();
  }, []);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setError('Please install MetaMask to use this dApp');
        return;
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });
      
      const account = accounts[0];
      setAccount(account);

      // Setup provider and contract
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const votingContract = new ethers.Contract(
        contractAddress,
        contractABI,
        signer
      );
      
      setContract(votingContract);

      // Check if current account is the owner
      const contractOwner = await votingContract.owner();
      setOwner(contractOwner);
      setIsOwner(contractOwner.toLowerCase() === account.toLowerCase());

      // Load existing candidates
      await loadCandidates(votingContract);

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setIsOwner(contractOwner.toLowerCase() === accounts[0].toLowerCase());
        }
      });

    } catch (error) {
      console.error('Error connecting wallet:', error);
      setError('Failed to connect wallet: ' + error.message);
    }
  };

  const loadCandidates = async (contractInstance = contract) => {
    try {
      const candidateList = await contractInstance.getAllCandidates();
      setCandidates(candidateList.map((c, index) => ({
        id: index,
        name: c.name,
        voteCount: Number(c.voteCount)
      })));
    } catch (error) {
      console.error('Error loading candidates:', error);
    }
  };

  // ============================================
  // ADMIN FUNCTIONS
  // ============================================

  const addCandidate = async (e) => {
    e.preventDefault();
    
    if (!newCandidateName.trim()) {
      setError('Please enter a candidate name');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Create the full candidate name with party if provided
      const fullName = newCandidateParty.trim() 
        ? `${newCandidateName.trim()} - ${newCandidateParty.trim()}`
        : newCandidateName.trim();

      // Call the smart contract
      const tx = await contract.addCandidate(fullName);
      
      setSuccess('Transaction submitted! Waiting for confirmation...');
      
      // Wait for transaction to be mined
      await tx.wait();
      
      setSuccess('✅ Candidate added successfully!');
      setNewCandidateName('');
      setNewCandidateParty('');
      
      // Reload candidates list
      await loadCandidates();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (error) {
      console.error('Error adding candidate:', error);
      if (error.code === 'ACTION_REJECTED') {
        setError('Transaction was rejected by user');
      } else if (error.message.includes('Only owner')) {
        setError('Only the contract owner can add candidates');
      } else {
        setError('Failed to add candidate: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-white hover:text-gray-200 mb-4 inline-block">
            ← Back to Voting
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            🔐 Admin Dashboard
          </h1>
          <p className="text-blue-100">
            Manage candidates for the voting system
          </p>
        </div>

        {/* Wallet Info */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 mb-6 border border-white/20">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-white font-semibold">Connected Account:</span>
              <span className="text-blue-100 font-mono text-sm">
                {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not Connected'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white font-semibold">Contract Owner:</span>
              <span className="text-blue-100 font-mono text-sm">
                {owner ? `${owner.slice(0, 6)}...${owner.slice(-4)}` : 'Loading...'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white font-semibold">Admin Status:</span>
              <span className={`font-bold ${isOwner ? 'text-green-300' : 'text-red-300'}`}>
                {isOwner ? '✓ Owner' : '✗ Not Owner'}
              </span>
            </div>
          </div>
        </div>

        {/* Admin Warning */}
        {!isOwner && account && (
          <div className="bg-red-500/20 backdrop-blur-md rounded-lg p-6 mb-6 border border-red-500/50">
            <div className="flex items-start space-x-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="text-white font-bold mb-2">Access Denied</h3>
                <p className="text-red-100">
                  Only the contract owner can add candidates. Please switch to the owner account in MetaMask.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Add Candidate Form */}
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">➕ Add New Candidate</h2>
            
            <form onSubmit={addCandidate} className="space-y-4">
              <div>
                <label className="block text-white font-semibold mb-2">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  value={newCandidateName}
                  onChange={(e) => setNewCandidateName(e.target.value)}
                  placeholder="e.g., Alice Johnson"
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={!isOwner || loading}
                  required
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Party / Affiliation (Optional)
                </label>
                <input
                  type="text"
                  value={newCandidateParty}
                  onChange={(e) => setNewCandidateParty(e.target.value)}
                  placeholder="e.g., Independent"
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={!isOwner || loading}
                />
              </div>

              <button
                type="submit"
                disabled={!isOwner || loading}
                className={`w-full py-3 px-6 rounded-lg font-bold text-white transition-all ${
                  !isOwner || loading
                    ? 'bg-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 transform hover:scale-105'
                }`}
              >
                {loading ? '⏳ Adding Candidate...' : '➕ Add Candidate'}
              </button>
            </form>

            {/* Messages */}
            {error && (
              <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
                <p className="text-red-100">{error}</p>
              </div>
            )}
            
            {success && (
              <div className="mt-4 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
                <p className="text-green-100">{success}</p>
              </div>
            )}
          </div>

          {/* Current Candidates */}
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">📋 Current Candidates</h2>
            
            {candidates.length === 0 ? (
              <p className="text-blue-100 text-center py-8">No candidates yet. Add the first one!</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {candidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    className="bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-white font-bold text-lg mb-1">
                          {candidate.name}
                        </h3>
                        <p className="text-blue-100 text-sm">
                          ID: {candidate.id} | Votes: {candidate.voteCount}
                        </p>
                      </div>
                      <div className="bg-blue-500/30 rounded-full px-3 py-1">
                        <span className="text-white font-bold">
                          {candidate.voteCount}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-500/20 backdrop-blur-md rounded-lg p-6 border border-blue-500/50">
          <h3 className="text-white font-bold mb-2 flex items-center">
            <span className="text-2xl mr-2">ℹ️</span>
            How It Works
          </h3>
          <ul className="text-blue-100 space-y-2 ml-8">
            <li>• Only the contract owner (deployer) can add new candidates</li>
            <li>• Once a candidate is added, they become immediately available for voting</li>
            <li>• Candidates cannot be removed or edited once added (blockchain immutability)</li>
            <li>• There are no time restrictions - voting starts immediately and doesn't stop</li>
            <li>• Each Ethereum address can vote only once</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
