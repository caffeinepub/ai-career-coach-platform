import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Storage "blob-storage/Storage";
import List "mo:core/List";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";

actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    fullName : Text;
    contact : Text;
    skills : [Text];
    experience : [Text];
    certifications : [Text];
    careerGoals : Text;
  };

  public type Resume = {
    blob : Storage.ExternalBlob;
    contentType : Text;
    uploadedAt : Int;
  };

  public type JobOpportunity = {
    id : Nat;
    title : Text;
    company : Text;
    location : Text;
    description : Text;
    requirements : [Text];
    salaryRange : ?Text;
    postedOn : Int;
  };

  public type InterviewSession = {
    sessionId : Nat;
    questions : [Text];
    answers : [Text];
    feedback : [Text];
    overallScore : Float;
    timestamp : Int;
  };

  public type LearningRoadmap = {
    roadmapId : Nat;
    targetRole : Text;
    requiredSkills : [Text];
    suggestedCourses : [Text];
    suggestedProjects : [Text];
    timelineMonths : Nat;
  };

  public type ATSScore = {
    score : Float;
    keywordMatches : Nat;
    formattingScore : Float;
    grammarScore : Float;
    suggestions : [Text];
  };

  var resumes = Map.empty<Principal, Map.Map<Nat, Resume>>();
  var profiles = Map.empty<Principal, UserProfile>();
  var interviewHistory = Map.empty<Principal, Map.Map<Nat, InterviewSession>>();
  var learningRoadmaps = Map.empty<Principal, Map.Map<Nat, LearningRoadmap>>();
  var jobOpportunities = Map.empty<Nat, JobOpportunity>();
  var nextResumeId = 0;
  var nextInterviewId = 0;
  var nextRoadmapId = 0;
  var nextJobId = 0;

  // Required user profile functions per instructions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  // Resume management
  public shared ({ caller }) func uploadResume(blob : Storage.ExternalBlob, contentType : Text, uploadedAt : Int) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can upload resumes");
    };

    let resume : Resume = {
      blob;
      contentType;
      uploadedAt;
    };

    let userResumes = switch (resumes.get(caller)) {
      case (null) {
        let newMap = Map.empty<Nat, Resume>();
        resumes.add(caller, newMap);
        newMap;
      };
      case (?existing) { existing };
    };

    userResumes.add(nextResumeId, resume);
    nextResumeId += 1;
    nextResumeId - 1;
  };

  public query ({ caller }) func getCallerResumes() : async [Resume] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access resumes");
    };
    switch (resumes.get(caller)) {
      case (null) { [] };
      case (?userResumes) {
        let resumeList = List.empty<Resume>();
        for ((_, resume) in userResumes.entries()) {
          resumeList.add(resume);
        };
        resumeList.toArray();
      };
    };
  };

  public query ({ caller }) func getUserResumes(userId : Principal) : async [Resume] {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own resumes");
    };
    switch (resumes.get(userId)) {
      case (null) { [] };
      case (?userResumes) {
        let resumeList = List.empty<Resume>();
        for ((_, resume) in userResumes.entries()) {
          resumeList.add(resume);
        };
        resumeList.toArray();
      };
    };
  };

  // ATS Scoring
  public shared ({ caller }) func calculateATSScore(resumeId : Nat, jobDescription : Text) : async ATSScore {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can calculate ATS scores");
    };

    // Verify resume ownership
    switch (resumes.get(caller)) {
      case (null) {
        Runtime.trap("No resumes found for user");
      };
      case (?userResumes) {
        switch (userResumes.get(resumeId)) {
          case (null) {
            Runtime.trap("Resume not found or access denied");
          };
          case (?_) {
            // Mock ATS scoring logic
            {
              score = 75.5;
              keywordMatches = 12;
              formattingScore = 85.0;
              grammarScore = 90.0;
              suggestions = [
                "Add more relevant keywords from job description",
                "Improve formatting consistency",
                "Include quantifiable achievements",
              ];
            };
          };
        };
      };
    };
  };

  // Interview management
  public shared ({ caller }) func createInterviewSession(questions : [Text]) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create interview sessions");
    };

    let session : InterviewSession = {
      sessionId = nextInterviewId;
      questions;
      answers = [];
      feedback = [];
      overallScore = 0.0;
      timestamp = 0; // Should use Time.now() in production
    };

    let userInterviews = switch (interviewHistory.get(caller)) {
      case (null) {
        let newMap = Map.empty<Nat, InterviewSession>();
        interviewHistory.add(caller, newMap);
        newMap;
      };
      case (?existing) { existing };
    };

    userInterviews.add(nextInterviewId, session);
    nextInterviewId += 1;
    nextInterviewId - 1;
  };

  public shared ({ caller }) func submitInterviewAnswers(sessionId : Nat, answers : [Text]) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit interview answers");
    };

    switch (interviewHistory.get(caller)) {
      case (null) {
        Runtime.trap("No interview sessions found");
      };
      case (?userInterviews) {
        switch (userInterviews.get(sessionId)) {
          case (null) {
            Runtime.trap("Interview session not found or access denied");
          };
          case (?session) {
            let updatedSession : InterviewSession = {
              sessionId = session.sessionId;
              questions = session.questions;
              answers;
              feedback = ["Good technical knowledge", "Could improve communication"];
              overallScore = 78.5;
              timestamp = session.timestamp;
            };
            userInterviews.add(sessionId, updatedSession);
          };
        };
      };
    };
  };

  public query ({ caller }) func getInterviewHistory() : async [InterviewSession] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access interview history");
    };
    switch (interviewHistory.get(caller)) {
      case (null) { [] };
      case (?userInterviews) { userInterviews.values().toArray() };
    };
  };

  public query ({ caller }) func getInterviewSession(sessionId : Nat) : async ?InterviewSession {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access interview sessions");
    };
    switch (interviewHistory.get(caller)) {
      case (null) { null };
      case (?userInterviews) { userInterviews.get(sessionId) };
    };
  };

  // Learning roadmap management
  public shared ({ caller }) func createLearningRoadmap(
    targetRole : Text,
    requiredSkills : [Text],
    suggestedCourses : [Text],
    suggestedProjects : [Text],
    timelineMonths : Nat,
  ) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create learning roadmaps");
    };

    let roadmap : LearningRoadmap = {
      roadmapId = nextRoadmapId;
      targetRole;
      requiredSkills;
      suggestedCourses;
      suggestedProjects;
      timelineMonths;
    };

    let userRoadmaps = switch (learningRoadmaps.get(caller)) {
      case (null) {
        let newMap = Map.empty<Nat, LearningRoadmap>();
        learningRoadmaps.add(caller, newMap);
        newMap;
      };
      case (?existing) { existing };
    };

    userRoadmaps.add(nextRoadmapId, roadmap);
    nextRoadmapId += 1;
    nextRoadmapId - 1;
  };

  public query ({ caller }) func getCallerLearningRoadmaps() : async [LearningRoadmap] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access learning roadmaps");
    };
    switch (learningRoadmaps.get(caller)) {
      case (null) { [] };
      case (?userRoadmaps) { userRoadmaps.values().toArray() };
    };
  };

  public query ({ caller }) func getLearningRoadmapsByRole(role : Text) : async [LearningRoadmap] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access learning roadmaps");
    };

    switch (learningRoadmaps.get(caller)) {
      case (null) { [] };
      case (?userRoadmaps) {
        let roleSpecificRoadmaps = List.empty<LearningRoadmap>();
        for ((_, roadmap) in userRoadmaps.entries()) {
          if (roadmap.targetRole == role) {
            roleSpecificRoadmaps.add(roadmap);
          };
        };
        roleSpecificRoadmaps.toArray();
      };
    };
  };

  // Skill gap analysis
  public shared ({ caller }) func analyzeSkillGap(jobDescription : Text) : async {
    missingSkills : [Text];
    weakSkills : [Text];
    suggestedCourses : [Text];
  } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can analyze skill gaps");
    };

    // Mock skill gap analysis
    {
      missingSkills = ["Rust", "Blockchain Development"];
      weakSkills = ["System Design", "Distributed Systems"];
      suggestedCourses = [
        "Rust Programming Course",
        "Internet Computer Development",
        "System Design Fundamentals",
      ];
    };
  };

  // Job opportunities
  public query ({ caller }) func getAllJobOpportunities() : async [JobOpportunity] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access job listings");
    };
    jobOpportunities.values().toArray();
  };

  public query ({ caller }) func getJobOpportunity(jobId : Nat) : async ?JobOpportunity {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access job listings");
    };
    jobOpportunities.get(jobId);
  };

  public query ({ caller }) func filterJobOpportunitiesByLocation(location : Text) : async [JobOpportunity] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can filter job listings");
    };

    let filteredJobs = List.empty<JobOpportunity>();
    jobOpportunities.entries().forEach(
      func((_, job)) {
        if (job.location == location) {
          filteredJobs.add(job);
        };
      }
    );
    filteredJobs.toArray();
  };

  public shared ({ caller }) func calculateJobMatchScore(jobId : Nat) : async ?Float {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can calculate job match scores");
    };

    switch (jobOpportunities.get(jobId)) {
      case (null) { null };
      case (?_) {
        // Mock job matching score
        ?82.5;
      };
    };
  };

  // Admin functions
  public shared ({ caller }) func addJobOpportunity(job : JobOpportunity) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add job opportunities");
    };

    let jobWithId : JobOpportunity = {
      id = nextJobId;
      title = job.title;
      company = job.company;
      location = job.location;
      description = job.description;
      requirements = job.requirements;
      salaryRange = job.salaryRange;
      postedOn = job.postedOn;
    };

    jobOpportunities.add(nextJobId, jobWithId);
    nextJobId += 1;
    nextJobId - 1;
  };

  public shared ({ caller }) func removeJobOpportunity(jobId : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can remove job opportunities");
    };

    switch (jobOpportunities.get(jobId)) {
      case (null) { false };
      case (?_) {
        jobOpportunities.remove(jobId);
        true;
      };
    };
  };

  public shared ({ caller }) func seedJobOpportunities() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can seed job listings");
    };

    let job1 : JobOpportunity = {
      id = nextJobId;
      title = "Software Engineer";
      company = "IC Consulting Inc.";
      location = "Remote";
      description = "Develop Internet Computer applications in Motoko and Rust.";
      requirements = [
        "Bachelor's degree in Computer Science",
        "3+ years of software development experience",
        "Proficiency in Motoko, Rust or JavaScript",
        "Knowledge of distributed systems",
      ];
      salaryRange = ?"100,000-150,000 CHF";
      postedOn = 2345678901;
    };

    let job2 : JobOpportunity = {
      id = nextJobId + 1;
      title = "Blockchain Developer";
      company = "Web3 Solutions";
      location = "Berlin, Germany";
      description = "Design and implement blockchain applications.";
      requirements = [
        "Bachelor's degree in Computer Science",
        "5+ years experience in software development",
        "Proficiency in Rust, Go or Solidity",
        "Experience with DFINITY frameworks",
      ];
      salaryRange = ?"120,000 - 180,000 CHF";
      postedOn = 2345678956;
    };

    jobOpportunities.add(nextJobId, job1);
    jobOpportunities.add(nextJobId + 1, job2);
    nextJobId += 2;
  };
};
