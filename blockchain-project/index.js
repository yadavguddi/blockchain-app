require("dotenv").config();
const express = require("express");
const { ethers } = require("ethers");

const app = express();
const port = 3000;

// Load environment variables
const INFURA_API_KEY = process.env.INFURA_API_KEY;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

// ✅ Hardcoded ABI (Lock.sol default from Hardhat)
const ABI = [
  {
    "inputs": [],
    "name": "unlockTime",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "withdraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  }
];

// Setup provider and wallet
const provider = new ethers.JsonRpcProvider(`https://sepolia.infura.io/v3/${INFURA_API_KEY}`);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

// Create contract instance
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

// Route to get unlock time
app.get("/unlock-time", async (req, res) => {
  try {
    const time = await contract.unlockTime();
    res.json({ unlockTime: time.toString() });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch unlock time" });
  }
});

// Route to get owner
app.get("/owner", async (req, res) => {
  try {
    const ownerAddress = await contract.owner();
    res.json({ owner: ownerAddress });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch owner" });
  }
});

// Withdraw funds
app.post("/withdraw", async (req, res) => {
  try {
    const tx = await contract.withdraw();
    await tx.wait();
    res.json({ message: "Withdraw successful", transactionHash: tx.hash });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Withdraw failed" });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
