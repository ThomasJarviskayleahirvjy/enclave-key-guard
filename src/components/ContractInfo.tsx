import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info, Network, Key, Shield, Cpu, Copy, ExternalLink, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTRACT_ADDRESS, SEPOLIA_CHAIN_ID } from '@/config/contract';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export const ContractInfo = () => {
  const { toast } = useToast();
  const [copied, setCopied] = useState<string | null>(null);

  // Zama Sepolia Network Configuration
  const info = {
    version: 'PrivateListCheck/1.0.0-sepolia',
    network: 'Sepolia Testnet',
    chainId: SEPOLIA_CHAIN_ID,
    contractAddress: CONTRACT_ADDRESS,
    explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`,
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      toast({
        title: 'Copied!',
        description: `${label} copied to clipboard`,
      });
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      toast({
        title: 'Failed to copy',
        description: 'Please copy manually',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="glass-card border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-primary" />
          <CardTitle>Contract Information</CardTitle>
        </div>
        <CardDescription>
          Network configuration and contract details
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Version and Network */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              Version
            </div>
            <Badge variant="secondary" className="font-mono text-xs">
              v1.0.0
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

        {/* Contract Address */}
        <div className="space-y-2 pt-2 border-t border-border/50">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Key className="w-4 h-4" />
            Contract Address
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 p-2 rounded-lg bg-muted/50 border border-border/50">
              <p className="text-xs font-mono break-all">
                {info.contractAddress}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(info.contractAddress, 'Contract address')}
            >
              {copied === 'Contract address' ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.open(info.explorerUrl, '_blank')}
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Chain ID */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Cpu className="w-4 h-4" />
            Chain ID
          </div>
          <Badge variant="outline" className="font-mono">
            {info.chainId}
          </Badge>
        </div>

        {/* FHE Info Alert */}
        <Alert className="bg-primary/5 border-primary/20 mt-4">
          <Shield className="h-4 w-4" />
          <AlertDescription className="text-xs">
            <strong>FHE Powered:</strong> This contract uses Zama's fully homomorphic encryption
            to keep addresses encrypted at rest and during computation.
          </AlertDescription>
        </Alert>

        {/* Features */}
        <div className="space-y-2 pt-2 border-t border-border/50">
          <p className="text-sm font-medium">Features</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs">
              <Shield className="w-3 h-3 mr-1" />
              Encrypted Storage
            </Badge>
            <Badge variant="outline" className="text-xs">
              <Key className="w-3 h-3 mr-1" />
              Private Queries
            </Badge>
            <Badge variant="outline" className="text-xs">
              <Network className="w-3 h-3 mr-1" />
              ACL Control
            </Badge>
            <Badge variant="outline" className="text-xs">
              <Cpu className="w-3 h-3 mr-1" />
              FHE Operations
            </Badge>
          </div>
        </div>

        {/* Deployment Info */}
        <Alert className="bg-blue-500/5 border-blue-500/20">
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            <div className="space-y-1">
              <p><strong>Contract Type:</strong> PrivateListCheck</p>
              <p><strong>Compiler:</strong> Solidity 0.8.24</p>
              <p><strong>Library:</strong> @fhevm/solidity 0.8.0+</p>
            </div>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};
