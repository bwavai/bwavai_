import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import {
  Mic,
  Play,
  Pause,
  Download,
  Trash2,
  Plus,
  Clock,
  Globe,
  Volume2,
  Loader2,
  FolderPlus,
  Settings2,
  Search,
  Check,
} from 'lucide-react';
import { WaveformAnimation } from '@/components/WaveformAnimation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface VoiceProject {
  id: string;
  name: string;
  description: string | null;
  language: string;
  voice_type: string;
  audio_count: number;
  created_at: string;
}

interface VoiceAudio {
  id: string;
  name: string;
  script: string;
  language: string;
  voice_style: string;
  duration_seconds: number;
  status: string;
  created_at: string;
  audio_url?: string;
}

const mockProjects: VoiceProject[] = [
  { id: '1', name: 'Customer Support IVR', description: 'Main support line greetings', language: 'en-US', voice_type: 'professional', audio_count: 5, created_at: new Date().toISOString() },
];

const mockAudio: VoiceAudio[] = [
  {
    id: '1',
    name: 'Welcome Message',
    script: 'Thank you for calling BWavAI. How can I help you today?',
    language: 'en-US',
    voice_style: 'friendly',
    duration_seconds: 5,
    status: 'completed',
    created_at: new Date().toISOString(),
    audio_url: 'speech://local'
  },
];

const languageGroups = [
  {
    label: 'Europe',
    items: [
      { value: 'en-US', label: 'English (US)' },
      { value: 'en-GB', label: 'English (UK)' },
      { value: 'es-ES', label: 'Spanish (Spain)' },
      { value: 'fr-FR', label: 'French' },
      { value: 'de-DE', label: 'German' },
      { value: 'it-IT', label: 'Italian' },
      { value: 'pt-PT', label: 'Portuguese (Portugal)' },
      { value: 'nl-NL', label: 'Dutch' },
      { value: 'ru-RU', label: 'Russian' },
      { value: 'sv-SE', label: 'Swedish' },
      { value: 'no-NO', label: 'Norwegian' },
      { value: 'da-DK', label: 'Danish' },
      { value: 'fi-FI', label: 'Finnish' },
      { value: 'pl-PL', label: 'Polish' },
      { value: 'el-GR', label: 'Greek' },
      { value: 'tr-TR', label: 'Turkish' },
      { value: 'cs-CZ', label: 'Czech' },
      { value: 'hu-HU', label: 'Hungarian' },
      { value: 'uk-UA', label: 'Ukrainian' },
      { value: 'ro-RO', label: 'Romanian' },
      { value: 'sk-SK', label: 'Slovak' },
      { value: 'hr-HR', label: 'Croatian' },
      { value: 'ca-ES', label: 'Catalan' },
    ]
  },
  {
    label: 'Americas',
    items: [
      { value: 'es-MX', label: 'Spanish (Mexico)' },
      { value: 'es-AR', label: 'Spanish (Argentina)' },
      { value: 'es-CO', label: 'Spanish (Colombia)' },
      { value: 'es-CL', label: 'Spanish (Chile)' },
      { value: 'pt-BR', label: 'Portuguese (Brazil)' },
      { value: 'fr-CA', label: 'French (Canada)' },
      { value: 'en-CA', label: 'English (Canada)' },
    ]
  },
  {
    label: 'Asia & Pacific',
    items: [
      { value: 'zh-CN', label: 'Chinese (Mandarin)' },
      { value: 'zh-HK', label: 'Chinese (Cantonese)' },
      { value: 'ja-JP', label: 'Japanese' },
      { value: 'ko-KR', label: 'Korean' },
      { value: 'hi-IN', label: 'Hindi' },
      { value: 'vi-VN', label: 'Vietnamese' },
      { value: 'th-TH', label: 'Thai' },
      { value: 'id-ID', label: 'Indonesian' },
      { value: 'ms-MY', label: 'Malay' },
      { value: 'tl-PH', label: 'Filipino' },
      { value: 'ta-IN', label: 'Tamil' },
      { value: 'te-IN', label: 'Telugu' },
      { value: 'ml-IN', label: 'Malayalam' },
      { value: 'kn-IN', label: 'Kannada' },
      { value: 'mr-IN', label: 'Marathi' },
      { value: 'gu-IN', label: 'Gujarati' },
      { value: 'bn-IN', label: 'Bengali' },
      { value: 'pa-IN', label: 'Punjabi' },
    ]
  },
  {
    label: 'Middle East & Africa',
    items: [
      { value: 'ar-SA', label: 'Arabic (Saudi Arabia)' },
      { value: 'ar-AE', label: 'Arabic (UAE)' },
      { value: 'he-IL', label: 'Hebrew' },
      { value: 'fa-IR', label: 'Persian' },
      { value: 'sw-KE', label: 'Swahili' },
      { value: 'af-ZA', label: 'Afrikaans' },
      { value: 'zu-ZA', label: 'Zulu' },
    ]
  },
];

const languages = languageGroups.flatMap(group => group.items);

const voiceStyles = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'calm', label: 'Calm' },
  { value: 'energetic', label: 'Energetic' },
  { value: 'formal', label: 'Formal' },
];

import { useRef } from 'react';

export default function VoiceGeneration() {
  const { user } = useAuth();
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [projects, setProjects] = useState<VoiceProject[]>(() => {
    const saved = localStorage.getItem('bw_projects');
    return saved ? JSON.parse(saved) : mockProjects;
  });
  const [audioFiles, setAudioFiles] = useState<VoiceAudio[]>(() => {
    const saved = localStorage.getItem('bw_audio_files');
    return saved ? JSON.parse(saved) : mockAudio;
  });
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('bw_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('bw_audio_files', JSON.stringify(audioFiles));
  }, [audioFiles]);
  const [exploreDialogOpen, setExploreDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form state
  const [audioName, setAudioName] = useState('');
  const [script, setScript] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [voiceStyle, setVoiceStyle] = useState('professional');

  // New project dialog
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);

  useEffect(() => {
    if (user) {
      // Fetch from Firestore
    }
  }, [user]);

  async function createProject() {
    if (!newProjectName.trim()) {
      toast({ title: 'Please enter a project name', variant: 'destructive' });
      return;
    }

    setCreatingProject(true);
    // Simulate creation
    const newProj: VoiceProject = {
      id: Math.random().toString(),
      name: newProjectName,
      description: newProjectDesc,
      language,
      voice_type: voiceStyle,
      audio_count: 0,
      created_at: new Date().toISOString(),
    };
    setProjects([newProj, ...projects]);
    setCreatingProject(false);
    setDialogOpen(false);
    toast({ title: 'Project created successfully!' });
  }

  async function generateVoice() {
    if (!script.trim()) {
      toast({ title: 'Please enter a script', variant: 'destructive' });
      return;
    }

    setGenerating(true);
    // Simulate generation
    setTimeout(() => {
      const newAudio: VoiceAudio = {
        id: Math.random().toString(),
        name: audioName || 'New Audio',
        script,
        language,
        voice_style: voiceStyle,
        duration_seconds: Math.max(5, Math.ceil(script.split(' ').length / 2.5)),
        status: 'completed',
        created_at: new Date().toISOString(),
        audio_url: 'speech://local', // Marker for local speech synthesis
      };
      setAudioFiles([newAudio, ...audioFiles]);
      setGenerating(false);
      toast({ title: 'Voice generated!' });
    }, 2000);
  }

  async function deleteAudio(id: string) {
    setAudioFiles(audioFiles.filter((a) => a.id !== id));
    toast({ title: 'Audio deleted' });
  }

  const togglePlay = (audioId: string) => {
    const audioFile = audioFiles.find(a => a.id === audioId);

    if (!audioFile) return;

    if (playingId === audioId) {
      // Stop playback
      if (audioFile.audio_url === 'speech://local') {
        window.speechSynthesis.cancel();
      } else {
        audioRef.current?.pause();
      }
      setPlayingId(null);
    } else {
      // Start playback

      // 1. Stop anything currently playing
      window.speechSynthesis.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
      }

      // 2. Play based on type
      if (audioFile.audio_url === 'speech://local') {
        const utterance = new SpeechSynthesisUtterance(audioFile.script);

        // Try to match language
        utterance.lang = audioFile.language;

        // Try to match style with pitch/rate
        if (audioFile.voice_style === 'energetic') {
          utterance.rate = 1.2;
          utterance.pitch = 1.1;
        } else if (audioFile.voice_style === 'calm') {
          utterance.rate = 0.8;
          utterance.pitch = 0.9;
        }

        utterance.onend = () => {
          setPlayingId(null);
        };

        utterance.onerror = () => {
          setPlayingId(null);
          toast({ title: "Speech synthesis failed", variant: "destructive" });
        };

        setPlayingId(audioId);
        window.speechSynthesis.speak(utterance);
      } else if (audioFile.audio_url) {
        // Regular URL playback
        if (!audioRef.current) {
          audioRef.current = new Audio(audioFile.audio_url);
        } else {
          audioRef.current.src = audioFile.audio_url;
        }

        audioRef.current.onended = () => {
          setPlayingId(null);
        };

        audioRef.current.play().catch(error => {
          console.error("Audio playback failed:", error);
          toast({ title: "Playback failed", variant: "destructive" });
          setPlayingId(null);
        });
        setPlayingId(audioId);
      } else {
        toast({
          title: "Audio not available",
          description: "This audio file doesn't have a source.",
          variant: "destructive"
        });
      }
    }
  };

  const downloadAudio = (audio: VoiceAudio) => {
    // For simulated audio, we download the script as a text file
    // In a real system, this would trigger an MP3 download
    const blob = new Blob([audio.script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${audio.name.toLowerCase().replace(/\s+/g, '_')}_script.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: 'Download started',
      description: 'Your voice script is being downloaded as a text file.'
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Voice Generation</h1>
          <p className="text-muted-foreground mt-1">
            Create enterprise-grade AI voice audio for your call systems
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <FolderPlus className="mr-2 h-4 w-4" />
              New Project
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Voice Project</DialogTitle>
              <DialogDescription>
                Organize your voice audio files into projects
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Project Name</Label>
                <Input
                  placeholder="e.g., Customer Support IVR"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Textarea
                  placeholder="Brief description of the project"
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                />
              </div>
              <Button onClick={createProject} className="w-full" disabled={creatingProject}>
                {creatingProject ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Project'
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="generate" className="space-y-6">
        <TabsList className="w-full flex justify-start h-auto p-1 bg-muted/50 overflow-x-auto overflow-y-hidden no-scrollbar whitespace-nowrap">
          <TabsTrigger value="generate" className="flex-shrink-0">Generate</TabsTrigger>
          <TabsTrigger value="library" className="flex-shrink-0">Library ({audioFiles.length})</TabsTrigger>
          <TabsTrigger value="projects" className="flex-shrink-0">Projects ({projects.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Voice Settings */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings2 className="h-5 w-5" />
                  Voice Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Project (optional)</Label>
                  <Select value={selectedProject || ''} onValueChange={setSelectedProject}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a project" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 space-y-2">
                    <Label className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Language
                    </Label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {languageGroups.map((group) => (
                          <SelectGroup key={group.label}>
                            <SelectLabel>{group.label}</SelectLabel>
                            {group.items.map((lang) => (
                              <SelectItem key={lang.value} value={lang.value}>
                                {lang.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Dialog open={exploreDialogOpen} onOpenChange={setExploreDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="mt-6 flex-shrink-0"
                      >
                        <Search className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
                      <DialogHeader>
                        <DialogTitle>Explore Languages</DialogTitle>
                        <DialogDescription>
                          Browse and select from 50+ enterprise voice languages
                        </DialogDescription>
                      </DialogHeader>
                      <div className="relative my-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search languages by name or code..."
                          className="pl-10"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      <div className="flex-1 overflow-y-auto pr-2">
                        {languageGroups.map((group) => {
                          const filteredInGroup = group.items.filter(lang =>
                            lang.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            lang.value.toLowerCase().includes(searchQuery.toLowerCase())
                          );

                          if (filteredInGroup.length === 0) return null;

                          return (
                            <div key={group.label} className="mb-6">
                              <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-1">{group.label}</h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {filteredInGroup.map((lang) => (
                                  <Button
                                    key={lang.value}
                                    variant={language === lang.value ? "default" : "outline"}
                                    className="justify-start text-left h-auto py-2 px-3"
                                    onClick={() => {
                                      setLanguage(lang.value);
                                      setExploreDialogOpen(false);
                                    }}
                                  >
                                    <div className="flex flex-col items-start overflow-hidden">
                                      <span className="text-sm font-medium truncate w-full">{lang.label}</span>
                                      <span className="text-[10px] opacity-60 font-mono">{lang.value}</span>
                                    </div>
                                    {language === lang.value && <Check className="ml-auto h-4 w-4" />}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4" />
                    Voice Style
                  </Label>
                  <Select value={voiceStyle} onValueChange={setVoiceStyle}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {voiceStyles.map((style) => (
                        <SelectItem key={style.value} value={style.value}>
                          {style.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Script Input */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="h-5 w-5" />
                  Script
                </CardTitle>
                <CardDescription>
                  Enter the text you want to convert to speech
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Audio Name (optional)</Label>
                  <Input
                    placeholder="e.g., Welcome Message"
                    value={audioName}
                    onChange={(e) => setAudioName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Script Text</Label>
                  <Textarea
                    placeholder="Thank you for calling BWavAI. Your call is important to us. Please hold while we connect you to the next available representative."
                    className="min-h-[200px] resize-none"
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {script.split(' ').filter(Boolean).length} words · ~
                    {Math.ceil(script.split(' ').filter(Boolean).length / 2.5)}s duration
                  </p>
                </div>

                <Button onClick={generateVoice} className="w-full" disabled={generating || !script.trim()}>
                  {generating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-4 w-4" />
                      Generate Voice
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Preview Section */}
          {generating && (
            <Card>
              <CardContent className="py-12">
                <div className="flex flex-col items-center gap-4">
                  <WaveformAnimation size="lg" barCount={12} />
                  <p className="text-muted-foreground">Generating your voice audio...</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="library">
          <Card>
            <CardHeader>
              <CardTitle>Audio Library</CardTitle>
              <CardDescription>All your generated voice audio files</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : audioFiles.length === 0 ? (
                <div className="text-center py-12">
                  <Mic className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No audio files yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Generate your first voice audio to see it here
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {audioFiles.map((audio) => (
                    <div
                      key={audio.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 shrink-0 rounded-full bg-primary/10 hover:bg-primary/20"
                          onClick={() => togglePlay(audio.id)}
                        >
                          {playingId === audio.id ? (
                            <Pause className="h-4 w-4 text-primary" />
                          ) : (
                            <Play className="h-4 w-4 text-primary" />
                          )}
                        </Button>
                        <div className="sm:hidden flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => downloadAudio(audio)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteAudio(audio.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <h4 className="font-medium truncate">{audio.name}</h4>
                        <p className="text-sm text-muted-foreground truncate">{audio.script}</p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto mt-2 sm:mt-0">
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary">
                            {languages.find((l) => l.value === audio.language)?.label || audio.language}
                          </Badge>
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(Number(audio.duration_seconds))}
                          </span>
                        </div>
                        <div className="hidden sm:flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => downloadAudio(audio)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteAudio(audio.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="py-12 text-center">
                  <FolderPlus className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No projects yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create a project to organize your voice audio
                  </p>
                  <Button onClick={() => setDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Project
                  </Button>
                </CardContent>
              </Card>
            ) : (
              projects.map((project) => (
                <Card key={project.id} className="hover:shadow-soft transition-all duration-300">
                  <CardHeader>
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    {project.description && (
                      <CardDescription>{project.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Mic className="h-4 w-4" />
                        {project.audio_count} audio
                      </span>
                      <span className="flex items-center gap-1">
                        <Globe className="h-4 w-4" />
                        {languages.find((l) => l.value === project.language)?.label || project.language}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
