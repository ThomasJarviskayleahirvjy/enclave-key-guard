import { useAccount } from 'wagmi';
import { useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { OwnerPanel } from '@/components/OwnerPanel';
import { AddressManager } from '@/components/AddressManager';
import { ListOverview } from '@/components/ListOverview';
import { QueryPanel } from '@/components/QueryPanel';
import { EventLog } from '@/components/EventLog';
import { ContractInfo } from '@/components/ContractInfo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { usePrivateListContract } from '@/hooks/usePrivateListContract';

const Index = () => {
  const { address, isConnected } = useAccount();
  const { getOwner } = usePrivateListContract();
  const [contractOwner, setContractOwner] = useState<string | null>(null);
  const [ownerLoading, setOwnerLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadOwner = async () => {
      try {
        setOwnerLoading(true);
        const ownerAddress = await getOwner();
        if (!cancelled) {
          setContractOwner(ownerAddress);
        }
      } catch (error) {
        console.error('Failed to load contract owner:', error);
      } finally {
        if (!cancelled) {
          setOwnerLoading(false);
        }
      }
    };

    loadOwner();

    return () => {
      cancelled = true;
    };
  }, [getOwner]);

  const isOwner =
    !!contractOwner && !!address && address.toLowerCase() === contractOwner.toLowerCase();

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
            {contractOwner && (
              <OwnerPanel
                currentOwner={contractOwner}
                isOwner={isOwner}
                isLoading={ownerLoading}
              />
            )}

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-8">
                <AddressManager isOwner={isOwner} />
                <ListOverview isOwner={isOwner} />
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
