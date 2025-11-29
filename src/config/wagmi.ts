import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

const walletConnectProjectId =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || '00000000000000000000000000000000';

export const config = getDefaultConfig({
  appName: import.meta.env.VITE_APP_NAME || 'EnclaveList Portal',
  projectId: walletConnectProjectId,
  chains: [sepolia],
  ssr: false,
});
