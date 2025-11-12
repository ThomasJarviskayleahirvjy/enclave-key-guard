import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info, Network, Key, Shield, Cpu } from 'lucide-react';

export const ContractInfo = () => {
  // Mock data - TODO: Replace with actual contract data
  const info = {
    version: '1.0.0',
    network: 'Sepolia Testnet',
    kmsVerifier: '0x1234...5678',
    aclAddress: '0x8765...4321',
    coprocessor: '0xabcd...ef00',
  };

  return (
    <Card className="glass-card border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-primary" />
          <CardTitle>Contract Information</CardTitle>
        </div>
        <CardDescription>
          Network configuration and contract dependencies
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              Version
            </div>
            <Badge variant="secondary" className="font-mono">
              {info.version}
            </Badge>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Network className="w-4 h-4" />
              Network
            </div>
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
              {info.network}
            </Badge>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-border/50">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Key className="w-4 h-4" />
              KMS Verifier
            </div>
            <p className="text-sm font-mono text-foreground">{info.kmsVerifier}</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              ACL Address
            </div>
            <p className="text-sm font-mono text-foreground">{info.aclAddress}</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Cpu className="w-4 h-4" />
              Coprocessor
            </div>
            <p className="text-sm font-mono text-foreground">{info.coprocessor}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
