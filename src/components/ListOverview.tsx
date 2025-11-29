import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { List, Trash2, RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePrivateListContract, type ListStats } from '@/hooks/usePrivateListContract';

interface ListOverviewProps {
  isOwner: boolean;
}

export const ListOverview = ({ isOwner }: ListOverviewProps) => {
  const { toast } = useToast();
  const { getListStats, clearWhitelist, clearBlacklist, isLoading } = usePrivateListContract();
  const [stats, setStats] = useState<ListStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getListStats();
      setStats(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch list stats';
      setError(message);
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleClearList = async (listType: 'whitelist' | 'blacklist') => {
    if (!isOwner) {
      toast({
        title: 'Action not allowed',
        description: 'Only the contract owner can clear lists',
        variant: 'destructive',
      });
      return;
    }

    if (!window.confirm(`Are you sure you want to clear the entire ${listType}? This action cannot be undone.`)) {
      return;
    }

    try {
      const result = listType === 'whitelist'
        ? await clearWhitelist()
        : await clearBlacklist();

      if (result.success) {
        toast({
          title: 'List Cleared',
          description: (
            <div className="space-y-1">
              <div>All entries removed from {listType}</div>
              <div className="text-xs font-mono break-all">
                Tx: {result.txHash.slice(0, 10)}...{result.txHash.slice(-8)}
              </div>
            </div>
          ),
        });

        // Refresh stats
        await fetchStats();
      }
    } catch (err) {
      toast({
        title: 'Failed to Clear List',
        description: err instanceof Error ? err.message : 'An error occurred',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <Card key={i} className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="bg-destructive/10 border-destructive/20">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={fetchStats}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">List Overview</h3>
        <Button
          size="sm"
          variant="outline"
          onClick={fetchStats}
          disabled={loading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Whitelist Card */}
        <Card className="glass-card border-success/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <List className="w-5 h-5 text-success" />
                <CardTitle>Whitelist</CardTitle>
              </div>
              <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                {stats.whitelistActive} active
              </Badge>
            </div>
            <CardDescription>
              Total entries: {stats.whitelistTotal}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-muted/30">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.whitelistTotal}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-success">{stats.whitelistActive}</p>
              </div>
            </div>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleClearList('whitelist')}
              className="w-full justify-start gap-2"
              disabled={isLoading || stats.whitelistTotal === 0 || !isOwner}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Clear All Entries
                </>
              )}
            </Button>

            {stats.whitelistTotal === 0 && (
              <Alert className="bg-muted/30 border-border/50">
                <AlertDescription className="text-xs text-center">
                  No entries in whitelist
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Blacklist Card */}
        <Card className="glass-card border-destructive/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <List className="w-5 h-5 text-destructive" />
                <CardTitle>Blacklist</CardTitle>
              </div>
              <Badge variant="secondary" className="bg-destructive/10 text-destructive border-destructive/20">
                {stats.blacklistActive} active
              </Badge>
            </div>
            <CardDescription>
              Total entries: {stats.blacklistTotal}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-muted/30">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.blacklistTotal}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-destructive">{stats.blacklistActive}</p>
              </div>
            </div>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleClearList('blacklist')}
              className="w-full justify-start gap-2"
              disabled={isLoading || stats.blacklistTotal === 0 || !isOwner}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Clear All Entries
                </>
              )}
            </Button>

            {stats.blacklistTotal === 0 && (
              <Alert className="bg-muted/30 border-border/50">
                <AlertDescription className="text-xs text-center">
                  No entries in blacklist
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
