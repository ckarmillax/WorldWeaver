// InteractiveAssistantMenu — Chat local com Rina (TTS Kokoro + STT Whisper).
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ThemeModeStyles } from "@/themes/defaultTheme";
import { WindowControls } from "@/shared/components/CommonControls";
import { MaterialSmartToyIcon, MaterialMicIcon, MaterialAutoAwesomeIcon } from "@/shared/components/MaterialIcons";
import { Translations } from "@/core/types";
import { useChatStore, useLoreStore, newThreadId } from "./chatStore";
import { useRinaCardStore, buildSystemPrompt, buildLoreContext, loadUserPersona } from "./cardStore";
import { RinaStudio } from "./RinaStudio";

const API = "http://127.0.0.1:5000";
const DEFAULT_PERSONA =
  "Você é Rina, a assistente do WorldWeaver — um aplicativo de worldbuilding. " +
  "Ajude criadores a desenvolver mundos, personagens, culturas e histórias. " +
  "Seja criativa, detalhada e responda sempre em português brasileiro.";
const LS_PERSONA = "worldweaver-rina-system-prompt";
const LS_VOICE = "worldweaver-rina-voice";

type Msg = { role: "user" | "assistant"; content: string };

interface Props {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
}

export const InteractiveAssistantMenu: React.FC<Props> = ({ currentThemeStyles, translations, onGoBack }) => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [persona, setPersona] = useState<string>(() => localStorage.getItem(LS_PERSONA) || DEFAULT_PERSONA);
  const [voice, setVoice] = useState<string>(() => localStorage.getItem(LS_VOICE) || "af_nicole");
  const [voices, setVoices] = useState<string[]>(["af_nicole"]);
  const [ttsState, setTtsState] = useState<string | null>(null);
  const [chatting, setChatting] = useState(false);
  const [sttBusy, setSttBusy] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [micState, setMicState] = useState<"idle" | "rec">("idle");
  const [flash, setFlash] = useState("");
  const chat = useChatStore(undefined);
  const cardStore = useRinaCardStore(undefined);
  const [userPersona, setUserPersona] = useState<string>(() => loadUserPersona());
  const lore = useLoreStore(undefined);
  const [threadId, setThreadId] = useState("");
  const [loreKw, setLoreKw] = useState("");
  const [loreTxt, setLoreTxt] = useState("");

  const lastUserRef = useRef<string>("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunkRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (threadId || !chat.threads.length) return;
    const last = chat.threads[chat.threads.length - 1];
    setThreadId(last);
    const restored = chat.byThread(last).map((m) => ({ role: m.role, content: m.content }));
    setMessages(restored.length ? restored : (cardStore.active?.firstMes ? [{ role: "assistant", content: cardStore.active.firstMes }] : []));
  }, [threadId, chat.threads]);

  const newBranch = () => { const nt = newThreadId(); setThreadId(nt); setInput(""); const greet = cardStore.active?.firstMes; setMessages(greet ? [{ role: "assistant", content: greet }] : []); };
  const addLore = async () => { if (!loreKw.trim() || !loreTxt.trim()) return; await lore.add(loreKw, loreTxt); setLoreKw(""); setLoreTxt(""); };

  const flashMsg = (m: string) => { setFlash(m); setTimeout(() => setFlash(""), 2600); };

  useEffect(() => { // health + voices
    (async () => {
      try {
        const h = await fetch(`${API}/api/voice/health`, { signal: AbortSignal.timeout(3000) });
        setBackendOnline(h.ok);
      } catch { setBackendOnline(false); }
      try {
        const r = await fetch(`${API}/api/voices`, { signal: AbortSignal.timeout(2000) });
        if (r.ok) { const d = await r.json(); if (Array.isArray(d.voices) && d.voices.length) setVoices(d.voices); }
      } catch { /* vozes padrao */ }
    })();
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, chatting]);

  const savePersona = () => { localStorage.setItem(LS_PERSONA, persona); flashMsg("Personalidade salva."); };

  const summarizeHistory = useCallback(async () => {
    const text = messages.map((m) => m.content).filter(Boolean).join(String.fromCharCode(10)).slice(0, 6000);
    if (!text) { flashMsg("Nada para resumir ainda."); return; }
    setChatting(true);
    try {
      const r = await fetch(API + "/api/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(120000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const d = await r.json();
      const summary = d.summary || "";
      const out = "[Resumo da conversa]" + String.fromCharCode(10) + summary;
      if (threadId) void chat.appendMessage(threadId, "assistant", out);
      setMessages((m) => [...m, { role: "assistant", content: out }]);
    } catch (e) { flashMsg("Sumarizacao indisponivel: " + (e instanceof Error ? e.message : String(e))); }
    finally { setChatting(false); }
  }, [messages, threadId, chat]);
  const runTranslate = useCallback(async () => {
    const t0 = input.trim();
    if (!t0) { flashMsg("Digite algo para traduzir para pt."); return; }
    try {
      const r = await fetch(API + "/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t0, target: "Portugues" }), signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const d = await r.json();
      if (d.translation) setInput(String(d.translation).trim());
    } catch (e) { flashMsg("Traducao indisponivel: " + (e instanceof Error ? e.message : String(e))); }
  }, [input]);

  const send = useCallback(async (text: string) => {
    const t = text.trim();
    if (!t || chatting) return;
    lastUserRef.current = t;
    const history = messages.slice(-12).map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: "user", content: t }]);
    if (threadId) void chat.appendMessage(threadId, "user", t);
        const lctx = buildLoreContext(lore.entries, t);

    try {
      const r = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: t, use_rag: true, system_prompt: buildSystemPrompt(cardStore.active, userPersona), history, lore_context: lctx }),
        signal: AbortSignal.timeout(120000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      const response = (d as { response?: string }).response || "";
      setMessages((m) => [...m, { role: "assistant", content: response }]);
      if (threadId) void chat.appendMessage(threadId, "assistant", response);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: `(backend offline: ${e instanceof Error ? e.message : String(e)})` }]);
    } finally { setChatting(false); }
  }, [chatting, persona, messages, threadId, chat, lore.entries, cardStore.active, userPersona]);

  const speak = useCallback(async (text: string) => {
    if (!text) return;
    try {
      const r = await fetch(`${API}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice, lang: "p" }),
        signal: AbortSignal.timeout(60000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      if (audioRef.current) { audioRef.current.pause(); URL.revokeObjectURL(audioRef.current.src); }
      audioRef.current = new Audio(url);
      setTtsState("speaking");
      audioRef.current.onended = () => setTtsState(null);
      await audioRef.current.play();
    } catch (e) { flashMsg(`TTS indisponível: ${e instanceof Error ? e.message : String(e)}`); }
  }, [voice]);

  const regenerate = useCallback(async () => {
    // remove ultima resposta (se houver) e reenvia a ultima pergunta
    if (!lastUserRef.current) return;
    setMessages((m) => { const copy = [...m]; if (copy[copy.length - 1]?.role === "assistant") copy.pop(); return copy; });
    await send(lastUserRef.current);
  }, [send]);

  const startMic = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunkRef.current = [];
      rec.ondataavailable = (ev) => { if (ev.data.size) chunkRef.current.push(ev.data); };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunkRef.current, { type: "audio/webm" });
        setSttBusy(true);
        try {
          const fd = new FormData();
          fd.append("file", blob, "voice.webm");
          const r = await fetch(`${API}/api/stt`, { method: "POST", body: fd, signal: AbortSignal.timeout(120000) });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const d = (await r.json()) as { text?: string };
          const _txt = d.text ? d.text.trim() : ""; if (_txt) setInput((v) => (v ? v + " " : "") + _txt);
        } catch (e) { flashMsg(`STT indisponível: ${e instanceof Error ? e.message : String(e)}`); }
        finally { setSttBusy(false); }
      };
      rec.start();
      recorderRef.current = rec;
      setMicState("rec");
    } catch { flashMsg("Microfone não acessível."); }
  }, []);

  const stopMic = useCallback(() => {
    recorderRef.current?.stop();
    setMicState("idle");
  }, []);

  const status = backendOnline === null ? "…" : backendOnline ? "TTS/STT prontos" : "TTS/STT offline — inicie o Kokoro (8880) e o backend";
  const inputCls = `${currentThemeStyles.searchInputClasses} w-full px-3 py-2 rounded border text-sm`;

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
          <MaterialSmartToyIcon className="w-4 h-4 mr-2" />
          {translations["interactiveAssistantMenu.title"] || "Assistente Interativo • Rina"}
        </h2>
        <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations["general.goBack"] || "Voltar"}</button>
      </div>

      <div className={`p-4 flex flex-col h-[calc(100vh-140px)] ${currentThemeStyles.text}`}>
        <div className={`flex flex-wrap items-center gap-3 mb-2 text-xs opacity-90`}>
          <div className="flex items-center gap-1.5">
            <span className={"inline-block w-2 h-2 rounded-full " + (backendOnline === null ? "bg-gray-400" : backendOnline ? "bg-green-500" : "bg-red-500")} />
            <span>{status}</span>
          </div>
          <label className="flex items-center gap-1">
            <span>Voz:</span>
            <select value={voice} onChange={(e) => { const v = e.target.value; setVoice(v); localStorage.setItem(LS_VOICE, v); }} className="bg-transparent border rounded px-1 py-0.5">
              {voices.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
          <button onClick={regenerate} className={`ml-auto ${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs flex items-center gap-1`} title="Regenerar última resposta">⟳ Regenerar</button>
        </div>

<details className="mb-2">
          <summary className="cursor-pointer text-xs opacity-80 select-none">RinaStudio (cartao, persona, lore)</summary>
          <div className="mt-2">
            <RinaStudio cardStore={cardStore} lore={lore} userPersona={userPersona} setUserPersona={setUserPersona} currentThemeStyles={currentThemeStyles} />
          </div>
        </details>

        <details className="mb-2">
          <summary className="cursor-pointer text-xs opacity-80 select-none">Lorebook (palavras-chave injetadas no contexto)</summary>
          <div className="mt-2 flex gap-2">
            <input value={loreKw} onChange={(e) => setLoreKw(e.target.value)} placeholder="palavra-chave" className="w-32 px-2 py-1 rounded border text-xs bg-transparent" />
            <input value={loreTxt} onChange={(e) => setLoreTxt(e.target.value)} placeholder="texto do lore" className="flex-1 px-2 py-1 rounded border text-xs bg-transparent" />
            <button onClick={addLore} className="px-2 py-1 rounded text-xs border opacity-90">+ Lore</button>
            <button onClick={newBranch} className="px-2 py-1 rounded text-xs border opacity-90">Novo ramo</button>
          </div>
          {lore.entries.length > 0 && (
            <ul className="mt-1 space-y-1">
              {lore.entries.map((en, i) => (
                <li key={i} className="text-xs flex justify-between gap-2"><span><b>{en.keyword}</b>: {en.text}</span><button onClick={() => typeof en.id === "number" && lore.remove(en.id)} className="opacity-60">x</button></li>
              ))}
            </ul>
          )}
        </details>

        <details className="mb-2">
          <summary className="cursor-pointer text-xs opacity-80 select-none">Editar personalidade da Rina (system prompt)</summary>
          <div className="mt-2 flex gap-2">
            <textarea value={persona} onChange={(e) => setPersona(e.target.value)} rows={3} className={`${currentThemeStyles.searchInputClasses} flex-1 px-2 py-1 rounded border text-xs`} />
            <button onClick={savePersona} className={`${currentThemeStyles.primaryButtonClasses} !px-3 !py-1 !text-xs h-fit`}><MaterialAutoAwesomeIcon className="w-3 h-3 mr-1 inline" />Salvar</button>
          </div>
        </details>
        {flash && <p className="text-xs mb-2 text-amber-600">{flash}</p>}
        <div className="flex flex-wrap gap-2 mb-2">
          <button onClick={summarizeHistory} disabled={chatting} className="px-2 py-1 rounded text-xs border opacity-90">Resumir conversa</button>
          <button onClick={runTranslate} className="px-2 py-1 rounded text-xs border opacity-90">Traduzir (pt)</button>
        </div>

        <div className="flex-1 overflow-y-auto border rounded p-3 mb-2 space-y-2 min-h-[120px]">
          {messages.length === 0 && <p className="opacity-50 text-sm text-center pt-6">Converse com a Rina. Use o microfone para falar ou o alto-falante nas respostas.</p>}
          {messages.map((m, i) => (
            <div key={i} className={"flex " + (m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={"max-w-[80%] p-2 rounded text-sm " + (m.role === "user" ? currentThemeStyles.primaryButtonClasses : currentThemeStyles.secondaryButtonClasses)}>
                <div className="whitespace-pre-wrap">{m.content}</div>
                {m.role === "assistant" && (
                  <button onClick={() => speak(m.content)} title="Falar" className="mt-1 text-xs underline opacity-80 flex items-center gap-1">
                    {"🔊"} {ttsState === "speaking" ? "…" : "Falar"}
                  </button>
                )}
              </div>
            </div>
          ))}
          {chatting && <div className="opacity-50 text-sm">Rina está digitando…</div>}
          <div ref={chatEndRef} />
        </div>

        <div className="flex items-center gap-2">
          <button onClick={micState === "rec" ? stopMic : startMic} disabled={sttBusy}
            className={`${currentThemeStyles.secondaryButtonClasses} !p-2 rounded-full flex items-center justify-center ${micState === "rec" ? "!bg-red-500 !text-white" : ""}`} title="Falar (STT)">
            <MaterialMicIcon className="w-4 h-4" />
          </button>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} placeholder="Mensagem…" className={inputCls} />
          <button onClick={() => send(input)} disabled={chatting || !input.trim()} className={`${currentThemeStyles.primaryButtonClasses} !p-2 rounded-full flex items-center justify-center`} title="Enviar">
            ➤
          </button>
        </div>
      </div>
    </div>
  );
};

export default InteractiveAssistantMenu;
