import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  Sparkles, Plus, MessageSquare, Folder, Settings, ArrowUp, Paperclip,
  Globe, Code2, FileSearch, Compass, PanelLeft, ChevronDown, AudioLines,
  ArrowUpRight, X, File as FileIcon, Trash2, ArrowLeft
} from "lucide-react";

type Chat = { id: string; title: string; messages: string[]; createdAt: number };
type Page = "explore" | "chats" | "projects" | "settings";

const STORAGE_KEY = "oskel-engineer-chats";
const ideas = [
  { icon: Globe, title: "Crear una página web", desc: "Convierte una idea en un sitio web", text: "Quiero crear una página web." },
  { icon: Code2, title: "Programar algo", desc: "Escribe o revisa código", text: "Ayúdame con programación." },
  { icon: FileSearch, title: "Analizar información", desc: "Comprende archivos e ideas", text: "Quiero analizar información." }
];

function readChats(): Chat[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as Chat[] : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [page, setPage] = useState<Page>("explore");
  const [chats, setChats] = useState<Chat[]>(readChats);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(chats)); } catch { /* storage may be unavailable */ }
  }, [chats]);

  const activeChat = chats.find(chat => chat.id === activeChatId) ?? null;

  function startNewChat() {
    setPrompt("");
    setSelectedFile(null);
    setNotice("");
    setActiveChatId(null);
    setPage("explore");
    setModelOpen(false);
    setSidebarOpen(false);
  }

  function sendMessage() {
    const message = prompt.trim();
    if (!message && !selectedFile) return;
    const text = selectedFile ? (message ? message + "\nArchivo adjunto: " + selectedFile.name : "Archivo adjunto: " + selectedFile.name) : message;
    const now = Date.now();
    if (activeChat) {
      setChats(current => current.map(chat => chat.id === activeChat.id ? { ...chat, messages: [...chat.messages, text] } : chat));
    } else {
      const chat: Chat = { id: String(now), title: (message || selectedFile?.name || "Nuevo chat").slice(0, 54), messages: [text], createdAt: now };
      setChats(current => [chat, ...current]);
      setActiveChatId(chat.id);
    }
    setPrompt("");
    setSelectedFile(null);
    setNotice("Mensaje guardado en este dispositivo. La IA todavía no está conectada.");
    setPage("chats");
    setModelOpen(false);
  }

  function openChat(id: string) {
    setActiveChatId(id);
    setNotice("");
    setPage("chats");
    setSidebarOpen(false);
  }

  function clearHistory() {
    setChats([]);
    setActiveChatId(null);
    setNotice("Se borró el historial guardado en este dispositivo.");
  }

  const pageTitle = page === "explore" ? "Nuevo chat" : page === "chats" ? "Conversaciones" : page === "projects" ? "Mis proyectos" : "Configuración";

  return (
    <div className="layout">
      <aside className={sidebarOpen ? "sidebar open" : "sidebar"}>
        <div className="brand"><span className="brand-icon"><Sparkles size={19}/></span><span>oskel<small>ENGINEER</small></span></div>
        <button className="new-chat" onClick={startNewChat}><Plus size={17}/> Nuevo chat</button>
        <p className="nav-label">ESPACIO</p>
        <button className={page === "explore" ? "nav-item selected" : "nav-item"} onClick={startNewChat}><Compass size={17}/> Explorar</button>
        <button className={page === "chats" ? "nav-item selected" : "nav-item"} onClick={() => { setPage("chats"); setActiveChatId(null); setNotice(""); setSidebarOpen(false); }}><MessageSquare size={17}/> Conversaciones</button>
        <button className={page === "projects" ? "nav-item selected" : "nav-item"} onClick={() => { setPage("projects"); setNotice(""); setSidebarOpen(false); }}><Folder size={17}/> Mis proyectos</button>
        <div className="sidebar-bottom">
          <button className={page === "settings" ? "nav-item selected" : "nav-item"} onClick={() => { setPage("settings"); setNotice(""); setSidebarOpen(false); }}><Settings size={17}/> Configuración</button>
          <div className="account"><span className="avatar">O</span><span>Mi espacio<small>Cuenta personal</small></span></div>
        </div>
      </aside>

      <main>
        <header>
          <button className="menu-button" aria-label="Abrir menú" onClick={() => setSidebarOpen(value => !value)}><PanelLeft size={19}/></button>
          <span className="crumb">Oskel <b>/</b> {pageTitle}</span>
          <span className="beta">VISTA PREVIA</span>
        </header>

        <section className="content">
          {page === "explore" && !activeChat && (
            <>
              <div className="hero">
                <div className="hero-symbol"><Sparkles size={27}/></div>
                <div className="overline">TU ASISTENTE DE IA</div>
                <h1>Hola, ¿qué tienes<br/><em>en mente?</em></h1>
                <p>Conversa, crea, programa y transforma tus ideas en proyectos reales.</p>
              </div>
              <div className="ideas">
                {ideas.map(({ icon: Icon, title, desc, text }) => (
                  <button className="idea" key={title} onClick={() => { setPrompt(text); setNotice(""); }}>
                    <span><Icon size={19}/></span><b>{title}</b><small>{desc}</small><ArrowUpRight className="idea-arrow" size={16}/>
                  </button>
                ))}
              </div>
              <Composer
                prompt={prompt} setPrompt={setPrompt} selectedFile={selectedFile}
                setSelectedFile={setSelectedFile} fileInput={fileInput} sendMessage={sendMessage}
                modelOpen={modelOpen} setModelOpen={setModelOpen} setNotice={setNotice}
              />
              {notice && <p className="notice">{notice}</p>}
              <p className="disclaimer">Oskel puede cometer errores. Comprueba la información importante.</p>
            </>
          )}

          {page === "chats" && (
            <div className="section-page">
              {activeChat ? (
                <>
                  <button className="back-link" onClick={() => setActiveChatId(null)}><ArrowLeft size={16}/> Todas las conversaciones</button>
                  <h1 className="page-heading">{activeChat.title}</h1>
                  <div className="message-list">
                    {activeChat.messages.map((message, index) => <div className="user-message" key={index}>{message}</div>)}
                    <div className="pending-reply"><Sparkles size={16}/> La conexión con la IA se añadirá en la siguiente fase.</div>
                  </div>
                  <Composer
                    prompt={prompt} setPrompt={setPrompt} selectedFile={selectedFile}
                    setSelectedFile={setSelectedFile} fileInput={fileInput} sendMessage={sendMessage}
                    modelOpen={modelOpen} setModelOpen={setModelOpen} setNotice={setNotice}
                  />
                  {notice && <p className="notice">{notice}</p>}
                </>
              ) : (
                <>
                  <h1 className="page-heading">Conversaciones</h1>
                  <p className="page-subtitle">Tus mensajes guardados en este dispositivo.</p>
                  {chats.length === 0 ? <div className="empty-state"><MessageSquare size={25}/><b>Aún no hay conversaciones</b><span>Cuando envíes un mensaje, aparecerá aquí.</span><button className="primary-action" onClick={startNewChat}>Crear conversación</button></div> :
                    <div className="chat-list">{chats.map(chat => <button className="chat-row" key={chat.id} onClick={() => openChat(chat.id)}><MessageSquare size={17}/><span><b>{chat.title}</b><small>{new Date(chat.createdAt).toLocaleString("es-PE")}</small></span><ArrowUpRight size={16}/></button>)}</div>}
                </>
              )}
            </div>
          )}

          {page === "projects" && (
            <div className="section-page"><h1 className="page-heading">Mis proyectos</h1><p className="page-subtitle">Aquí aparecerán tus proyectos cuando se habiliten las herramientas de creación.</p><div className="empty-state"><Folder size={25}/><b>Todavía no hay proyectos</b><span>La creación y gestión de proyectos se conectará en una siguiente fase.</span><button className="primary-action" onClick={startNewChat}>Volver al inicio</button></div></div>
          )}

          {page === "settings" && (
            <div className="section-page"><h1 className="page-heading">Configuración</h1><p className="page-subtitle">Preferencias guardadas en este dispositivo.</p><div className="settings-card"><div><b>Historial de conversaciones</b><small>{chats.length} conversación(es) guardada(s) localmente.</small></div><button className="danger-action" onClick={clearHistory}><Trash2 size={15}/> Borrar historial</button></div><p className="settings-note">La conexión de modelos de IA y las preferencias de cuenta estarán disponibles más adelante.</p>{notice && <p className="notice">{notice}</p>}</div>
          )}

          <footer>OSKEL ENGINEER <span>•</span> TU ESPACIO DE IA</footer>
        </section>
      </main>
      {sidebarOpen && <button className="mobile-scrim" aria-label="Cerrar menú" onClick={() => setSidebarOpen(false)}/>}
    </div>
  );
}

type ComposerProps = {
  prompt: string;
  setPrompt: (value: string) => void;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  fileInput: RefObject<HTMLInputElement | null>;
  sendMessage: () => void;
  modelOpen: boolean;
  setModelOpen: (value: boolean) => void;
  setNotice: (value: string) => void;
};

function Composer({ prompt, setPrompt, selectedFile, setSelectedFile, fileInput, sendMessage, modelOpen, setModelOpen, setNotice }: ComposerProps) {
  return (
    <div className="composer">
      {selectedFile && <div className="attached-file"><FileIcon size={15}/><span>{selectedFile.name}</span><button aria-label="Quitar archivo" onClick={() => setSelectedFile(null)}><X size={14}/></button></div>}
      <textarea value={prompt} onChange={event => setPrompt(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Escribe tu mensaje a Oskel..." rows={3}/>
      <input ref={fileInput} className="hidden-file" type="file" onChange={event => { setSelectedFile(event.target.files?.[0] ?? null); setNotice(""); }} />
      <div className="composer-bottom">
        <div>
          <button className="attach" onClick={() => fileInput.current?.click()}><Paperclip size={16}/> Adjuntar</button>
          <div className="model-wrap">
            <button className="model" aria-expanded={modelOpen} onClick={() => setModelOpen(!modelOpen)}><Sparkles size={14}/> Oskel AI <ChevronDown size={13}/></button>
            {modelOpen && <div className="model-menu"><b>Oskel AI</b><small>La conexión del modelo todavía no está configurada.</small><span>Disponible en una siguiente fase</span></div>}
          </div>
        </div>
        <div className="send-area"><AudioLines size={18}/><button className="send" aria-label="Enviar mensaje" disabled={!prompt.trim() && !selectedFile} onClick={sendMessage}><ArrowUp size={18}/></button></div>
      </div>
    </div>
  );
}
