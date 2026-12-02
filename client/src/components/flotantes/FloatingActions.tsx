import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { buildWhatsappUrl } from '../../data/clinica';
import { PREGUNTAS_RAPIDAS, SALUDO, getReply, type BotLink } from '../../lib/botReplies';
import { useConfig } from '../../lib/ConfigContext';
import { SERENE_EASE } from '../ui/Reveal';
import { LogoCarmen } from '../ui/LogoCarmen';
import { ChatIcon, CloseIcon, SendIcon, WhatsAppIcon } from '../ui/Icons';

interface Mensaje {
  de: 'bot' | 'usuario';
  texto: string;
  links?: BotLink[];
}

const claseEnlace =
  'inline-flex min-h-[34px] items-center rounded-full border border-caramel bg-cream px-3.5 text-[11.5px] font-medium text-pine transition-colors hover:bg-caramel hover:text-on-caramel focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel';

function Enlace({ link, onNavegar }: { link: BotLink; onNavegar: () => void }) {
  if (link.externo) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={claseEnlace}>
        {link.label} ↗
      </a>
    );
  }
  return (
    <Link to={link.href} className={claseEnlace} onClick={onNavegar}>
      {link.label}
    </Link>
  );
}

/** Botones flotantes: chat con el asistente, WhatsApp y volver arriba. */
export function FloatingActions() {
  useConfig(); // re-renderiza si cambia el número de WhatsApp
  const reduced = useReducedMotion();
  const [chatAbierto, setChatAbierto] = useState(false);
  const [mostrarArriba, setMostrarArriba] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([{ de: 'bot', texto: SALUDO }]);
  const [input, setInput] = useState('');
  const [escribiendo, setEscribiendo] = useState(false);
  const finRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setMostrarArriba(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    finRef.current?.scrollIntoView({ block: 'end', behavior: reduced ? 'auto' : 'smooth' });
  }, [mensajes, escribiendo, chatAbierto, reduced]);

  useEffect(() => {
    if (!chatAbierto) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setChatAbierto(false);
    document.addEventListener('keydown', onKey);
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 250);
    return () => {
      document.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [chatAbierto]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const preguntar = (texto: string) => {
    if (!texto.trim() || escribiendo) return;
    const respuesta = getReply(texto);
    setMensajes((m) => [...m, { de: 'usuario', texto }]);
    setEscribiendo(true);
    // Más texto = un poco más de "pensar"
    timer.current = setTimeout(() => {
      setMensajes((m) => [...m, { de: 'bot', texto: respuesta.text, links: respuesta.links }]);
      setEscribiendo(false);
    }, Math.min(1200, 450 + respuesta.text.length * 3));
  };

  return (
    <>
      <AnimatePresence>
        {chatAbierto && (
          <motion.section
            role="dialog"
            aria-label="Chat con el asistente de Centro Veterinario del Carmen"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease: SERENE_EASE }}
            className="fixed inset-x-3 bottom-[88px] z-50 flex max-h-[min(620px,calc(100dvh-110px))] flex-col overflow-hidden rounded-3xl border border-pine/15 bg-cream shadow-[0_30px_70px_-24px_rgba(23,34,77,0.6)] sm:inset-x-auto sm:right-6 sm:w-[380px]"
          >
            <header className="flex items-center justify-between gap-3 bg-pine px-5 py-4 text-cream">
              <div className="flex items-center gap-3">
                <LogoCarmen className="h-10 text-cream" />
                <div>
                  <p className="font-editorial text-[22px] leading-tight">Asistente del Carmen</p>
                  <p className="text-[10.5px] uppercase tracking-[0.14em] text-sage">Respuestas al instante</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatAbierto(false)}
                aria-label="Cerrar chat"
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-cream/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
              >
                <CloseIcon size={16} />
              </button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {mensajes.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.de === 'usuario' ? 'items-end' : 'items-start'}`}>
                  <p
                    className={`max-w-[85%] whitespace-pre-line px-4 py-2.5 text-[13.5px] leading-relaxed ${
                      m.de === 'usuario' ? 'rounded-2xl rounded-br-md bg-pine text-cream' : 'rounded-2xl rounded-bl-md bg-oat text-pine'
                    }`}
                  >
                    {m.texto}
                  </p>
                  {m.links && (
                    <div className="mt-2 flex max-w-[92%] flex-wrap gap-1.5">
                      {m.links.map((l) => (
                        <Enlace key={l.label} link={l} onNavegar={() => setChatAbierto(false)} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {escribiendo && (
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-oat px-4 py-3.5" aria-label="Escribiendo">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-pine/50" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              )}
              <div ref={finRef} />
            </div>

            <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2">
              {PREGUNTAS_RAPIDAS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={escribiendo}
                  onClick={() => preguntar(q)}
                  className="min-h-[34px] shrink-0 rounded-full border border-pine/25 px-3.5 text-[11.5px] font-medium text-pine transition-colors hover:bg-pine hover:text-cream disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                preguntar(input);
                setInput('');
              }}
              className="flex items-center gap-2 border-t border-pine/15 p-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribí tu consulta…"
                aria-label="Escribí tu consulta"
                maxLength={300}
                className="min-h-[44px] flex-1 rounded-full border border-pine/25 bg-cream px-4 text-[13.5px] text-pine outline-none placeholder:text-pine/45 focus:border-pine"
              />
              <button
                type="submit"
                disabled={!input.trim() || escribiendo}
                aria-label="Enviar"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pine text-cream transition-colors hover:bg-pine-dark disabled:opacity-40"
              >
                <SendIcon size={17} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
        <AnimatePresence>
          {mostrarArriba && !chatAbierto && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}
              aria-label="Volver arriba"
              className="grid h-11 w-11 place-items-center rounded-full bg-cream/90 text-pine shadow-[0_8px_24px_-8px_rgba(23,34,77,0.45)] ring-1 ring-pine/15 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </motion.button>
          )}
        </AnimatePresence>

        {/* WhatsApp */}
        <a
          href={buildWhatsappUrl('Hola, quiero hacer una consulta en Centro Veterinario del Carmen.')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribir por WhatsApp"
          className="group relative flex h-14 items-center rounded-full bg-gradient-to-br from-[#3ee07f] to-[#16a34a] px-[15px] text-white shadow-[0_14px_30px_-10px_rgba(22,163,74,0.75),inset_0_1px_0_rgba(255,255,255,0.35)] ring-1 ring-white/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-10px_rgba(22,163,74,0.9),inset_0_1px_0_rgba(255,255,255,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <span aria-hidden="true" className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25d366]/35 [animation-duration:2.8s]" />
          <WhatsAppIcon size={26} className="shrink-0 drop-shadow-sm" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-semibold opacity-0 transition-all duration-300 group-hover:ml-2.5 group-hover:max-w-[120px] group-hover:opacity-100 group-focus-visible:ml-2.5 group-focus-visible:max-w-[120px] group-focus-visible:opacity-100">
            WhatsApp
          </span>
        </a>

        {/* Chat con el asistente */}
        <button
          type="button"
          onClick={() => setChatAbierto((a) => !a)}
          aria-expanded={chatAbierto}
          aria-label={chatAbierto ? 'Cerrar chat' : 'Abrir chat con el asistente'}
          className="group relative flex h-14 items-center rounded-full bg-gradient-to-br from-pine to-pine-dark px-[15px] text-cream shadow-[0_14px_30px_-10px_rgba(23,34,77,0.8),inset_0_1px_0_rgba(255,255,255,0.22)] ring-1 ring-white/20 transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          {chatAbierto ? <CloseIcon size={26} className="shrink-0" /> : <ChatIcon size={26} className="shrink-0" />}
          {!chatAbierto && (
            <span className="max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-semibold opacity-0 transition-all duration-300 group-hover:ml-2.5 group-hover:max-w-[140px] group-hover:opacity-100 group-focus-visible:ml-2.5 group-focus-visible:max-w-[140px] group-focus-visible:opacity-100">
              ¿Te ayudamos?
            </span>
          )}
          {!chatAbierto && mensajes.length === 1 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-caramel opacity-70" />
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-cream bg-caramel" />
            </span>
          )}
        </button>
      </div>
    </>
  );
}
