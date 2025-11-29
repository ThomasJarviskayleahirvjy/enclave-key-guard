import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Shield, Loader2, Check, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePrivateListContract } from '@/hooks/usePrivateListContract';
import { isValidEthereumAddress } from '@/utils/fhe';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AddressManagerProps {
  isOwner: boolean;
}

export const AddressManager = ({ isOwner }: AddressManagerProps) => {
  const [address, setAddress] = useState('');
  const [activeTab, setActiveTab] = useState<'whitelist' | 'blacklist'>('whitelist');
  const { toast } = useToast();
  const { addToWhitelist, addToBlacklist, isLoading } = usePrivateListContract();

  const handleAddToList = async (listType: 'whitelist' | 'blacklist') => {
    if (!isOwner) {
      toast({
        title: 'Action not allowed',
        description: 'Only the contract owner can manage the lists',
        variant: 'destructive',
      });
      return;
    }

    // Validate address
    if (!address.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter an address',
        variant: 'destructive',
      });
      return;
    }

    if (!isValidEthereumAddress(address)) {
      toast({
        title: 'Invalid Address',
        description: 'Please enter a valid Ethereum address (0x...)',
        variant: 'destructive',
      });
      return;
    }

    try {
      toast({
        title: 'Processing...',
        description: 'Encrypting address with FHE...',
      });

      const result = listType === 'whitelist'
        ? await addToWhitelist(address)
        : await addToBlacklist(address);

      if (result.success) {
        toast({
          title: 'Success!',
          description: (
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Address added to {listType}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                Index: {result.index}
              </div>
              <div className="text-xs text-muted-foreground font-mono break-all">
                Tx: {result.txHash.slice(0, 10)}...{result.txHash.slice(-8)}
              </div>
            </div>
          ),
        });

        setAddress('');
      }
    } catch (error) {
      console.error('Failed to add address:', error);
      toast({
        title: 'Transaction Failed',
        description: error instanceof Error ? error.message : 'Failed to add address to list',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <CardTitle>Address Management</CardTitle>
        </div>
        <CardDescription>
          Add encrypted addresses to whitelist or blacklist using FHE
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Alert className="mb-4 bg-primary/5 border-primary/20">
          <Shield className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Addresses are encrypted using FHE before being stored on-chain.
            No plaintext addresses are ever exposed.
          </AlertDescription>
        </Alert>

        {!isOwner && (
          <Alert className="mb-4 bg-amber-500/10 border-amber-500/20">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              You are connected with a non-owner wallet. List management actions are disabled.
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'whitelist' | 'blacklist')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="whitelist">Whitelist</TabsTrigger>
            <TabsTrigger value="blacklist">Blacklist</TabsTrigger>
          </TabsList>

          <TabsContent value="whitelist" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address-wl">Ethereum Address</Label>
              <Input
                id="address-wl"
                placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f035Ce"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="font-mono"
                disabled={isLoading || !isOwner}
              />
              <p className="text-xs text-muted-foreground">
                This address will be encrypted and added to the whitelist
              </p>
            </div>

            <Button
              onClick={() => handleAddToList('whitelist')}
              className="w-full gap-2"
              disabled={isLoading || !address.trim() || !isOwner}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add to Whitelist
                </>
              )}
            </Button>
          </TabsContent>

          <TabsContent value="blacklist" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address-bl">Ethereum Address</Label>
              <Input
                id="address-bl"
                placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f035Ce"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="font-mono"
                disabled={isLoading || !isOwner}
              />
              <p className="text-xs text-muted-foreground">
                This address will be encrypted and added to the blacklist
              </p>
            </div>

            <Button
              onClick={() => handleAddToList('blacklist')}
              variant="destructive"
              className="w-full gap-2"
              disabled={isLoading || !address.trim() || !isOwner}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add to Blacklist
                </>
              )}
            </Button>
          </TabsContent>
        </Tabs>

        {isLoading && (
          <Alert className="mt-4 bg-blue-500/10 border-blue-500/20">
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertDescription className="text-sm">
              Encrypting with FHE and submitting transaction...
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};
