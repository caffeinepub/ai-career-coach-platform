import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface ATSScore {
    suggestions: Array<string>;
    grammarScore: number;
    score: number;
    keywordMatches: bigint;
    formattingScore: number;
}
export interface InterviewSession {
    overallScore: number;
    answers: Array<string>;
    feedback: Array<string>;
    timestamp: bigint;
    questions: Array<string>;
    sessionId: bigint;
}
export interface JobOpportunity {
    id: bigint;
    title: string;
    postedOn: bigint;
    description: string;
    company: string;
    salaryRange?: string;
    requirements: Array<string>;
    location: string;
}
export interface Resume {
    contentType: string;
    blob: ExternalBlob;
    uploadedAt: bigint;
}
export interface LearningRoadmap {
    timelineMonths: bigint;
    suggestedCourses: Array<string>;
    roadmapId: bigint;
    targetRole: string;
    requiredSkills: Array<string>;
    suggestedProjects: Array<string>;
}
export interface UserProfile {
    contact: string;
    careerGoals: string;
    fullName: string;
    experience: Array<string>;
    certifications: Array<string>;
    skills: Array<string>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addJobOpportunity(job: JobOpportunity): Promise<bigint>;
    analyzeSkillGap(jobDescription: string): Promise<{
        suggestedCourses: Array<string>;
        weakSkills: Array<string>;
        missingSkills: Array<string>;
    }>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateATSScore(resumeId: bigint, jobDescription: string): Promise<ATSScore>;
    calculateJobMatchScore(jobId: bigint): Promise<number | null>;
    createInterviewSession(questions: Array<string>): Promise<bigint>;
    createLearningRoadmap(targetRole: string, requiredSkills: Array<string>, suggestedCourses: Array<string>, suggestedProjects: Array<string>, timelineMonths: bigint): Promise<bigint>;
    filterJobOpportunitiesByLocation(location: string): Promise<Array<JobOpportunity>>;
    getAllJobOpportunities(): Promise<Array<JobOpportunity>>;
    getCallerLearningRoadmaps(): Promise<Array<LearningRoadmap>>;
    getCallerResumes(): Promise<Array<Resume>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getInterviewHistory(): Promise<Array<InterviewSession>>;
    getInterviewSession(sessionId: bigint): Promise<InterviewSession | null>;
    getJobOpportunity(jobId: bigint): Promise<JobOpportunity | null>;
    getLearningRoadmapsByRole(role: string): Promise<Array<LearningRoadmap>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserResumes(userId: Principal): Promise<Array<Resume>>;
    isCallerAdmin(): Promise<boolean>;
    removeJobOpportunity(jobId: bigint): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedJobOpportunities(): Promise<void>;
    submitInterviewAnswers(sessionId: bigint, answers: Array<string>): Promise<void>;
    uploadResume(blob: ExternalBlob, contentType: string, uploadedAt: bigint): Promise<bigint>;
}
