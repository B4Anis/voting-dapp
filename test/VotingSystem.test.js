const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingSystem Contract", function () {
  let votingSystem;
  let owner;
  let voter1;
  let voter2;

  beforeEach(async function () {
    // Get test accounts
    [owner, voter1, voter2] = await ethers.getSigners();

    // Deploy contract
    const VotingSystem = await ethers.getContractFactory("VotingSystem");
    votingSystem = await VotingSystem.deploy();
    await votingSystem.waitForDeployment();

    // Add test candidates
    await votingSystem.addCandidate("Candidate A");
    await votingSystem.addCandidate("Candidate B");
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await votingSystem.owner()).to.equal(owner.address);
    });

    it("Should start with zero votes", async function () {
      expect(await votingSystem.totalVotes()).to.equal(0);
    });
  });

  describe("Candidates", function () {
    it("Should add candidates correctly", async function () {
      const count = await votingSystem.getCandidateCount();
      expect(count).to.equal(2);
    });

    it("Should retrieve candidate details", async function () {
      const [id, name, voteCount] = await votingSystem.getCandidate(0);
      expect(id).to.equal(0);
      expect(name).to.equal("Candidate A");
      expect(voteCount).to.equal(0);
    });

    it("Should only allow owner to add candidates", async function () {
      await expect(
        votingSystem.connect(voter1).addCandidate("Candidate C")
      ).to.be.revertedWith("Only owner can call this function");
    });
  });

  describe("Voting", function () {
    it("Should allow a voter to vote", async function () {
      await votingSystem.connect(voter1).vote(0);
      expect(await votingSystem.hasVoted(voter1.address)).to.be.true;
      expect(await votingSystem.totalVotes()).to.equal(1);
    });

    it("Should increment candidate vote count", async function () {
      await votingSystem.connect(voter1).vote(0);
      const [, , voteCount] = await votingSystem.getCandidate(0);
      expect(voteCount).to.equal(1);
    });

    it("Should prevent double voting", async function () {
      await votingSystem.connect(voter1).vote(0);
      await expect(
        votingSystem.connect(voter1).vote(1)
      ).to.be.revertedWith("You have already voted");
    });

    it("Should record voter choice", async function () {
      await votingSystem.connect(voter1).vote(1);
      expect(await votingSystem.voterChoice(voter1.address)).to.equal(1);
    });

    it("Should reject invalid candidate ID", async function () {
      await expect(
        votingSystem.connect(voter1).vote(99)
      ).to.be.revertedWith("Invalid candidate ID");
    });

    it("Should emit VoteCast event", async function () {
      await expect(votingSystem.connect(voter1).vote(0))
        .to.emit(votingSystem, "VoteCast")
        .withArgs(voter1.address, 0);
    });
  });
});
