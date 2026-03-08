import { useState, useEffect, useCallback, useRef } from 'react'
import { TOKEN_ADDRESSES, TOKEN_DECIMALS, CHAIN_NATIVE_TOKEN } from '../data/tokenAddresses'

const TOKENS_TO_FETCH = ['ETH', 'USDC', 'USDT', 'DAI', 'WBTC', 'BNB', 'MATIC', 'ARB', 'OP']

// ─── Provider detection ────────────────────────────────────────────────────────
// Uses EIP-6963 (modern multi-wallet discovery) with legacy fallbacks so we
// reliably reach MetaMask even when other extensions hijack window.ethereum.

const eip6963Providers = []

if (typeof window !== 'undefined') {
  window.addEventListener('eip6963:announceProvider', (event) => {
    const exists = eip6963Providers.some(p => p.info.uuid === event.detail.info.uuid)
    if (!exists) eip6963Providers.push(event.detail)
  })
  window.dispatchEvent(new Event('eip6963:requestProvider'))
}

function getProvider() {
  if (typeof window === 'undefined') return null

  // EIP-6963 — each wallet announces itself with a stable identifier
  if (eip6963Providers.length > 0) {
    const mm = eip6963Providers.find(
      p => p.info.rdns === 'io.metamask' || p.info.name?.toLowerCase().includes('metamask')
    )
    if (mm) return mm.provider
    return eip6963Providers[0].provider
  }

  if (!window.ethereum) return null

  // Legacy: providers array (older multi-wallet pattern)
  if (Array.isArray(window.ethereum.providers)) {
    const mm = window.ethereum.providers.find(p => p.isMetaMask && !p.isBraveWallet)
    if (mm) return mm
    return window.ethereum.providers[0] ?? null
  }

  // Legacy: providerMap (used by some wallet aggregators)
  if (window.ethereum.providerMap) {
    const mm = window.ethereum.providerMap.get('MetaMask')
    if (mm) return mm
  }

  return window.ethereum
}

// ─── RPC helpers ──────────────────────────────────────────────────────────────

function formatUnits(valueBigInt, decimals) {
  // Use BigInt arithmetic to avoid float precision loss
  const divisor = BigInt(10) ** BigInt(decimals)
  const whole     = valueBigInt / divisor
  const remainder = valueBigInt % divisor
  const fracStr   = remainder.toString().padStart(decimals, '0').slice(0, 6)
  const trimmed   = fracStr.replace(/0+$/, '') || '0'
  return `${whole}.${trimmed}`
}

async function rpcNativeBalance(provider, address) {
  const hex = await provider.request({
    method: 'eth_getBalance',
    params: [address, 'latest'],
  })
  return BigInt(hex)
}

async function rpcERC20Balance(provider, tokenAddress, walletAddress) {
  // balanceOf(address) — selector 0x70a08231
  const paddedAddr = walletAddress.toLowerCase().replace('0x', '').padStart(64, '0')
  const data = '0x70a08231' + paddedAddr
  const result = await provider.request({
    method: 'eth_call',
    params: [{ to: tokenAddress, data }, 'latest'],
  })
  if (!result || result === '0x') return BigInt(0)
  return BigInt(result)
}

async function rpcChainId(provider) {
  const hex = await provider.request({ method: 'eth_chainId' })
  return Number(hex)
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useWallet() {
  const [account,        setAccount]        = useState(null)
  const [chainId,        setChainId]        = useState(null)
  const [balances,       setBalances]       = useState({})
  const [loading,        setLoading]        = useState(false)
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [error,          setError]          = useState(null)

  // Keep a stable ref to the active provider so event listeners can use it
  const providerRef = useRef(null)

  const fetchBalances = useCallback(async (addr, cid) => {
    const provider = providerRef.current
    if (!provider || !addr || !cid) return
    setBalanceLoading(true)

    const chainAddresses = TOKEN_ADDRESSES[cid] || {}
    const nativeSymbol   = CHAIN_NATIVE_TOKEN[cid] || 'ETH'
    const results = {}

    await Promise.allSettled(
      TOKENS_TO_FETCH.map(async (symbol) => {
        try {
          const contractAddr = chainAddresses[symbol]

          if (contractAddr === undefined) {
            // Token has no entry for this chain
            results[symbol] = null
            return
          }

          if (contractAddr === null) {
            // Native token slot — only fetch if it matches this chain's native
            if (symbol === nativeSymbol) {
              const raw = await rpcNativeBalance(provider, addr)
              results[symbol] = formatUnits(raw, TOKEN_DECIMALS[symbol] ?? 18)
            } else {
              results[symbol] = null
            }
          } else {
            // ERC-20
            const raw = await rpcERC20Balance(provider, contractAddr, addr)
            results[symbol] = formatUnits(raw, TOKEN_DECIMALS[symbol] ?? 18)
          }
        } catch {
          results[symbol] = null
        }
      })
    )

    setBalances(results)
    setBalanceLoading(false)
  }, [])

  const connect = useCallback(async () => {
    const provider = getProvider()

    if (!provider) {
      setError('No wallet detected — please install MetaMask.')
      return
    }

    providerRef.current = provider
    setLoading(true)
    setError(null)

    try {
      const accounts = await provider.request({ method: 'eth_requestAccounts' })
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts returned from wallet.')
      }
      const cid = await rpcChainId(provider)
      setAccount(accounts[0])
      setChainId(cid)
      await fetchBalances(accounts[0], cid)
    } catch (err) {
      // EIP-1193 user rejection code
      if (err.code === 4001) {
        setError('Connection rejected — please approve in MetaMask.')
      } else {
        setError(err.message || 'Connection failed.')
      }
      providerRef.current = null
    } finally {
      setLoading(false)
    }
  }, [fetchBalances])

  const disconnect = useCallback(() => {
    providerRef.current = null
    setAccount(null)
    setChainId(null)
    setBalances({})
    setError(null)
  }, [])

  const refreshBalances = useCallback(() => {
    if (account && chainId) fetchBalances(account, chainId)
  }, [account, chainId, fetchBalances])

  // Event listeners — reattach whenever provider/account/chain changes
  useEffect(() => {
    const provider = providerRef.current
    if (!provider) return

    const onAccountsChanged = (accounts) => {
      if (!accounts || accounts.length === 0) {
        disconnect()
      } else {
        setAccount(accounts[0])
        fetchBalances(accounts[0], chainId)
      }
    }

    const onChainChanged = async (hexChainId) => {
      const cid = Number(hexChainId)
      setChainId(cid)
      setBalances({})
      if (account) await fetchBalances(account, cid)
    }

    provider.on('accountsChanged', onAccountsChanged)
    provider.on('chainChanged', onChainChanged)
    return () => {
      provider.removeListener('accountsChanged', onAccountsChanged)
      provider.removeListener('chainChanged', onChainChanged)
    }
  }, [account, chainId, disconnect, fetchBalances])

  // Auto-reconnect if already authorised (no prompt shown to user)
  useEffect(() => {
    const provider = getProvider()
    if (!provider) return

    provider.request({ method: 'eth_accounts' })
      .then(async (accounts) => {
        if (accounts && accounts.length > 0) {
          providerRef.current = provider
          const cid = await rpcChainId(provider)
          setAccount(accounts[0])
          setChainId(cid)
          fetchBalances(accounts[0], cid)
        }
      })
      .catch(() => {})
  }, [fetchBalances])

  return {
    account,
    chainId,
    balances,
    loading,
    balanceLoading,
    error,
    connect,
    disconnect,
    refreshBalances,
    isConnected: !!account,
  }
}
