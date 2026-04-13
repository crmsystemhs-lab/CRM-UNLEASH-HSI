type TMessage = {
  id: string;
  senderName: string;
  preview: string;
  timeAgo: string;
  avatarColor?: string;
  unread?: boolean;
};

export function AgentMessages({
  messages,
  onOpen,
}: {
  messages: (TMessage & { caseId?: string })[];
  onOpen: (id: string, caseId?: string) => void;
}) {
  return (
    <div
      className="rounded-2xl bg-white dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2e2f47] flex flex-col h-full"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)", minHeight: "200px" }}
    >
      {/* Header */}
      <div className="shrink-0 px-4 sm:px-5 pt-4 sm:pt-5 pb-3 border-b border-gray-100 dark:border-[#2e2f47]">
        <p className="text-xs font-bold tracking-wide text-gray-500 dark:text-gray-400">Messages</p>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-2 min-h-0">
        {messages.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No messages</p>
        ) : (
          <div className="flex flex-col">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="flex items-center justify-between gap-3 py-3 border-b border-gray-100 dark:border-[#2e2f47] last:border-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ background: msg.avatarColor ?? "#1F427A" }}
                  >
                    {msg.senderName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                      {msg.senderName}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      Assigned {msg.timeAgo}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onOpen(msg.id, msg.caseId)}
                  className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#1F427A] text-white hover:bg-[#17336A] transition-colors"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}