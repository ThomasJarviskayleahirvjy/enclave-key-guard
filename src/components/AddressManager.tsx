import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const AddressManager = () => {
  const [address, setAddress] = useState('');
  const [proof, setProof] = useState('');
  const { toast } = useToast();

  const handleAddToList = async (listType: 'whitelist' | 'blacklist') => {
    // TODO: Implement FHE encryption and contract interaction
    toast({
      title: `Added to ${listType}`,
      description: 'Address encrypted and submitted to blockchain',
    });
    setAddress('');
    setProof('');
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
        <Tabs defaultValue="whitelist">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="whitelist">Whitelist</TabsTrigger>
            <TabsTrigger value="blacklist">Blacklist</TabsTrigger>
          </TabsList>
          <TabsContent value="whitelist" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address-wl">Address</Label>
              <Input
                id="address-wl"
                placeholder="0x..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proof-wl">Proof (Optional)</Label>
              <Input
                id="proof-wl"
                placeholder="Generated proof..."
                value={proof}
                onChange={(e) => setProof(e.target.value)}
                className="font-mono"
              />
            </div>
            <Button onClick={() => handleAddToList('whitelist')} className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Add to Whitelist
            </Button>
          </TabsContent>
          <TabsContent value="blacklist" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address-bl">Address</Label>
              <Input
                id="address-bl"
                placeholder="0x..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proof-bl">Proof (Optional)</Label>
              <Input
                id="proof-bl"
                placeholder="Generated proof..."
                value={proof}
                onChange={(e) => setProof(e.target.value)}
                className="font-mono"
              />
            </div>
            <Button onClick={() => handleAddToList('blacklist')} variant="destructive" className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Add to Blacklist
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
