import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Crown, Send, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePrivateListContract } from '@/hooks/usePrivateListContract';
import { isValidEthereumAddress } from '@/utils/fhe';

interface OwnerPanelProps {
  currentOwner: string;
  isOwner: boolean;
  isLoading?: boolean;
}

export const OwnerPanel = ({ currentOwner, isOwner, isLoading = false }: OwnerPanelProps) => {
  const [newOwner, setNewOwner] = useState('');
  const { toast } = useToast();
  const { transferOwnership, isLoading: contractLoading } = usePrivateListContract();

  const disabled = !isOwner || !newOwner.trim() || contractLoading;

  const handleTransferOwnership = async () => {
    if (!isOwner) {
      toast({
        title: 'Unauthorized',
        description: 'Only the contract owner can transfer ownership',
        variant: 'destructive',
      });
      return;
    }

    if (!isValidEthereumAddress(newOwner)) {
      toast({
        title: 'Invalid Address',
        description: 'Please enter a valid Ethereum address',
        variant: 'destructive',
      });
      return;
    }

    try {
      const result = await transferOwnership(newOwner);
      toast({
        title: 'Ownership Transferred',
        description: (
          <div className="space-y-1">
            <div>New owner: {newOwner.slice(0, 6)}...{newOwner.slice(-4)}</div>
            <div className="text-xs font-mono break-all">
              Tx: {result.txHash.slice(0, 10)}...{result.txHash.slice(-8)}
            </div>
          </div>
        ),
      });
      setNewOwner('');
    } catch (error) {
      toast({
        title: 'Transfer Failed',
        description: error instanceof Error ? error.message : 'Unable to transfer ownership',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="glass-card border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-primary" />
          <CardTitle>Owner Management</CardTitle>
        </div>
        <CardDescription>
          Current Owner:{' '}
          {isLoading ? 'Loading...' : `${currentOwner.slice(0, 6)}...${currentOwner.slice(-4)}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isOwner && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="w-4 h-4" />
            Connected wallet is not the contract owner. Management actions are disabled.
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="newOwner">Transfer Ownership</Label>
          <div className="flex gap-2">
            <Input
              id="newOwner"
              placeholder="0x..."
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
              className="font-mono"
              disabled={!isOwner || contractLoading}
            />
            <Button
              onClick={handleTransferOwnership}
              className="gap-2"
              disabled={disabled}
            >
              <Send className="w-4 h-4" />
              {contractLoading ? 'Processing...' : 'Transfer'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
