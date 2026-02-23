import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Resume, InterviewSession, LearningRoadmap, JobOpportunity, ATSScore } from '../backend';
import { ExternalBlob } from '../backend';

// User Profile
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Resume Management
export function useGetCallerResumes() {
  const { actor, isFetching } = useActor();

  return useQuery<Resume[]>({
    queryKey: ['resumes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerResumes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadResume() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file }: { file: File }) => {
      if (!actor) throw new Error('Actor not available');
      
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array);
      
      const uploadedAt = BigInt(Date.now());
      return actor.uploadResume(blob, file.type, uploadedAt);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
}

export function useCalculateATSScore() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ resumeId, jobDescription }: { resumeId: number; jobDescription: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.calculateATSScore(BigInt(resumeId), jobDescription);
    },
  });
}

// Interview Management
export function useCreateInterviewSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (questions: string[]) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createInterviewSession(questions);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviewHistory'] });
    },
  });
}

export function useSubmitInterviewAnswers() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, answers }: { sessionId: bigint; answers: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitInterviewAnswers(sessionId, answers);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviewHistory'] });
    },
  });
}

export function useGetInterviewHistory() {
  const { actor, isFetching } = useActor();

  return useQuery<InterviewSession[]>({
    queryKey: ['interviewHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInterviewHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetInterviewSession(sessionId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<InterviewSession | null>({
    queryKey: ['interviewSession', sessionId?.toString()],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      return actor.getInterviewSession(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null,
  });
}

// Skill Gap Analysis
export function useAnalyzeSkillGap() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (jobDescription: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.analyzeSkillGap(jobDescription);
    },
  });
}

// Learning Roadmap
export function useGetCallerLearningRoadmaps() {
  const { actor, isFetching } = useActor();

  return useQuery<LearningRoadmap[]>({
    queryKey: ['learningRoadmaps'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerLearningRoadmaps();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateLearningRoadmap() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      targetRole,
      requiredSkills,
      suggestedCourses,
      suggestedProjects,
      timelineMonths,
    }: {
      targetRole: string;
      requiredSkills: string[];
      suggestedCourses: string[];
      suggestedProjects: string[];
      timelineMonths: number;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createLearningRoadmap(
        targetRole,
        requiredSkills,
        suggestedCourses,
        suggestedProjects,
        BigInt(timelineMonths)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learningRoadmaps'] });
    },
  });
}

// Job Opportunities
export function useGetAllJobOpportunities() {
  const { actor, isFetching } = useActor();

  return useQuery<JobOpportunity[]>({
    queryKey: ['jobOpportunities'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllJobOpportunities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCalculateJobMatchScore(jobId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<number | null>({
    queryKey: ['jobMatchScore', jobId?.toString()],
    queryFn: async () => {
      if (!actor || !jobId) return null;
      return actor.calculateJobMatchScore(jobId);
    },
    enabled: !!actor && !isFetching && jobId !== null,
  });
}

export function useSeedJobOpportunities() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.seedJobOpportunities();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobOpportunities'] });
    },
  });
}
