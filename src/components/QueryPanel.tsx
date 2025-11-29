import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search, Lock, Unlock, Eye, Loader2, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePrivateListContract } from '@/hooks/usePrivateListContract';
import { isValidEthereumAddress, publicDecrypt, userDecrypt } from '@/utils/fhe';
import { CONTRACT_ADDRESS } from '@/config/contract';

export const QueryPanel = () => {
  const [queryAddress, setQueryAddress] = useState('');
  const [resultHandle, setResultHandle] = useState('');
  const [lastQueryType, setLastQueryType] = useState<'whitelist' | 'blacklist' | ''>('');
  const [queryOutcome, setQueryOutcome] = useState<null | {
    decrypted: boolean | null;
    isPublic: boolean;
    txHash: string;
  }>(null);
  const [decrypting, setDecrypting] = useState(false);
  const { toast } = useToast();
  const { checkWhitelist, checkBlacklist, isLoading } = usePrivateListContract();

  const handlePrivateQuery = async (listType: 'whitelist' | 'blacklist') => {
    if (!queryAddress.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter an address to query',
        variant: 'destructive',
      });
      return;
    }

    if (!isValidEthereumAddress(queryAddress)) {
      toast({
        title: 'Invalid Address',
        description: 'Please enter a valid Ethereum address',
        variant: 'destructive',
      });
      return;
    }

    try {
      toast({
        title: 'Processing Query...',
        description: 'Encrypting and checking address...',
      });

      const result = listType === 'whitelist'
        ? await checkWhitelist(queryAddress, false)
        : await checkBlacklist(queryAddress, false);

      if (result.success) {
        setResultHandle(result.resultHandle);
        setLastQueryType(listType);
        setQueryOutcome({ decrypted: null, isPublic: result.isPublic, txHash: result.txHash });

        toast({
          title: 'Query Complete',
          description: (
            <div className="space-y-1">
              <div>Result encrypted - only you can decrypt</div>
              <div className="text-xs font-mono break-all">
                Handle: {result.resultHandle.slice(0, 10)}...{result.resultHandle.slice(-8)}
              </div>
              </div>
          ),
        });

        await decryptResultHandle(result.resultHandle, result.isPublic, result.txHash);
      }
    } catch (error) {
      console.error('Query failed:', error);
      toast({
        title: 'Query Failed',
        description: error instanceof Error ? error.message : 'Failed to query address',
        variant: 'destructive',
      });
    }
  };

  const handlePublicQuery = async (listType: 'whitelist' | 'blacklist') => {
    if (!queryAddress.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter an address to query',
        variant: 'destructive',
      });
      return;
    }

    if (!isValidEthereumAddress(queryAddress)) {
      toast({
        title: 'Invalid Address',
        description: 'Please enter a valid Ethereum address',
        variant: 'destructive',
      });
      return;
    }

    try {
      toast({
        title: 'Processing Public Query...',
        description: 'Result will be publicly decryptable',
      });

      const result = listType === 'whitelist'
        ? await checkWhitelist(queryAddress, true)
        : await checkBlacklist(queryAddress, true);

      if (result.success) {
        setResultHandle(result.resultHandle);
        setLastQueryType(listType);
        setQueryOutcome({ decrypted: null, isPublic: result.isPublic, txHash: result.txHash });

        toast({
          title: 'Public Query Complete',
          description: (
            <div className="space-y-1">
              <div>Result is publicly decryptable</div>
              <div className="text-xs font-mono break-all">
                Handle: {result.resultHandle.slice(0, 10)}...{result.resultHandle.slice(-8)}
              </div>
              </div>
          ),
        });

        await decryptResultHandle(result.resultHandle, result.isPublic, result.txHash);
      }
    } catch (error) {
      console.error('Public query failed:', error);
      toast({
        title: 'Query Failed',
        description: error instanceof Error ? error.message : 'Failed to query address',
        variant: 'destructive',
      });
    }
  };

  const decryptResultHandle = async (handle: string, isPublicResult: boolean, txHash: string) => {
    setDecrypting(true);
    try {
      let decrypted: bigint;
      if (isPublicResult) {
        const [value] = await publicDecrypt([handle]);
        decrypted = value;
      } else {
        decrypted = await userDecrypt(CONTRACT_ADDRESS, handle);
      }

      const booleanValue = decrypted !== 0n;
      setQueryOutcome({
        decrypted: booleanValue,
        isPublic: isPublicResult,
        txHash,
      });

      toast({
        title: 'Result Decrypted',
        description: booleanValue
          ? 'Address IS present in the list'
          : 'Address is NOT present in the list',
      });
    } catch (error) {
      console.error('Decrypt failed:', error);
      toast({
        title: 'Decryption Failed',
        description: error instanceof Error ? error.message : 'Unable to decrypt FHE result',
        variant: 'destructive',
      });
      setQueryOutcome({
        decrypted: null,
        isPublic: isPublicResult,
        txHash,
      });
    } finally {
      setDecrypting(false);
    }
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
            Check if an address exists in whitelist or blacklist using FHE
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
                  placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f035Ce"
                  value={queryAddress}
                  onChange={(e) => setQueryAddress(e.target.value)}
                  className="font-mono"
                  disabled={isLoading}
                />
                <p className="text-xs text-muted-foreground">
                  Address will be encrypted before checking
                </p>
              </div>
            </div>

            <TabsContent value="private" className="space-y-2">
              <Alert className="mb-4 bg-primary/5 border-primary/20">
                <Lock className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  Private query: Result is encrypted and only you can decrypt it
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => handlePrivateQuery('whitelist')}
                  className="gap-2"
                  disabled={isLoading || !queryAddress.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Check Whitelist
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => handlePrivateQuery('blacklist')}
                  variant="secondary"
                  className="gap-2"
                  disabled={isLoading || !queryAddress.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Check Blacklist
                    </>
                  )}
                </Button>
              </div>

              {resultHandle && lastQueryType && (
                <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-muted-foreground">Last Query Result:</p>
                    <Badge variant="secondary" className="text-xs">
                      {lastQueryType}
                    </Badge>
                  </div>
                  <p className="text-sm font-mono break-all mb-2">{resultHandle}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="gap-1">
                      {queryOutcome?.isPublic ? (
                        <>
                          <Unlock className="w-3 h-3" />
                          Public result
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" />
                          Only you can decrypt
                        </>
                      )}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="gap-2"
                      disabled={decrypting || !queryOutcome}
                      onClick={() =>
                        queryOutcome &&
                        decryptResultHandle(
                          resultHandle,
                          queryOutcome.isPublic,
                          queryOutcome.txHash
                        )
                      }
                    >
                      <RefreshCw className={`w-3 h-3 ${decrypting ? 'animate-spin' : ''}`} />
                      Decrypt again
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="public" className="space-y-2">
              <Alert className="mb-4 bg-amber-500/10 border-amber-500/20">
                <Unlock className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  Public query: Result will be decryptable by anyone
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => handlePublicQuery('whitelist')}
                  variant="outline"
                  className="gap-2"
                  disabled={isLoading || !queryAddress.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" />
                      Check Whitelist
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => handlePublicQuery('blacklist')}
                  variant="outline"
                  className="gap-2"
                  disabled={isLoading || !queryAddress.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" />
                      Check Blacklist
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
          </Tabs>

          {(isLoading || decrypting) && (
            <Alert className="mt-4 bg-blue-500/10 border-blue-500/20">
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertDescription className="text-sm">
                {decrypting
                  ? 'Decrypting the encrypted result...'
                  : 'Encrypting and checking address on-chain...'}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            <CardTitle>Query Result</CardTitle>
          </div>
          <CardDescription>
            Your most recent query result (encrypted handle)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {resultHandle && lastQueryType ? (
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-muted/50 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">Query Type:</span>
                  <Badge variant="secondary">{lastQueryType}</Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Result Handle:</p>
                  <p className="text-sm font-mono break-all">{resultHandle}</p>
                </div>
                {queryOutcome && (
                  <div className="mt-3 space-y-1">
                    <p className="text-xs text-muted-foreground">Decryption Result:</p>
                    {queryOutcome.decrypted === null ? (
                      <p className="text-sm text-muted-foreground">
                        Result handle stored. Click "Decrypt again" to retrieve the plaintext result.
                      </p>
                    ) : (
                      <div className="flex items-center gap-2 text-sm">
                        {queryOutcome.decrypted ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-success" />
                            Address IS in the {lastQueryType}
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-destructive" />
                            Address NOT found in the {lastQueryType}
                          </>
                        )}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground font-mono break-all">
                      Tx: {queryOutcome.txHash.slice(0, 10)}...{queryOutcome.txHash.slice(-8)}
                    </p>
                  </div>
                )}
              </div>

              <Alert className="bg-blue-500/5 border-blue-500/20">
                <Eye className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  To decrypt this result, you need to use the Gateway decryption mechanism
                  or make it publicly decryptable.
                </AlertDescription>
              </Alert>
            </div>
          ) : (
            <div className="text-center py-8">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No query results yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Perform a query to see encrypted results here
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
