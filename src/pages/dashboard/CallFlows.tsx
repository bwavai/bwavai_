import { useState, useEffect } from 'react';
import { Node, Edge } from '@xyflow/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import {
  GitBranch,
  Plus,
  Phone,
  ArrowRight,
  Play,
  Edit2,
  Trash2,
  Loader2,
  PhoneCall,
  MessageSquare,
  Users,
  X,
  ArrowRightLeft,
  Voicemail,
  Music,
  Clock,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FlowEditor } from '@/components/callflow/FlowEditor';

interface CallFlow {
  id: string;
  name: string;
  description: string | null;
  flow_type: string;
  nodes: unknown;
  is_active: boolean;
  calls_handled: number;
  created_at: string;
}

const mockFlows: CallFlow[] = [
  { id: '1', name: 'Main Support Line', description: 'Primary IVR', flow_type: 'ivr', nodes: null, is_active: true, calls_handled: 1250, created_at: new Date().toISOString() },
];

interface StoredNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label: string;
    nodeType: string;
    color: string;
    config: Record<string, unknown>;
  };
}

interface StoredEdge {
  id: string;
  source: string;
  target: string;
}

const flowTypes = [
  { value: 'ivr', label: 'IVR System', icon: Phone },
  { value: 'support', label: 'Customer Support', icon: MessageSquare },
  { value: 'sales', label: 'Sales Automation', icon: Users },
  { value: 'routing', label: 'Call Routing', icon: ArrowRight },
];

const nodeColors: Record<string, string> = {
  greeting: 'hsl(var(--primary))',
  menu: 'hsl(var(--chart-2))',
  transfer: 'hsl(var(--chart-3))',
  voicemail: 'hsl(var(--chart-4))',
  message: 'hsl(var(--chart-5))',
  hold: 'hsl(var(--muted-foreground))',
};

const nodeIcons: Record<string, typeof Phone> = {
  greeting: Phone,
  menu: MessageSquare,
  transfer: ArrowRightLeft,
  voicemail: Voicemail,
  message: Music,
  hold: Clock,
};

export default function CallFlows() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [flows, setFlows] = useState<CallFlow[]>(() => {
    const saved = localStorage.getItem('bw_call_flows');
    return saved ? JSON.parse(saved) : mockFlows;
  });
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFlow, setEditingFlow] = useState<CallFlow | null>(null);
  const [saving, setSaving] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('bw_call_flows', JSON.stringify(flows));
  }, [flows]);

  // Form state
  const [flowName, setFlowName] = useState('');
  const [flowDesc, setFlowDesc] = useState('');
  const [flowType, setFlowType] = useState('ivr');

  useEffect(() => {
    if (user) {
      // Fetch from Firestore
    }
  }, [user]);

  const getFlowTypeInfo = (type: string) => flowTypes.find((t) => t.value === type);

  async function createFlow() {
    if (!flowName.trim()) {
      toast({ title: 'Please enter a flow name', variant: 'destructive' });
      return;
    }

    setCreating(true);
    // Simulate creation
    const newFlow: CallFlow = {
      id: Math.random().toString(),
      name: flowName.trim(),
      description: flowDesc.trim() || null,
      flow_type: flowType,
      nodes: { nodes: [], edges: [] },
      is_active: false,
      calls_handled: 0,
      created_at: new Date().toISOString(),
    };
    setFlows([newFlow, ...flows]);
    setCreating(false);
    setDialogOpen(false);
    toast({ title: 'Call flow created successfully!' });
  }

  async function saveFlowNodes(nodes: Node[], edges: Edge[]) {
    if (!editingFlow) return;
    setSaving(true);

    // Actually update the flows state
    const updatedFlow = {
      ...editingFlow,
      nodes: { nodes, edges }
    };

    setFlows(prev => prev.map(f => f.id === editingFlow.id ? updatedFlow : f));
    setEditingFlow(updatedFlow);

    setTimeout(() => {
      setSaving(false);
    }, 800);
  }

  async function toggleFlowActive(flow: CallFlow) {
    setFlows(flows.map((f) => (f.id === flow.id ? { ...f, is_active: !f.is_active } : f)));
    toast({ title: flow.is_active ? 'Flow deactivated' : 'Flow activated' });
  }

  async function deleteFlow(id: string) {
    setFlows(flows.filter((f) => f.id !== id));
    toast({ title: 'Call flow deleted' });
  }

  // Convert stored nodes to React Flow format
  const convertToReactFlowNodes = (storedData: unknown): { nodes: Node[]; edges: Edge[] } => {
    if (!storedData || typeof storedData !== 'object') {
      return { nodes: [], edges: [] };
    }

    const data = storedData as { nodes?: StoredNode[]; edges?: StoredEdge[] };

    const nodes: Node[] = (data.nodes || []).map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: {
        label: n.data.label,
        nodeType: n.data.nodeType,
        icon: nodeIcons[n.data.nodeType] || Phone,
        color: n.data.color,
        config: n.data.config,
      },
    }));

    const edges: Edge[] = (data.edges || []).map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: 'smoothstep',
      animated: true,
      style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 },
    }));

    return { nodes, edges };
  };

  // Editor view
  if (editingFlow) {
    const { nodes: initialNodes, edges: initialEdges } = convertToReactFlowNodes(editingFlow.nodes);

    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setEditingFlow(null)}>
              <X className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{editingFlow.name}</h1>
              <p className="text-muted-foreground text-sm">{editingFlow.description || 'No description'}</p>
            </div>
          </div>
          <Badge variant={editingFlow.is_active ? 'default' : 'secondary'}>
            {editingFlow.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-5 w-5" />
              Flow Editor
            </CardTitle>
            <CardDescription>
              Drag nodes from the toolbar, connect them, and configure each step
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <FlowEditor
              initialNodes={initialNodes}
              initialEdges={initialEdges}
              onSave={saveFlowNodes}
            />
          </CardContent>
        </Card>

        {saving && (
          <div className="fixed inset-0 bg-background/50 flex items-center justify-center z-50">
            <div className="flex items-center gap-2 bg-background p-4 rounded-lg shadow-lg">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Saving...</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Call Flows</h1>
          <p className="text-muted-foreground mt-1">
            Design and manage your IVR and call routing systems
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Call Flow
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Call Flow</DialogTitle>
              <DialogDescription>
                Set up a new automated call flow for your system
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Flow Name</Label>
                <Input
                  placeholder="e.g., Main Support Line"
                  value={flowName}
                  onChange={(e) => setFlowName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Textarea
                  placeholder="Brief description of the call flow"
                  value={flowDesc}
                  onChange={(e) => setFlowDesc(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Flow Type</Label>
                <Select value={flowType} onValueChange={setFlowType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {flowTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="h-4 w-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={createFlow} className="w-full" disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Call Flow'
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <GitBranch className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{flows.length}</p>
                <p className="text-sm text-muted-foreground">Total Flows</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center">
                <Play className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{flows.filter((f) => f.is_active).length}</p>
                <p className="text-sm text-muted-foreground">Active Flows</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-chart-2/10 flex items-center justify-center">
                <PhoneCall className="h-6 w-6 text-chart-2" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {flows.reduce((acc, f) => acc + f.calls_handled, 0).toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Calls Handled</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Flows Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : flows.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <GitBranch className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No call flows yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first call flow to automate your customer interactions
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Call Flow
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flows.map((flow) => {
            const typeInfo = getFlowTypeInfo(flow.flow_type);
            const Icon = typeInfo?.icon || GitBranch;
            const nodeData = flow.nodes as { nodes?: StoredNode[] } | null;
            const nodeCount = nodeData?.nodes?.length || 0;

            return (
              <Card
                key={flow.id}
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-soft ${flow.is_active ? 'ring-2 ring-success/50' : ''
                  }`}
              >
                {flow.is_active && (
                  <div className="absolute top-0 right-0 bg-success text-success-foreground text-xs px-2 py-1 rounded-bl-lg">
                    Active
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <Switch
                      checked={flow.is_active}
                      onCheckedChange={() => toggleFlowActive(flow)}
                    />
                  </div>
                  <CardTitle className="text-lg mt-3">{flow.name}</CardTitle>
                  {flow.description && (
                    <CardDescription>{flow.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <Badge variant="secondary">{typeInfo?.label}</Badge>
                    <span className="flex items-center gap-1">
                      <GitBranch className="h-3 w-3" />
                      {nodeCount} nodes
                    </span>
                    <span className="flex items-center gap-1">
                      <PhoneCall className="h-3 w-3" />
                      {flow.calls_handled.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setEditingFlow(flow)}
                    >
                      <Edit2 className="h-4 w-4 mr-1" />
                      Edit Flow
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => deleteFlow(flow.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
