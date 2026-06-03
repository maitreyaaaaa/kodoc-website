import { FormEvent, useMemo, useState } from "react";
import { Bot, CheckCircle2, MessageCircle, UserRound } from "lucide-react";
import { useClinicData } from "../store/ClinicDataContext";
import type { ConversationStatus } from "../types/clinic";

export function ConversationsPage() {
  const {
    conversations,
    getMessagesForConversation,
    getPatientCode,
    getPatientName,
    sendStaffMessage,
    setConversationMode,
    updateConversationStatus,
  } = useClinicData();
  const [statusFilter, setStatusFilter] = useState<"all" | ConversationStatus>("all");
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");

  const filteredConversations = useMemo(
    () =>
      conversations.filter((conversation) => statusFilter === "all" || conversation.status === statusFilter),
    [conversations, statusFilter],
  );
  const selectedConversation = conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0];
  const selectedMessages = selectedConversation ? getMessagesForConversation(selectedConversation.id) : [];

  function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedConversation || !draft.trim()) {
      setMessage("Type a staff reply before saving it.");
      return;
    }

    sendStaffMessage({ conversationId: selectedConversation.id, content: draft });
    setDraft("");
    setMessage("Staff reply saved locally. No external WhatsApp message was sent.");
  }

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">WhatsApp handoff</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Conversations</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Monitor bot conversations and switch to human mode when the clinic desk needs to take over. This build records
          staff replies locally only; it does not send external WhatsApp messages.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="rounded-lg border border-clinic-line bg-white shadow-sm">
          <div className="border-b border-clinic-line p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-clinic-ink">Inbox</h2>
                <p className="text-sm text-clinic-muted">Active and resolved chats.</p>
              </div>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as "all" | ConversationStatus)}
                className="min-h-9 rounded-md border border-clinic-line bg-slate-50 px-2 text-xs outline-none"
                aria-label="Filter conversations"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-clinic-line">
            {filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => {
                  setSelectedId(conversation.id);
                  setMessage("");
                }}
                className={`block w-full px-4 py-3 text-left ${
                  selectedConversation?.id === conversation.id ? "bg-teal-50" : "bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-clinic-ink">{conversation.waName}</p>
                    <p className="mt-1 text-xs text-clinic-muted">
                      {conversation.patientId ? getPatientCode(conversation.patientId) : "Unmatched"} · {conversation.lastMessageAt}
                    </p>
                  </div>
                  {conversation.unreadCount > 0 ? (
                    <span className="rounded-full bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">
                      {conversation.unreadCount}
                    </span>
                  ) : null}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{conversation.mode}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{conversation.state}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{conversation.status}</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {selectedConversation ? (
          <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
            <div className="border-b border-clinic-line p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-clinic-ink">
                    {selectedConversation.patientId
                      ? getPatientName(selectedConversation.patientId)
                      : selectedConversation.waName}
                  </h2>
                  <p className="mt-1 text-sm text-clinic-muted">
                    {selectedConversation.waId} · assigned to {selectedConversation.assignedTo ?? "AI bot"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setConversationMode(selectedConversation.id, "ai")}
                    className={`min-h-9 rounded-md px-3 text-sm font-semibold ${
                      selectedConversation.mode === "ai"
                        ? "bg-clinic-teal text-white"
                        : "border border-clinic-line bg-white text-clinic-ink"
                    }`}
                  >
                    AI mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setConversationMode(selectedConversation.id, "human")}
                    className={`min-h-9 rounded-md px-3 text-sm font-semibold ${
                      selectedConversation.mode === "human"
                        ? "bg-clinic-teal text-white"
                        : "border border-clinic-line bg-white text-clinic-ink"
                    }`}
                  >
                    Human mode
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateConversationStatus(
                        selectedConversation.id,
                        selectedConversation.status === "active" ? "resolved" : "active",
                      )
                    }
                    className="inline-flex min-h-9 items-center gap-2 rounded-md border border-clinic-line bg-white px-3 text-sm font-semibold text-clinic-ink"
                  >
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    {selectedConversation.status === "active" ? "Resolve" : "Reopen"}
                  </button>
                </div>
              </div>
            </div>

            <div className="max-h-[520px] space-y-3 overflow-y-auto bg-slate-50 p-4">
              {selectedMessages.map((chatMessage) => {
                const isStaff = chatMessage.role === "staff";
                const isBot = chatMessage.role === "bot";
                return (
                  <article
                    key={chatMessage.id}
                    className={`flex gap-3 ${isStaff || isBot ? "justify-end" : "justify-start"}`}
                  >
                    {!isStaff && !isBot ? (
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-white text-clinic-teal">
                        <UserRound className="size-4" aria-hidden="true" />
                      </div>
                    ) : null}
                    <div
                      className={`max-w-[720px] rounded-lg px-3 py-2 text-sm shadow-sm ${
                        isStaff
                          ? "bg-clinic-teal text-white"
                          : isBot
                            ? "bg-white text-clinic-ink"
                            : "bg-white text-clinic-ink"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isBot ? <Bot className="size-4" aria-hidden="true" /> : null}
                        <p className="text-xs font-semibold uppercase opacity-75">{chatMessage.role}</p>
                      </div>
                      <p className="mt-1 leading-6 text-pretty">{chatMessage.content}</p>
                      <p className="mt-2 text-[11px] opacity-70">{chatMessage.createdAt}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <form className="border-t border-clinic-line p-4" onSubmit={handleSend}>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Staff reply</span>
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  className="mt-1 min-h-20 w-full rounded-md border border-clinic-line px-3 py-2 text-sm outline-none focus:border-clinic-teal"
                  placeholder="Type what reception will say after taking over..."
                />
              </label>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-clinic-muted">
                  External sending is disabled in this build. This is a local audit-safe draft.
                </p>
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Save staff reply
                </button>
              </div>
              {message ? <p className="mt-3 rounded-md bg-slate-50 p-2 text-sm text-clinic-teal">{message}</p> : null}
            </form>
          </section>
        ) : null}
      </div>
    </section>
  );
}
