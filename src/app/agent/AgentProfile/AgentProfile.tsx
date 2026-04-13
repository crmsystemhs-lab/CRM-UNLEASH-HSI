import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import AgentNavbar from "../agentNavBar/agentNavBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SignOutModal } from "@/components/ui/SignOutModal";
import { Loader2, CheckCircle2, XCircle, UserCircle2, Clock } from "lucide-react";

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/agent/dashboard",
  "my-cases": "/agent/my-cases",
  "all-cases": "/agent/all-cases",
};

const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(Object.entries(NAV_ROUTES).map(([k, v]) => [v, k])),
  "/agent/agent-profile": "agent-profile",
};

export default function AgentProfile() {
  const navigate = useNavigate();
  const location = useLocation();

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "agent-profile";
  const handleNavigate = (key: string) => {
    const r = NAV_ROUTES[key];
    if (r) navigate(r);
  };

  const [email, setEmail]         = useState("");
  const [agentName, setAgentName] = useState("");
  const [department, setDepartment] = useState("");
  const [lastSignIn, setLastSignIn] = useState("");
  const [lastCase, setLastCase]   = useState<{
    case_id: string;
    title: string;
    assigned_at: string;
  } | null>(null);

  const [oldPw, setOldPw]         = useState("");
  const [newPw, setNewPw]         = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg]         = useState<{ ok: boolean; text: string } | null>(null);

  const [showOldPw, setShowOldPw]         = useState(false);
  const [showNewPw, setShowNewPw]         = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [showSignOut, setShowSignOut] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/signin"); return; }

      setEmail(user.email ?? "");
      setLastSignIn(user.last_sign_in_at ?? "");

      const { data: empData } = await supabase
        .from("employee")
        .select("name, emp_id, department")
        .eq("email", user.email)
        .limit(1);

      if (empData && empData.length > 0) {
        const emp = empData[0];
        setAgentName(emp.name ?? "");
        setDepartment(emp.department ?? "");

        if (emp.emp_id) {
          const { data: caseData } = await supabase
            .from("cases")
            .select("case_id, subject, created_at")
            .eq("assigned_to", emp.emp_id)
            .order("created_at", { ascending: false })
            .limit(1);

          if (caseData && caseData.length > 0) {
            setLastCase({
              case_id: caseData[0].case_id,
              title: caseData[0].subject,
              assigned_at: caseData[0].created_at,
            });
          }
        }
      }
    })();
  }, [navigate]);

  const initials = agentName
    ? agentName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "AG";

  const formatDate = (iso: string) =>
    iso
      ? new Date(iso).toLocaleString("en-PH", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "N/A";

  const handleChangePw = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (!oldPw || !newPw || !confirmPw) { setPwMsg({ ok: false, text: "Fill in all fields." }); return; }
    if (newPw !== confirmPw)            { setPwMsg({ ok: false, text: "Passwords do not match." }); return; }
    if (newPw.length < 6)              { setPwMsg({ ok: false, text: "Minimum 6 characters." }); return; }

    setPwLoading(true);
    try {
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password: oldPw });
      if (signInErr) throw new Error("Current password is incorrect.");
      const { error: updateErr } = await supabase.auth.updateUser({ password: newPw });
      if (updateErr) throw new Error(updateErr.message);
      setPwMsg({ ok: true, text: "Password changed successfully!" });
      setOldPw(""); setNewPw(""); setConfirmPw("");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to change password.";
      setPwMsg({ ok: false, text: msg });
    } finally {
      setPwLoading(false);
    }
  };

  const MsgAlert = ({ msg }: { msg: { ok: boolean; text: string } }) => (
    <div
      className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold border ${
        msg.ok
          ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
          : "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400"
      }`}
    >
      {msg.ok
        ? <CheckCircle2 className="w-4 h-4 shrink-0" />
        : <XCircle className="w-4 h-4 shrink-0" />}
      {msg.text}
    </div>
  );

  const EyeIcon = ({ show }: { show: boolean }) =>
    show ? (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
        <line x1="2" x2="22" y1="2" y2="22" />
      </svg>
    ) : (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );

  return (
    <div
      className="min-h-screen bg-[#f6f5fb] text-[#18122B] dark:bg-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <AgentNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onProfileClick={() => navigate("/agent/agent-profile")}
        agentName={agentName || "Agent"}
      />
      <SignOutModal
        show={showSignOut}
        onCancel={() => setShowSignOut(false)}
        onConfirm={() => { setShowSignOut(false); navigate("/signin"); }}
      />

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-1">My Profile</h1>
            <p className="text-sm text-[#7c6fa0] dark:text-[#9d8fc4]">View and manage your account information</p>
          </div>
          <Button variant="destructive" className="rounded-xl font-semibold" onClick={() => setShowSignOut(true)}>
            Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — Identity + Session */}
          <div className="flex flex-col gap-6">

            {/* Identity Card */}
            <Card className="rounded-2xl border-[#e5e2f0] dark:border-white/10 dark:bg-white/5 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#a78bfa]" />
              <CardContent className="flex flex-col items-center pt-8 pb-6 gap-3">
                <div className="w-24 h-24 rounded-full ring-4 ring-[#ede9ff] dark:ring-[#3b2f6e] bg-gradient-to-br from-[#6d28d9] to-[#a78bfa] flex items-center justify-center shadow-md">
                  <span className="text-white text-2xl font-black">{initials}</span>
                </div>
                <div className="text-center">
                  <p className="font-bold text-base">{agentName || "—"}</p>
                  <p className="text-sm text-[#7c6fa0] dark:text-[#9d8fc4] break-all">{email}</p>
                  {department && (
                    <p className="text-xs font-semibold text-[#a78bfa] mt-1">{department}</p>
                  )}
                </div>
                <Badge className="bg-[#ede9ff] text-[#6d28d9] dark:bg-[#3b2f6e] dark:text-[#c4b5fd] hover:bg-[#ede9ff] border-0 font-bold rounded-full">
                  <UserCircle2 className="w-3 h-3 mr-1.5" /> Agent
                </Badge>
              </CardContent>
            </Card>

            {/* Session Info Card */}
            <Card className="rounded-2xl border-[#e5e2f0] dark:border-white/10 dark:bg-white/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-xs font-bold text-[#7c6fa0] uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Session Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">

                {/* Last Login */}
                <div className="rounded-xl bg-[#faf9ff] dark:bg-white/5 border border-[#eeebf9] dark:border-white/10 px-4 py-3">
                  <p className="text-xs text-[#a598c7] font-semibold uppercase tracking-wider mb-1">Last Login</p>
                  <p className="text-sm font-semibold">{formatDate(lastSignIn)}</p>
                </div>

                {/* Last Case Assigned */}
                <div className="rounded-xl bg-[#faf9ff] dark:bg-white/5 border border-[#eeebf9] dark:border-white/10 px-4 py-3">
                  <p className="text-xs text-[#a598c7] font-semibold uppercase tracking-wider mb-1">Last Case Assigned</p>
                  {lastCase ? (
                    <>
                      <p className="text-sm font-semibold truncate">{lastCase.title}</p>
                      <p className="text-xs text-[#a598c7] mt-0.5">Case #{lastCase.case_id}</p>
                      <p className="text-xs text-[#a598c7] mt-0.5">{formatDate(lastCase.assigned_at)}</p>
                    </>
                  ) : (
                    <p className="text-sm font-semibold">—</p>
                  )}
                </div>

                {/* Status */}
                <div className="rounded-xl bg-[#faf9ff] dark:bg-white/5 border border-[#eeebf9] dark:border-white/10 px-4 py-3">
                  <p className="text-xs text-[#a598c7] font-semibold uppercase tracking-wider mb-1">Status</p>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">Active</span>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Right — Change Password */}
          <div className="lg:col-span-2">
            <Card className="rounded-2xl border-[#e5e2f0] dark:border-white/10 dark:bg-white/5 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#a78bfa]" />
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold">Change Password</CardTitle>
                <CardDescription className="text-[#7c6fa0] dark:text-[#9d8fc4] text-sm">Minimum 6 characters</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangePw} className="space-y-4">

                  {/* Current Password */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-[#7c6fa0] uppercase tracking-widest">Current Password</Label>
                    <div className="relative">
                      <Input
                        type={showOldPw ? "text" : "password"}
                        value={oldPw}
                        onChange={e => setOldPw(e.target.value)}
                        placeholder="Enter current password"
                        className="rounded-xl border-[#e5e2f0] dark:border-white/10 dark:bg-white/5 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowOldPw(v => !v)}
                        className="absolute inset-y-0 right-3 flex items-center text-[#a598c7] hover:text-[#6d28d9] transition-colors"
                      >
                        <EyeIcon show={showOldPw} />
                      </button>
                    </div>
                  </div>

                  <Separator className="dark:bg-white/10" />

                  {/* New Password */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-[#7c6fa0] uppercase tracking-widest">New Password</Label>
                    <div className="relative">
                      <Input
                        type={showNewPw ? "text" : "password"}
                        value={newPw}
                        onChange={e => setNewPw(e.target.value)}
                        placeholder="Enter new password"
                        className="rounded-xl border-[#e5e2f0] dark:border-white/10 dark:bg-white/5 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPw(v => !v)}
                        className="absolute inset-y-0 right-3 flex items-center text-[#a598c7] hover:text-[#6d28d9] transition-colors"
                      >
                        <EyeIcon show={showNewPw} />
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-[#7c6fa0] uppercase tracking-widest">Confirm New Password</Label>
                    <div className="relative">
                      <Input
                        type={showConfirmPw ? "text" : "password"}
                        value={confirmPw}
                        onChange={e => setConfirmPw(e.target.value)}
                        placeholder="Confirm new password"
                        className="rounded-xl border-[#e5e2f0] dark:border-white/10 dark:bg-white/5 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPw(v => !v)}
                        className="absolute inset-y-0 right-3 flex items-center text-[#a598c7] hover:text-[#6d28d9] transition-colors"
                      >
                        <EyeIcon show={showConfirmPw} />
                      </button>
                    </div>
                    {confirmPw && newPw !== confirmPw && (
                      <p className="text-xs text-red-500 font-semibold">Passwords don't match</p>
                    )}
                  </div>

                  {pwMsg && <MsgAlert msg={pwMsg} />}

                  <Button
                    type="submit"
                    disabled={pwLoading}
                    className="w-full rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-bold shadow-sm py-5"
                  >
                    {pwLoading
                      ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Updating...</>
                      : "Update Password"}
                  </Button>

                </form>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}