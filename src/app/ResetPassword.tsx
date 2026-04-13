import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
   
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setSessionReady(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError("Failed to reset password. Please try again.");
    } else {
      setMessage("Password reset successful! You can now sign in.");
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
            Reset Password
          </h1>
          <p className="text-[#9d8fc4] text-sm text-center mb-8">
            Enter your new password below
          </p>

          {!sessionReady && !message && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-[#1a0f2e] border border-[#3b2f6e] text-[#9d8fc4] text-sm text-center">
              Verifying your reset link...
            </div>
          )}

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

          {sessionReady && !message && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#b3a4d4] mb-1.5 uppercase tracking-widest">
                  New Password
                </label>
                <div className="relative rounded-lg transition-all duration-200">
                  <input type={showPassword ? "text" : "password"} required value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full bg-[#0e0720]/60 text-white placeholder-[#4d3d72] text-sm rounded-lg px-4 py-3 pr-11 outline-none"
                    style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }} />
                  <button type="button" onClick={() => setShowPassword(v => !v)}
                    className="absolute inset-y-0 right-3.5 flex items-center text-[#6b5fa0] hover:text-[#a78bfa] transition-colors">
                    {showPassword ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#b3a4d4] mb-1.5 uppercase tracking-widest">
                  Confirm Password
                </label>
                <div className="relative rounded-lg transition-all duration-200">
                  <input type={showConfirmPassword ? "text" : "password"} required value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full bg-[#0e0720]/60 text-white placeholder-[#4d3d72] text-sm rounded-lg px-4 py-3 pr-11 outline-none"
                    style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }} />
                  <button type="button" onClick={() => setShowConfirmPassword(v => !v)}
                    className="absolute inset-y-0 right-3.5 flex items-center text-[#6b5fa0] hover:text-[#a78bfa] transition-colors">
                    {showConfirmPassword ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-400 mt-1.5 font-semibold">Passwords don't match</p>
                )}
              </div>
              <button type="submit" disabled={loading}
                className="w-full mt-2 px-10 py-3 rounded-lg text-base font-semibold text-white bg-linear-to-r from-[#4c2fc7] via-[#5e35d8] to-[#6c3de8] shadow-lg transition-transform active:translate-y-px hover:scale-[1.01] disabled:opacity-50"
                style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}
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