import Link from "next/link";
import {
  Sparkles,
  FileText,
  Briefcase,
  Zap,
  BadgeCheck,
  Download,
  History,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import Reveal from "./Reveal";

const btnFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-indigo-50 text-gray-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-gray-200">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </span>
            <span className="text-lg sm:text-xl font-bold text-gray-900">
              ResumeAI
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className={`inline-flex text-gray-700 hover:text-indigo-600 font-semibold py-2 px-3 sm:px-4 rounded-lg transition hover:scale-[1.02] active:scale-[0.98] ${btnFocus}`}
            >
              Login
            </Link>
            <Link
              href="/signup"
              className={`bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-3 sm:px-4 rounded-lg transition hover:scale-[1.02] active:scale-[0.98] ${btnFocus}`}
            >
              Sign Up
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <Reveal>
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-8">
            <Sparkles className="w-4 h-4" />
            AI-Powered Resume Tailoring
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight max-w-4xl mx-auto mb-6">
            Tailor Your Resume to Any Job in{" "}
            <span className="text-indigo-600">Seconds</span> with AI
          </h1>

          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Paste your resume and a job description, and let AI rewrite it to
            match the role — ATS-friendly, keyword-optimized, and ready to
            download in minutes. Save hours of manual editing and stand out to
            recruiters.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/signup"
              className={`bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-lg py-4 px-10 rounded-lg shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 transition hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto ${btnFocus}`}
            >
              Get Started Free
            </Link>
            <Link
              href="#how-it-works"
              className={`bg-white hover:bg-gray-50 text-gray-800 font-semibold text-lg py-4 px-10 rounded-lg border-2 border-gray-200 transition hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto ${btnFocus}`}
            >
              See How It Works
            </Link>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Free to start — no credit card required
          </p>
        </section>
      </Reveal>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="container mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <Reveal className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            Three simple steps between you and a perfectly tailored resume.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <Reveal delay={0}>
            <div className="relative bg-white rounded-2xl shadow-xl p-8 text-center transition hover:shadow-2xl hover:-translate-y-0.5">
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center">
                1
              </div>
              <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                <FileText className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Paste Your Resume
              </h3>
              <p className="text-gray-600">
                Drop in your current resume text. Any format works — we handle
                the rest.
              </p>
            </div>
          </Reveal>

          {/* Step 2 */}
          <Reveal delay={75}>
            <div className="relative bg-white rounded-2xl shadow-xl p-8 text-center transition hover:shadow-2xl hover:-translate-y-0.5">
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center">
                2
              </div>
              <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                <Briefcase className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Paste the Job Description
              </h3>
              <p className="text-gray-600">
                Add the job posting you&apos;re targeting so the AI knows
                exactly what to match.
              </p>
            </div>
          </Reveal>

          {/* Step 3 */}
          <Reveal delay={150}>
            <div className="relative bg-white rounded-2xl shadow-xl p-8 text-center transition hover:shadow-2xl hover:-translate-y-0.5">
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center">
                3
              </div>
              <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                <Sparkles className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Get Your AI-Tailored Resume Instantly
              </h3>
              <p className="text-gray-600">
                Review, copy, or download your optimized resume in seconds.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to Land the Job
          </h2>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            Built to make your application stand out — without the busywork.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Reveal delay={0}>
            <FeatureCard
              icon={<Sparkles className="w-6 h-6" />}
              title="AI-Powered Tailoring"
              description="Advanced AI rewrites your experience to match each role's requirements and tone."
            />
          </Reveal>
          <Reveal delay={75}>
            <FeatureCard
              icon={<BadgeCheck className="w-6 h-6" />}
              title="ATS-Friendly Formatting"
              description="Clean, parseable structure that passes through applicant tracking systems effortlessly."
            />
          </Reveal>
          <Reveal delay={150}>
            <FeatureCard
              icon={<Download className="w-6 h-6" />}
              title="PDF Download"
              description="Export a polished, readable PDF of your tailored resume with one click."
            />
          </Reveal>
          <Reveal delay={0}>
            <FeatureCard
              icon={<History className="w-6 h-6" />}
              title="Resume History & Management"
              description="Every tailored resume is saved automatically, so you can revisit and compare them anytime."
            />
          </Reveal>
          <Reveal delay={75}>
            <FeatureCard
              icon={<Rocket className="w-6 h-6" />}
              title="Fast & Free to Start"
              description="Generate a tailored resume in seconds. Free to begin, no credit card required."
            />
          </Reveal>
          <Reveal delay={150}>
            <FeatureCard
              icon={<ShieldCheck className="w-6 h-6" />}
              title="Secure & Private"
              description="Your data stays protected and only you can access your resumes and history."
            />
          </Reveal>
        </div>
      </section>

      {/* CTA Band */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal>
          <div className="bg-indigo-600 rounded-3xl p-10 sm:p-16 text-center text-white shadow-2xl shadow-indigo-600/30">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to Land Your Dream Job?
            </h2>
            <p className="text-lg text-indigo-100 mb-8 max-w-xl mx-auto">
              Join ResumeAI today and turn every application into your best
              shot.
            </p>
            <Link
              href="/signup"
              className={`inline-flex items-center gap-2 bg-white text-indigo-600 hover:bg-indigo-50 font-semibold text-lg py-4 px-10 rounded-lg transition hover:scale-[1.02] active:scale-[0.98] ${btnFocus}`}
            >
              <Zap className="w-5 h-5" />
              Get Started Free
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </span>
            <span className="font-bold text-gray-900">ResumeAI</span>
          </div>
          <p className="text-sm text-gray-500 text-center sm:text-left">
            Tailor your resume to any job with AI. Fast, free, and secure.
          </p>
          <p className="text-sm text-gray-400">
            © 2026 ResumeAI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 transition hover:shadow-2xl hover:-translate-y-0.5">
      <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-5">
        <span className="text-indigo-600">{icon}</span>
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}