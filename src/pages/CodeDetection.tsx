import { useState } from 'react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScoreGauge } from '@/components/ScoreGauge';
import { IndicatorCard } from '@/components/IndicatorCard';
import { analyzeCode } from '@/lib/detection/codeAnalyzer';
import { Code, Loader2, RefreshCw, Info } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function CodeDetection() {
  const [code, setCode] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof analyzeCode> | null>(null);

  const handleAnalyze = async () => {
    if (code.trim().length < 50) {
      toast.error('Please enter at least 50 characters for accurate analysis');
      return;
    }

    setIsAnalyzing(true);
    
    // Simulate processing time for UX
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const analysis = analyzeCode(code);
    setResult(analysis);
    setIsAnalyzing(false);
    
    toast.success('Analysis complete!');
  };

  const handleReset = () => {
    setCode('');
    setResult(null);
  };

  const lineCount = code.split('\n').length;
  const charCount = code.length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8 animate-fade-up">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-warning to-warning/60 flex items-center justify-center shadow-lg">
            <Code className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Code Detection</h1>
            <p className="text-muted-foreground">
              Identify AI-generated code through AST and pattern analysis
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-4 animate-fade-up" style={{ animationDelay: '100ms' }}>
            <div className="glass-card rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-semibold text-foreground">Input Code</h2>
                  {result && (
                    <span className="px-2 py-0.5 rounded bg-muted text-xs font-medium text-muted-foreground uppercase">
                      {result.language}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>{lineCount} lines</span>
                  <span className="w-px h-4 bg-border" />
                  <span>{charCount} chars</span>
                </div>
              </div>
              
              <Textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={`// Paste your code here...
function example() {
  const data = fetchData();
  return data.map(item => item.value);
}`}
                className="min-h-[350px] resize-none font-mono text-sm leading-relaxed"
              />

              <div className="flex items-center gap-3 mt-4">
                <Button 
                  variant="hero" 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || code.trim().length < 50}
                  className="flex-1"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze Code'
                  )}
                </Button>
                
                {result && (
                  <Button variant="outline" onClick={handleReset}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {code.trim().length > 0 && code.trim().length < 50 && (
                <p className="text-sm text-muted-foreground mt-3 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Enter at least 50 characters for analysis
                </p>
              )}
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6 animate-fade-up" style={{ animationDelay: '200ms' }}>
            {result ? (
              <>
                {/* Score Card */}
                <div className="glass-card rounded-xl p-6 text-center">
                  <h2 className="font-semibold text-foreground mb-6">AI Detection Score</h2>
                  <div className="flex justify-center mb-4">
                    <ScoreGauge score={result.overallScore} size="lg" />
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-muted text-sm font-medium text-muted-foreground uppercase">
                      {result.language}
                    </span>
                    <span className={cn(
                      'px-3 py-1 rounded-full text-sm font-medium',
                      result.confidence === 'high' 
                        ? 'bg-success/10 text-success'
                        : result.confidence === 'medium'
                        ? 'bg-warning/10 text-warning'
                        : 'bg-muted text-muted-foreground'
                    )}>
                      {result.confidence.charAt(0).toUpperCase() + result.confidence.slice(1)} Confidence
                    </span>
                  </div>
                </div>

                {/* Indicators */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">Detection Indicators</h3>
                  <div className="grid gap-4">
                    {result.indicators.map((indicator, index) => (
                      <IndicatorCard key={indicator.name} indicator={indicator} index={index} />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="glass-card rounded-xl p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Code className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No Analysis Yet
                </h3>
                <p className="text-muted-foreground">
                  Paste code and click "Analyze Code" to see detection results
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
