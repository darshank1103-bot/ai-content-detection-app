import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Shield, 
  FileText, 
  Image, 
  Code, 
  ArrowRight, 
  Check,
  Sparkles,
  Zap,
  Lock
} from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Text Detection',
    description: 'Advanced stylometric analysis with perplexity estimation and entropy calculations.',
  },
  {
    icon: Image,
    title: 'Image Detection',
    description: 'Pixel-level artifact detection and frequency domain analysis for AI-generated images.',
  },
  {
    icon: Code,
    title: 'Code Detection',
    description: 'AST pattern analysis and token entropy to identify AI-written source code.',
  },
];

const benefits = [
  'Real-time analysis with instant results',
  'Multi-format support for text, images, and code',
  'Detailed breakdown of detection indicators',
  'High accuracy across different AI models',
  'Privacy-focused: all processing done locally',
  'No file uploads to external servers',
];

export default function Landing() {
  return (
    <div className="min-h-screen gradient-hero">
      {/* Header */}
      <header className="container py-6">
        <nav className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="absolute inset-0 gradient-primary rounded-lg blur opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative gradient-primary p-2 rounded-lg">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
            </div>
            <span className="font-bold text-xl tracking-tight">
              AI<span className="text-primary">Detect</span>
            </span>
          </Link>
          
          <Link to="/login">
            <Button variant="hero">Get Started</Button>
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="container pt-20 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 animate-fade-up">
            <Sparkles className="w-4 h-4" />
            AI Content Detection Platform
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight mb-6 animate-fade-up" style={{ animationDelay: '100ms' }}>
            Detect AI-Generated
            <br />
            <span className="text-primary">Content Instantly</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-up" style={{ animationDelay: '200ms' }}>
            Powerful detection for text, images, and code. Analyze content for AI patterns
            with advanced stylometric analysis and pattern recognition.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: '300ms' }}>
            <Link to="/login">
              <Button variant="hero" size="xl" className="w-full sm:w-auto">
                Start Detecting Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="glass" size="xl" className="w-full sm:w-auto">
              View Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container pb-32">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div 
              key={feature.title}
              className="detection-card p-8 text-center animate-fade-up"
              style={{ animationDelay: `${400 + index * 100}ms` }}
            >
              <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-lg">
                <feature.icon className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="container pb-32">
        <div className="glass-card rounded-3xl p-12 md:p-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                Why Choose AIDetect?
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Our platform uses advanced algorithms to analyze content patterns and identify
                AI-generated material with high accuracy.
              </p>
              <div className="grid gap-4">
                {benefits.map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4 text-success" />
                    </div>
                    <span className="text-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card rounded-2xl p-6 text-center">
                <Zap className="w-10 h-10 text-primary mx-auto mb-3" />
                <p className="text-2xl font-bold text-foreground">{"<1s"}</p>
                <p className="text-sm text-muted-foreground">Analysis Time</p>
              </div>
              <div className="glass-card rounded-2xl p-6 text-center">
                <Shield className="w-10 h-10 text-success mx-auto mb-3" />
                <p className="text-2xl font-bold text-foreground">94.7%</p>
                <p className="text-sm text-muted-foreground">Accuracy Rate</p>
              </div>
              <div className="glass-card rounded-2xl p-6 text-center col-span-2">
                <Lock className="w-10 h-10 text-warning mx-auto mb-3" />
                <p className="text-2xl font-bold text-foreground">100% Private</p>
                <p className="text-sm text-muted-foreground">All processing happens in your browser</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container pb-20">
        <div className="gradient-primary rounded-3xl p-12 md:p-16 text-center shadow-glow">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Detect AI Content?
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
            Start analyzing text, images, and code for AI-generated patterns today.
            No credit card required.
          </p>
          <Link to="/login">
            <Button variant="glass" size="xl" className="bg-primary-foreground/10 text-primary-foreground border-primary-foreground/20 hover:bg-primary-foreground/20">
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container py-8 border-t border-border/40">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span className="font-semibold">AIDetect</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 AIDetect. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
