import { Shield } from 'lucide-react';
import { WalletButton } from './WalletButton';

export const Header = () => {
  return (
    <header className="border-b border-border/50 backdrop-blur-xl bg-background/50 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 glow-primary">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">
                EnclaveList Portal
              </h1>
              <p className="text-xs text-muted-foreground">
                FHE-Powered Address Management
              </p>
            </div>
          </div>
          <WalletButton />
        </div>
      </div>
    </header>
  );
};
