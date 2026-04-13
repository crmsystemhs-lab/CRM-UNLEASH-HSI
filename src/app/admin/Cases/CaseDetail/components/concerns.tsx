import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { toast, Toaster } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";

type Message = {
  message_id: number;
  sender_type: string;
  message_text: string;
  sent_at: string;
  attachments?: string[];
};

type PendingMessage = {
  tempId: string;
  message_text: string;
  sender_type: "agent";
  previewUrls: string[];
  fileNames: string[];
};

function formatDateTime(isoString: string) {
  const date = new Date(isoString);
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function concerns({ case_id }: { case_id?: string }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);
    const [isAssigned, setIsAssigned] = useState(false);
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
    const [isSending, setIsSending] = useState(false);
    const [replyText, setReplyText] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    const fetchMessages = async () => {
        const { data, error } = await supabase
            .from("messages")
            .select("*")
            .eq("case_id", case_id)
            .order("sent_at", { ascending: true });

        if (error) console.error(error);
        else setMessages(data);
    };

    useEffect(() => { fetchMessages(); }, []);
    useEffect(() => { if (case_id) fetchCaseAssigned(); }, [case_id]);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, pendingMessages]);

    async function fetchCaseAssigned() {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) return;
        const userId = session.user.id;

        const { data: empData, error: empError } = await supabase
            .from("cases").select("assigned_to").eq("case_id", case_id).single();
        if (empError) { console.error(empError); return; }

        if (empData?.assigned_to) {
            const { data: agent, error: agentError } = await supabase
                .from("employee").select("auth_id").eq("emp_id", empData.assigned_to).single();
            if (!agentError && agent?.auth_id === userId) setIsAssigned(true);
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const oversized = files.filter(f => f.size > 10 * 1024 * 1024);
        if (oversized.length > 0) { toast.error("Each file must be under 10MB."); return; }
        setAttachedFiles(prev => [...prev, ...files]);
        e.target.value = "";
    };

    const removeFile = (index: number) => {
        setAttachedFiles(prev => {
            const file = prev[index];
            if (file) URL.revokeObjectURL(URL.createObjectURL(file));
            return prev.filter((_, i) => i !== index);
        });
    };

    const isImageFile = (name: string) => /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(name);

    const handleSubmit = async () => {
        const reply = replyText.trim();
        if (!reply && attachedFiles.length === 0) {
            toast.error("Type a message or attach a file.");
            return;
        }

        setIsSending(true);

        const previewUrls = attachedFiles.map(f => URL.createObjectURL(f));
        const fileNames = attachedFiles.map(f => f.name);
        const tempId = crypto.randomUUID();

        const pending: PendingMessage = {
            tempId,
            message_text: reply,
            sender_type: "agent",
            previewUrls,
            fileNames,
        };

        setPendingMessages(prev => [...prev, pending]);
        setReplyText("");
        const filesToUpload = [...attachedFiles];
        setAttachedFiles([]);

        try {
            const uploadedUrls: string[] = [];
            for (const file of filesToUpload) {
                const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
                const filePath = `attachments/${case_id}/${Date.now()}_${safeFileName}`;

                const { error: uploadError } = await supabase.storage
                    .from("case-attachments")
                    .upload(filePath, file, { upsert: true });

                if (uploadError) {
                    toast.error(`Failed to upload ${file.name}: ${uploadError.message}`);
                    setPendingMessages(prev => prev.filter(p => p.tempId !== tempId));
                    return;
                }

                const { data: urlData } = supabase.storage
                    .from("case-attachments").getPublicUrl(filePath);
                uploadedUrls.push(urlData.publicUrl);
            }

            const insertPayload: any = {
                case_id,
                message_text: reply || "[Attachment]",
                sender_type: "agent",
                sent_at: new Date().toISOString(),
            };
            if (uploadedUrls.length > 0) insertPayload.attachments = uploadedUrls;

            const { data: insertedMsg, error: messageError } = await supabase
                .from("messages")
                .insert([insertPayload])
                .select().single();

            if (messageError) {
                toast.error(`Failed to send: ${messageError.message}`);
                setPendingMessages(prev => prev.filter(p => p.tempId !== tempId));
                return;
            }

            setPendingMessages(prev => prev.filter(p => p.tempId !== tempId));
            setMessages(prev => [...prev, insertedMsg]);
            previewUrls.forEach(url => URL.revokeObjectURL(url));

        } catch (err: any) {
            toast.error(`Unexpected error: ${err?.message || err}`);
            setPendingMessages(prev => prev.filter(p => p.tempId !== tempId));
        } finally {
            setIsSending(false);
        }
    };

    const renderAttachments = (urls: string[], names: string[], isPending = false) => (
        <div className="mt-1 flex flex-col gap-2">
            {urls.map((url, i) => {
                const name = names[i] || "";
                const isImg = isPending ? isImageFile(name) : isImageFile(decodeURIComponent(url.split("/").pop() || "").replace(/^\d+_/, ""));
                const displayName = isPending ? name : decodeURIComponent(url.split("/").pop() || `File ${i + 1}`).replace(/^\d+_/, "");

                return isImg ? (
                    <div key={i} className="relative w-fit">
                        <img
                            src={url}
                            alt={displayName}
                            className={`max-w-[220px] max-h-[200px] rounded-lg object-cover border border-white/20 cursor-pointer hover:opacity-90 transition-opacity ${isPending ? "opacity-70" : ""}`}
                            onClick={() => !isPending && setLightboxUrl(url)}
                        />
                        {isPending && (
                            <div className="absolute bottom-1 right-1 bg-black/50 text-white text-[10px] rounded px-1.5 py-0.5 flex items-center gap-1">
                                <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                                </svg>
                                Sending
                            </div>
                        )}
                    </div>
                ) : (
                    <a
                        key={i}
                        href={isPending ? undefined : url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2 text-xs bg-white/20 hover:bg-white/30 transition-colors rounded-md px-2 py-1.5 w-fit ${isPending ? "opacity-60 cursor-default pointer-events-none" : ""}`}
                    >
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-white shrink-0 ${
                            /\.pdf$/i.test(displayName) ? "bg-red-500" :
                            /\.(doc|docx)$/i.test(displayName) ? "bg-blue-600" :
                            /\.(xls|xlsx)$/i.test(displayName) ? "bg-green-600" : "bg-gray-500"
                        }`}>
                            {/\.pdf$/i.test(displayName) ? "PDF" :
                             /\.(doc|docx)$/i.test(displayName) ? "DOC" :
                             /\.(xls|xlsx)$/i.test(displayName) ? "XLS" : "FILE"}
                        </span>
                        <span className="truncate max-w-[160px]">{displayName}</span>
                        {isPending && (
                            <svg className="animate-spin ml-1" xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                            </svg>
                        )}
                    </a>
                );
            })}
        </div>
    );

    return (
        <div className="col-span-2 bg-[#e6ecf5] dark:bg-[#23243a] rounded-xl shadow-md p-5 flex flex-col justify-between w-full">
            <Toaster richColors />
            <div>
                <div className="flex mb-4 justify-between border-b border-[#c9d4e8] dark:border-[#393053] pb-2 items-center">
                    <h3 className="font-bold text-base text-[#18122B] dark:text-white">Concern</h3>
                </div>

                <ScrollArea className="h-[250px] pr-3">
                    <div ref={scrollRef}>

                        {messages.map((msg) => {
                            const attachmentNames = (msg.attachments || []).map(u => decodeURIComponent(u.split("/").pop() || "").replace(/^\d+_/, ""));
                            const hasText = msg.message_text && msg.message_text !== "[Attachment]";
                            const hasAttachments = msg.attachments && msg.attachments.length > 0;
                            const noBubble = !hasText && hasAttachments;
                            const isAgent = msg.sender_type === "agent";

                            return (
                                <div key={msg.message_id} className={`flex flex-col ${isAgent ? "items-end" : "items-start"} mb-3`}>
                                    {noBubble ? (
                                        <div className="max-w-md">
                                            {renderAttachments(msg.attachments!, attachmentNames)}
                                        </div>
                                    ) : (
                                        <Card className={`max-w-md p-2 rounded-xl leading-relaxed ${isAgent ? "bg-blue-400 text-white" : "bg-white text-[#18122B]"}`}>
                                            <CardContent className="text-sm">
                                                {hasText && <p>{msg.message_text}</p>}
                                                {hasAttachments && renderAttachments(msg.attachments!, attachmentNames)}
                                            </CardContent>
                                        </Card>
                                    )}

                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 px-1">
                                        {formatDateTime(msg.sent_at)}
                                    </span>
                                </div>
                            );
                        })}

                        {pendingMessages.map((msg) => {
                            const noBubble = !msg.message_text && msg.previewUrls.length > 0;
                            return (
                                <div key={msg.tempId} className="flex flex-col items-end mb-3">
                                    {noBubble ? (
                                        <div className="max-w-md">
                                            {renderAttachments(msg.previewUrls, msg.fileNames, true)}
                                        </div>
                                    ) : (
                                        <Card className="max-w-md p-2 rounded-xl leading-relaxed bg-blue-400 text-white">
                                            <CardContent className="text-sm">
                                                {msg.message_text && <p className="opacity-80">{msg.message_text}</p>}
                                                {msg.previewUrls.length > 0 && renderAttachments(msg.previewUrls, msg.fileNames, true)}
                                                {msg.previewUrls.length === 0 && (
                                                    <span className="text-[10px] opacity-60 flex items-center gap-1">
                                                        <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                                                        Sending...
                                                    </span>
                                                )}
                                            </CardContent>
                                        </Card>
                                    )}

                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 px-1 flex items-center gap-1">
                                        <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                                        Sending...
                                    </span>
                                </div>
                            );
                        })}
                        <div ref={bottomRef} />
                    </div>
                </ScrollArea>
            </div>

            {isAssigned ? (
                <div className="mt-3">
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
                        tabIndex={-1}
                        aria-hidden="true"
                        onKeyDown={(e) => e.preventDefault()}
                    />

                    <div className="flex gap-2 items-end">
                        <div className="flex-1 bg-white dark:bg-[#2e2f4a] rounded-lg border border-[#c9d4e8] dark:border-[#393053] shadow-sm flex flex-col">
                            {attachedFiles.length > 0 && (
                                <div className="flex flex-wrap gap-2 px-3 pt-2">
                                    {attachedFiles.map((file, index) => (
                                        <div key={index} className="flex items-center gap-1 bg-[#e6ecf5] dark:bg-[#23243a] border border-[#c9d4e8] dark:border-[#393053] rounded-md px-2 py-0.5 text-xs text-[#18122B] dark:text-white">
                                            {isImageFile(file.name) ? (
                                                <img src={URL.createObjectURL(file)} className="w-6 h-6 rounded object-cover" />
                                            ) : <span>📎</span>}
                                            <span className="max-w-[100px] truncate">{file.name}</span>
                                            <button type="button" onClick={() => removeFile(index)} className="ml-1 text-gray-400 hover:text-red-500 font-bold leading-none">×</button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
                                }}
                                placeholder="Add your reply here."
                                rows={2}
                                className="w-full resize-none bg-transparent text-[#18122B] dark:text-white text-sm px-3 pt-2 pb-1 outline-none placeholder-gray-400"
                            />

                            <div className="flex items-center px-2 pb-2">
                                <button type="button" onClick={() => fileInputRef.current?.click()} title="Attach files"
                                    tabIndex={-1}
                                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleSubmit(); } }}
                                    className="flex items-center justify-center w-7 h-7 rounded-md text-[#1F427A] dark:text-[#a0b4d6] hover:bg-[#e6ecf5] dark:hover:bg-[#393053] transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <Button type="button" onClick={handleSubmit} disabled={isSending}
                            className="!bg-[#1F427A] !font-[montserrat] rounded !flex !items-center !gap-2 text-white p-2 disabled:opacity-60">
                            {isSending ? "Sending..." : "Send"}
                        </Button>
                    </div>
                </div>
            ) : (
                <p className="text-xs text-[#9d8fc4] mt-3 italic">Only Assigned Agent can reply to the message.</p>
            )}

            {lightboxUrl && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
                    onClick={() => setLightboxUrl(null)}
                >
                    <div className="relative max-w-[90vw] max-h-[90vh]" onClick={e => e.stopPropagation()}>
                        <img
                            src={lightboxUrl}
                            alt="Preview"
                            className="max-w-[90vw] max-h-[90vh] rounded-xl object-contain shadow-2xl"
                        />
                        <button
                            onClick={() => setLightboxUrl(null)}
                            className="absolute -top-3 -right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg text-[#18122B] hover:bg-gray-100 transition-colors font-bold text-lg leading-none"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}