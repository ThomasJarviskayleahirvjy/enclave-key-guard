import { useCallback, useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity, Clock, RefreshCw } from 'lucide-react';
import { usePublicClient } from 'wagmi';
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '@/config/contract';
import { Interface } from 'ethers';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

type ListType = 'whitelist' | 'blacklist' | 'all';

interface ContractEvent {
  id: string;
  type: 'EntryAdded' | 'EntryRemoved' | 'SetCleared' | 'MembershipChecked';
  listType: ListType;
  timestamp: Date;
  details: string;
  txHash: string;
}

const iface = new Interface(CONTRACT_ABI);
const HISTORY_RANGE = 4000n;
const LOG_CHUNK_SIZE = 900n; // keep below common RPC limits

export const EventLog = () => {
  const publicClient = usePublicClient();
  const [events, setEvents] = useState<ContractEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    if (!publicClient) {
      setError('Unable to connect to Sepolia RPC');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const latestBlock = await publicClient.getBlockNumber();
      const fromBlock = latestBlock > HISTORY_RANGE ? latestBlock - HISTORY_RANGE : 0n;

      const collectLogs = async () => {
        const aggregated: any[] = [];
        if (fromBlock > latestBlock) {
          return aggregated;
        }

        let cursor = fromBlock;
        while (cursor <= latestBlock) {
          const chunkEnd = cursor + LOG_CHUNK_SIZE > latestBlock ? latestBlock : cursor + LOG_CHUNK_SIZE;
          const chunk = await publicClient.getLogs({
            address: CONTRACT_ADDRESS as `0x${string}`,
            fromBlock: cursor,
            toBlock: chunkEnd,
          });
          aggregated.push(...chunk);
          if (chunkEnd === latestBlock) {
            break;
          }
          cursor = chunkEnd + 1n;
        }
        return aggregated;
      };

      const logs = await collectLogs();

      const blockCache = new Map<string, Date>();

      const parsedEvents: ContractEvent[] = [];

      for (const log of logs) {
        try {
          const parsed = iface.parseLog({
            topics: log.topics as string[],
            data: log.data,
          });

          const blockHash = log.blockHash;
          let timestamp = new Date();
          if (blockHash) {
            if (blockCache.has(blockHash)) {
              timestamp = blockCache.get(blockHash)!;
            } else {
              const block = await publicClient.getBlock({ blockHash });
              timestamp = new Date(Number(block.timestamp) * 1000);
              blockCache.set(blockHash, timestamp);
            }
          }

          parsedEvents.push({
            id: `${log.transactionHash}-${log.logIndex}`,
            type: parsed.name as ContractEvent['type'],
            listType: getListType(parsed),
            timestamp,
            txHash: log.transactionHash,
            details: formatDetails(parsed),
          });
        } catch (err) {
          console.warn('Failed to parse log', err);
        }
      }

      parsedEvents.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setEvents(parsedEvents.slice(0, 25));
    } catch (err) {
      console.error('Failed to fetch events:', err);
      setError(err instanceof Error ? err.message : 'Unable to fetch contract events');
    } finally {
      setLoading(false);
    }
  }, [publicClient]);

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 20000);
    return () => clearInterval(interval);
  }, [fetchEvents]);

  const getEventColor = useCallback((type: ContractEvent['type']) => {
    switch (type) {
      case 'EntryAdded':
        return 'bg-success/10 text-success border-success/20';
      case 'EntryRemoved':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'SetCleared':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'MembershipChecked':
        return 'bg-primary/10 text-primary border-primary/20';
    }
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString();
  };

  const latestStatus = useMemo(() => {
    if (loading) return 'Refreshing events...';
    if (events.length === 0) return 'No recent events';
    return `Last event: ${events[0].timestamp.toLocaleTimeString()}`;
  }, [loading, events]);

  return (
    <Card className="glass-card">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          <CardTitle>Event Log</CardTitle>
        </div>
        <CardDescription>
          Real-time contract events and activity monitoring
        </CardDescription>
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">{latestStatus}</p>
          <Button
            size="sm"
            variant="ghost"
            className="gap-2"
            onClick={fetchEvents}
            disabled={loading}
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert className="mb-3 bg-destructive/10 border-destructive/20">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-[200px]">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {events.length === 0 && (
                <p className="text-center text-sm text-muted-foreground">
                  No recent contract activity.
                </p>
              )}
              {events.map((event) => (
                <div
                  key={event.id}
                  className="p-4 rounded-lg border border-border/50 bg-muted/20 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className={getEventColor(event.type)}>
                      {event.type}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatTime(event.timestamp)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs capitalize">
                      {event.listType}
                    </Badge>
                    <p className="text-sm text-muted-foreground">{event.details}</p>
                  </div>
                  <p className="text-[11px] font-mono break-all text-muted-foreground">
                    Tx: {event.txHash.slice(0, 10)}...{event.txHash.slice(-8)}
                  </p>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

function getListType(parsed: ReturnType<typeof iface.parseLog>): ListType {
  if (parsed.name === 'SetCleared') {
    return parsed.args[0] ? 'whitelist' : 'blacklist';
  }

  if (parsed.name === 'MembershipChecked') {
    return parsed.args[1] ? 'whitelist' : 'blacklist';
  }

  if (parsed.args && typeof parsed.args[0] === 'boolean') {
    return parsed.args[0] ? 'whitelist' : 'blacklist';
  }

  return 'all';
}

function formatDetails(parsed: ReturnType<typeof iface.parseLog>): string {
  switch (parsed.name) {
    case 'EntryAdded':
      return `Entry #${parsed.args.index.toString()} added to ${parsed.args[0] ? 'whitelist' : 'blacklist'}`;
    case 'EntryRemoved':
      return `Entry #${parsed.args.index.toString()} removed from ${parsed.args[0] ? 'whitelist' : 'blacklist'}`;
    case 'SetCleared':
      return `${parsed.args[0] ? 'Whitelist' : 'Blacklist'} cleared`;
    case 'MembershipChecked':
      return `Query by ${parsed.args.user.slice(0, 6)}...${parsed.args.user.slice(-4)}`
        + ` scanned ${parsed.args.scannedCount.toString()} entries`;
    default:
      return 'Contract activity detected';
  }
}
