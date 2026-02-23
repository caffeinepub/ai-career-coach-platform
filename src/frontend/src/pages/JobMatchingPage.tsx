import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGetAllJobOpportunities, useSeedJobOpportunities } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Briefcase, MapPin, DollarSign, Building, TrendingUp, Filter, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export default function JobMatchingPage() {
  const [locationFilter, setLocationFilter] = useState('');
  const [expandedJobs, setExpandedJobs] = useState<Set<string>>(new Set());

  const { data: jobs, isLoading: jobsLoading } = useGetAllJobOpportunities();
  const seedJobs = useSeedJobOpportunities();

  const handleSeedJobs = async () => {
    try {
      await seedJobs.mutateAsync();
      toast.success('Sample jobs added successfully!');
    } catch (error) {
      console.error('Seed jobs error:', error);
      toast.error('Failed to add sample jobs');
    }
  };

  const filteredJobs = useMemo(() => {
    if (!jobs) return [];
    if (!locationFilter.trim()) return jobs;
    
    const filter = locationFilter.toLowerCase();
    return jobs.filter((job) => job.location.toLowerCase().includes(filter));
  }, [jobs, locationFilter]);

  const toggleJobExpanded = (jobId: string) => {
    const newExpanded = new Set(expandedJobs);
    if (newExpanded.has(jobId)) {
      newExpanded.delete(jobId);
    } else {
      newExpanded.add(jobId);
    }
    setExpandedJobs(newExpanded);
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Job Matching</h1>
          <p className="text-muted-foreground">
            Discover opportunities matched to your skills with AI-calculated suitability scores.
          </p>
        </div>

        {(!jobs || jobs.length === 0) && (
          <Button onClick={handleSeedJobs} disabled={seedJobs.isPending} variant="outline">
            {seedJobs.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Adding...
              </>
            ) : (
              'Add Sample Jobs'
            )}
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Filter className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Filter Jobs</CardTitle>
              <CardDescription>Refine your job search</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="e.g., Remote, Berlin, New York"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Job Listings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            {filteredJobs.length} {filteredJobs.length === 1 ? 'Job' : 'Jobs'} Found
          </h2>
        </div>

        {jobsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        ) : filteredJobs.length > 0 ? (
          <div className="space-y-4">
            {filteredJobs.map((job) => {
              const jobId = job.id.toString();
              const isExpanded = expandedJobs.has(jobId);
              const matchScore = 82.5; // Mock score

              return (
                <Card key={jobId} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3 mb-2">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Briefcase className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <CardTitle className="text-xl mb-1">{job.title}</CardTitle>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Building className="w-4 h-4" />
                                {job.company}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {job.location}
                              </span>
                              {job.salaryRange && (
                                <span className="flex items-center gap-1">
                                  <DollarSign className="w-4 h-4" />
                                  {job.salaryRange}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="flex items-center gap-2 mb-1">
                          <TrendingUp className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Match Score</span>
                        </div>
                        <p className={`text-3xl font-bold ${getMatchScoreColor(matchScore)}`}>
                          {matchScore.toFixed(0)}%
                        </p>
                        <Progress value={matchScore} className="w-24 mt-2" />
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <Collapsible open={isExpanded} onOpenChange={() => toggleJobExpanded(jobId)}>
                      <div className="space-y-4">
                        {/* Requirements Preview */}
                        <div>
                          <p className="text-sm font-medium mb-2">Requirements</p>
                          <div className="flex flex-wrap gap-2">
                            {job.requirements.slice(0, isExpanded ? undefined : 3).map((req, index) => (
                              <Badge key={index} variant="secondary">
                                {req}
                              </Badge>
                            ))}
                            {!isExpanded && job.requirements.length > 3 && (
                              <Badge variant="outline">+{job.requirements.length - 3} more</Badge>
                            )}
                          </div>
                        </div>

                        <CollapsibleContent className="space-y-4">
                          {/* Full Description */}
                          <div>
                            <p className="text-sm font-medium mb-2">Description</p>
                            <p className="text-sm text-muted-foreground">{job.description}</p>
                          </div>

                          {/* All Requirements */}
                          {job.requirements.length > 3 && (
                            <div>
                              <p className="text-sm font-medium mb-2">All Requirements</p>
                              <ul className="space-y-1">
                                {job.requirements.map((req, index) => (
                                  <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <span className="text-primary mt-0.5">•</span>
                                    <span>{req}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </CollapsibleContent>

                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" className="w-full">
                            {isExpanded ? 'Show Less' : 'Show More'}
                          </Button>
                        </CollapsibleTrigger>
                      </div>
                    </Collapsible>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No Jobs Found</h3>
              <p className="text-muted-foreground mb-4">
                {locationFilter ? 'Try adjusting your filters' : 'Add sample jobs to get started'}
              </p>
              {!jobs || jobs.length === 0 ? (
                <Button onClick={handleSeedJobs} disabled={seedJobs.isPending}>
                  {seedJobs.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    'Add Sample Jobs'
                  )}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => setLocationFilter('')}>
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
