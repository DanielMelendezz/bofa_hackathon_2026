"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { matchScholarships } from "@/lib/api";
import { ScholarshipMatch, UserProfile, FollowUpAnswer } from "@/lib/types";

function ScoreRing({ score }: { score: number }) {
  const color =
    score >= 80 ? "text-green-600" : score >= 60 ? "text-blue-600" : "text-amber-500";
  const bg =
    score >= 80 ? "bg-green-50 border-green-200" : score >= 60 ? "bg-blue-50 border-blue-200" : "bg-amber-50 border-amber-200";

  return (
    <div className={`flex flex-col items-center justify-center w-16 h-16 rounded-full border-2 ${bg} shrink-0`}>
      <span className={`text-xl font-bold leading-none ${color}`}>{score}</span>
      <span className="text-xs text-slate-400 font-medium mt-0.5">fit</span>
    </div>
  );
}

function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 80 ? "bg-green-500" : score >= 60 ? "bg-blue-500" : "bg-amber-400";
  return (
    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

function MatchCard({ match, rank }: { match: ScholarshipMatch; rank: number }) {
  const [expanded, setExpanded] = useState(rank <= 3);
  const { scholarship: s, fit_score, match_reasons, missing_requirements } = match;

  const amountColor =
    fit_score >= 80
      ? "text-green-700 bg-green-50"
      : fit_score >= 60
      ? "text-blue-700 bg-blue-50"
      : "text-amber-700 bg-amber-50";

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-slide-up hover:shadow-md transition-shadow">
      <div
        className="p-5 cursor-pointer"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-start gap-4">
          <ScoreRing score={fit_score} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-slate-900 text-base leading-snug">{s.name}</h3>
                <p className="text-sm text-slate-500 mt-0.5">{s.organization}</p>
              </div>
              <span className={`text-sm font-semibold px-2.5 py-1 rounded-lg shrink-0 ${amountColor}`}>
                {s.amount.split("(")[0].trim()}
              </span>
            </div>
            <div className="mt-2.5">
              <ScoreBar score={fit_score} />
            </div>
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Deadline: {s.deadline}
              </span>
              <button
                className="ml-auto text-blue-500 font-medium hover:text-blue-700 flex items-center gap-0.5 transition-colors"
                onClick={(e) => { e.stopPropagation(); setExpanded((x) => !x); }}
              >
                {expanded ? "Less" : "Details"}
                <svg
                  className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 px-5 py-4 space-y-4 bg-slate-50/50">
          <p className="text-sm text-slate-600 leading-relaxed">{s.description}</p>

          {match_reasons.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Why you match
              </h4>
              <ul className="space-y-1.5">
                {match_reasons.map((r, i) => (
                  <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5 shrink-0">✓</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {missing_requirements.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Check before applying
              </h4>
              <ul className="space-y-1.5">
                {missing_requirements.map((r, i) => (
                  <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                    <span className="text-amber-400 mt-0.5 shrink-0">⚠</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {s.tags.slice(0, 6).map((tag) => (
              <span key={tag} className="text-xs bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full border border-slate-200">
                {tag}
              </span>
            ))}
          </div>

          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            Apply Now
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  const steps = [
    "Embedding your profile…",
    "Searching 55 scholarships…",
    "AI scoring your top matches…",
    "Ranking results…",
  ];
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((s) => Math.min(s + 1, steps.length - 1));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
      <div className="relative w-20 h-20 mb-8">
        <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
        <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
      </div>
      <h2 className="text-xl font-bold text-slate-800 mb-2">Finding your matches</h2>
      <div className="h-6 flex items-center">
        <p className="text-slate-500 text-sm animate-fade-in" key={currentStep}>
          {steps[currentStep]}
        </p>
      </div>
      <div className="flex gap-1.5 mt-6">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i <= currentStep ? "w-8 bg-blue-500" : "w-2 bg-slate-200"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const [matches, setMatches] = useState<ScholarshipMatch[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "strong" | "good">("all");

  const load = useCallback(async () => {
    const storedProfile = localStorage.getItem("scholar_profile");
    const storedAnswers = localStorage.getItem("scholar_answers");

    if (!storedProfile) {
      router.push("/");
      return;
    }

    const parsedProfile: UserProfile = JSON.parse(storedProfile);
    const parsedAnswers: FollowUpAnswer[] = storedAnswers ? JSON.parse(storedAnswers) : [];

    setProfile(parsedProfile);
    setLoading(true);
    setError("");

    try {
      const result = await matchScholarships(parsedProfile, parsedAnswers);
      setMatches(result.matches);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load matches.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = matches.filter((m) => {
    if (filter === "strong") return m.fit_score >= 80;
    if (filter === "good") return m.fit_score >= 60;
    return true;
  });

  const totalValue = matches
    .slice(0, 5)
    .reduce((sum, m) => {
      const num = m.scholarship.amount.match(/[\d,]+/);
      if (num) return sum + parseInt(num[0].replace(/,/g, ""), 10);
      return sum;
    }, 0);

  if (loading) return <LoadingState />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-4">
          <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Matching failed</h2>
        <p className="text-slate-500 text-sm mb-6 max-w-sm text-center">{error}</p>
        <div className="flex gap-3">
          <button onClick={load} className="bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors">
            Try Again
          </button>
          <button onClick={() => router.push("/")} className="text-slate-600 border border-slate-300 text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          {["Upload Resume", "Review Profile", "Get Matches"].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full ${
                  i === 2
                    ? "bg-blue-600 text-white"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {i < 2 && (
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
        <h1 className="text-2xl font-bold text-slate-900">
          {profile?.name ? `${profile.name.split(" ")[0]}'s` : "Your"} Scholarship Matches
        </h1>
        <p className="text-slate-500 mt-1">
          Found {matches.length} scholarships ranked by fit score.
          {matches.filter((m) => m.fit_score >= 70).length > 0 &&
            ` ${matches.filter((m) => m.fit_score >= 70).length} strong matches.`}
        </p>
      </div>

      {/* Stats Bar */}
      {matches.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Total Matches",
              value: matches.length,
              sub: "scholarships",
              color: "text-blue-600",
            },
            {
              label: "Strong Matches",
              value: matches.filter((m) => m.fit_score >= 80).length,
              sub: "score 80+",
              color: "text-green-600",
            },
            {
              label: "Top Award",
              value: matches[0] ? `${matches[0].fit_score}` : "–",
              sub: "highest fit score",
              color: "text-purple-600",
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-center">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{stat.sub}</div>
              <div className="text-xs font-medium text-slate-600 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      {matches.length > 0 && (
        <div className="flex items-center gap-2 mb-5">
          <span className="text-sm text-slate-500 font-medium">Filter:</span>
          {[
            { key: "all", label: `All (${matches.length})` },
            {
              key: "strong",
              label: `Strong 80+ (${matches.filter((m) => m.fit_score >= 80).length})`,
            },
            {
              key: "good",
              label: `Good 60+ (${matches.filter((m) => m.fit_score >= 60).length})`,
            },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key as typeof filter)}
              className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filter === f.key
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            onClick={() => router.push("/profile")}
            className="ml-auto text-sm text-slate-500 hover:text-slate-700 font-medium flex items-center gap-1"
          >
            ← Edit Profile
          </button>
        </div>
      )}

      {/* Match Cards */}
      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((match, i) => (
            <MatchCard key={match.scholarship.id} match={match} rank={i + 1} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="font-semibold text-slate-700">No matches for this filter</h3>
          <p className="text-slate-400 text-sm mt-1">Try switching to "All" to see all results.</p>
        </div>
      )}

      {/* Footer CTA */}
      {matches.length > 0 && (
        <div className="mt-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white text-center">
          <h3 className="font-bold text-lg mb-1">
            You could qualify for {matches.length} scholarships
          </h3>
          <p className="text-blue-100 text-sm mb-4">
            Start with your top matches and work through them one at a time.
          </p>
          <button
            onClick={() => router.push("/")}
            className="bg-white text-blue-700 font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-blue-50 transition-colors"
          >
            Upload Another Resume
          </button>
        </div>
      )}
    </div>
  );
}
