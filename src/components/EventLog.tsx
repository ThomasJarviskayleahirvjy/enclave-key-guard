import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity, Clock } from 'lucide-react';

interface Event {
  id: string;
  type: 'EntryAdded' | 'EntryRemoved' | 'SetCleared' | 'MembershipChecked';
  listType: 'whitelist' | 'blacklist';
  timestamp: Date;
  details: string;
}

export const EventLog = () => {
  // Mock data - TODO: Replace with contract events
  const events: Event[] = [
    {
      id: '1',
      type: 'EntryAdded',
      listType: 'whitelist',
      timestamp: new Date(),
      details: 'Address added with index #12',
    },
    {
      id: '2',
      type: 'MembershipChecked',
      listType: 'blacklist',
      timestamp: new Date(Date.now() - 300000),
      details: 'Query performed by 0x742d...35ce',
    },
    {
      id: '3',
      type: 'EntryRemoved',
      listType: 'whitelist',
      timestamp: new Date(Date.now() - 600000),
      details: 'Removed entry at index #8',
    },
  ];

  const getEventColor = (type: Event['type']) => {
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
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString();
  };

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
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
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
                  <Badge variant="outline" className="text-xs">
                    {event.listType}
                  </Badge>
                  <p className="text-sm text-muted-foreground">{event.details}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
