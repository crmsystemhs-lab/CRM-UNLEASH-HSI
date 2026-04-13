import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const headers = {
      apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    };

    const encodedEmail = encodeURIComponent(email);

   
    const agentRes = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/employee?select=emp_id&email=eq.${encodedEmail}`,
      { headers }
    );
    const agents = await agentRes.json();
    console.log("agent result:", agents, "ok:", agentRes.ok);


    const empRes = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/subcase_employee?select=subcase_emp_id&email=eq.${encodedEmail}`,
      { headers }
    );
    const subcaseEmps = await empRes.json();
    console.log("subcase_employee result:", subcaseEmps, "ok:", empRes.ok);

    const isAgent = agentRes.ok && Array.isArray(agents) && agents.length > 0;
    const isEmployee = empRes.ok && Array.isArray(subcaseEmps) && subcaseEmps.length > 0;

    if (!isAgent && !isEmployee) {
      setError("Your email is not registered. Please contact your admin.");
      setLoading(false);
      return;
    }

  
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    const authId = signUpData?.user?.id;


    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      console.error("Auto sign-in failed:", signInError);
      setError("Account created but auto-login failed. Please sign in manually.");
      setLoading(false);
      return;
    }


    if (authId) {
      const table = isAgent ? "employee" : "subcase_employee";
      
      const { data: updateData, error: updateError } = await supabase
        .from(table)
        .update({ auth_id: authId })
        .eq("email", email);

      if (updateError) {
        console.error("Failed to save auth_id:", updateError);
        setError(`Failed to link authentication: ${updateError.message}`);
        setLoading(false);
        return;
      }

      console.log("auth_id saved successfully", updateData);
    }

    setLoading(false);
    if (isEmployee) {
      navigate("/employee/dashboard");
    } else {
      navigate("/agent/dashboard");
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
            Create Account
          </h1>
          <p className="text-[#9d8fc4] text-sm text-center mb-8">
            Sign up using your registered email
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-[#b3a4d4] mb-1.5 uppercase tracking-widest">
                Email Address
              </label>
              <div className="relative rounded-lg transition-all duration-200"
                style={{ boxShadow: focused === "email" ? "0 0 0 2px rgba(108,61,232,0.6)" : "0 0 0 1px rgba(108,61,232,0.2)" }}>
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={focused === "email" ? "#a78bfa" : "#6b5fa0"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </div>
                <input type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")} onBlur={() => setFocused(null)}
                  placeholder="you@example.com"
                  className="w-full bg-[#0e0720]/60 text-white placeholder-[#4d3d72] text-sm rounded-lg pl-10 pr-4 py-3 outline-none"
                  style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-[#b3a4d4] mb-1.5 uppercase tracking-widest">
                Password
              </label>
              <div className="relative rounded-lg transition-all duration-200"
                style={{ boxShadow: focused === "password" ? "0 0 0 2px rgba(108,61,232,0.6)" : "0 0 0 1px rgba(108,61,232,0.2)" }}>
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={focused === "password" ? "#a78bfa" : "#6b5fa0"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <input type={showPassword ? "text" : "password"} required value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")} onBlur={() => setFocused(null)}
                  placeholder="••••••••"
                  className="w-full bg-[#0e0720]/60 text-white placeholder-[#4d3d72] text-sm rounded-lg pl-10 pr-11 py-3 outline-none"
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

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-semibold text-[#b3a4d4] mb-1.5 uppercase tracking-widest">
                Confirm Password
              </label>
              <div className="relative rounded-lg transition-all duration-200"
                style={{ boxShadow: focused === "confirm" ? "0 0 0 2px rgba(108,61,232,0.6)" : "0 0 0 1px rgba(108,61,232,0.2)" }}>
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={focused === "confirm" ? "#a78bfa" : "#6b5fa0"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <input type={showConfirm ? "text" : "password"} required value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onFocus={() => setFocused("confirm")} onBlur={() => setFocused(null)}
                  placeholder="••••••••"
                  className="w-full bg-[#0e0720]/60 text-white placeholder-[#4d3d72] text-sm rounded-lg pl-10 pr-11 py-3 outline-none"
                  style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }} />
                <button type="button" onClick={() => setShowConfirm(v => !v)}
                  className="absolute inset-y-0 right-3.5 flex items-center text-[#6b5fa0] hover:text-[#a78bfa] transition-colors">
                  {showConfirm ? (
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

            <button type="submit" disabled={loading}
              className="w-full mt-2 px-10 py-3 rounded-lg text-base font-semibold text-white bg-linear-to-r from-[#4c2fc7] via-[#5e35d8] to-[#6c3de8] shadow-lg transition-transform active:translate-y-px hover:scale-[1.01] disabled:opacity-50"
              style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-[#9d8fc4] mt-6">
            Already have an account?{" "}
            <button onClick={() => navigate("/signin")}
              className="text-[#a78bfa] hover:underline font-semibold">
              Sign In
            </button>
          </p>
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