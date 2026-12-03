"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Building2, CheckCheck, ExternalLink, Loader2, MessageSquare, Send } from "lucide-react";
import { useDictionary } from "@/components/DictionaryProvider";
import connectPublicService, { type ConversationDetail, type ConversationSummary } from "@/services/connectPublicService";
import { apiErrorMessage } from "@/services/rtoService";
import { getOptimizedImageUrl } from "@/utils/imageUrl";

const MAX = 2000;
const THREAD_POLL_MS = 10000; // buyer side ka socket nahi — khula thread har 10s, list har 30s
const LIST_POLL_MS = 30000;

/** Buyer inbox — GET /me/conversations + GET/POST /me/conversations/:id. Desktop: list + thread; mobile: ek waqt mein ek. */
export default function MessagesClient() {
  const { dict, locale } = useDictionary();
  const t = dict.messagesPage;
  const params = useParams<{ id?: string }>();
  const activeId = typeof params?.id === "string" ? params.id : null;
  const router = useRouter();

  const [list, setList] = useState<ConversationSummary[] | null>(null);
  const [listError, setListError] = useState("");
  // Thread state id ke saath — doosri conversation khulte hi purani nahi dikhti (effect mein reset ki zaroorat nahi)
  const [threadState, setThreadState] = useState<{ id: string; data: ConversationDetail | null; error: string } | null>(null);
  const current = threadState && threadState.id === activeId ? threadState : null;
  const thread = current?.data || null;
  const threadError = current?.error || "";
  const threadLoading = !!activeId && !current;
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const lastCount = useRef(0);

  const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString(locale === "ar" ? "ar-AE" : "en-AE", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
  const dayLabel = (iso: string) => {
    const d = new Date(iso), key = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" });
    const today = new Date(), yest = new Date();
    yest.setDate(yest.getDate() - 1);
    if (key(d) === key(today)) return t.today;
    if (key(d) === key(yest)) return t.yesterday;
    return d.toLocaleDateString(locale === "ar" ? "ar-AE" : "en-AE", { dateStyle: "medium", timeZone: "Asia/Dubai" });
  };
  const listTime = (iso?: string) => (!iso ? "" : dayLabel(iso) === t.today ? fmtTime(iso) : dayLabel(iso));

  const loadError = t.loadError;

  // Conversation list (+ har 30s jab tab dikh raha ho)
  useEffect(() => {
    let alive = true;
    const fetchList = () =>
      connectPublicService.getConversations({ limit: 50 })
        .then((res) => { if (alive) { setList(res.data || []); setListError(""); } })
        .catch((err) => { if (alive) { setListError(apiErrorMessage(err, loadError)); setList((prev) => prev || []); } });
    fetchList();
    const iv = setInterval(() => { if (document.visibilityState === "visible") fetchList(); }, LIST_POLL_MS);
    return () => { alive = false; clearInterval(iv); };
  }, [loadError]);

  // Khula thread (+ har 10s chupke se — agent ka reply / "Seen")
  useEffect(() => {
    if (!activeId) return;
    let alive = true;
    const fetchThread = (silent: boolean) =>
      connectPublicService.getConversation(activeId, { limit: 200 })
        .then((res) => {
          if (!alive) return;
          setThreadState({ id: activeId, data: res, error: "" });
          // Khol liya → backend unread 0 kar deta hai; list ka badge bhi utaro
          setList((prev) => prev?.map((c) => (c.id === activeId ? { ...c, unread: 0 } : c)) || prev);
          if (!silent) window.dispatchEvent(new Event("cmp:messages-read")); // Sidebar badge dobara gine
        })
        .catch((err) => { if (alive && !silent) setThreadState({ id: activeId, data: null, error: apiErrorMessage(err, loadError) }); });
    fetchThread(false);
    const iv = setInterval(() => { if (document.visibilityState === "visible") fetchThread(true); }, THREAD_POLL_MS);
    return () => { alive = false; clearInterval(iv); };
  }, [activeId, loadError]);

  // Naya message aaye to neeche scroll
  useEffect(() => {
    const n = thread?.messages.length || 0;
    if (n !== lastCount.current) { endRef.current?.scrollIntoView({ block: "end" }); lastCount.current = n; }
  }, [thread?.messages.length]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = text.trim();
    if (!activeId || !clean || sending) return;
    if (clean.length > MAX) return setSendError(t.tooLong);
    setSending(true);
    setSendError("");
    try {
      const res = await connectPublicService.replyConversation(activeId, clean);
      setText("");
      setThreadState((prev) => (prev?.data && prev.id === activeId
        ? { ...prev, data: { ...prev.data, status: (res?.status as "OPEN" | "CLOSED") || prev.data.status, messages: [...prev.data.messages, res.message] } }
        : prev));
      setList((prev) => prev?.map((c): ConversationSummary => (c.id === activeId ? { ...c, status: "OPEN", lastMessage: { text: clean, by: "BUYER", at: res.message.at } } : c))
        .sort((a, b) => new Date(b.lastMessage?.at || b.updatedAt).getTime() - new Date(a.lastMessage?.at || a.updatedAt).getTime()) || prev);
    } catch (err) {
      setSendError(apiErrorMessage(err, t.sendError));
    } finally {
      setSending(false);
    }
  };

  const base = `/${locale}/dashboard/messages`;
  const cover = (u?: string | null) => (u ? getOptimizedImageUrl(u) : null);
  const lastOwnIdx = thread ? thread.messages.map((m) => m.by).lastIndexOf("BUYER") : -1;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
      </div>

      <div className="bg-white dark:bg-[#102418] rounded-3xl border border-gray-100 dark:border-[#1A3626] overflow-hidden grid grid-cols-1 lg:grid-cols-[340px_1fr] h-[calc(100vh-15rem)] min-h-[480px]">
        {/* Conversation list */}
        <aside className={`${activeId ? "hidden lg:flex" : "flex"} flex-col min-h-0 border-e border-gray-100 dark:border-[#1A3626]`}>
          {list === null ? (
            <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-[#5CD284]" /></div>
          ) : !list.length ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <MessageSquare className="w-10 h-10 text-gray-300" />
              <p className="font-bold text-gray-800 dark:text-gray-100">{listError || t.empty}</p>
              {!listError && <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs">{t.emptyHint}</p>}
              <Link href={`/${locale}/listings`} className="mt-1 px-4 py-2 rounded-xl bg-[#1A3626] text-white dark:bg-[#5CD284] dark:text-[#0A1C12] text-sm font-bold">{t.browse}</Link>
            </div>
          ) : (
            <ul className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-[#1A3626]">
              {list.map((c) => {
                const img = cover(c.listing.cover);
                const active = c.id === activeId;
                return (
                  <li key={c.id}>
                    <Link href={`${base}/${c.id}`} className={`flex gap-3 p-4 transition-colors ${active ? "bg-[#5CD284]/10" : "hover:bg-gray-50 dark:hover:bg-[#163321]"}`}>
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-[#163321] shrink-0 flex items-center justify-center">
                        {img ? <Image src={img} alt={c.listing.title} fill sizes="56px" className="object-cover" /> : <Building2 className="w-5 h-5 text-gray-400" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm truncate ${c.unread ? "font-extrabold text-gray-900 dark:text-white" : "font-semibold text-gray-800 dark:text-gray-100"}`}>{c.agent?.name || t.agent}</p>
                          <span className="text-[11px] text-gray-400 shrink-0">{listTime(c.lastMessage?.at || c.updatedAt)}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{c.listing.title}</p>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <p className={`text-xs truncate ${c.unread ? "text-gray-900 dark:text-white font-semibold" : "text-gray-500 dark:text-gray-400"}`}>
                            {c.lastMessage?.by === "BUYER" && <span className="text-gray-400">{t.you}: </span>}
                            {c.lastMessage?.text}
                          </p>
                          {c.unread > 0 && <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#5CD284] text-[#0A1C12] text-[11px] font-extrabold flex items-center justify-center shrink-0">{c.unread}</span>}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Thread */}
        <section className={`${activeId ? "flex" : "hidden lg:flex"} flex-col min-h-0 min-w-0`}>
          {!activeId ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-8 text-gray-500 dark:text-gray-400">
              <MessageSquare className="w-10 h-10 text-gray-300" />
              <p className="text-sm">{t.select}</p>
            </div>
          ) : threadLoading && !thread ? (
            <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-[#5CD284]" /></div>
          ) : !thread ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{threadError || t.loadError}</p>
              <button type="button" onClick={() => router.push(base)} className="text-sm font-bold text-[#1A3626] dark:text-[#5CD284] underline cursor-pointer">{t.back}</button>
            </div>
          ) : (
            <>
              {/* Header: listing + agent */}
              <header className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-[#1A3626]">
                <Link href={base} aria-label={t.back} className="lg:hidden w-9 h-9 rounded-full bg-gray-100 dark:bg-[#163321] flex items-center justify-center shrink-0">
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                </Link>
                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-gray-100 dark:bg-[#163321] shrink-0 flex items-center justify-center">
                  {cover(thread.listing.cover) ? <Image src={cover(thread.listing.cover)!} alt={thread.listing.title} fill sizes="44px" className="object-cover" /> : <Building2 className="w-5 h-5 text-gray-400" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 dark:text-white truncate">{thread.agent?.name || t.agent}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{thread.listing.title}</p>
                </div>
                {thread.listing.status === "LIVE" ? (
                  <Link href={`/${locale}/listings/${thread.listing.ref}`} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#1A3626] text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#163321] shrink-0">
                    {t.viewProperty} <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <span className="hidden sm:inline text-[11px] text-gray-400 shrink-0">{t.unavailable}</span>
                )}
              </header>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-2 bg-[#F8F9FA] dark:bg-[#0c1e14]">
                {thread.messages.map((m, i) => {
                  const mine = m.by === "BUYER";
                  const newDay = i === 0 || dayLabel(thread.messages[i - 1].at) !== dayLabel(m.at);
                  return (
                    <div key={m.id} className="flex flex-col">
                      {newDay && <p className="self-center my-2 px-3 py-1 rounded-full bg-white dark:bg-[#102418] text-[11px] font-semibold text-gray-500 border border-gray-100 dark:border-[#1A3626]">{dayLabel(m.at)}</p>}
                      <div className={`max-w-[85%] sm:max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                        mine ? "self-end bg-[#1A3626] text-white rounded-ee-md" : "self-start bg-white dark:bg-[#163321] text-gray-900 dark:text-gray-100 border border-gray-100 dark:border-[#1A3626] rounded-es-md"
                      }`}>
                        {m.text}
                        <span className={`block mt-1 text-[10px] ${mine ? "text-white/60 text-end" : "text-gray-400"}`}>{fmtTime(m.at)}</span>
                      </div>
                      {mine && i === lastOwnIdx && m.read && (
                        <span className="self-end mt-0.5 text-[10px] text-gray-400 inline-flex items-center gap-1"><CheckCheck className="w-3 h-3 text-[#5CD284]" /> {t.seen}</span>
                      )}
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <form onSubmit={send} className="p-3 sm:p-4 border-t border-gray-100 dark:border-[#1A3626] flex flex-col gap-2">
                {thread.status === "CLOSED" && <p className="text-[11px] text-amber-700 dark:text-amber-400">{t.closed}</p>}
                {sendError && <p role="alert" className="text-[11px] font-semibold text-rose-500">{sendError}</p>}
                <div className="flex items-end gap-2">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
                    rows={1}
                    maxLength={MAX}
                    placeholder={t.placeholder}
                    aria-label={t.placeholder}
                    className="flex-1 max-h-36 min-h-[44px] px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-[#0c1e14] border border-gray-200 dark:border-[#1A3626] text-sm text-gray-900 dark:text-white outline-none focus:border-[#5CD284] resize-none"
                  />
                  <button
                    type="submit"
                    disabled={sending || !text.trim()}
                    aria-label={t.send}
                    className="w-11 h-11 shrink-0 rounded-full bg-[#5CD284] hover:bg-[#4cb870] text-[#0A1C12] flex items-center justify-center transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 rtl:-scale-x-100" />}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
