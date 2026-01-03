// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title VotingSystem
 * @dev A simple decentralized voting smart contract demonstrating blockchain fundamentals
 * 
 * KEY CONCEPTS DEMONSTRATED:
 * 1. DECENTRALIZATION: No central authority controls votes; the blockchain network validates
 * 2. TRANSPARENCY: All votes are publicly visible on the blockchain
 * 3. IMMUTABILITY: Once cast, votes cannot be changed or deleted
 * 4. CRYPTOGRAPHY: Ethereum addresses (derived from public keys) authenticate voters
 */
contract VotingSystem {
    
    // ============================================
    // STATE VARIABLES (Stored permanently on blockchain)
    // ============================================
    
    /**
     * @dev Struct representing a candidate
     * Demonstrates: Data structures in blockchain storage
     */
    struct Candidate {
        uint256 id;           // Unique identifier
        string name;          // Candidate name
        uint256 voteCount;    // Total votes received (immutable history)
    }
    
    /**
     * @dev Owner of the contract (deployer address)
     * Demonstrates: Access control using Ethereum addresses
     */
    address public owner;
    
    /**
     * @dev Array storing all candidates
     * Demonstrates: Permanent data storage on blockchain
     */
    Candidate[] public candidates;
    
    /**
     * @dev Mapping to track if an address has voted
     * Demonstrates: 
     * - Using Ethereum addresses as unique identifiers
     * - Preventing double voting (security)
     * - Hash-based data structure (mapping)
     */
    mapping(address => bool) public hasVoted;
    
    /**
     * @dev Mapping to track which candidate each address voted for
     * Demonstrates: Transparency - votes are traceable
     */
    mapping(address => uint256) public voterChoice;
    
    /**
     * @dev Total number of votes cast
     * Demonstrates: Aggregated statistics on blockchain
     */
    uint256 public totalVotes;
    
    // ============================================
    // EVENTS (Blockchain logs for transparency)
    // ============================================
    
    /**
     * @dev Event emitted when a new candidate is added
     * Demonstrates: Blockchain event logging for transparency
     */
    event CandidateAdded(uint256 indexed candidateId, string name);
    
    /**
     * @dev Event emitted when a vote is cast
     * Demonstrates: 
     * - Transparent voting history
     * - Indexed parameters for efficient searching
     */
    event VoteCast(address indexed voter, uint256 indexed candidateId);
    
    // ============================================
    // MODIFIERS (Access control)
    // ============================================
    
    /**
     * @dev Ensures only the contract owner can call certain functions
     * Demonstrates: Role-based access control
     */
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    /**
     * @dev Ensures an address can only vote once
     * Demonstrates: PREVENTION OF DOUBLE VOTING ATTACK
     */
    modifier hasNotVoted() {
        require(!hasVoted[msg.sender], "You have already voted");
        _;
    }
    
    // ============================================
    // CONSTRUCTOR
    // ============================================
    
    /**
     * @dev Constructor - runs once when contract is deployed
     * Demonstrates: Contract initialization on blockchain
     */
    constructor() {
        // msg.sender = address that deployed the contract
        // Demonstrates: Public key cryptography (address derived from public key)
        owner = msg.sender;
    }
    
    // ============================================
    // FUNCTIONS
    // ============================================
    
    /**
     * @dev Add a new candidate (only owner can do this)
     * @param _name Name of the candidate
     * 
     * Demonstrates:
     * - State-changing transaction (costs gas)
     * - Access control
     * - Event emission for transparency
     */
    function addCandidate(string memory _name) public onlyOwner {
        uint256 candidateId = candidates.length;
        candidates.push(Candidate({
            id: candidateId,
            name: _name,
            voteCount: 0
        }));
        
        emit CandidateAdded(candidateId, _name);
    }
    
    /**
     * @dev Cast a vote for a candidate
     * @param _candidateId ID of the candidate to vote for
     * 
     * Demonstrates:
     * - PUBLIC/PRIVATE KEY CRYPTOGRAPHY:
     *   * Voter's private key signs the transaction
     *   * Their public key (via address) is recorded as voter
     *   * Network verifies signature using public key
     * - IMMUTABILITY: Vote is permanently recorded
     * - DOUBLE VOTING PREVENTION: Uses hasVoted mapping
     * - TRANSPARENCY: Vote is public on blockchain
     */
    function vote(uint256 _candidateId) public hasNotVoted {
        // Validate candidate exists
        require(_candidateId < candidates.length, "Invalid candidate ID");
        
        // Record that this address has voted
        // SECURITY: Prevents the same address from voting twice
        hasVoted[msg.sender] = true;
        
        // Record which candidate they voted for
        voterChoice[msg.sender] = _candidateId;
        
        // Increment candidate's vote count
        // IMMUTABILITY: This change is permanent on blockchain
        candidates[_candidateId].voteCount++;
        
        // Increment total votes
        totalVotes++;
        
        // Emit event for transparency
        // Anyone can see this vote was cast (transparency)
        emit VoteCast(msg.sender, _candidateId);
    }
    
    /**
     * @dev Get the total number of candidates
     * @return Number of candidates
     * 
     * Demonstrates: Read-only function (no gas cost, no state change)
     */
    function getCandidateCount() public view returns (uint256) {
        return candidates.length;
    }
    
    /**
     * @dev Get candidate details by ID
     * @param _candidateId ID of the candidate
     * @return id Candidate ID
     * @return name Candidate name
     * @return voteCount Number of votes received
     * 
     * Demonstrates: 
     * - Reading blockchain state
     * - Transparency (anyone can see vote counts)
     */
    function getCandidate(uint256 _candidateId) 
        public 
        view 
        returns (uint256 id, string memory name, uint256 voteCount) 
    {
        require(_candidateId < candidates.length, "Invalid candidate ID");
        Candidate memory candidate = candidates[_candidateId];
        return (candidate.id, candidate.name, candidate.voteCount);
    }
    
    /**
     * @dev Check if an address has voted
     * @param _voter Address to check
     * @return Boolean indicating if address has voted
     * 
     * Demonstrates: 
     * - Public verification of voting status
     * - Transparency principle
     */
    function hasAddressVoted(address _voter) public view returns (bool) {
        return hasVoted[_voter];
    }
    
    /**
     * @dev Get all candidates at once
     * @return Array of all candidates
     * 
     * Demonstrates: Efficient data retrieval from blockchain
     */
    function getAllCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }
}

/**
 * ============================================
 * SECURITY ANALYSIS
 * ============================================
 * 
 * 1. DOUBLE VOTING ATTACK
 *    Problem: A user tries to vote multiple times
 *    Solution: hasVoted mapping prevents same address from voting twice
 *    
 * 2. SYBIL ATTACK
 *    Problem: One person creates multiple Ethereum addresses to vote multiple times
 *    Limitation: This simple contract cannot prevent Sybil attacks
 *    Real-world solution: Use identity verification (KYC) or proof-of-personhood
 *    
 * 3. FRONT-RUNNING
 *    Problem: Miners can see pending votes and manipulate transaction order
 *    Limitation: This simple contract doesn't address front-running
 *    Advanced solution: Commit-reveal schemes or zero-knowledge proofs
 *    
 * 4. UNAUTHORIZED CANDIDATE ADDITION
 *    Problem: Anyone adding candidates
 *    Solution: onlyOwner modifier restricts candidate addition to contract owner
 * 
 * ============================================
 * BLOCKCHAIN CONCEPTS DEMONSTRATED
 * ============================================
 * 
 * ✓ DECENTRALIZATION: No single entity controls the votes
 * ✓ TRANSPARENCY: All votes are publicly visible on blockchain
 * ✓ IMMUTABILITY: Votes cannot be changed once recorded
 * ✓ CRYPTOGRAPHY: Ethereum addresses authenticate voters
 * ✓ CONSENSUS: Network nodes validate all transactions
 * ✓ SMART CONTRACTS: Self-executing code with rules
 * ✓ GAS FEES: State changes (voting) cost gas
 * ✓ EVENTS: Transaction logs for monitoring
 */
