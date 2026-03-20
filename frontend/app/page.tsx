"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { parseResume } from "@/lib/api";

type Step = "idle" | "uploading" | "parsing" | "error";

const FEATURES = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: "Resume-Powered",
    desc: "Just upload your resume — no long forms or questionnaires.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    title: "AI-Matched",
    desc: "Semantic search + LLM scoring finds your best-fit scholarships.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    title: "Fit Scores",
    desc: "Every match includes a 0–100 score with specific reasons why you qualify.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const processFile = useCallback(
    async (file: File) => {
      setErrorMsg("");
      setStep("uploading");

      try {
        setStep("parsing");
        const profile = await parseResume(file);
        localStorage.setItem("scholar_profile", JSON.stringify(profile));
        router.push("/profile");
      } catch (err: unknown) {
        setStep("error");
        setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    },
    [router]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (accepted) => {
      if (accepted.length > 0) processFile(accepted[0]);
    },
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: step === "parsing" || step === "uploading",
  });

  const isLoading = step === "uploading" || step === "parsing";

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-5 border border-blue-100">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse inline-block" />
          Hackathon Demo — ScholarAI
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4 leading-tight tracking-tight">
          Your resume is your
          <span className="text-blue-600"> scholarship application</span>
        </h1>
        <p className="text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
          Upload your resume and AI will analyze your profile to find scholarships you actually
          qualify for — with a personalized fit score and match reasoning.
        </p>
      </div>

      {/* Upload Zone */}
      <div className="max-w-2xl mx-auto mb-16">
        <div
          {...getRootProps()}
          className={`
            relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200
            ${isDragActive ? "border-blue-500 bg-blue-50 scale-[1.01]" : "border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50"}
            ${isLoading ? "cursor-not-allowed opacity-80" : ""}
          `}
        >
          <input {...getInputProps()} />

          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
              </div>
              <div>
                <p className="font-semibold text-slate-800 text-lg">
                  {step === "uploading" ? "Reading your resume…" : "AI is analyzing your profile…"}
                </p>
                <p className="text-slate-500 text-sm mt-1">
                  {step === "parsing" ? "Extracting your experience, skills, and more" : ""}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                  isDragActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"
                }`}
              >
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-slate-800 text-lg">
                  {isDragActive ? "Drop it here!" : "Drop your resume here"}
                </p>
                <p className="text-slate-500 text-sm mt-1">
                  or{" "}
                  <span className="text-blue-600 font-medium underline underline-offset-2">
                    click to browse
                  </span>{" "}
                  — PDF only, max 10 MB
                </p>
              </div>
            </div>
          )}
        </div>

        {step === "error" && (
          <div className="mt-4 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 animate-slide-up">
            <svg className="w-5 h-5 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium">Upload failed</p>
              <p className="mt-0.5 text-red-600">{errorMsg}</p>
              <button
                onClick={() => setStep("idle")}
                className="mt-2 underline font-medium hover:no-underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feature Cards */}
      <div className="grid sm:grid-cols-3 gap-5 max-w-3xl mx-auto mb-16">
        {FEATURES.map((f) => (
          <div key={f.title} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              {f.icon}
            </div>
            <h3 className="font-semibold text-slate-800 mb-1">{f.title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="max-w-2xl mx-auto">
        <h2 className="text-center text-sm font-semibold text-slate-400 uppercase tracking-widest mb-6">
          How it works
        </h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-0">
          {[
            { n: "1", label: "Upload Resume" },
            { n: "2", label: "Confirm Profile" },
            { n: "3", label: "Get Matches" },
          ].map((s, i) => (
            <div key={s.n} className="flex items-center gap-3">
              <div className="flex flex-col items-center text-center">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center">
                  {s.n}
                </div>
                <span className="text-sm text-slate-600 mt-2 font-medium w-24">{s.label}</span>
              </div>
              {i < 2 && (
                <div className="hidden sm:block w-16 h-px bg-slate-300 mx-1" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
