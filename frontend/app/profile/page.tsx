"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserProfile, FollowUpAnswer, FOLLOW_UP_QUESTIONS } from "@/lib/types";

const YEAR_LABELS: Record<string, string> = {
  high_school: "High School",
  freshman: "Freshman",
  sophomore: "Sophomore",
  junior: "Junior",
  senior: "Senior",
  graduate: "Graduate",
};

function TagList({ items, color = "blue" }: { items: string[]; color?: string }) {
  if (!items.length) return <span className="text-slate-400 text-sm italic">None listed</span>;
  const cls =
    color === "blue"
      ? "bg-blue-50 text-blue-700 border-blue-100"
      : color === "green"
      ? "bg-green-50 text-green-700 border-green-100"
      : "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.slice(0, 12).map((item) => (
        <span key={item} className={`text-xs font-medium px-2.5 py-1 rounded-full border ${cls}`}>
          {item}
        </span>
      ))}
      {items.length > 12 && (
        <span className="text-xs text-slate-400 self-center">+{items.length - 12} more</span>
      )}
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string | null | undefined | boolean | number }) {
  const display =
    value === null || value === undefined
      ? null
      : typeof value === "boolean"
      ? value
        ? "Yes"
        : "No"
      : String(value);

  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</span>
      {display ? (
        <span className="text-sm font-medium text-slate-800">{display}</span>
      ) : (
        <span className="text-sm text-slate-400 italic">Not detected</span>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("scholar_profile");
    if (!stored) {
      router.push("/");
      return;
    }
    setProfile(JSON.parse(stored));
  }, [router]);

  if (!profile) return null;

  const missingFields = profile.missing_fields || [];

  const handleAnswer = (field: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    const followUpAnswers: FollowUpAnswer[] = Object.entries(answers).map(([field, value]) => ({
      field,
      value,
    }));
    localStorage.setItem("scholar_answers", JSON.stringify(followUpAnswers));
    router.push("/results");
  };

  const fieldGroups = [
    {
      title: "Academic Profile",
      icon: "🎓",
      fields: [
        { label: "Name", value: profile.name },
        { label: "School", value: profile.school },
        { label: "Major", value: profile.major },
        { label: "Year", value: profile.year_in_school ? YEAR_LABELS[profile.year_in_school] ?? profile.year_in_school : null },
        { label: "GPA", value: profile.gpa },
        { label: "Graduation Year", value: profile.graduation_year },
        { label: "State", value: profile.state },
      ],
    },
    {
      title: "Background",
      icon: "🌎",
      fields: [
        { label: "Ethnicity", value: profile.ethnicity },
        { label: "Gender", value: profile.gender },
        { label: "First-Gen Student", value: profile.first_gen },
        { label: "Financial Need", value: profile.financial_need },
        { label: "US Citizen / Resident", value: profile.us_citizen },
        { label: "Military Affiliation", value: profile.military_affiliation },
      ],
    },
  ];

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          {["Upload Resume", "Review Profile", "Get Matches"].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full ${
                  i === 1
                    ? "bg-blue-600 text-white"
                    : i === 0
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {i === 0 && (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {label}
              </div>
              {i < 2 && <span className="text-slate-300">›</span>}
            </div>
          ))}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Review Your Profile</h1>
        <p className="text-slate-500 mt-1">
          We extracted this from your resume. Answer the quick questions below to improve your
          matches.
        </p>
      </div>

      {/* Extracted Profile */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm mb-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
          <h2 className="font-semibold text-slate-800">What we found in your resume</h2>
        </div>
        <div className="p-6 space-y-6">
          {fieldGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                {group.icon} {group.title}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {group.fields.map((f) => (
                  <ProfileField key={f.label} label={f.label} value={f.value} />
                ))}
              </div>
            </div>
          ))}

          {/* Skills & Activities */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">
                🛠 Skills
              </h3>
              <TagList items={profile.skills} color="blue" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">
                🏃 Activities & Organizations
              </h3>
              <TagList items={profile.activities} color="green" />
            </div>
            {profile.awards.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  🏆 Awards & Honors
                </h3>
                <TagList items={profile.awards} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Follow-up Questions */}
      {missingFields.length > 0 && (
        <div className="bg-white border border-amber-200 rounded-2xl shadow-sm mb-6 overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100 bg-amber-50 flex items-center gap-2">
            <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="font-semibold text-amber-800">
              Quick Questions ({missingFields.length})
            </h2>
            <span className="ml-auto text-xs text-amber-600 font-medium">
              Improves match accuracy
            </span>
          </div>
          <div className="p-6 space-y-5">
            {missingFields.map((field) => {
              const q = FOLLOW_UP_QUESTIONS[field];
              if (!q) return null;
              return (
                <div key={field}>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    {q.label}
                  </label>
                  {q.type === "select" ? (
                    <select
                      value={answers[field] || ""}
                      onChange={(e) => handleAnswer(field, e.target.value)}
                      className="w-full sm:w-72 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                      <option value="">Select an option…</option>
                      {q.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt.charAt(0).toUpperCase() + opt.slice(1).replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={q.type}
                      value={answers[field] || ""}
                      onChange={(e) => handleAnswer(field, e.target.value)}
                      placeholder={field === "gpa" ? "e.g. 3.8" : field === "state" ? "e.g. TX" : ""}
                      className="w-full sm:w-72 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Submit */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push("/")}
          className="text-sm text-slate-500 hover:text-slate-700 font-medium flex items-center gap-1"
        >
          ← Upload different resume
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex items-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-7 py-3 rounded-xl text-sm shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Loading…
            </>
          ) : (
            <>
              Find My Scholarships
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
