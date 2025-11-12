import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { List, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const ListOverview = () => {
  const { toast } = useToast();

  // Mock data - TODO: Replace with contract data
  const stats = {
    whitelistLength: 12,
    blacklistLength: 5,
    whitelistActive: 10,
    blacklistActive: 4,
  };

  const handleRemoveEntry = async (listType: string, index: number) => {
    toast({
      title: 'Entry Removed',
      description: `Removed entry #${index} from ${listType}`,
    });
  };

  const handleClearList = async (listType: string) => {
    toast({
      title: 'List Cleared',
      description: `All entries removed from ${listType}`,
      variant: 'destructive',
    });
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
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
            Total entries: {stats.whitelistLength}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleRemoveEntry('whitelist', 0)}
            className="w-full justify-start gap-2"
          >
            <X className="w-4 h-4" />
            Remove by Index
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleClearList('whitelist')}
            className="w-full justify-start gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </Button>
        </CardContent>
      </Card>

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
            Total entries: {stats.blacklistLength}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleRemoveEntry('blacklist', 0)}
            className="w-full justify-start gap-2"
          >
            <X className="w-4 h-4" />
            Remove by Index
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleClearList('blacklist')}
            className="w-full justify-start gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
