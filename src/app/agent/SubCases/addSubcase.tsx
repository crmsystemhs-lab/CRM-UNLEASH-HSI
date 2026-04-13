import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import Plus from "../../../../public/assets/plus";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { Label } from "@/components/ui/label";

export default function AddSubcase({ case_id, onSuccess }: { case_id?: string, onSuccess?: () => void }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [empId, setEmpId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchEmployee = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const userId = session.user.id;

      const { data, error } = await supabase
        .from("employee")
        .select("emp_id")
        .eq("auth_id", userId)
        .maybeSingle();

      if (error) { console.error("Error fetching employee:", error); return; }
      if (data) setEmpId(data.emp_id);
      else console.warn("No employee found for this user");
    };

    fetchEmployee();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || success) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    const department = (formData.get("department") as string)?.trim() || "";
    const subjectVal = (formData.get("subject") as string)?.trim() || "";
    const concerns = (formData.get("concerns") as string)?.trim() || "";

    if (!subjectVal) {
      toast.error("Subject is required");
      return;
    }

    setLoading(true);

    const { data: newCase, error: caseError } = await supabase
      .from("subcases")
      .insert([{ case_id, department, subject: subjectVal, created_by: empId, status: "New" }])
      .select()
      .single();

    if (caseError || !newCase) {
      console.error(caseError);
      setLoading(false);
      return;
    }

    const { error: messageError } = await supabase
      .from("subcase_messages")
      .insert([{
        subcase_id: newCase.subcase_id,
        message_text: concerns,
        sender_type: "agent",
        sent_at: new Date().toISOString()
      }]);

    if (messageError) console.error("Error creating message:", messageError);

    toast.success("Subcase has been created");
    setSuccess(true);
    setLoading(false);

    if (onSuccess) onSuccess();

    setTimeout(() => {
      form.reset();
      setSubject("");
      setDialogOpen(false);
      setSuccess(false);
    }, 1500);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSubject("");
      setLoading(false);
      setSuccess(false);
    }
    setDialogOpen(open);
  };

  const isReady = subject.trim().length > 0;

  const inputClass =
    "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-[#1F427A] focus:ring-2 focus:ring-[#1F427A]/10 transition";

  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <button className="inline-flex items-center gap-2 bg-[#1F427A] hover:bg-[#17326A] transition-colors text-white text-sm font-semibold font-[montserrat] px-4 py-2 rounded-lg shadow-sm">
            <Plus /> Subcase
          </button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-[400px] p-6 rounded-2xl shadow-xl border border-gray-100 gap-0">
          <div className="mb-4">
            <h2 className="text-lg font-bold dark:text-white text-gray-800">Sub Case</h2>
            <p className="text-sm text-gray-400 mt-0.5">
              Fill in the details to create a subcase.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <Label>Department</Label>
            <select name="department" defaultValue="Finance" className={inputClass + " text-black dark:text-white"}>
              <option value="Tech Support">Tech Support</option>
              <option value="Finance">Finance</option>
              <option value="Operations">Operations</option>
            </select>

            <input
              name="subject"
              placeholder="Task"
              className={inputClass}
              value={subject}
              onChange={e => setSubject(e.target.value)}
            />
            <textarea
              name="concerns"
              placeholder="Task Details"
              rows={3}
              className={`${inputClass} resize-none`}
            />

            <button
              type="submit"
              disabled={loading || success}
              className={`w-full mt-1 transition-colors text-white font-semibold text-sm py-2.5 rounded-lg disabled:cursor-not-allowed
                ${isReady && !loading && !success
                  ? "bg-[#1F427A] hover:bg-[#17326A] cursor-pointer"
                  : "bg-[#7A8FA6] opacity-70 cursor-not-allowed"
                }`}
            >
              {loading ? "Creating..." : success ? "Created!" : "Create Subcase"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}