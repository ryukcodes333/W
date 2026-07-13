import { useState } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGenerateNewWorkflow } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Bot, Sparkles, Loader2 } from "lucide-react";

export default function NewWorkflow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const generateMutation = useGenerateNewWorkflow();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    try {
      const workflow = await generateMutation.mutateAsync({
        data: { prompt }
      });
      
      toast({
        title: "Workflow generated!",
        description: "AI has successfully created your workflow.",
      });
      
      setLocation(`/workflow/${workflow.id}`);
    } catch (error: any) {
      toast({
        title: "Generation failed",
        description: error.message || "Failed to generate workflow.",
        variant: "destructive"
      });
    }
  };

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-4rem)] md:min-h-screen flex flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="w-full max-w-2xl relative z-10 space-y-8 text-center">
          <div className="space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 text-primary mb-2 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
              <Bot className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">What do you want to automate?</h1>
            <p className="text-lg text-muted-foreground">
              Describe your workflow in plain English, and our AI will generate the nodes and connections instantly.
            </p>
          </div>

          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-indigo-500/50 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
            <div className="relative flex flex-col bg-card rounded-xl border border-border shadow-2xl p-2">
              <Textarea
                placeholder="e.g. When a new Stripe payment succeeds, send a WhatsApp message to the customer and log it in Google Sheets..."
                className="min-h-[150px] resize-none border-0 focus-visible:ring-0 text-lg p-4 bg-transparent"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleGenerate();
                  }
                }}
              />
              <div className="flex justify-between items-center p-2 border-t border-white/5 mt-2">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10">⌘</kbd> + <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10">Enter</kbd> to generate
                </span>
                <Button 
                  onClick={handleGenerate} 
                  disabled={!prompt.trim() || generateMutation.isPending}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                >
                  {generateMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2" />
                  )}
                  Generate Workflow
                </Button>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div className="p-4 rounded-xl border border-border bg-card/50">
              <p className="text-sm font-medium mb-1">Try this:</p>
              <p className="text-sm text-muted-foreground">"Schedule a daily check at 9AM to fetch weather data and send a Discord message if it's raining."</p>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card/50">
              <p className="text-sm font-medium mb-1">Or this:</p>
              <p className="text-sm text-muted-foreground">"Create a webhook that receives GitHub issues, delays for 10 minutes, and notifies Slack."</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
