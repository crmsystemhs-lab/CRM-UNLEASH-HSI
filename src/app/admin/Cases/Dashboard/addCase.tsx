import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import Plus from "../../../../../public/assets/plus"
import React from "react"
import { toast, Toaster } from "sonner"
import { supabase } from "@/lib/supabaseClient"

type AddCaseProps = {
  fetchCases: () => Promise<void>
}

export default function AddCase({ fetchCases }: AddCaseProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const [contact, setContact] = React.useState("")
  const [attachedFiles, setAttachedFiles] = React.useState<File[]>([])
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    const oversized = files.filter((file) => file.size > 10 * 1024 * 1024)
    if (oversized.length > 0) {
      toast.error("Each file must be under 10MB.")
      return
    }

    setAttachedFiles((prev) => [...prev, ...files])
    e.target.value = ""
  }

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const isImageFile = (name: string) => /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(name)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || success) return

    const form = e.currentTarget;
    const formData = new FormData(form);

    const customerName = (formData.get("customer") as string)?.trim() || "";
    const customerContact = (formData.get("contact") as string)?.trim() || "";
    const intake_channel = (formData.get("channel") as string)?.trim() || "";
    const subject = (formData.get("subject") as string)?.trim() || "";
    const concerns = (formData.get("concerns") as string)?.trim() || "";

    if (!customerContact) {
      toast.error("Customer contact is required");
      return;
    }

    setLoading(true)

    const { data: existingCustomers, error: fetchError } = await supabase
      .from("customer")
      .select("customer_id")
      .eq("contact", customerContact)
      .eq("name", customerName)
      .limit(1);

    if (fetchError) {
      console.error("Error fetching customer:", fetchError);
      toast.error(`Failed to check customer: ${fetchError.message}`);
      setLoading(false)
      return;
    }

    const existingCustomer = existingCustomers?.[0];

    let customerId: string;

    if (existingCustomer) {
      customerId = existingCustomer.customer_id;
    } else {
      const { data: newCustomer, error: insertError } = await supabase
        .from("customer")
        .insert([{ name: customerName, contact: customerContact, channel: intake_channel }])
        .select("customer_id")
        .single();

      if (insertError || !newCustomer) {
        console.error("Error inserting customer:", insertError);
        toast.error("Failed to create customer");
        setLoading(false)
        return;
      }

      customerId = newCustomer.customer_id;
    }

    const { data: newCase, error: caseError } = await supabase
      .from("cases")
      .insert([
        {
          customer_id: customerId,
          intake_channel,
          subject,
          contact: customerContact,
          status: "New",
          priority: "Low",
          assigned_to: null,
        },
      ])
      .select()
      .single();

    if (caseError || !newCase) {
      console.error("Error creating case:", caseError);
      toast.error("The Case has not been created");
      setLoading(false)
      return;
    }

    const uploadedUrls: string[] = [];
    for (const file of attachedFiles) {
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `attachments/${newCase.case_id}/${Date.now()}_${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("case-attachments")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        console.error(`Failed to upload ${file.name}:`, uploadError);
        toast.error(`Failed to upload ${file.name}: ${uploadError.message}`);
        setLoading(false)
        return;
      }

      const { data: urlData } = supabase.storage
        .from("case-attachments")
        .getPublicUrl(filePath);

      uploadedUrls.push(urlData.publicUrl);
    }

    const messagePayload: {
      case_id: string;
      message_text: string;
      sender_type: string;
      sent_at: string;
      attachments?: string[];
    } = {
      case_id: newCase.case_id,
      message_text: concerns || (uploadedUrls.length > 0 ? "[Attachment]" : ""),
      sender_type: "customer",
      sent_at: new Date().toISOString(),
    };

    if (uploadedUrls.length > 0) {
      messagePayload.attachments = uploadedUrls;
    }

    const { error: messageError } = await supabase
      .from("messages")
      .insert([messagePayload]);

    if (messageError) {
      console.error("Error creating message:", messageError);
    }

    toast.success("The Case has been created");
    setSuccess(true)
    setLoading(false)
    await fetchCases();

    setTimeout(() => {
      form.reset();
      setAttachedFiles([])
      setDialogOpen(false);
      setSuccess(false)
    }, 1500)
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setLoading(false)
      setSuccess(false)
      setContact("")
      setAttachedFiles([])
    }
    setDialogOpen(open)
  }

  const isReady = contact.trim().length > 0

  const inputClass =
    "border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white placeholder:text-gray-400 dark:placeholder:text-white p-2 rounded outline-none focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff] w-full"

  return (
    <>
      <Toaster richColors position="top-right" />
      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <button className="inline-flex items-center gap-2 bg-[#1F427A] hover:bg-[#17326A] transition-colors text-white text-sm font-semibold font-[montserrat] px-4 py-4 rounded-lg shadow-sm">
            <Plus />
            Create Case
          </button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-[400px] p-6 rounded-2xl shadow-xl border border-gray-100 gap-0">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">Create New Case</h2>
            <p className="text-sm text-gray-400 mt-0.5">Fill in the details to log a customer case.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              name="customer"
              placeholder="Customer Name"
              className={inputClass}
            />
            <input
              name="contact"
              placeholder="Contact (Email or Number)"
              className={inputClass}
              required
              value={contact}
              onChange={e => setContact(e.target.value)}
            />
            <select
              name="channel"
              defaultValue="Viber"
              className={inputClass}
            >
              <option value="Viber">Viber</option>
              <option value="Messenger">Messenger</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="SMS/Text Messaging">SMS/Text Messaging</option>
              <option value="Voice Call">Voice Call</option>
            </select>
            <input
              name="subject"
              placeholder="Subject of Concern"
              className={inputClass}
            />
            <textarea
              name="concerns"
              placeholder="Describe the customer's concern..."
              rows={3}
              className={`${inputClass} resize-none`}
            />

            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileChange}
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border border-dashed border-gray-300 dark:border-[#393053] rounded-lg px-4 py-2.5 text-sm text-[#1F427A] dark:text-[#c4a8ff] hover:bg-[#f4f7fb] dark:hover:bg-[#23243a] transition"
            >
              Attach files
            </button>

            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {attachedFiles.map((file, index) => (
                  <div key={`${file.name}-${index}`} className="flex items-center gap-1 bg-[#e6ecf5] dark:bg-[#23243a] border border-[#c9d4e8] dark:border-[#393053] rounded-md px-2 py-0.5 text-xs text-[#18122B] dark:text-white">
                    {isImageFile(file.name) ? (
                      <img src={URL.createObjectURL(file)} className="w-6 h-6 rounded object-cover" alt={file.name} />
                    ) : (
                      <span>Attachment</span>
                    )}
                    <span className="max-w-[140px] truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="ml-1 text-gray-400 hover:text-red-500 font-bold leading-none"
                    >
                      x
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || success}
              className={`w-full mt-1 transition-colors text-white font-semibold text-sm py-2.5 rounded-lg disabled:cursor-not-allowed
                ${isReady && !loading && !success
                  ? "bg-[#1F427A] hover:bg-[#17326A] cursor-pointer"
                  : "bg-[#7A8FA6] cursor-not-allowed opacity-70"
                }`}
            >
              {loading ? "Creating..." : success ? "Created!" : "Create Case"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}