import { useAccount } from 'wagmi';
import { Header } from '@/components/Header';
import { OwnerPanel } from '@/components/OwnerPanel';
import { AddressManager } from '@/components/AddressManager';
import { ListOverview } from '@/components/ListOverview';
import { QueryPanel } from '@/components/QueryPanel';
import { EventLog } from '@/components/EventLog';
import { ContractInfo } from '@/components/ContractInfo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

const Index = () => {
  const { address, isConnected } = useAccount();

  // Mock owner address - TODO: Replace with contract data
  const contractOwner = '0x742d35Cc6634C0532925a3b844Bc9e7595f035Ce';
  const isOwner = address?.toLowerCase() === contractOwner.toLowerCase();

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {!isConnected ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <Alert className="max-w-md glass-card border-primary/20">
              <Info className="h-4 w-4" />
              <AlertDescription className="text-center">
                Connect your wallet to access the EnclaveList Portal and manage encrypted addresses
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <div className="space-y-8">
            {isOwner && (
              <OwnerPanel currentOwner={contractOwner} isOwner={isOwner} />
            )}

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-8">
                <AddressManager />
                <ListOverview />
              </div>
              <div className="space-y-8">
                <QueryPanel />
                <ContractInfo />
              </div>
            </div>

            <EventLog />
          </div>
        )}
      </main>

      <footer className="border-t border-border/50 mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>EnclaveList Portal - Powered by Zama FHE Technology</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
