import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useGetCallerResumes, useUploadResume, useCalculateATSScore } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Upload, FileText, Loader2, TrendingUp, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { ATSScore } from '../backend';

export default function ResumePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [atsResult, setAtsResult] = useState<ATSScore | null>(null);

  const { data: resumes, isLoading: resumesLoading } = useGetCallerResumes();
  const uploadResume = useUploadResume();
  const calculateATS = useCalculateATSScore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or DOC file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    try {
      await uploadResume.mutateAsync({ file: selectedFile });
      toast.success('Resume uploaded successfully!');
      setSelectedFile(null);
      const fileInput = document.getElementById('resume-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload resume');
    }
  };

  const handleAnalyze = async () => {
    if (!resumes || resumes.length === 0) {
      toast.error('Please upload a resume first');
      return;
    }

    if (!jobDescription.trim()) {
      toast.error('Please enter a job description');
      return;
    }

    try {
      const result = await calculateATS.mutateAsync({
        resumeId: 0,
        jobDescription: jobDescription.trim(),
      });
      setAtsResult(result);
      toast.success('ATS analysis complete!');
    } catch (error) {
      console.error('ATS analysis error:', error);
      toast.error('Failed to analyze resume');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Resume Analysis</h1>
        <p className="text-muted-foreground">
          Upload your resume and get AI-powered ATS scoring with improvement suggestions.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Upload className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle>Upload Resume</CardTitle>
                <CardDescription>PDF or DOC format, max 5MB</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resume-upload">Select File</Label>
              <Input
                id="resume-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                disabled={uploadResume.isPending}
              />
              {selectedFile && (
                <p className="text-sm text-muted-foreground">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>

            <Button onClick={handleUpload} disabled={!selectedFile || uploadResume.isPending} className="w-full">
              {uploadResume.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Resume
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Uploaded Resumes */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-chart-1/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-chart-1" />
              </div>
              <div>
                <CardTitle>Your Resumes</CardTitle>
                <CardDescription>Previously uploaded documents</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {resumesLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : resumes && resumes.length > 0 ? (
              <div className="space-y-3">
                {resumes.map((resume, index) => (
                  <div key={index} className="p-4 rounded-lg border bg-muted/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Resume {index + 1}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(Number(resume.uploadedAt)).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">{resume.contentType.split('/')[1]?.toUpperCase()}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No resumes uploaded yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ATS Analysis Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-chart-3" />
            </div>
            <div>
              <CardTitle>ATS Score Analysis</CardTitle>
              <CardDescription>Analyze your resume against a job description</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="job-description">Job Description</Label>
            <Textarea
              id="job-description"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              rows={6}
              disabled={calculateATS.isPending}
            />
          </div>

          <Button onClick={handleAnalyze} disabled={calculateATS.isPending || !resumes || resumes.length === 0} className="w-full">
            {calculateATS.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4 mr-2" />
                Analyze Resume
              </>
            )}
          </Button>

          {atsResult && (
            <div className="mt-6 space-y-6 p-6 rounded-lg border bg-muted/30">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Overall ATS Score</p>
                <p className={`text-5xl font-bold ${getScoreColor(atsResult.score)}`}>
                  {atsResult.score.toFixed(1)}
                </p>
                <Progress value={atsResult.score} className="mt-4" />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-background">
                  <p className="text-2xl font-bold">{Number(atsResult.keywordMatches)}</p>
                  <p className="text-sm text-muted-foreground">Keyword Matches</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-background">
                  <p className="text-2xl font-bold">{atsResult.formattingScore.toFixed(1)}%</p>
                  <p className="text-sm text-muted-foreground">Formatting Score</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-background">
                  <p className="text-2xl font-bold">{atsResult.grammarScore.toFixed(1)}%</p>
                  <p className="text-sm text-muted-foreground">Grammar Score</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Improvement Suggestions
                </h3>
                <ul className="space-y-2">
                  {atsResult.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
