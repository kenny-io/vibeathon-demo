# Nexus — Swap & Bridge

A cross-chain token swap and bridge demo app built for the LI.FI Vibeathon. Nexus provides a sleek interface for swapping tokens on a single chain or bridging assets across multiple networks, with live wallet balances and mock route previews.

## Features

- **Token Swap** — swap between tokens on the same chain with route previews via Uniswap V3, Stargate, Hop, and more
- **Cross-Chain Bridge** — bridge tokens across 7+ supported networks with estimated fees, times, and minimum received amounts
- **Wallet Integration** — connect MetaMask (EIP-6963 multi-wallet discovery) with live native and ERC-20 token balances
- **Slippage Control** — configurable slippage tolerance (0.1%, 0.5%, 1.0%, or custom)

## Supported Chains

Ethereum · Arbitrum · Optimism · Polygon · BNB Chain · Avalanche · Base

## Tech Stack

- **React 18** with Vite
- **Plain CSS** with CSS custom properties and animations
- **MetaMask** via EIP-6963 + legacy `window.ethereum`
- **Direct RPC** calls for balance fetching (`eth_getBalance`, `eth_call`)

## Getting Started

### Prerequisites

- Node.js 18+
- A browser wallet (MetaMask recommended)

### Install & Run

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── main.jsx                # React entry point
├── App.jsx                 # Main application component
├── index.css               # Global styles, CSS variables, animations
├── hooks/
│   └── useWallet.js        # Wallet connection, balances, EIP-6963
└── data/
    └── tokenAddresses.js   # Token contract addresses per chain
```

## Notes

- Routes, rates, and fees are **mock data** — no real swaps or bridges are executed.
- No backend or API keys required; wallet interaction is browser-only.
