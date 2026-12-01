import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  Eraser,
  MessageSquareText,
  Send,
  X,
} from 'lucide-react';
import { cn } from '../../../shared/utils/formatters';
import { useScoutingCopilot } from '../context/ScoutingCopilotContext';
import { generateCopilotReply, type CopilotReply } from '../utils/copilotEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  reply?: CopilotReply;
}

export function ScoutingCopilotWidget() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { isOpen, target, openCopilot, closeCopilot, setTarget } = useScoutingCopilot();

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: t('copilot.welcomeMessage'),
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const lastConsumedPromptRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    listEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const submitPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || isThinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const reply = await generateCopilotReply(clean, target, lang);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        reply,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  useEffect(() => {
    if (
      isOpen &&
      target?.initialPrompt &&
      target.initialPrompt !== lastConsumedPromptRef.current
    ) {
      lastConsumedPromptRef.current = target.initialPrompt;
      void submitPrompt(target.initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, target]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPrompt(input);
  };

  const quickPrompts =
    target?.type === 'player'
      ? [
          t('copilot.quick.playerTerrain', { name: target.name }),
          t('copilot.quick.playerAcademy', { name: target.name }),
          t('copilot.quick.playerSpeed', { name: target.name }),
        ]
      : target?.type === 'club'
        ? [
            t('copilot.quick.clubTactics', { name: target.name }),
            t('copilot.quick.undervaluedU23'),
            t('copilot.quick.superSubs'),
          ]
        : [
            t('copilot.quick.sampleMbappe'),
            t('copilot.quick.sampleCompare'),
            t('copilot.quick.undervaluedU23'),
          ];

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => openCopilot()}
          aria-label={t('copilot.openButton')}
          className="inline-flex items-center gap-2.5 rounded-full bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] px-4 py-3 text-xs font-bold shadow-[var(--shadow-float)] hover:opacity-95 transition-all hover:-translate-y-0.5 cursor-pointer"
        >
          <MessageSquareText className="h-4 w-4" />
          <span>{t('copilot.openButton')}</span>
        </button>
      ) : (
        <section
          role="dialog"
          aria-label={t('copilot.title')}
          className="w-[calc(100vw-2.5rem)] max-w-md h-[540px] max-h-[82vh] flex flex-col rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-float)] overflow-hidden animate-fade-slide-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/70">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-full bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] flex items-center justify-center shrink-0">
                <MessageSquareText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {t('copilot.title')}
                </h2>
                <p className="text-[11px] text-[var(--text-muted)] truncate">
                  {t('copilot.subtitle')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setTarget(null);
                  setMessages([
                    {
                      id: `reset-${Date.now()}`,
                      role: 'assistant',
                      text: t('copilot.welcomeMessage'),
                    },
                  ]);
                }}
                title={t('copilot.clearChat')}
                aria-label={t('copilot.clearChat')}
                className="h-8 w-8 rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
              >
                <Eraser className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={closeCopilot}
                aria-label={t('copilot.close')}
                className="h-8 w-8 rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Active Context Pill */}
          {target && (
            <div className="px-4 py-2 bg-[var(--accent-primary-soft)]/50 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)] truncate">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                <span className="truncate">
                  {t('copilot.focusedOn')}: {target.name}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setTarget(null)}
                className="text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              >
                {t('common.reset')}
              </button>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'flex flex-col gap-1.5',
                  msg.role === 'user' ? 'items-end' : 'items-start',
                )}
              >
                <div
                  className={cn(
                    'max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed',
                    msg.role === 'user'
                      ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] rounded-br-sm'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] rounded-bl-sm',
                  )}
                >
                  <p className="whitespace-pre-line">{msg.text.replace(/\*\*/g, '')}</p>

                  {msg.reply?.metrics && msg.reply.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5 mt-2.5 pt-2 border-t border-[var(--border-subtle)]">
                      {msg.reply.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl bg-[var(--bg-surface)] px-2.5 py-1.5"
                        >
                          <div className="text-[10px] text-[var(--text-muted)] truncate">
                            {m.label}
                          </div>
                          <div className="text-[11px] font-bold font-mono-num text-[var(--text-primary)] truncate">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.reply?.links && msg.reply.links.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {msg.reply.links.map((lk) => (
                        <Link
                          key={lk.to + lk.label}
                          to={lk.to}
                          onClick={closeCopilot}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline border border-[var(--border-subtle)]"
                        >
                          <span>{lk.label}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="text-xs text-[var(--text-muted)] italic px-1">
                {t('copilot.thinking')}
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="px-4 py-2 border-t border-[var(--border-subtle)] flex items-center gap-1.5 overflow-x-auto">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => void submitPrompt(qp)}
                className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] cursor-pointer transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('copilot.inputPlaceholder')}
              aria-label={t('copilot.inputPlaceholder')}
              className="flex-1 min-w-0 h-9 rounded-full px-3.5 text-xs bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              aria-label={t('copilot.send')}
              className="h-9 w-9 rounded-full inline-flex items-center justify-center bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
