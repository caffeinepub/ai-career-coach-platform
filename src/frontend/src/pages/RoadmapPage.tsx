import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useGetCallerLearningRoadmaps, useCreateLearningRoadmap } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Map, Plus, Loader2, Calendar, Target, BookOpen, Code } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function RoadmapPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [suggestedCourses, setSuggestedCourses] = useState('');
  const [suggestedProjects, setSuggestedProjects] = useState('');
  const [timelineMonths, setTimelineMonths] = useState('6');

  const { data: roadmaps, isLoading: roadmapsLoading } = useGetCallerLearningRoadmaps();
  const createRoadmap = useCreateLearningRoadmap();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!targetRole.trim()) {
      toast.error('Please enter a target role');
      return;
    }

    try {
      await createRoadmap.mutateAsync({
        targetRole: targetRole.trim(),
        requiredSkills: requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        suggestedCourses: suggestedCourses.split('\n').map((c) => c.trim()).filter(Boolean),
        suggestedProjects: suggestedProjects.split('\n').map((p) => p.trim()).filter(Boolean),
        timelineMonths: parseInt(timelineMonths) || 6,
      });

      toast.success('Learning roadmap created!');
      setIsCreateOpen(false);
      setTargetRole('');
      setRequiredSkills('');
      setSuggestedCourses('');
      setSuggestedProjects('');
      setTimelineMonths('6');
    } catch (error) {
      console.error('Create roadmap error:', error);
      toast.error('Failed to create roadmap');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Learning Roadmap</h1>
          <p className="text-muted-foreground">
            Create personalized learning paths to achieve your career goals.
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Roadmap
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Learning Roadmap</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="targetRole">
                  Target Role <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="targetRole"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g., Senior Software Engineer, Data Scientist"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requiredSkills">Required Skills (comma-separated)</Label>
                <Input
                  id="requiredSkills"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  placeholder="React, TypeScript, System Design, AWS"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="suggestedCourses">Suggested Courses (one per line)</Label>
                <Textarea
                  id="suggestedCourses"
                  value={suggestedCourses}
                  onChange={(e) => setSuggestedCourses(e.target.value)}
                  placeholder="Advanced React Patterns&#10;System Design Fundamentals&#10;AWS Solutions Architect"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="suggestedProjects">Suggested Projects (one per line)</Label>
                <Textarea
                  id="suggestedProjects"
                  value={suggestedProjects}
                  onChange={(e) => setSuggestedProjects(e.target.value)}
                  placeholder="Build a scalable e-commerce platform&#10;Create a real-time chat application&#10;Develop a microservices architecture"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timelineMonths">Timeline (months)</Label>
                <Input
                  id="timelineMonths"
                  type="number"
                  min="1"
                  max="36"
                  value={timelineMonths}
                  onChange={(e) => setTimelineMonths(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" disabled={createRoadmap.isPending}>
                {createRoadmap.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Roadmap'
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {roadmapsLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      ) : roadmaps && roadmaps.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {roadmaps.map((roadmap) => (
            <Card key={Number(roadmap.roadmapId)} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Map className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>{roadmap.targetRole}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Calendar className="w-3 h-3" />
                        {Number(roadmap.timelineMonths)} months
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {roadmap.requiredSkills.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="w-4 h-4 text-muted-foreground" />
                      <p className="text-sm font-medium">Required Skills</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {roadmap.requiredSkills.map((skill, index) => (
                        <Badge key={index} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {roadmap.suggestedCourses.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="w-4 h-4 text-muted-foreground" />
                      <p className="text-sm font-medium">Courses ({roadmap.suggestedCourses.length})</p>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {roadmap.suggestedCourses.slice(0, 3).map((course, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          <span className="line-clamp-1">{course}</span>
                        </li>
                      ))}
                      {roadmap.suggestedCourses.length > 3 && (
                        <li className="text-xs">+{roadmap.suggestedCourses.length - 3} more</li>
                      )}
                    </ul>
                  </div>
                )}

                {roadmap.suggestedProjects.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Code className="w-4 h-4 text-muted-foreground" />
                      <p className="text-sm font-medium">Projects ({roadmap.suggestedProjects.length})</p>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {roadmap.suggestedProjects.slice(0, 2).map((project, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          <span className="line-clamp-1">{project}</span>
                        </li>
                      ))}
                      {roadmap.suggestedProjects.length > 2 && (
                        <li className="text-xs">+{roadmap.suggestedProjects.length - 2} more</li>
                      )}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Map className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Roadmaps Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first learning roadmap to start planning your career journey.
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Roadmap
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
