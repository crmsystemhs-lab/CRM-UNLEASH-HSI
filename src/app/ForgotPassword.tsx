import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    const { data: agentData } = await supabase
      .from("employee")
      .select("emp_id")
      .eq("email", email)
      .maybeSingle();

  
    const { data: empData } = await supabase
      .from("subcase_employee")
      .select("subcase_emp_id")
      .eq("email", email)
      .maybeSingle();

    if (!agentData && !empData) {
      setError("No account found with that email address.");
      setLoading(false);
      return;
    }

  
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });

    setLoading(false);

    if (resetError) {
      setError("Failed to send reset email. Please try again.");
    } else {
      setMessage("Password reset email sent! Please check your inbox.");
    }
  };

  return (
    <main
      role="main"
      className="min-h-screen flex items-center justify-center relative overflow-hidden bg-linear-to-b from-[#0e0320] via-[#1a0530] to-[#0f0720] text-white"
    >
      <div className="absolute -top-20 -left-20 w-85 h-85 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(108,61,232,0.18) 0%, transparent 70%)" }} />
      <div className="absolute bottom-30 -right-15 w-70 h-70 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(76,47,199,0.15) 0%, transparent 70%)" }} />

      <div className="relative w-full max-w-md mx-4 z-10">
        <div className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: "linear-gradient(135deg, rgba(108,61,232,0.35), rgba(94,53,216,0.1), rgba(76,47,199,0.25))",
            padding: "1px", borderRadius: "1rem",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor", maskComposite: "exclude",
          }} />

        <div className="bg-[#160a22]/80 backdrop-blur-sm p-10 rounded-2xl shadow-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-center mb-1"
            style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
            Forgot Password
          </h1>
          <p className="text-[#9d8fc4] text-sm text-center mb-8">
            Enter your email to receive a password reset link
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm text-center">
              {message}
            </div>
          )}

          <form onSubmit={handleForgotPassword} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#b3a4d4] mb-1.5 uppercase tracking-widest">
                Email Address
              </label>
              <div className="relative rounded-lg transition-all duration-200"
                style={{ boxShadow: focused ? "0 0 0 2px rgba(108,61,232,0.6)" : "0 0 0 1px rgba(108,61,232,0.2)" }}>
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={focused ? "#a78bfa" : "#6b5fa0"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </div>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder="you@example.com"
                  className="w-full bg-[#0e0720]/60 text-white placeholder-[#4d3d72] text-sm rounded-lg pl-10 pr-4 py-3 outline-none"
                  style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 px-10 py-3 rounded-lg text-base font-semibold text-white bg-linear-to-r from-[#4c2fc7] via-[#5e35d8] to-[#6c3de8] shadow-lg transition-transform active:translate-y-px hover:scale-[1.01] disabled:opacity-50"
              style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
              {loading ? "Checking..." : "Send Reset Link"}
            </button>

            <div className="w-full flex justify-center mt-2">
              <span
                className="text-[#a78bfa] hover:underline text-sm font-semibold cursor-pointer"
                onClick={() => window.history.back()}>
                Back
              </span>
            </div>
          </form>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-56 pointer-events-none z-0">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full">
          <path fill="#2c0b53" d="M0,224L48,197.3C96,171,192,117,288,106.7C384,96,480,128,576,128C672,128,768,96,864,85.3C960,75,1056,85,1152,101.3C1248,117,1344,139,1392,149.3L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" />
          <path fill="#3b0f6b" opacity="0.7" d="M0,256L48,234.7C96,213,192,171,288,181.3C384,192,480,256,576,266.7C672,277,768,235,864,218.7C960,203,1056,213,1152,213.3C1248,213,1344,203,1392,197.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" />
        </svg>
      </div>
    </main>
  );
}