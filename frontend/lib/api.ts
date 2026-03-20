import { UserProfile, FollowUpAnswer, MatchResponse } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function parseResume(file: File): Promise<UserProfile> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/api/resume/parse`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  const data = await res.json();
  return data.profile as UserProfile;
}

export async function matchScholarships(
  profile: UserProfile,
  answers: FollowUpAnswer[]
): Promise<MatchResponse> {
  const res = await fetch(`${API_URL}/api/scholarships/match`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, answers }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json() as Promise<MatchResponse>;
}
