import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAnalyzeSkillGap } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Target, Search, Loader2, AlertTriangle, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function SkillGapPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const analyzeGap = useAnalyzeSkillGap();

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please enter a job description');
      return;
    }

    try {
      const result = await analyzeGap.mutateAsync(jobDescription.trim());
      setAnalysisResult(result);
      toast.success('Skill gap analysis complete!');
    } catch (error) {
      console.error('Skill gap analysis error:', error);
      toast.error('Failed to analyze skill gap');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Skill Gap Analysis</h1>
        <p className="text-muted-foreground">
          Compare your skills against job requirements and get personalized learning recommendations.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Search className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Analyze Job Requirements</CardTitle>
              <CardDescription>Paste a job description to identify skill gaps</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="job-desc">Job Description</Label>
            <Textarea
              id="job-desc"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description here, including required skills, qualifications, and responsibilities..."
              rows={10}
              disabled={analyzeGap.isPending}
            />
          </div>

          <Button onClick={handleAnalyze} disabled={analyzeGap.isPending} className="w-full" size="lg">
            {analyzeGap.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Target className="w-4 h-4 mr-2" />
                Analyze Skill Gap
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {analysisResult && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Missing Skills */}
          <Card className="border-destructive/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <CardTitle>Missing Skills</CardTitle>
                  <CardDescription>Skills you need to develop</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {analysisResult.missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analysisResult.missingSkills.map((skill: string, index: number) => (
                    <Badge key={index} variant="destructive">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No missing skills identified</p>
              )}
            </CardContent>
          </Card>

          {/* Weak Skills */}
          <Card className="border-yellow-500/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <CardTitle>Skills to Improve</CardTitle>
                  <CardDescription>Areas where you can strengthen</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {analysisResult.weakSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analysisResult.weakSkills.map((skill: string, index: number) => (
                    <Badge key={index} variant="outline" className="border-yellow-500/50 text-yellow-600 dark:text-yellow-400">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No weak skills identified</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {analysisResult && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-chart-3" />
              </div>
              <div>
                <CardTitle>Recommended Courses</CardTitle>
                <CardDescription>Learning resources to bridge your skill gaps</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {analysisResult.suggestedCourses.length > 0 ? (
              <div className="space-y-3">
                {analysisResult.suggestedCourses.map((course: string, index: number) => (
                  <div key={index} className="flex items-start gap-3 p-4 rounded-lg border bg-muted/50">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-sm font-medium text-primary">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{course}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Recommended to address identified skill gaps
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No course recommendations available</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
