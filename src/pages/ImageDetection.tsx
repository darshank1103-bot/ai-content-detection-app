import { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { ScoreGauge } from '@/components/ScoreGauge';
import { IndicatorCard } from '@/components/IndicatorCard';
import { analyzeImage } from '@/lib/detection/imageAnalyzer';
import { Image, Loader2, RefreshCw, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type ImageResult = Awaited<ReturnType<typeof analyzeImage>>;

export default function ImageDetection() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ImageResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((selectedFile: File) => {
    if (!selectedFile.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleAnalyze = async () => {
    if (!file) {
      toast.error('Please select an image first');
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const analysis = await analyzeImage(file);
      setResult(analysis);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error('Failed to analyze image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8 animate-fade-up">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-success to-success/60 flex items-center justify-center shadow-lg">
            <Image className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Image Detection</h1>
            <p className="text-muted-foreground">
              Detect AI-generated images through pixel and pattern analysis
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="space-y-4 animate-fade-up" style={{ animationDelay: '100ms' }}>
            <div className="glass-card rounded-xl p-6">
              <h2 className="font-semibold text-foreground mb-4">Upload Image</h2>
              
              {!preview ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={cn(
                    'border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer',
                    isDragging 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-foreground font-medium mb-1">
                      Drop an image here or click to upload
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Supports JPG, PNG, WebP up to 10MB
                    </p>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full rounded-xl object-contain max-h-[400px] bg-muted"
                  />
                  <button
                    onClick={handleReset}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  
                  {result && (
                    <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-background/80 backdrop-blur-sm text-sm">
                      {result.dimensions.width} × {result.dimensions.height}px
                    </div>
                  )}
                </div>
              )}

              {preview && (
                <div className="flex items-center gap-3 mt-4">
                  <Button 
                    variant="hero" 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="flex-1"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Image'
                    )}
                  </Button>
                  
                  <Button variant="outline" onClick={handleReset}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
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
                  <div className="flex items-center justify-center gap-2">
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
                  <Image className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No Analysis Yet
                </h3>
                <p className="text-muted-foreground">
                  Upload an image and click "Analyze Image" to see detection results
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
