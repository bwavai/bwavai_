import { memo } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { LucideIcon } from 'lucide-react';

interface FlowNodeData extends Record<string, unknown> {
  label: string;
  nodeType: string;
  icon: LucideIcon;
  color: string;
  config: Record<string, unknown>;
}

type FlowNodeType = Node<FlowNodeData>;

export const FlowNode = memo(({ data, selected }: NodeProps<FlowNodeType>) => {
  const nodeData = data;
  const Icon = nodeData.icon;

  return (
    <div
      className={`relative px-4 py-3 rounded-xl bg-background border-2 shadow-lg min-w-[140px] transition-all duration-200 ${selected ? 'border-primary shadow-glow ring-2 ring-primary/20' : 'border-border'
        }`}
      style={{ borderColor: selected ? nodeData.color : undefined }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-primary !border-2 !border-background !w-3 !h-3"
      />

      <div className="flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${nodeData.color}20` }}
        >
          <Icon className="h-5 w-5" style={{ color: nodeData.color }} />
        </div>
        <div>
          <p className="font-medium text-sm">{nodeData.label}</p>
          <div className="flex flex-col">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{nodeData.nodeType}</p>
            {nodeData.config && Object.keys(nodeData.config).length > 0 && (
              <p className="text-[10px] text-primary truncate max-w-[100px] mt-0.5 italic">
                {String(nodeData.config.message || nodeData.config.prompt || nodeData.config.destination || nodeData.config.greeting || nodeData.config.text || '')}
              </p>
            )}
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-primary !border-2 !border-background !w-3 !h-3"
      />
    </div>
  );
});

FlowNode.displayName = 'FlowNode';
