import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import {
  useGetCallerResumes,
  useGetInterviewHistory,
  useGetCallerLearningRoadmaps,
  useGetAllJobOpportunities,
} from '../hooks/useQueries';
import { FileText, MessageSquare, Target, Map, Briefcase, TrendingUp, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { data: resumes, isLoading: resumesLoading } = useGetCallerResumes();
  const { data: interviews, isLoading: interviewsLoading } = useGetInterviewHistory();
  const { data: roadmaps, isLoading: roadmapsLoading } = useGetCallerLearningRoadmaps();
  const { data: jobs, isLoading: jobsLoading } = useGetAllJobOpportunities();

  const avgInterviewScore =
    interviews && interviews.length > 0
      ? interviews.reduce((sum, i) => sum + i.overallScore, 0) / interviews.length
      : 0;

  const metrics = [
    {
      title: 'Resumes',
      value: resumes?.length || 0,
      icon: FileText,
      color: 'text-chart-1',
      bgColor: 'bg-chart-1/10',
      loading: resumesLoading,
    },
    {
      title: 'Interviews',
      value: interviews?.length || 0,
      icon: MessageSquare,
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
      loading: interviewsLoading,
    },
    {
      title: 'Avg Score',
      value: avgInterviewScore > 0 ? `${avgInterviewScore.toFixed(1)}%` : 'N/A',
      icon: TrendingUp,
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
      loading: interviewsLoading,
    },
    {
      title: 'Roadmaps',
      value: roadmaps?.length || 0,
      icon: Map,
      color: 'text-chart-4',
      bgColor: 'bg-chart-4/10',
      loading: roadmapsLoading,
    },
    {
      title: 'Job Matches',
      value: jobs?.length || 0,
      icon: Briefcase,
      color: 'text-chart-5',
      bgColor: 'bg-chart-5/10',
      loading: jobsLoading,
    },
  ];

  const quickActions = [
    {
      title: 'Upload Resume',
      description: 'Get your resume analyzed with ATS scoring',
      icon: FileText,
      link: '/resume',
      color: 'from-chart-1/20 to-chart-1/5',
    },
    {
      title: 'Start Mock Interview',
      description: 'Practice with AI-generated questions',
      icon: MessageSquare,
      link: '/interview',
      color: 'from-chart-2/20 to-chart-2/5',
    },
    {
      title: 'Analyze Skills',
      description: 'Identify gaps and get recommendations',
      icon: Target,
      link: '/skill-gap',
      color: 'from-chart-3/20 to-chart-3/5',
    },
    {
      title: 'Create Roadmap',
      description: 'Build your personalized learning path',
      icon: Map,
      link: '/roadmap',
      color: 'from-chart-4/20 to-chart-4/5',
    },
    {
      title: 'Browse Jobs',
      description: 'Find opportunities matched to your skills',
      icon: Briefcase,
      link: '/jobs',
      color: 'from-chart-5/20 to-chart-5/5',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="rounded-xl overflow-hidden shadow-lg border">
        <img
          src="/assets/generated/hero-banner.dim_1200x400.png"
          alt="Dashboard Banner"
          className="w-full h-48 object-cover"
        />
      </div>

      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome to Your Career Dashboard</h1>
        <p className="text-muted-foreground">
          Track your progress and access all the tools you need to succeed in your career journey.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title}>
              <CardContent className="pt-6">
                {metric.loading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ) : (
                  <>
                    <div className={`w-10 h-10 rounded-lg ${metric.bgColor} flex items-center justify-center mb-3`}>
                      <Icon className={`w-5 h-5 ${metric.color}`} />
                    </div>
                    <div className="text-2xl font-bold">{metric.value}</div>
                    <div className="text-sm text-muted-foreground">{metric.title}</div>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} to={action.link}>
                <Card className={`h-full hover:shadow-lg transition-all cursor-pointer bg-gradient-to-br ${action.color}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-lg bg-background/80 flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <CardTitle className="mt-4">{action.title}</CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <Card>
          <CardContent className="pt-6">
            {resumesLoading || interviewsLoading || roadmapsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {resumes && resumes.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <FileText className="w-5 h-5 text-chart-1" />
                    <div className="flex-1">
                      <p className="font-medium">Resume uploaded</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(Number(resumes[resumes.length - 1].uploadedAt)).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
                {interviews && interviews.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <MessageSquare className="w-5 h-5 text-chart-2" />
                    <div className="flex-1">
                      <p className="font-medium">Interview completed</p>
                      <p className="text-sm text-muted-foreground">
                        Score: {interviews[interviews.length - 1].overallScore.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                )}
                {roadmaps && roadmaps.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Map className="w-5 h-5 text-chart-4" />
                    <div className="flex-1">
                      <p className="font-medium">Roadmap created</p>
                      <p className="text-sm text-muted-foreground">{roadmaps[roadmaps.length - 1].targetRole}</p>
                    </div>
                  </div>
                )}
                {(!resumes || resumes.length === 0) &&
                  (!interviews || interviews.length === 0) &&
                  (!roadmaps || roadmaps.length === 0) && (
                    <p className="text-center text-muted-foreground py-8">
                      No activity yet. Start by uploading your resume or taking a mock interview!
                    </p>
                  )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
