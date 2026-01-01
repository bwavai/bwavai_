import { useCallback, useState } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  BackgroundVariant,
  Panel,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Phone,
  MessageSquare,
  ArrowRightLeft,
  Voicemail,
  Music,
  Clock,
  Save,
  Play,
  Plus,
} from 'lucide-react';
import { FlowNode } from './FlowNode';
import { NodeConfigPanel } from './NodeConfigPanel';
import { useToast } from '@/hooks/use-toast';

const nodeTypes = {
  flowNode: FlowNode,
};

interface FlowEditorProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onSave?: (nodes: Node[], edges: Edge[]) => void;
  readonly?: boolean;
}

const nodeTemplates = [
  { type: 'greeting', label: 'Greeting', icon: Phone, color: 'hsl(var(--primary))' },
  { type: 'menu', label: 'Menu', icon: MessageSquare, color: 'hsl(var(--chart-2))' },
  { type: 'transfer', label: 'Transfer', icon: ArrowRightLeft, color: 'hsl(var(--chart-3))' },
  { type: 'voicemail', label: 'Voicemail', icon: Voicemail, color: 'hsl(var(--chart-4))' },
  { type: 'message', label: 'Message', icon: Music, color: 'hsl(var(--chart-5))' },
  { type: 'hold', label: 'Hold', icon: Clock, color: 'hsl(var(--muted-foreground))' },
];

export function FlowEditor({ initialNodes = [], initialEdges = [], onSave, readonly = false }: FlowEditorProps) {
  const { toast } = useToast();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationText, setSimulationText] = useState('');

  const onConnect = useCallback(
    (params: Connection) => {
      if (readonly) return;
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: 'smoothstep',
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed },
            style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 },
          },
          eds
        )
      );
    },
    [readonly, setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (!readonly) {
      setSelectedNode(node);
    }
  }, [readonly]);

  const addNode = (template: typeof nodeTemplates[0]) => {
    const newNode: Node = {
      id: `node-${Date.now()}`,
      type: 'flowNode',
      position: { x: Math.random() * 300 + 100, y: Math.random() * 200 + 100 },
      data: {
        label: template.label,
        nodeType: template.type,
        icon: template.icon,
        color: template.color,
        config: {},
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const updateNodeConfig = (nodeId: string, config: Record<string, unknown>) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, config } }
          : node
      )
    );
  };

  const deleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
  };

  const handleSave = () => {
    onSave?.(nodes, edges);
  };

  const simulateFlow = () => {
    if (nodes.length === 0) return;

    // Stop any ongoing speech
    window.speechSynthesis.cancel();

    setIsSimulating(true);
    setSelectedNode(null);

    toast({
      title: "Simulation Started",
      description: "Playing back your call flow with voice...",
    });

    let index = 0;
    const sortedNodes = [...nodes];

    const playNextNode = () => {
      if (index >= sortedNodes.length) {
        setIsSimulating(false);
        setSimulationText('');
        setSelectedNode(null);
        window.speechSynthesis.cancel();
        toast({ title: "Simulation Complete" });
        return;
      }

      const currentNode = sortedNodes[index];
      const config = (currentNode.data as any).config || {};
      const text = config.message || config.prompt || config.text || config.greeting || config.announceMessage || config.positionAnnouncement || `Processing ${currentNode.data.label}`;

      setSimulationText(text);
      setSelectedNode(currentNode);

      // Speak the text using browser TTS
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onend = () => {
        index++;
        // Wait 500ms before next node
        setTimeout(playNextNode, 500);
      };

      utterance.onerror = () => {
        index++;
        setTimeout(playNextNode, 500);
      };

      window.speechSynthesis.speak(utterance);
    };

    playNextNode();
  };

  return (
    <div className="h-[600px] w-full rounded-lg border border-border bg-background overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={readonly ? undefined : onNodesChange}
        onEdgesChange={readonly ? undefined : onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        className="bg-muted/30"
      >
        <Controls className="bg-background border border-border rounded-lg" />
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="hsl(var(--muted-foreground) / 0.3)" />

        {!readonly && (
          <Panel position="top-left" className="flex flex-wrap gap-2 p-2">
            {nodeTemplates.map((template) => (
              <Button
                key={template.type}
                variant="outline"
                size="sm"
                className="gap-2 bg-background"
                onClick={() => addNode(template)}
              >
                <template.icon className="h-4 w-4" style={{ color: template.color }} />
                <Plus className="h-3 w-3" />
              </Button>
            ))}
          </Panel>
        )}

        <Panel position="top-right" className="flex gap-2 p-2">
          <Button
            variant="outline"
            size="sm"
            onClick={simulateFlow}
            disabled={isSimulating || nodes.length === 0}
            className="bg-background"
          >
            <Play className="h-4 w-4 mr-1" />
            Preview
          </Button>
          {!readonly && (
            <Button size="sm" onClick={handleSave} className="bg-primary">
              <Save className="h-4 w-4 mr-1" />
              Save
            </Button>
          )}
        </Panel>

        {isSimulating && (
          <Panel position="top-center" className="mt-16 z-10">
            <Card className="bg-primary text-primary-foreground px-6 py-3 shadow-glow border-none">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
                <p className="text-sm font-medium italic">"{simulationText}"</p>
              </div>
            </Card>
          </Panel>
        )}
      </ReactFlow>

      {selectedNode && !readonly && (
        <NodeConfigPanel
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
          onUpdate={(config) => updateNodeConfig(selectedNode.id, config)}
          onDelete={() => deleteNode(selectedNode.id)}
        />
      )}
    </div>
  );
}
