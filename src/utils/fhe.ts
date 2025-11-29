/**
 * Zama FHE Utilities
 * Implementation based on FHEVM 0.9
 */

import {
  createInstance,
  initSDK,
  FhevmInstance,
  SepoliaConfig as DefaultSepoliaConfig,
} from '@zama-fhe/relayer-sdk/web';

const env = import.meta.env ?? {};

const ResolvedSepoliaConfig = (() => {
  const overrides = {
    chainId: env.VITE_SEPOLIA_CHAIN_ID ? Number(env.VITE_SEPOLIA_CHAIN_ID) : undefined,
    network: env.VITE_SEPOLIA_RPC_URL || undefined,
    relayerUrl: env.VITE_GATEWAY_URL || env.VITE_RELAYER_URL || undefined,
    kmsContractAddress:
      env.VITE_KMS_CONTRACT_ADDRESS ||
      env.VITE_KMS_VERIFIER_ADDRESS ||
      undefined,
    aclContractAddress: env.VITE_ACL_ADDRESS || undefined,
    verifyingContractAddressDecryption:
      env.VITE_VERIFIER_DECRYPTION || undefined,
    verifyingContractAddressInputVerification:
      env.VITE_VERIFIER_INPUT || undefined,
    inputVerifierContractAddress:
      env.VITE_INPUT_VERIFIER_ADDRESS || undefined,
  } as Partial<typeof DefaultSepoliaConfig>;

  const config = { ...DefaultSepoliaConfig };
  Object.entries(overrides).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      (config as Record<string, unknown>)[key] = value;
    }
  });
  return config;
})();

let fheInstance: FhevmInstance | null = null;
let isInitialized = false;

/**
 * Initialize FHE SDK
 * Must be called once on application startup
 */
export async function initializeFHE(): Promise<FhevmInstance> {
  if (fheInstance) {
    return fheInstance;
  }

  try {
    if (!isInitialized) {
      console.log('[FHE] Initializing SDK...');
      await initSDK();
      isInitialized = true;
      console.log('[FHE] SDK initialized successfully');
    }

    console.log('[FHE] Creating FHE instance with SepoliaConfig...');
    fheInstance = await createInstance(ResolvedSepoliaConfig);
    console.log('[FHE] FHE instance created successfully');

    return fheInstance;
  } catch (error) {
    console.error('[FHE] Initialization failed:', error);
    throw new Error(`FHE initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get initialized FHE instance
 */
export function getFHEInstance(): FhevmInstance {
  if (!fheInstance) {
    throw new Error('FHE not initialized. Call initializeFHE() first.');
  }
  return fheInstance;
}

/**
 * Encrypt address type
 * According to FHEVM 0.9 docs, addresses use eaddress type
 * Address should be passed as BigInt (without 0x prefix)
 */
export async function encryptAddress(
  contractAddress: string,
  userAddress: string,
  addressToEncrypt: string
): Promise<{ handle: string; proof: string }> {
  const fhe = await initializeFHE();

  try {
    console.log('[FHE] Creating encrypted input for address:', addressToEncrypt);

    // Validate address format
    if (!isValidEthereumAddress(addressToEncrypt)) {
      throw new Error('Invalid Ethereum address format');
    }

    // Create encrypted input
    const input = fhe.createEncryptedInput(contractAddress, userAddress);

    // ⭐ FHEVM 0.9: Convert address to BigInt (remove 0x prefix)
    // Ethereum address is 160 bits, convert directly to BigInt
    const addressBigInt = BigInt(addressToEncrypt);
    input.addAddress(addressBigInt);

    // Generate handle and proof
    const { handles, inputProof } = await input.encrypt();

    console.log('[FHE] Address encrypted successfully');
    console.log('[FHE] Handle:', handles[0]);
    console.log('[FHE] Proof length:', inputProof.length);

    return {
      handle: handles[0],
      proof: inputProof
    };
  } catch (error) {
    console.error('[FHE] Address encryption failed:', error);
    throw new Error(`Failed to encrypt address: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Batch encryption (for multiple parameters)
 */
export async function encryptMultiple(
  contractAddress: string,
  userAddress: string,
  values: { type: 'address' | 'uint64' | 'uint32'; value: string | bigint | number }[]
): Promise<{ handles: string[]; proof: string }> {
  const fhe = await initializeFHE();

  try {
    console.log('[FHE] Creating encrypted input for multiple values');

    const input = fhe.createEncryptedInput(contractAddress, userAddress);

    // Add all values in order
    for (const item of values) {
      switch (item.type) {
        case 'address':
          input.addAddress(typeof item.value === 'string' ? BigInt(item.value) : BigInt(item.value));
          break;
        case 'uint64':
          input.add64(BigInt(item.value));
          break;
        case 'uint32':
          input.add32(Number(item.value));
          break;
      }
    }

    const { handles, inputProof } = await input.encrypt();

    console.log('[FHE] Multiple values encrypted successfully');
    console.log('[FHE] Handles count:', handles.length);

    return {
      handles,
      proof: inputProof
    };
  } catch (error) {
    console.error('[FHE] Multiple values encryption failed:', error);
    throw new Error(`Failed to encrypt multiple values: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * ⭐ FHEVM 0.9: Public Decrypt
 * Use Relayer SDK's publicDecrypt method
 * Applicable to data that anyone can decrypt
 */
export async function publicDecrypt(
  handles: string[]
): Promise<bigint[]> {
  const fhe = await initializeFHE();

  try {
    console.log('[FHE] Public decrypting handles:', handles);

    // ⭐ FHEVM 0.9 core decryption method
    const result = await fhe.publicDecrypt(handles);

    console.log('[FHE] Public decrypt result:', result);

    // Return array of decrypted values
    return result.map((val: any) => BigInt(val));
  } catch (error) {
    console.error('[FHE] Public decryption failed:', error);
    throw new Error(`Failed to public decrypt: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * ⭐ FHEVM 0.9: User Decrypt
 * Decrypt user's own encrypted data
 * Requires user's signature, no event listening needed
 */
export async function userDecrypt(
  contractAddress: string,
  handle: string
): Promise<bigint> {
  const fhe = await initializeFHE();

  try {
    console.log('[FHE] User decrypting handle:', handle);

    // ⭐ FHEVM 0.9: User-side decryption method
    const result = await fhe.decrypt(contractAddress, handle);

    console.log('[FHE] User decrypt result:', result);

    return BigInt(result);
  } catch (error) {
    console.error('[FHE] User decryption failed:', error);
    throw new Error(`Failed to user decrypt: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Decrypt boolean result
 * Used for querying whitelist/blacklist results
 */
export async function decryptBoolean(
  handle: string,
  usePublicDecrypt = false
): Promise<boolean> {
  try {
    console.log('[FHE] Decrypting boolean value...');

    let value: bigint;

    if (usePublicDecrypt) {
      // Use public decryption
      const results = await publicDecrypt([handle]);
      value = results[0];
    } else {
      // Use user decryption (requires contractAddress)
      throw new Error('User decrypt requires contractAddress parameter');
    }

    console.log('[FHE] Boolean decrypted:', value);

    return value !== 0n;
  } catch (error) {
    console.error('[FHE] Boolean decryption failed:', error);
    throw new Error(`Failed to decrypt boolean: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Validate address format
 */
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * ⭐ Address type conversion utility
 * Convert Ethereum address to BigInt (for encryption)
 */
export function addressToBigInt(address: string): bigint {
  if (!isValidEthereumAddress(address)) {
    throw new Error(`Invalid Ethereum address: ${address}`);
  }
  return BigInt(address);
}

/**
 * ⭐ BigInt to address conversion
 * Convert decrypted BigInt back to Ethereum address
 */
export function bigIntToAddress(value: bigint): string {
  const hex = value.toString(16).padStart(40, '0');
  return `0x${hex}`;
}

/**
 * ⭐ Retry mechanism wrapper
 * Handle temporary failures caused by network instability
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delayMs = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[FHE] Attempt ${attempt}/${maxRetries}...`);
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.warn(`[FHE] Attempt ${attempt} failed:`, lastError.message);

      if (attempt < maxRetries) {
        console.log(`[FHE] Retrying in ${delayMs}ms...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
        delayMs *= 2; // Exponential backoff
      }
    }
  }

  throw new Error(`Failed after ${maxRetries} attempts: ${lastError?.message}`);
}

/**
 * Get Sepolia configuration
 * For external access to configuration information
 */
export function getSepoliaConfig() {
  return { ...ResolvedSepoliaConfig };
}

/**
 * Reset FHE instance (for testing or re-initialization)
 */
export function resetFHE(): void {
  fheInstance = null;
  isInitialized = false;
  console.log('[FHE] Instance reset');
}

/**
 * Check if FHE is initialized
 */
export function isFHEInitialized(): boolean {
  return isInitialized && fheInstance !== null;
}
