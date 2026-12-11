import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronLeft,
  Gift,
  Megaphone,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { COPY } from '../i18n';
import type { ChatThread, InboxMessage, Language } from '../types';

interface InboxViewProps {
  language: Language;
  messages: InboxMessage[];
  chatThreads: ChatThread[];
  onBack: () => void;
  onMarkRead: (messageId: string) => void;
  onMarkAllRead: () => void;
  onSendChatReply: (threadId: string, text: string) => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  language,
  messages,
  chatThreads,
  onBack,
  onMarkRead,
  onMarkAllRead,
  onSendChatReply,
}) => {
  const t = COPY[language];
  const [section, setSection] = useState<'notifications' | 'chat'>('notifications');
  const [filter, setFilter] = useState<'all' | 'unread' | 'promo' | 'system'>('all');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openMessage, setOpenMessage] = useState<InboxMessage | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const unreadCount = useMemo(() => messages.filter((m) => m.unread).length, [messages]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'unread' && !m.unread) return false;
      if (filter === 'promo' && m.category !== 'promo') return false;
      if (
        filter === 'system' &&
        m.category !== 'system' &&
        m.category !== 'safety' &&
        m.category !== 'payout'
      ) {
        return false;
      }
      if (q) {
        const hay = `${m.titleEn} ${m.titleKm} ${m.previewEn} ${m.previewKm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [messages, filter, searchQuery]);

  const activeThread = chatThreads.find((th) => th.id === activeThreadId) ?? null;

  const renderIcon = (msg: InboxMessage) => {
    if (msg.id === 'msg_emerald_perks') return <Gift className="h-5 w-5 text-[#00A84C]" />;
    switch (msg.category) {
      case 'promo':
        return <Megaphone className="h-5 w-5 text-[#00A84C]" />;
      case 'safety':
        return <ShieldCheck className="h-5 w-5 text-[#00A84C]" />;
      case 'payout':
        return <Wallet className="h-5 w-5 text-[#00A84C]" />;
      default:
        return <Bell className="h-5 w-5 text-[#00A84C]" />;
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyDraft.trim()) return;
    onSendChatReply(activeThread.id, replyDraft.trim());
    setReplyDraft('');
  };

  return (
    <div className="relative flex flex-col h-full bg-white overflow-hidden">
      {/* Exact Header Matching Screenshot 4 */}
      <div className="px-3 h-[52px] flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[19px] font-extrabold text-[#111C16]"
        >
          <ChevronLeft className="h-6 w-6" />
          <span>{t.inboxTitle}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowSearch((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16]"
            aria-label="Search inbox"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16]"
            title={t.markAllRead}
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="px-4 pb-2.5 shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'km' ? 'ស្វែងរកសារ...' : 'Search messages...'}
            className="w-full min-h-[38px] rounded-xl border border-[#DCE5DF] bg-[#F6F8F7] px-3.5 text-xs text-[#111C16] focus:border-[#00B14F] focus:bg-white focus:outline-none"
          />
        </div>
      )}

      {/* Segmented Switcher Matching Screenshot 4 (Notifications • 3 | Chat) */}
      <div className="px-4 pb-3 shrink-0">
        <div className="grid grid-cols-2 rounded-full bg-[#F2F4F3] p-1">
          <button
            type="button"
            onClick={() => {
              setSection('notifications');
              setActiveThreadId(null);
            }}
            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full text-[13.5px] font-bold transition-colors ${
              section === 'notifications'
                ? 'bg-white text-[#111C16] shadow-xs'
                : 'text-[#5C7065]'
            }`}
          >
            <span>{t.notificationsTab}</span>
            {unreadCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#00A84C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00B14F]" />
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSection('chat')}
            className={`min-h-[38px] inline-flex items-center justify-center rounded-full text-[13.5px] font-bold transition-colors ${
              section === 'chat' ? 'bg-white text-[#111C16] shadow-xs' : 'text-[#5C7065]'
            }`}
          >
            {t.chatTab}
          </button>
        </div>
      </div>

      {section === 'notifications' ? (
        <>
          {/* Exact 4 Filter Chips Row */}
          <div className="flex items-center gap-2 px-4 pb-3 overflow-x-auto shrink-0">
            {(
              [
                { id: 'all', label: t.filterAll },
                { id: 'unread', label: t.filterUnread },
                { id: 'promo', label: t.filterPromo },
                { id: 'system', label: t.filterSystem },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold border whitespace-nowrap transition-colors ${
                  filter === item.id
                    ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00873C]'
                    : 'border-[#E0E6E2] bg-white text-[#4A5D52]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Exact Notification Feed List Matching Screenshot 4 */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#F1F4F2]">
            {filteredMessages.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#5C7065]">
                {language === 'km' ? 'មិនមានសារទេ។' : 'No notifications found.'}
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    if (msg.unread) onMarkRead(msg.id);
                    setOpenMessage(msg);
                  }}
                  className="w-full text-left flex items-start gap-3.5 px-4 py-3.5 hover:bg-[#FAFDFB] transition-colors"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EBF9F1] shrink-0 mt-0.5">
                    {renderIcon(msg)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px] font-bold text-[#111C16] leading-snug">
                        {language === 'km' ? msg.titleKm : msg.titleEn}
                      </p>
                      {msg.unread && (
                        <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-[#7CD9A3] shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-[12.5px] text-[#5C7065] line-clamp-2 leading-snug">
                      {language === 'km' ? msg.previewKm : msg.previewEn}
                    </p>
                    <p className="mt-1.5 text-[11px] text-[#86978D]">
                      {language === 'km' ? msg.timeKm : msg.timeEn}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </>
      ) : activeThread ? (
        /* Open Chat Conversation View */
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center gap-2 px-4 py-2.5 border-y border-[#EDF2EE] bg-[#FAFBF9] shrink-0">
            <button
              type="button"
              onClick={() => setActiveThreadId(null)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-[#EDF2EE]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#111C16] truncate">{activeThread.senderName}</p>
              <p className="text-[11px] text-[#5C7065]">
                {language === 'km' ? activeThread.roleKm : activeThread.roleEn}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#FAFBF9]">
            {activeThread.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.from === 'driver' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    m.from === 'driver'
                      ? 'bg-[#00B14F] text-white'
                      : 'bg-white border border-[#DCE5DF] text-[#111C16]'
                  }`}
                >
                  <p>{m.text}</p>
                  <p className={`mt-1 text-[10px] ${m.from === 'driver' ? 'text-white/80' : 'text-[#86978D]'}`}>
                    {m.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="p-3 border-t border-[#EDF2EE] flex gap-2 bg-white shrink-0">
            <input
              type="text"
              value={replyDraft}
              onChange={(e) => setReplyDraft(e.target.value)}
              placeholder={language === 'km' ? 'សរសេរសារ...' : 'Type a reply...'}
              className="flex-1 min-h-[42px] rounded-xl border border-[#DCE5DF] px-3 text-sm focus:border-[#00B14F] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!replyDraft.trim()}
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl bg-[#00B14F] text-white disabled:bg-[#C6D4CB]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        /* Chat Thread List */
        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F4F2]">
          {chatThreads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => setActiveThreadId(thread.id)}
              className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFDFB]"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#111C16] truncate">{thread.senderName}</p>
                <p className="text-xs text-[#5C7065] truncate">
                  {thread.messages[thread.messages.length - 1]?.text}
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#86978D] shrink-0">{thread.lastTime}</span>
            </button>
          ))}
        </div>
      )}

      {/* Notification Detail Bottom Sheet */}
      {openMessage && (
        <div
          className="absolute inset-0 z-40 bg-black/40 flex items-end"
          onClick={() => setOpenMessage(null)}
        >
          <div
            className="w-full rounded-t-3xl bg-white p-5 space-y-3.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EBF9F1] shrink-0">
                  {renderIcon(openMessage)}
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-[#00873C]">
                    {language === 'km' ? openMessage.timeKm : openMessage.timeEn}
                  </p>
                  <h3 className="text-sm font-extrabold text-[#111C16]">
                    {language === 'km' ? openMessage.titleKm : openMessage.titleEn}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenMessage(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2] shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#314238] leading-relaxed">
              {language === 'km' ? openMessage.bodyKm : openMessage.bodyEn}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
