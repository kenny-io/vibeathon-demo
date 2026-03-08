// Token decimals
export const TOKEN_DECIMALS = {
  ETH:   18,
  USDC:  6,
  USDT:  6,
  DAI:   18,
  WBTC:  8,
  BNB:   18,
  MATIC: 18,
  ARB:   18,
  OP:    18,
}

// Contract addresses per chain. null = native token (use eth_getBalance)
export const TOKEN_ADDRESSES = {
  // Ethereum Mainnet
  1: {
    ETH:   null,
    USDC:  '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    USDT:  '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    DAI:   '0x6B175474E89094C44Da98b954EedeAC495271d0F',
    WBTC:  '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    BNB:   null, // not native here, skip
    MATIC: null, // not native here, skip
    ARB:   null, // not on mainnet
    OP:    null, // not on mainnet
  },
  // Arbitrum One
  42161: {
    ETH:   null,
    USDC:  '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
    USDT:  '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
    DAI:   '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1',
    WBTC:  '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f',
    BNB:   null,
    MATIC: null,
    ARB:   '0x912CE59144191C1204E64559FE8253a0e49E6548',
    OP:    null,
  },
  // Optimism
  10: {
    ETH:   null,
    USDC:  '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
    USDT:  '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58',
    DAI:   '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1',
    WBTC:  '0x68f180fcCe6836688e9084f035309E29Bf0A2095',
    BNB:   null,
    MATIC: null,
    ARB:   null,
    OP:    '0x4200000000000000000000000000000000000042',
  },
  // Polygon
  137: {
    ETH:   null,
    USDC:  '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
    USDT:  '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    DAI:   '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
    WBTC:  '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6',
    BNB:   null,
    MATIC: null, // native on Polygon
    ARB:   null,
    OP:    null,
  },
  // BNB Chain
  56: {
    ETH:   null,
    USDC:  '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
    USDT:  '0x55d398326f99059fF775485246999027B3197955',
    DAI:   '0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3',
    WBTC:  '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c',
    BNB:   null, // native on BSC
    MATIC: null,
    ARB:   null,
    OP:    null,
  },
  // Avalanche C-Chain
  43114: {
    ETH:   null,
    USDC:  '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E',
    USDT:  '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7',
    DAI:   '0xd586E7F844cEa2F87f50152665BCbc2C279D8d70',
    WBTC:  '0x50b7545627a5162F82A992c33b87aDc75187B218',
    BNB:   null,
    MATIC: null,
    ARB:   null,
    OP:    null,
  },
  // Base
  8453: {
    ETH:   null,
    USDC:  '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    USDT:  '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
    DAI:   '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
    WBTC:  '0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf',
    BNB:   null,
    MATIC: null,
    ARB:   null,
    OP:    null,
  },
}

// Native token symbol per chain (what "null" address means)
export const CHAIN_NATIVE_TOKEN = {
  1:     'ETH',
  42161: 'ETH',
  10:    'ETH',
  137:   'MATIC',
  56:    'BNB',
  43114: 'AVAX',
  8453:  'ETH',
}
