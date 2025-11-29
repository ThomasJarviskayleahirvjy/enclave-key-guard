/**
 * Contract Configuration
 * PrivateListCheck contract configuration and ABI
 */

// Contract address - needs to be updated after deployment
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

// Sepolia network configuration
export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC_URL = 'https://ethereum-sepolia-rpc.publicnode.com';

// PrivateListCheck contract ABI
export const CONTRACT_ABI = [
  // Owner management
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "newOwner", "type": "address" }],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },

  // Whitelist management
  {
    "inputs": [
      { "internalType": "externalEaddress", "name": "addrExt", "type": "bytes32" },
      { "internalType": "bytes", "name": "proof", "type": "bytes" }
    ],
    "name": "addToWhitelist",
    "outputs": [{ "internalType": "uint256", "name": "index", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "index", "type": "uint256" }],
    "name": "removeFromWhitelist",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "clearWhitelist",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },

  // Blacklist management
  {
    "inputs": [
      { "internalType": "externalEaddress", "name": "addrExt", "type": "bytes32" },
      { "internalType": "bytes", "name": "proof", "type": "bytes" }
    ],
    "name": "addToBlacklist",
    "outputs": [{ "internalType": "uint256", "name": "index", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "index", "type": "uint256" }],
    "name": "removeFromBlacklist",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "clearBlacklist",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },

  // Query functions
  {
    "inputs": [
      { "internalType": "externalEaddress", "name": "addrExt", "type": "bytes32" },
      { "internalType": "bytes", "name": "proof", "type": "bytes" }
    ],
    "name": "checkWhitelist",
    "outputs": [{ "internalType": "ebool", "name": "inSet", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "externalEaddress", "name": "addrExt", "type": "bytes32" },
      { "internalType": "bytes", "name": "proof", "type": "bytes" }
    ],
    "name": "checkWhitelistPublic",
    "outputs": [{ "internalType": "ebool", "name": "inSet", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "externalEaddress", "name": "addrExt", "type": "bytes32" },
      { "internalType": "bytes", "name": "proof", "type": "bytes" }
    ],
    "name": "checkBlacklist",
    "outputs": [{ "internalType": "ebool", "name": "inSet", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "externalEaddress", "name": "addrExt", "type": "bytes32" },
      { "internalType": "bytes", "name": "proof", "type": "bytes" }
    ],
    "name": "checkBlacklistPublic",
    "outputs": [{ "internalType": "ebool", "name": "inSet", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },

  // View functions
  {
    "inputs": [],
    "name": "whitelistLength",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "blacklistLength",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "activeCounts",
    "outputs": [
      { "internalType": "uint256", "name": "wlActive", "type": "uint256" },
      { "internalType": "uint256", "name": "blActive", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getLastResultHandle",
    "outputs": [{ "internalType": "bytes32", "name": "", "type": "bytes32" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "makeLastPublic",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "version",
    "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
    "stateMutability": "pure",
    "type": "function"
  },

  // Events
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bool", "name": "isWhitelist", "type": "bool" },
      { "indexed": true, "internalType": "uint256", "name": "index", "type": "uint256" }
    ],
    "name": "EntryAdded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bool", "name": "isWhitelist", "type": "bool" },
      { "indexed": true, "internalType": "uint256", "name": "index", "type": "uint256" }
    ],
    "name": "EntryRemoved",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bool", "name": "isWhitelist", "type": "bool" }
    ],
    "name": "SetCleared",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "indexed": true, "internalType": "bool", "name": "isWhitelist", "type": "bool" },
      { "indexed": false, "internalType": "uint256", "name": "scannedCount", "type": "uint256" },
      { "indexed": false, "internalType": "bytes32", "name": "resultHandle", "type": "bytes32" }
    ],
    "name": "MembershipChecked",
    "type": "event"
  }
] as const;
