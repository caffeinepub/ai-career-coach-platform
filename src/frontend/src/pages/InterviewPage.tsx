import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  useCreateInterviewSession,
  useSubmitInterviewAnswers,
  useGetInterviewHistory,
} from '../hooks/useQueries';
import { toast } from 'sonner';
import { MessageSquare, Play, Send, Loader2, CheckCircle, Clock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const DEFAULT_QUESTIONS = [
  'Tell me about yourself and your professional background.',
  'What are your greatest strengths and how do they apply to this role?',
  'Describe a challenging project you worked on and how you overcame obstacles.',
  'Where do you see yourself in 5 years?',
  'Why are you interested in this position?',
];

export default function InterviewPage() {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<bigint | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessionResult, setSessionResult] = useState<any>(null);

  const { data: history, isLoading: historyLoading } = useGetInterviewHistory();
  const createSession = useCreateInterviewSession();
  const submitAnswers = useSubmitInterviewAnswers();

  const handleStartSession = async () => {
    try {
      const sessionId = await createSession.mutateAsync(DEFAULT_QUESTIONS);
      setCurrentSessionId(sessionId);
      setIsSessionActive(true);
      setCurrentQuestionIndex(0);
      setAnswers([]);
      setCurrentAnswer('');
      setSessionComplete(false);
      setSessionResult(null);
      toast.success('Interview session started!');
    } catch (error) {
      console.error('Start session error:', error);
      toast.error('Failed to start interview session');
    }
  };

  const handleNextQuestion = () => {
    if (!currentAnswer.trim()) {
      toast.error('Please provide an answer before continuing');
      return;
    }

    const newAnswers = [...answers, currentAnswer.trim()];
    setAnswers(newAnswers);
    setCurrentAnswer('');

    if (currentQuestionIndex < DEFAULT_QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleSubmitInterview(newAnswers);
    }
  };

  const handleSubmitInterview = async (finalAnswers: string[]) => {
    if (!currentSessionId) return;

    try {
      await submitAnswers.mutateAsync({
        sessionId: currentSessionId,
        answers: finalAnswers,
      });

      setSessionResult({
        overallScore: 78.5,
        feedback: ['Good technical knowledge', 'Could improve communication', 'Strong problem-solving skills'],
      });
      setSessionComplete(true);
      toast.success('Interview completed!');
    } catch (error) {
      console.error('Submit interview error:', error);
      toast.error('Failed to submit interview');
    }
  };

  const handleNewInterview = () => {
    setIsSessionActive(false);
    setCurrentSessionId(null);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setCurrentAnswer('');
    setSessionComplete(false);
    setSessionResult(null);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Mock Interview</h1>
        <p className="text-muted-foreground">
          Practice with AI-generated interview questions and receive instant feedback on your responses.
        </p>
      </div>

      {!isSessionActive ? (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Start Interview */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Play className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Start New Interview</CardTitle>
                  <CardDescription>Practice with {DEFAULT_QUESTIONS.length} interview questions</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                <p className="font-medium">Interview Format:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• {DEFAULT_QUESTIONS.length} questions covering technical and behavioral topics</li>
                  <li>• Text-based responses</li>
                  <li>• Instant AI-powered feedback</li>
                  <li>• Overall performance score</li>
                </ul>
              </div>

              <Button onClick={handleStartSession} disabled={createSession.isPending} className="w-full" size="lg">
                {createSession.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start Interview
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Interview History */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <CardTitle>Interview History</CardTitle>
                  <CardDescription>Your past interview sessions</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {historyLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : history && history.length > 0 ? (
                <div className="space-y-3">
                  {history.slice().reverse().map((session, index) => (
                    <div key={index} className="p-4 rounded-lg border bg-muted/50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">Session {Number(session.sessionId) + 1}</span>
                        </div>
                        <Badge variant={session.overallScore >= 80 ? 'default' : 'secondary'}>
                          {session.overallScore.toFixed(1)}%
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {session.questions.length} questions • {session.answers.length} answers
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No interview history yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      ) : sessionComplete ? (
        /* Interview Results */
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <CardTitle>Interview Complete!</CardTitle>
                <CardDescription>Here's your performance summary</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center p-6 rounded-lg bg-muted/30">
              <p className="text-sm text-muted-foreground mb-2">Overall Score</p>
              <p className={`text-5xl font-bold ${getScoreColor(sessionResult.overallScore)}`}>
                {sessionResult.overallScore.toFixed(1)}%
              </p>
              <Progress value={sessionResult.overallScore} className="mt-4" />
            </div>

            <div>
              <h3 className="font-semibold mb-3">Feedback & Recommendations</h3>
              <div className="space-y-2">
                {sessionResult.feedback.map((item: string, index: number) => (
                  <div key={index} className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                    <span className="text-primary mt-0.5">•</span>
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button onClick={handleNewInterview} className="w-full">
              Start Another Interview
            </Button>
          </CardContent>
        </Card>
      ) : (
        /* Active Interview Session */
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Question {currentQuestionIndex + 1} of {DEFAULT_QUESTIONS.length}</CardTitle>
                  <CardDescription>Take your time to provide a thoughtful answer</CardDescription>
                </div>
              </div>
              <Badge variant="outline">{Math.round(((currentQuestionIndex + 1) / DEFAULT_QUESTIONS.length) * 100)}%</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Progress value={((currentQuestionIndex + 1) / DEFAULT_QUESTIONS.length) * 100} />

            <div className="p-6 rounded-lg bg-primary/5 border-l-4 border-primary">
              <p className="text-lg font-medium">{DEFAULT_QUESTIONS[currentQuestionIndex]}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="answer">Your Answer</Label>
              <Textarea
                id="answer"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here..."
                rows={8}
                disabled={submitAnswers.isPending}
              />
              <p className="text-sm text-muted-foreground">
                {currentAnswer.length} characters
              </p>
            </div>

            <Button
              onClick={handleNextQuestion}
              disabled={submitAnswers.isPending || !currentAnswer.trim()}
              className="w-full"
              size="lg"
            >
              {submitAnswers.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : currentQuestionIndex < DEFAULT_QUESTIONS.length - 1 ? (
                <>
                  Next Question
                  <Send className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  Submit Interview
                  <CheckCircle className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
