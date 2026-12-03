"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, Loader2, MessageSquare, Send, X } from "lucide-react";
import { useDictionary } from "@/components/DictionaryProvider";
import { useAuth } from "@/context/AuthContext";
import connectPublicService from "@/services/connectPublicService";
import { apiErrorMessage } from "@/services/rtoService";

const MAX = 2000;

/**
 * Listing page "Message agent" — POST /listings/:ref/messages (sirf buyer account; backend thread + CHAT lead banata hai).
 * Guest → login (?next= wapas isi page pe). Agent account → backend 403 deta hai, isliye button ki jagah saaf note.
 */
export default function MessageAgentButton({ listingRef, agentName, propertyTitle }: { listingRef: string; agentName?: string; propertyTitle?: string }) {
  const { dict, locale } = useDictionary();
  const t = dict.messagesPage;
  const { isAuthenticated, user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentId, setSentId] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    areaRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (isAuthenticated && user?.accountType === "AGENT") {
    return <p className="text-[11px] text-center text-gray-500 dark:text-gray-400">{t.agentsCannot}</p>;
  }

  const start = () => {
    if (!isAuthenticated) {
      window.location.href = `/${locale}/login?next=${encodeURIComponent(pathname || `/${locale}`)}`;
      return;
    }
    setText((v) => v || t.defaultText);
    setError("");
    setSentId(null);
    setOpen(true);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    if (clean.length > MAX) return setError(t.tooLong);
    setBusy(true);
    setError("");
    try {
      const res = await connectPublicService.sendListingMessage(listingRef, clean);
      setSentId(String(res?.conversationId || ""));
      setText("");
    } catch (err) {
      setError(apiErrorMessage(err, t.sendError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={start}
        className="w-full py-3 px-4 rounded-xl border-2 border-[#1A3626] dark:border-[#5CD284] text-[#1A3626] dark:text-[#5CD284] hover:bg-[#1A3626] hover:text-white dark:hover:bg-[#5CD284] dark:hover:text-[#0A1C12] font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <MessageSquare className="w-4 h-4" />
        <span>{isAuthenticated ? t.cta : t.loginToMessage}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="msg-agent-title"
            className="w-full sm:max-w-lg bg-white dark:bg-[#102418] rounded-t-3xl sm:rounded-3xl border border-gray-100 dark:border-[#1A3626] shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <h3 id="msg-agent-title" className="text-lg font-bold text-gray-900 dark:text-white truncate">
                  {t.modalTitle.replace("{name}", agentName || t.agent)}
                </h3>
                {propertyTitle && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{t.modalAbout.replace("{title}", propertyTitle)}</p>}
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="w-9 h-9 shrink-0 rounded-full bg-gray-100 dark:bg-[#163321] flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {sentId ? (
              <div className="flex flex-col gap-4" role="status">
                <div className="p-4 rounded-2xl bg-[#5CD284]/10 border border-[#5CD284]/30 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#5CD284] shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t.sent}</p>
                </div>
                <Link
                  href={`/${locale}/dashboard/messages${sentId ? `/${sentId}` : ""}`}
                  className="w-full py-3 rounded-xl bg-[#1A3626] hover:bg-[#12261b] dark:bg-[#5CD284] dark:text-[#0A1C12] text-white text-sm font-bold flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" /> {t.openThread}
                </Link>
              </div>
            ) : (
              <form onSubmit={send} className="flex flex-col gap-3">
                <textarea
                  ref={areaRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={5}
                  maxLength={MAX}
                  placeholder={t.placeholder}
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-[#0c1e14] border border-gray-200 dark:border-[#1A3626] text-sm text-gray-900 dark:text-white outline-none focus:border-[#5CD284] resize-none"
                />
                <div className="flex items-center justify-between text-[11px] text-gray-400">
                  <span role="alert" className="text-rose-500 font-semibold">{error}</span>
                  <span className="tabular-nums" dir="ltr">{text.length}/{MAX}</span>
                </div>
                <button
                  type="submit"
                  disabled={busy || !text.trim()}
                  className="w-full py-3 rounded-xl bg-[#5CD284] hover:bg-[#4cb870] text-[#0A1C12] text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 rtl:-scale-x-100" />}
                  {busy ? t.sending : t.send}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
