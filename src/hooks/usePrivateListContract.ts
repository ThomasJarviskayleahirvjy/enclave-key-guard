/**
 * PrivateListCheck Contract Interaction Hook
 * Integrated with Zama FHE functionality
 */

import { useState, useCallback } from 'react';
import { useAccount, usePublicClient, useWalletClient } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { encryptAddress, isValidEthereumAddress } from '@/utils/fhe';
import { BrowserProvider, Contract } from 'ethers';

export interface ListStats {
  whitelistTotal: number;
  blacklistTotal: number;
  whitelistActive: number;
  blacklistActive: number;
}

export function usePrivateListContract() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const readContract = useCallback(
    async (functionName: string, args: unknown[] = []) => {
      if (!publicClient) {
        throw new Error('Public client is not ready. Please connect to Sepolia.');
      }

      return publicClient.readContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: functionName as any,
        args: args as any,
      });
    },
    [publicClient]
  );

  /**
   * Get contract instance (ethers.js)
   */
  const getContract = useCallback(async () => {
    if (!walletClient) {
      throw new Error('Wallet not connected');
    }

    // Convert viem's walletClient to ethers provider
    const provider = new BrowserProvider(walletClient as any);
    const signer = await provider.getSigner();

    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  }, [walletClient]);

  /**
   * Add address to whitelist
   */
  const addToWhitelist = useCallback(async (targetAddress: string) => {
    if (!address) {
      throw new Error('Please connect your wallet');
    }

    if (!isValidEthereumAddress(targetAddress)) {
      throw new Error('Invalid Ethereum address');
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('[Contract] Adding address to whitelist:', targetAddress);

      // 1. Encrypt address
      const { handle, proof } = await encryptAddress(
        CONTRACT_ADDRESS,
        address,
        targetAddress
      );

      console.log('[Contract] Encrypted handle:', handle);

      // 2. Call contract
      const contract = await getContract();
      const tx = await contract.addToWhitelist(handle, proof);

      console.log('[Contract] Transaction sent:', tx.hash);

      // 3. Wait for confirmation
      const receipt = await tx.wait();

      console.log('[Contract] Transaction confirmed:', receipt.hash);

      // 4. Parse returned index
      const addedEvent = receipt.logs
        .map((log: any) => {
          try {
            return contract.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find((event: any) => event?.name === 'EntryAdded');

      const index = addedEvent?.args?.index?.toString() || 'unknown';

      return {
        success: true,
        txHash: receipt.hash,
        index
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add to whitelist';
      console.error('[Contract] Error:', message);
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [address, getContract]);

  /**
   * Add address to blacklist
   */
  const addToBlacklist = useCallback(async (targetAddress: string) => {
    if (!address) {
      throw new Error('Please connect your wallet');
    }

    if (!isValidEthereumAddress(targetAddress)) {
      throw new Error('Invalid Ethereum address');
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('[Contract] Adding address to blacklist:', targetAddress);

      const { handle, proof } = await encryptAddress(
        CONTRACT_ADDRESS,
        address,
        targetAddress
      );

      const contract = await getContract();
      const tx = await contract.addToBlacklist(handle, proof);

      console.log('[Contract] Transaction sent:', tx.hash);

      const receipt = await tx.wait();

      console.log('[Contract] Transaction confirmed:', receipt.hash);

      const addedEvent = receipt.logs
        .map((log: any) => {
          try {
            return contract.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find((event: any) => event?.name === 'EntryAdded');

      const index = addedEvent?.args?.index?.toString() || 'unknown';

      return {
        success: true,
        txHash: receipt.hash,
        index
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add to blacklist';
      console.error('[Contract] Error:', message);
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [address, getContract]);

  /**
   * Check if address is in whitelist
   */
  const checkWhitelist = useCallback(async (targetAddress: string, makePublic = false) => {
    if (!address) {
      throw new Error('Please connect your wallet');
    }

    if (!isValidEthereumAddress(targetAddress)) {
      throw new Error('Invalid Ethereum address');
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('[Contract] Checking whitelist for:', targetAddress);

      const { handle, proof } = await encryptAddress(
        CONTRACT_ADDRESS,
        address,
        targetAddress
      );

      const contract = await getContract();
      const tx = makePublic
        ? await contract.checkWhitelistPublic(handle, proof)
        : await contract.checkWhitelist(handle, proof);

      console.log('[Contract] Check transaction sent:', tx.hash);

      const receipt = await tx.wait();

      console.log('[Contract] Check confirmed:', receipt.hash);

      // Get result handle
      const lastResultHandle = await contract.getLastResultHandle();

      return {
        success: true,
        txHash: receipt.hash,
        resultHandle: lastResultHandle,
        isPublic: makePublic
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to check whitelist';
      console.error('[Contract] Error:', message);
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [address, getContract]);

  /**
   * Check if address is in blacklist
   */
  const checkBlacklist = useCallback(async (targetAddress: string, makePublic = false) => {
    if (!address) {
      throw new Error('Please connect your wallet');
    }

    if (!isValidEthereumAddress(targetAddress)) {
      throw new Error('Invalid Ethereum address');
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('[Contract] Checking blacklist for:', targetAddress);

      const { handle, proof } = await encryptAddress(
        CONTRACT_ADDRESS,
        address,
        targetAddress
      );

      const contract = await getContract();
      const tx = makePublic
        ? await contract.checkBlacklistPublic(handle, proof)
        : await contract.checkBlacklist(handle, proof);

      console.log('[Contract] Check transaction sent:', tx.hash);

      const receipt = await tx.wait();

      console.log('[Contract] Check confirmed:', receipt.hash);

      const lastResultHandle = await contract.getLastResultHandle();

      return {
        success: true,
        txHash: receipt.hash,
        resultHandle: lastResultHandle,
        isPublic: makePublic
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to check blacklist';
      console.error('[Contract] Error:', message);
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [address, getContract]);

  /**
   * Get list statistics
   */
  const getListStats = useCallback(async (): Promise<ListStats> => {
    try {
      const [whitelistTotalRaw, blacklistTotalRaw, activeCountsRaw] = await Promise.all([
        readContract('whitelistLength'),
        readContract('blacklistLength'),
        readContract('activeCounts')
      ]);

      const [wlActive, blActive] = activeCountsRaw as [bigint, bigint];

      return {
        whitelistTotal: Number(whitelistTotalRaw),
        blacklistTotal: Number(blacklistTotalRaw),
        whitelistActive: Number(wlActive),
        blacklistActive: Number(blActive)
      };
    } catch (err) {
      console.error('[Contract] Failed to get stats:', err);
      throw err;
    }
  }, [readContract]);

  /**
   * Remove from whitelist
   */
  const removeFromWhitelist = useCallback(async (index: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const contract = await getContract();
      const tx = await contract.removeFromWhitelist(index);
      const receipt = await tx.wait();

      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove from whitelist';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [getContract]);

  /**
   * Remove from blacklist
   */
  const removeFromBlacklist = useCallback(async (index: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const contract = await getContract();
      const tx = await contract.removeFromBlacklist(index);
      const receipt = await tx.wait();

      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove from blacklist';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [getContract]);

  /**
   * Clear whitelist
   */
  const clearWhitelist = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const contract = await getContract();
      const tx = await contract.clearWhitelist();
      const receipt = await tx.wait();

      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to clear whitelist';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [getContract]);

  /**
   * Clear blacklist
   */
  const clearBlacklist = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const contract = await getContract();
      const tx = await contract.clearBlacklist();
      const receipt = await tx.wait();

      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to clear blacklist';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [getContract]);

  /**
   * Get contract owner
   */
  const getOwner = useCallback(async (): Promise<string> => {
    try {
      const ownerAddress = await readContract('owner');
      return ownerAddress as string;
    } catch (err) {
      console.error('[Contract] Failed to get owner:', err);
      throw err;
    }
  }, [readContract]);

  /**
   * Transfer ownership
   */
  const transferOwnership = useCallback(async (newOwner: string) => {
    if (!isValidEthereumAddress(newOwner)) {
      throw new Error('Invalid Ethereum address');
    }

    setIsLoading(true);
    setError(null);

    try {
      const contract = await getContract();
      const tx = await contract.transferOwnership(newOwner);
      const receipt = await tx.wait();

      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to transfer ownership';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [getContract]);

  return {
    // State
    isLoading,
    error,

    // Write functions
    addToWhitelist,
    addToBlacklist,
    removeFromWhitelist,
    removeFromBlacklist,
    clearWhitelist,
    clearBlacklist,
    transferOwnership,

    // Query functions
    checkWhitelist,
    checkBlacklist,
    getListStats,
    getOwner
  };
}
