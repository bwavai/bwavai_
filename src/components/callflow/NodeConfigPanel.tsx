import { useState, useEffect } from 'react';
import { Node } from '@xyflow/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Trash2, Save } from 'lucide-react';

interface NodeConfigPanelProps {
  node: Node;
  onClose: () => void;
  onUpdate: (config: Record<string, unknown>) => void;
  onDelete: () => void;
}

export function NodeConfigPanel({ node, onClose, onUpdate, onDelete }: NodeConfigPanelProps) {
  const nodeType = node.data?.nodeType as string;
  const [config, setConfig] = useState<Record<string, unknown>>(node.data?.config as Record<string, unknown> || {});

  useEffect(() => {
    setConfig(node.data?.config as Record<string, unknown> || {});
  }, [node.id, node.data]);

  const handleSave = () => {
    onUpdate(config);
    onClose();
  };

  const renderConfigFields = () => {
    switch (nodeType) {
      case 'greeting':
        return (
          <>
            <div className="space-y-2">
              <Label>Welcome Message</Label>
              <Textarea
                placeholder="Thank you for calling..."
                value={(config.message as string) || ''}
                onChange={(e) => setConfig({ ...config, message: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Voice Style</Label>
              <Select
                value={(config.voiceStyle as string) || 'professional'}
                onValueChange={(value) => setConfig({ ...config, voiceStyle: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                  <SelectItem value="calm">Calm</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        );

      case 'menu':
        return (
          <>
            <div className="space-y-2">
              <Label>Menu Prompt</Label>
              <Textarea
                placeholder="Press 1 for sales, Press 2 for support..."
                value={(config.prompt as string) || ''}
                onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Number of Options</Label>
              <Select
                value={String((config.options as number) || 3)}
                onValueChange={(value) => setConfig({ ...config, options: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2, 3, 4, 5, 6].map((num) => (
                    <SelectItem key={num} value={String(num)}>
                      {num} Options
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Timeout (seconds)</Label>
              <Input
                type="number"
                min={5}
                max={30}
                value={(config.timeout as number) || 10}
                onChange={(e) => setConfig({ ...config, timeout: parseInt(e.target.value) })}
              />
            </div>
          </>
        );

      case 'transfer':
        return (
          <>
            <div className="space-y-2">
              <Label>Transfer Type</Label>
              <Select
                value={(config.transferType as string) || 'department'}
                onValueChange={(value) => setConfig({ ...config, transferType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="agent">Agent</SelectItem>
                  <SelectItem value="external">External Number</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Destination</Label>
              <Input
                placeholder="e.g., Sales, +1234567890"
                value={(config.destination as string) || ''}
                onChange={(e) => setConfig({ ...config, destination: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Announce Message</Label>
              <Textarea
                placeholder="Please hold while we transfer you..."
                value={(config.announceMessage as string) || ''}
                onChange={(e) => setConfig({ ...config, announceMessage: e.target.value })}
                rows={2}
              />
            </div>
          </>
        );

      case 'voicemail':
        return (
          <>
            <div className="space-y-2">
              <Label>Voicemail Greeting</Label>
              <Textarea
                placeholder="Please leave a message after the beep..."
                value={(config.greeting as string) || ''}
                onChange={(e) => setConfig({ ...config, greeting: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Max Recording (seconds)</Label>
              <Input
                type="number"
                min={30}
                max={300}
                value={(config.maxDuration as number) || 60}
                onChange={(e) => setConfig({ ...config, maxDuration: parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Email Notification</Label>
              <Input
                type="email"
                placeholder="notifications@company.com"
                value={(config.email as string) || ''}
                onChange={(e) => setConfig({ ...config, email: e.target.value })}
              />
            </div>
          </>
        );

      case 'message':
        return (
          <>
            <div className="space-y-2">
              <Label>Message Text</Label>
              <Textarea
                placeholder="Our office hours are..."
                value={(config.text as string) || ''}
                onChange={(e) => setConfig({ ...config, text: e.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Language</Label>
              <Select
                value={(config.language as string) || 'en-US'}
                onValueChange={(value) => setConfig({ ...config, language: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="en-GB">English (UK)</SelectItem>
                  <SelectItem value="es-ES">Spanish</SelectItem>
                  <SelectItem value="fr-FR">French</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        );

      case 'hold':
        return (
          <>
            <div className="space-y-2">
              <Label>Hold Music</Label>
              <Select
                value={(config.musicStyle as string) || 'classical'}
                onValueChange={(value) => setConfig({ ...config, musicStyle: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="classical">Classical</SelectItem>
                  <SelectItem value="jazz">Jazz</SelectItem>
                  <SelectItem value="ambient">Ambient</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Position Announcement</Label>
              <Textarea
                placeholder="Your estimated wait time is..."
                value={(config.positionAnnouncement as string) || ''}
                onChange={(e) => setConfig({ ...config, positionAnnouncement: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Announcement Interval (seconds)</Label>
              <Input
                type="number"
                min={30}
                max={180}
                value={(config.announcementInterval as number) || 60}
                onChange={(e) => setConfig({ ...config, announcementInterval: parseInt(e.target.value) })}
              />
            </div>
          </>
        );

      default:
        return (
          <p className="text-sm text-muted-foreground">No configuration available for this node type.</p>
        );
    }
  };

  return (
    <div className="absolute right-2 sm:right-4 top-2 sm:top-4 z-50 animate-scale-in">
      <Card className="w-[calc(100vw-2rem)] sm:w-80 md:w-96 shadow-2xl border-border bg-background/95 backdrop-blur-sm max-h-[calc(600px-2rem)] overflow-y-auto">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg capitalize">{nodeType} Settings</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {renderConfigFields()}

          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="flex-1">
              <Save className="h-4 w-4 mr-1" />
              Save
            </Button>
            <Button variant="destructive" size="icon" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
