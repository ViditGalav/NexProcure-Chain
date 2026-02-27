import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { HARDHAT_CHAIN_ID, HARDHAT_RPC_URL } from '../utils/constants';

interface WalletContextType {
    address: string | null;
    balance: string | null;
    chainId: number | null;
    isConnected: boolean;
    isCorrectNetwork: boolean;
    provider: ethers.BrowserProvider | null;
    signer: ethers.JsonRpcSigner | null;
    connectWallet: () => Promise<void>;
    disconnectWallet: () => void;
    isMetaMaskInstalled: boolean;
}

const WalletContext = createContext<WalletContextType>({
    address: null, balance: null, chainId: null,
    isConnected: false, isCorrectNetwork: false,
    provider: null, signer: null,
    connectWallet: async () => { },
    disconnectWallet: () => { },
    isMetaMaskInstalled: false,
});

async function addHardhatNetwork() {
    if (!window.ethereum) return;
    const chainIdHex = `0x${HARDHAT_CHAIN_ID.toString(16)}`;
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: chainIdHex }],
        });
    } catch (switchError: any) {
        if (switchError.code === 4902) {
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                    chainId: chainIdHex,
                    chainName: 'Hardhat Localhost',
                    rpcUrls: [HARDHAT_RPC_URL],
                    nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
                }],
            });
        }
    }
}

export function WalletProvider({ children }: { children: ReactNode }) {
    const [address, setAddress] = useState<string | null>(null);
    const [balance, setBalance] = useState<string | null>(null);
    const [chainId, setChainId] = useState<number | null>(null);
    const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
    const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);

    const isConnected = !!address;
    const isCorrectNetwork = chainId === HARDHAT_CHAIN_ID;
    const isMetaMaskInstalled = typeof window !== 'undefined' && !!window.ethereum;

    const fetchBalance = useCallback(async (addr: string, prov?: ethers.BrowserProvider) => {
        const activeProvider = prov || provider;
        try {
            // Try MetaMask's provider first (most reliable since it's already connected)
            if (activeProvider) {
                const bal = await activeProvider.getBalance(addr);
                const formatted = ethers.formatEther(bal);
                console.log('[Wallet] Balance from MetaMask provider:', formatted, 'ETH');
                setBalance(formatted);
                return;
            }
        } catch (err) {
            console.warn('[Wallet] MetaMask provider balance failed:', err);
        }

        try {
            // Fallback: direct RPC to Hardhat node
            const directProvider = new ethers.JsonRpcProvider(HARDHAT_RPC_URL);
            const bal = await directProvider.getBalance(addr);
            const formatted = ethers.formatEther(bal);
            console.log('[Wallet] Balance from direct RPC:', formatted, 'ETH');
            setBalance(formatted);
        } catch (err) {
            console.warn('[Wallet] Direct RPC balance failed:', err);
            setBalance('0.0');
        }
    }, [provider]);

    const connectWallet = useCallback(async () => {
        if (!window.ethereum) {
            toast.error('MetaMask not found! Please install the MetaMask browser extension.', { duration: 5000 });
            window.open('https://metamask.io/download/', '_blank');
            return;
        }

        try {
            // 1. Auto-add/switch to Hardhat network
            const loadingToast = toast.loading('Configuring MetaMask...');
            try { await addHardhatNetwork(); } catch { /* user denied, continue anyway */ }

            // 2. Request accounts
            const prov = new ethers.BrowserProvider(window.ethereum);
            const accounts = await prov.send('eth_requestAccounts', []);
            if (!accounts?.length) { toast.dismiss(loadingToast); toast.error('No accounts found'); return; }

            // 3. Get signer and network
            const sign = await prov.getSigner();
            const network = await prov.getNetwork();
            const currentChainId = Number(network.chainId);

            setProvider(prov);
            setSigner(sign);
            setAddress(accounts[0]);
            setChainId(currentChainId);

            // 4. Fetch balance — pass prov directly since setProvider hasn't re-rendered yet
            await fetchBalance(accounts[0], prov);

            toast.dismiss(loadingToast);
            toast.success(`Wallet connected! ${currentChainId === HARDHAT_CHAIN_ID ? '✓ Hardhat Network' : '⚠️ Wrong network'}`, { duration: 3000 });
        } catch (error: any) {
            if (error.code === 4001) toast.error('Connection rejected');
            else if (error.code === -32002) toast.error('Check MetaMask popup');
            else toast.error(`Connection failed: ${error.message?.slice(0, 60)}`);
        }
    }, [fetchBalance]);

    const disconnectWallet = useCallback(() => {
        setAddress(null); setBalance(null); setChainId(null);
        setProvider(null); setSigner(null);
        toast.success('Wallet disconnected');
    }, []);

    useEffect(() => {
        if (!window.ethereum) return;
        const handleAccounts = (accounts: string[]) => {
            if (!accounts.length) disconnectWallet();
            else { setAddress(accounts[0]); fetchBalance(accounts[0]); }
        };
        const handleChain = (hex: string) => {
            const newChainId = parseInt(hex, 16);
            setChainId(newChainId);
            // Refetch balance on chain switch
            if (address) fetchBalance(address);
        };
        window.ethereum.on('accountsChanged', handleAccounts);
        window.ethereum.on('chainChanged', handleChain);
        return () => {
            window.ethereum?.removeListener('accountsChanged', handleAccounts);
            window.ethereum?.removeListener('chainChanged', handleChain);
        };
    }, [disconnectWallet, fetchBalance, address]);

    // Poll balance every 30s (less aggressive to avoid MetaMask rate limiting)
    useEffect(() => {
        if (address && provider) {
            const id = setInterval(() => fetchBalance(address), 30000);
            return () => clearInterval(id);
        }
    }, [address, provider, fetchBalance]);

    return (
        <WalletContext.Provider value={{ address, balance, chainId, isConnected, isCorrectNetwork, provider, signer, connectWallet, disconnectWallet, isMetaMaskInstalled }}>
            {children}
        </WalletContext.Provider>
    );
}

export const useWallet = () => useContext(WalletContext);
export default WalletContext;
