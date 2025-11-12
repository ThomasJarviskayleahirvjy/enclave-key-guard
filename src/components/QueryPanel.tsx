import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Search, Lock, Unlock, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const QueryPanel = () => {
  const [queryAddress, setQueryAddress] = useState('');
  const [resultHandle, setResultHandle] = useState('');
  const { toast } = useToast();

  const handlePrivateQuery = async (listType: string) => {
    // TODO: Implement FHE query
    const mockHandle = '0x' + Math.random().toString(16).slice(2, 18);
    setResultHandle(mockHandle);
    toast({
      title: 'Private Query Complete',
      description: 'Result encrypted - only you can decrypt',
    });
  };

  const handlePublicQuery = async (listType: string) => {
    // TODO: Implement public query
    toast({
      title: 'Public Query Complete',
      description: 'Result visible to everyone',
    });
  };

  const handleMakePublic = async () => {
    toast({
      title: 'Result Made Public',
      description: 'Last result is now publicly visible',
    });
  };

  return (
    <div className="space-y-6">
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            <CardTitle>Query Address</CardTitle>
          </div>
          <CardDescription>
            Check if an address exists in whitelist or blacklist
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="private">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="private" className="gap-2">
                <Lock className="w-4 h-4" />
                Private
              </TabsTrigger>
              <TabsTrigger value="public" className="gap-2">
                <Unlock className="w-4 h-4" />
                Public
              </TabsTrigger>
            </TabsList>
            
            <div className="space-y-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="query-address">Address to Query</Label>
                <Input
                  id="query-address"
                  placeholder="0x..."
                  value={queryAddress}
                  onChange={(e) => setQueryAddress(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            <TabsContent value="private" className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => handlePrivateQuery('whitelist')} className="gap-2">
                  <Lock className="w-4 h-4" />
                  Check Whitelist
                </Button>
                <Button onClick={() => handlePrivateQuery('blacklist')} variant="secondary" className="gap-2">
                  <Lock className="w-4 h-4" />
                  Check Blacklist
                </Button>
              </div>
              {resultHandle && (
                <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-1">Result Handle:</p>
                  <p className="text-sm font-mono break-all">{resultHandle}</p>
                  <Badge variant="secondary" className="mt-2">
                    <Lock className="w-3 h-3 mr-1" />
                    Only you can decrypt
                  </Badge>
                </div>
              )}
            </TabsContent>

            <TabsContent value="public" className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => handlePublicQuery('whitelist')} variant="outline" className="gap-2">
                  <Unlock className="w-4 h-4" />
                  Check Whitelist
                </Button>
                <Button onClick={() => handlePublicQuery('blacklist')} variant="outline" className="gap-2">
                  <Unlock className="w-4 h-4" />
                  Check Blacklist
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Public queries are visible to all network participants
              </p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            <CardTitle>Last Result</CardTitle>
          </div>
          <CardDescription>
            View and manage your most recent query result
          </CardDescription>
        </CardHeader>
        <CardContent>
          {resultHandle ? (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                <p className="text-sm font-mono break-all">{resultHandle}</p>
              </div>
              <Button onClick={handleMakePublic} variant="secondary" className="w-full gap-2">
                <Unlock className="w-4 h-4" />
                Make Result Public
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent results available
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
