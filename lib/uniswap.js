// Uniswap V3 Integration for Identity Shapeshifter DEX
// This module provides Uniswap V3 integration utilities

import { ethers } from 'ethers';

// Uniswap V3 Router addresses for different networks
const UNISWAP_ROUTERS = {
  // Ethereum Mainnet
  1: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  // Ethereum Goerli Testnet
  5: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  // Polygon Mainnet
  137: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  // Arbitrum One
  42161: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  // Optimism
  10: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  // Base
  8453: '0x2626664c2603336E57B271c5C0b26F421741e481',
};

// Common token addresses for different networks
const TOKEN_ADDRESSES = {
  // Ethereum Mainnet
  1: {
    WETH: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    USDC: '0xA0b86a33E6441b8c4C8C0E4A8b4b4b4b4b4b4b4b',
    USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    DAI: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
    WBTC: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
  },
  // Add other networks as needed
};

// Uniswap V3 Router ABI (minimal for our needs)
const ROUTER_ABI = [
  'function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint256 sqrtPriceLimitX96)) external payable returns (uint256 amountOut)',
  'function exactInput((bytes path, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum) external payable returns (uint256 amountOut)',
  'function getAmountsOut(uint256 amountIn, address[] calldata path) external view returns (uint256[] memory amounts)',
];

// Common pool fees
export const POOL_FEES = {
  LOW: 500,    // 0.05%
  MEDIUM: 3000, // 0.30%
  HIGH: 10000,  // 1.00%
};

/**
 * Get Uniswap V3 router address for the current network
 * @param {number} chainId - The chain ID
 * @returns {string|null} Router address or null if not supported
 */
export const getUniswapRouter = (chainId) => {
  return UNISWAP_ROUTERS[chainId] || null;
};

/**
 * Get token addresses for the current network
 * @param {number} chainId - The chain ID
 * @returns {Object|null} Token addresses or null if not supported
 */
export const getTokenAddresses = (chainId) => {
  return TOKEN_ADDRESSES[chainId] || null;
};

/**
 * Create a Uniswap V3 router contract instance
 * @param {ethers.Signer} signer - The signer
 * @param {number} chainId - The chain ID
 * @returns {ethers.Contract|null} Router contract or null if not supported
 */
export const getUniswapRouterContract = (signer, chainId) => {
  const routerAddress = getUniswapRouter(chainId);
  if (!routerAddress || !signer) return null;
  
  return new ethers.Contract(routerAddress, ROUTER_ABI, signer);
};

/**
 * Get quote for a token swap
 * @param {ethers.Contract} router - Uniswap router contract
 * @param {string} tokenIn - Input token address
 * @param {string} tokenOut - Output token address
 * @param {string} amountIn - Input amount
 * @returns {Promise<string>} Estimated output amount
 */
export const getSwapQuote = async (router, tokenIn, tokenOut, amountIn) => {
  try {
    const path = [tokenIn, tokenOut];
    const amounts = await router.getAmountsOut(amountIn, path);
    return amounts[1].toString();
  } catch (error) {
    console.error('Error getting swap quote:', error);
    return '0';
  }
};

/**
 * Execute a token swap using Uniswap V3
 * @param {ethers.Contract} router - Uniswap router contract
 * @param {string} tokenIn - Input token address
 * @param {string} tokenOut - Output token address
 * @param {string} amountIn - Input amount
 * @param {string} amountOutMin - Minimum output amount
 * @param {number} fee - Pool fee tier
 * @param {string} recipient - Recipient address
 * @returns {Promise<ethers.ContractTransaction>} Transaction
 */
export const executeSwap = async (
  router,
  tokenIn,
  tokenOut,
  amountIn,
  amountOutMin,
  fee = POOL_FEES.MEDIUM,
  recipient
) => {
  const params = {
    tokenIn,
    tokenOut,
    fee,
    recipient,
    deadline: Math.floor(Date.now() / 1000) + 1800, // 30 minutes
    amountIn,
    amountOutMinimum: amountOutMin,
    sqrtPriceLimitX96: 0,
  };

  return await router.exactInputSingle(params);
};

/**
 * Check if Uniswap V3 is supported on the current network
 * @param {number} chainId - The chain ID
 * @returns {boolean} True if supported
 */
export const isUniswapSupported = (chainId) => {
  return !!getUniswapRouter(chainId);
};

/**
 * Get recommended fee tier for a token pair
 * @param {string} tokenIn - Input token symbol
 * @param {string} tokenOut - Output token symbol
 * @returns {number} Recommended fee tier
 */
export const getRecommendedFee = (tokenIn, tokenOut) => {
  // Major pairs typically use 0.3% fee
  const majorTokens = ['ETH', 'WETH', 'USDC', 'USDT', 'DAI', 'WBTC'];
  
  if (majorTokens.includes(tokenIn) && majorTokens.includes(tokenOut)) {
    return POOL_FEES.MEDIUM; // 0.3%
  }
  
  return POOL_FEES.HIGH; // 1.0% for less liquid pairs
};

// Future Uniswap V4 Integration (when available)
export const UNISWAP_V4_INFO = {
  status: 'development',
  expectedLaunch: '2024',
  features: [
    'Hooks architecture for custom AMM logic',
    'Singleton pattern for gas efficiency',
    'Native ETH support',
    'Custom AMM curves',
    'Flash accounting system'
  ],
  note: 'V4 is still in development. This integration will be updated when V4 is deployed.'
};
