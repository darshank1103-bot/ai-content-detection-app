import { Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { 
  FileText, 
  Image, 
  Code, 
  ArrowRight, 
  TrendingUp, 
  Shield, 
  Zap,
  BarChart3
} from 'lucide-react';

const detectionTypes = [
  {
    id: 'text',
    title: 'Text Detection',
    description: 'Analyze written content for AI-generated patterns using stylometric analysis and perplexity estimation.',
    icon: FileText,
    href: '/text',
    gradient: 'from-primary to-primary/60',
    features: ['Entropy Analysis', 'Lexical Diversity', 'Sentence Patterns'],
  },
  {
    id: 'image',
    title: 'Image Detection',
    description: 'Detect AI-generated images through pixel pattern analysis and artifact detection algorithms.',
    icon: Image,
    href: '/image',
    gradient: 'from-success to-success/60',
    features: ['Noise Analysis', 'Edge Detection', 'Texture Patterns'],
  },
  {
    id: 'code',
    title: 'Code Detection',
    description: 'Identify AI-written code by analyzing AST patterns, naming conventions, and structural complexity.',
    icon: Code,
    href: '/code',
    gradient: 'from-warning to-warning/60',
    features: ['AST Analysis', 'Token Entropy', 'Style Patterns'],
  },
];

const stats = [
  { label: 'Accuracy Rate', value: '94.7%', icon: TrendingUp },
  { label: 'Scans Today', value: '0', icon: BarChart3 },
  { label: 'Protected', value: 'Active', icon: Shield },
  { label: 'Response Time', value: '<1s', icon: Zap },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        {/* Welcome Section */}
        <div className="mb-10 animate-fade-up">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user?.name}
          </h1>
          <p className="text-muted-foreground text-lg">
            Select a detection type to analyze content for AI-generated patterns.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map((stat, index) => (
            <div 
              key={stat.label}
              className="glass-card rounded-xl p-4 animate-fade-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-4 h-4 text-primary" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Detection Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {detectionTypes.map((type, index) => (
            <Link 
              key={type.id} 
              to={type.href}
              className="group animate-fade-up"
              style={{ animationDelay: `${(index + 4) * 50}ms` }}
            >
              <div className="detection-card h-full p-6 flex flex-col">
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${type.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <type.icon className="w-7 h-7 text-primary-foreground" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {type.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-5 flex-grow">
                  {type.description}
                </p>

                {/* Features */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {type.features.map((feature) => (
                    <span 
                      key={feature}
                      className="px-2.5 py-1 rounded-full bg-muted text-xs font-medium text-muted-foreground"
                    >
                      {feature}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/10">
                  Start Detection
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
