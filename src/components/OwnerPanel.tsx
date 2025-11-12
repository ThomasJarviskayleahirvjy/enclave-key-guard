import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Crown, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface OwnerPanelProps {
  currentOwner: string;
  isOwner: boolean;
}

export const OwnerPanel = ({ currentOwner, isOwner }: OwnerPanelProps) => {
  const [newOwner, setNewOwner] = useState('');
  const { toast } = useToast();

  const handleTransferOwnership = async () => {
    // TODO: Implement contract interaction
    toast({
      title: 'Transfer Initiated',
      description: `Ownership transfer to ${newOwner.slice(0, 6)}...${newOwner.slice(-4)}`,
    });
  };

  if (!isOwner) return null;

  return (
    <Card className="glass-card border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-primary" />
          <CardTitle>Owner Management</CardTitle>
        </div>
        <CardDescription>
          Current Owner: {currentOwner.slice(0, 6)}...{currentOwner.slice(-4)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="newOwner">Transfer Ownership</Label>
          <div className="flex gap-2">
            <Input
              id="newOwner"
              placeholder="0x..."
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
              className="font-mono"
            />
            <Button onClick={handleTransferOwnership} className="gap-2">
              <Send className="w-4 h-4" />
              Transfer
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
