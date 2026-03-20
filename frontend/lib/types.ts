export interface UserProfile {
  name: string | null;
  email: string | null;
  phone: string | null;
  gpa: number | null;
  major: string | null;
  school: string | null;
  year_in_school: string | null;
  graduation_year: number | null;
  state: string | null;
  ethnicity: string | null;
  gender: string | null;
  first_gen: boolean | null;
  financial_need: boolean | null;
  us_citizen: boolean | null;
  military_affiliation: boolean | null;
  skills: string[];
  activities: string[];
  awards: string[];
  work_experience: string[];
  volunteer_work: string[];
  projects: string[];
  is_stem: boolean | null;
  is_business: boolean | null;
  is_healthcare: boolean | null;
  is_arts: boolean | null;
  missing_fields: string[];
}

export interface FollowUpAnswer {
  field: string;
  value: string;
}

export interface Scholarship {
  id: string;
  name: string;
  organization: string;
  amount: string;
  deadline: string;
  description: string;
  requirements: string[];
  url: string;
  tags: string[];
}

export interface ScholarshipMatch {
  scholarship: Scholarship;
  fit_score: number;
  match_reasons: string[];
  missing_requirements: string[];
}

export interface MatchResponse {
  matches: ScholarshipMatch[];
  profile: UserProfile;
}

export const FOLLOW_UP_QUESTIONS: Record<string, { label: string; type: string; options?: string[] }> = {
  gpa: { label: "What is your current GPA?", type: "number" },
  major: { label: "What is your intended major or field of study?", type: "text" },
  year_in_school: {
    label: "What year are you in school?",
    type: "select",
    options: ["high_school", "freshman", "sophomore", "junior", "senior", "graduate"],
  },
  state: { label: "What US state do you currently reside in? (2-letter code)", type: "text" },
  first_gen: {
    label: "Are you a first-generation college student?",
    type: "select",
    options: ["yes", "no"],
  },
  financial_need: {
    label: "Do you have demonstrated financial need (e.g. Pell Grant eligible)?",
    type: "select",
    options: ["yes", "no"],
  },
  us_citizen: {
    label: "Are you a US citizen or permanent resident?",
    type: "select",
    options: ["yes", "no"],
  },
  military_affiliation: {
    label: "Do you have any military affiliation (veteran, active duty, or dependent)?",
    type: "select",
    options: ["yes", "no"],
  },
};
