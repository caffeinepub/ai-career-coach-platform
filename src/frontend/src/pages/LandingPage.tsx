import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { FileText, MessageSquare, Target, Map, Briefcase, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  const features = [
    {
      icon: FileText,
      title: 'Resume ATS Score',
      description: 'Get your resume analyzed with AI-powered ATS scoring and improvement suggestions.',
    },
    {
      icon: MessageSquare,
      title: 'Mock Interviews',
      description: 'Practice with AI-generated interview questions and receive instant feedback.',
    },
    {
      icon: Target,
      title: 'Skill Gap Analysis',
      description: 'Identify missing skills and get personalized course recommendations.',
    },
    {
      icon: Map,
      title: 'Learning Roadmap',
      description: 'Create step-by-step career plans with certifications and project suggestions.',
    },
    {
      icon: Briefcase,
      title: 'Job Matching',
      description: 'Discover opportunities with AI-calculated suitability scores.',
    },
    {
      icon: TrendingUp,
      title: 'Career Dashboard',
      description: 'Track your progress with comprehensive metrics and visualizations.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="container py-20">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-block">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6">
              <span className="text-primary-foreground font-bold text-3xl">AC</span>
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            AI Career Coach Platform
          </h1>
          <p className="text-xl text-muted-foreground">
            Master AI-driven recruitment with personalized resume analysis, mock interviews, skill gap insights, and
            intelligent job matching.
          </p>
          <div className="pt-4">
            <Button size="lg" onClick={login} disabled={isLoggingIn} className="text-lg px-8 py-6">
              {isLoggingIn ? 'Logging in...' : 'Get Started'}
            </Button>
          </div>
        </div>

        {/* Hero Image */}
        <div className="mt-16 rounded-xl overflow-hidden shadow-2xl border">
          <img
            src="/assets/generated/hero-banner.dim_1200x400.png"
            alt="AI Career Coach Platform"
            className="w-full h-auto"
          />
        </div>
      </div>

      {/* Features Section */}
      <div className="container py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Everything You Need to Succeed</h2>
          <p className="text-muted-foreground text-lg">
            Comprehensive tools to prepare for modern AI-driven recruitment processes
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>

      {/* CTA Section */}
      <div className="container py-20">
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-2">
          <CardContent className="py-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Career?</h2>
            <p className="text-muted-foreground text-lg mb-6">
              Join thousands of job seekers preparing for AI-driven recruitment
            </p>
            <Button size="lg" onClick={login} disabled={isLoggingIn}>
              {isLoggingIn ? 'Logging in...' : 'Start Your Journey'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
