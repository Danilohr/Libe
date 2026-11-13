import { useEffect, useState, useRef } from "react";
import logo from "../assets/logolibe.png";
import { supabase } from "../services/supabase";
import Feed from "./Feed";
import Profissionais from "./Profissionais";
import Perfil from "./Perfil";
import Chamada from "./Chamada";
import MinhasConsultas from "./MinhasConsultas";

const PLACEHOLDER = [
  { id: "v1", titulo: "Módulo 1 — Introdução ao Curso", youtube_url: null, descricao: "" },
  { id: "v2", titulo: "Módulo 2 — Fundamentos Básicos", youtube_url: null, descricao: "" },
  { id: "v3", titulo: "Módulo 3 — Técnicas Avançadas", youtube_url: null, descricao: "" },
  { id: "v4", titulo: "Módulo 4 — Projeto Prático", youtube_url: null, descricao: "" },
  { id: "v5", titulo: "Módulo 5 — Dicas e Truques", youtube_url: null, descricao: "" },
  { id: "v6", titulo: "Módulo 6 — Conclusão e Revisão", youtube_url: null, descricao: "" },
];

function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

const CalendarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);
const ChatIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
);
const UsersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
);
const VideoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
);
const ClipboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>
);
const MenuToggleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
);
const SettingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle><path d="M19 11v6m3-3h-6"></path></svg>
);
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
);
const ChevronDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
);

export default function Home({ aoSair, userType = "Aluno" }) {
  const [aulas, setAulas] = useState(PLACEHOLDER);
  const [dadosUsuario, setDadosUsuario] = useState({ id: null, name: "Carregando...", email: "...", tipo: "Aluno / Paciente", avatar_url: null });
  const [menuExpandido, setMenuExpandido] = useState(true);
  const [menuPerfilAberto, setMenuPerfilAberto] = useState(false);
  const dropdownRef = useRef(null);

  const [visaoAtiva, setVisaoAtiva] = useState(() => {
    return localStorage.getItem("libe_aluno_visao") || "conteudos";
  });

  useEffect(() => {
    localStorage.setItem("libe_aluno_visao", visaoAtiva);
  }, [visaoAtiva]);

  // Fecha o menu flutuante ao clicar fora dele
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuPerfilAberto(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    async function carregarDados() {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", authData.user.id)
            .maybeSingle();

          const nomeReal = profile?.nome_completo || profile?.nome || profile?.full_name || profile?.name || authData.user.user_metadata?.nome_completo || "Maria Clara";
          const fotoReal = profile?.foto_url || profile?.avatar_url || localStorage.getItem("libe_foto_perfil") || null;

          setDadosUsuario({
            id: authData.user.id,
            name: nomeReal,
            email: authData.user.email || "—",
            tipo: profile?.tipo || "Aluno / Paciente",
            avatar_url: fotoReal,
          });
        }
      } catch (err) {
        console.error("Erro ao carregar perfil:", err);
      }
    }
    carregarDados();
  }, []);

  useEffect(() => {
    supabase
      .from("aulas_gravadas")
      .select("id, titulo, descricao, youtube_url")
      .order("created_at", { ascending: true })
      .then(({ data }) => { if (data && data.length) setAulas(data); })
      .catch(console.error);
  }, []);

  const nomesSecoes = {
    conteudos: "APRENDENDO LIBRAS — BÁSICO",
    chamada: "INTÉRPRETEJÁ",
    consultas: "MINHAS CONSULTAS",
    feed: "FEED DA COMUNIDADE",
    profissionais: "PROFISSIONAIS E AGENDAMENTO",
    perfil: "MEU PERFIL"
  };

  return (
    <div style={s.container}>
      {/* Barra Lateral (Sidebar) com largura dinâmica (Sem Perfil e Sair) */}
      <aside style={{ ...s.sidebar, width: menuExpandido ? "260px" : "80px" }}>
        <div style={s.sidebarTop}>
          <div style={s.brandRow}>
            {menuExpandido && (
              <div style={s.brandArea}>
                <img src={logo} alt="Libe Logo" style={s.logoImg} />
                <span style={s.brandText}>Libe</span>
              </div>
            )}
            <button 
              onClick={() => setMenuExpandido(!menuExpandido)} 
              style={s.toggleBtn}
              title={menuExpandido ? "Recolher menu" : "Expandir menu"}
            >
              <MenuToggleIcon />
            </button>
          </div>

          <nav style={s.navMenu}>
            <BotaoMenu 
              ativo={visaoAtiva === "conteudos"} 
              onClick={() => setVisaoAtiva("conteudos")} 
              icon={<CalendarIcon />} 
              texto="Meus Conteúdos" 
              expandido={menuExpandido} 
            />
            <BotaoMenu 
              ativo={visaoAtiva === "chamada"} 
              onClick={() => setVisaoAtiva("chamada")} 
              icon={<VideoIcon />} 
              texto="IntérpreteJá" 
              expandido={menuExpandido} 
            />
            <BotaoMenu 
              ativo={visaoAtiva === "consultas"} 
              onClick={() => setVisaoAtiva("consultas")} 
              icon={<ClipboardIcon />} 
              texto="Minhas Consultas" 
              expandido={menuExpandido} 
            />
            <BotaoMenu 
              ativo={visaoAtiva === "feed"} 
              onClick={() => setVisaoAtiva("feed")} 
              icon={<ChatIcon />} 
              texto="Feed da Comunidade" 
              expandido={menuExpandido} 
            />
            <BotaoMenu 
              ativo={visaoAtiva === "profissionais"} 
              onClick={() => setVisaoAtiva("profissionais")} 
              icon={<UsersIcon />} 
              texto="Profissionais & Agendar" 
              expandido={menuExpandido} 
            />
          </nav>
        </div>
      </aside>

      {/* Área Direita (Cabeçote + Conteúdo Dinâmico) */}
      <div style={s.wrapperMain}>
        {/* Topbar moderna com Menu Flutuante de Perfil */}
        <header style={s.topbar}>
          <h1 style={s.sectionTitle}>{nomesSecoes[visaoAtiva] || "ÁREA DO ALUNO"}</h1>

          <div style={s.userWrapper} ref={dropdownRef}>
            <div style={s.userProfileArea} onClick={() => setMenuPerfilAberto(!menuPerfilAberto)}>
              <div style={s.userInfoText}>
                <span style={s.userName}>{dadosUsuario.name}</span>
                <span style={s.userRole}>Aluno(a)</span>
              </div>
              <div style={s.topAvatarContainer}>
                {dadosUsuario.avatar_url ? (
                  <img src={dadosUsuario.avatar_url} alt="Perfil" style={s.topAvatarImg} />
                ) : (
                  <div style={s.topAvatarFallback}>
                    <svg width="20" height="20" fill="#64748b" viewBox="0 0 24 24">
                      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                    </svg>
                  </div>
                )}
              </div>
              <ChevronDown />
            </div>

            {/* Dropdown Flutuante (Estilo Print) */}
            {menuPerfilAberto && (
              <div style={s.dropdownMenu}>
                <div style={s.dropdownHeader}>
                  <p style={s.dropdownName}>{dadosUsuario.name.toUpperCase()}</p>
                  <p style={s.dropdownEmail}>{dadosUsuario.email}</p>
                </div>

                <div style={s.dropdownDivider} />

                <button 
                  style={s.dropdownItem} 
                  onClick={() => { setVisaoAtiva("perfil"); setMenuPerfilAberto(false); }}
                >
                  <SettingsIcon />
                  Minhas configurações
                </button>

                <div style={s.dropdownDivider} />

                {aoSair && (
                  <button 
                    style={{ ...s.dropdownItem, color: "#ef4444" }} 
                    onClick={() => { setMenuPerfilAberto(false); aoSair(); }}
                  >
                    <LogoutIcon />
                    Sair
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Conteúdo Principal Dinâmico */}
        <main style={s.mainContent}>
          {visaoAtiva === "conteudos" && (
            <div style={s.grid}>
              {aulas.map((a) => (
                <AulaCard key={a.id} aula={a} />
              ))}
            </div>
          )}

          {visaoAtiva === "chamada" && <Chamada user={dadosUsuario} />}
          {visaoAtiva === "consultas" && <MinhasConsultas />}
          {visaoAtiva === "feed" && <Feed />}
          {visaoAtiva === "profissionais" && <Profissionais user={dadosUsuario} />}
          
          {visaoAtiva === "perfil" && (
            <Perfil 
              user={dadosUsuario} 
              onLogout={aoSair} 
              onProfileSaved={(novoPerfil) => {
                setDadosUsuario(prev => ({
                  ...prev,
                  name: novoPerfil.name || prev.name,
                  avatar_url: novoPerfil.foto_url || novoPerfil.avatar_url || prev.avatar_url
                }));
              }}
              onAtualizarFoto={(novaUrl) => setDadosUsuario(prev => ({ ...prev, avatar_url: novaUrl }))} 
            />
          )}
        </main>
      </div>
    </div>
  );
}

function BotaoMenu({ ativo, onClick, icon, texto, expandido }) {
  return (
    <button 
      style={ativo ? s.navButtonActive : s.navButton} 
      onClick={onClick}
      title={!expandido ? texto : ""}
    >
      <span style={s.icon}>{icon}</span>
      {expandido && <span style={s.navText}>{texto}</span>}
    </button>
  );
}

function AulaCard({ aula }) {
  const [expandido, setExpandido] = useState(false);
  const vid = getYouTubeId(aula.youtube_url);
  const thumb = vid ? `https://img.youtube.com/vi/${vid}/mqdefault.jpg` : null;

  return (
    <div style={s.card}>
      <a 
        href={aula.youtube_url ?? "#"} 
        target={aula.youtube_url ? "_blank" : "_self"} 
        rel="noreferrer" 
        style={s.thumbLink}
      >
        <div style={s.thumb}>
          {thumb ? <img src={thumb} alt={aula.titulo} style={s.thumbImg} /> : <PlayIcon />}
          {vid && <span style={s.playOverlay}><PlayIcon big /></span>}
        </div>
      </a>

      <div style={s.info}>
        <p style={s.title}>{aula.titulo}</p>
        
        {aula.descricao && (
          <>
            <p style={{
              ...s.desc,
              display: expandido ? "block" : "-webkit-box",
              WebkitLineClamp: expandido ? "unset" : 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
              {aula.descricao}
            </p>
            
            <button 
              onClick={() => setExpandido(!expandido)}
              style={s.toggleBtn}
            >
              {expandido ? "Ver menos ▲" : "Ver mais ▼"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function PlayIcon({ big }) {
  const size = big ? 40 : 32;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="#29abe2"><path d="M8 5v14l11-7z" /></svg>;
}

const s = {
  container: { display: "flex", minHeight: "100vh", backgroundColor: "#f8fafc", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
  
  sidebar: { backgroundColor: "#1e3a8a", color: "#fff", display: "flex", flexDirection: "column", padding: "20px 12px", boxSizing: "border-box", flexShrink: 0, transition: "width 0.25s ease", height: "100vh", position: "sticky", top: 0, zIndex: 10 },
  sidebarTop: { display: "flex", flexDirection: "column", gap: "20px", flex: 1 },
  brandRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px", minHeight: "40px" },
  brandArea: { display: "flex", alignItems: "center", gap: "10px" },
  logoImg: { width: "38px", height: "38px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,0.2)" },
  brandText: { fontSize: "18px", fontWeight: "700", color: "#fff", letterSpacing: "0.5px" },
  toggleBtn: { background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", width: "36px", height: "36px", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.15s" },
  
  navMenu: { display: "flex", flexDirection: "column", gap: "6px" },
  navButton: { background: "transparent", border: "none", color: "#cbd5e1", padding: "12px 14px", textAlign: "left", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "500", display: "flex", alignItems: "center", gap: "12px", width: "100%", whiteSpace: "nowrap", overflow: "hidden" },
  navButtonActive: { background: "#2563eb", border: "none", color: "#fff", padding: "12px 14px", textAlign: "left", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "12px", width: "100%", whiteSpace: "nowrap", overflow: "hidden" },
  icon: { display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  navText: { overflow: "hidden", textOverflow: "ellipsis" },

  wrapperMain: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0, height: "100vh", overflowY: "auto" },
  
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 40px", background: "#ffffff", borderBottom: "1px solid #e2e8f0", position: "sticky", top: 0, zIndex: 99 },
  sectionTitle: { fontSize: "14px", fontWeight: "700", color: "#0f172a", letterSpacing: "0.5px", margin: 0, textTransform: "uppercase" },
  
  userWrapper: { position: "relative" },
  userProfileArea: { display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", padding: "4px 8px", borderRadius: "8px", transition: "background 0.15s" },
  userInfoText: { display: "flex", flexDirection: "column", alignItems: "flex-end" },
  userName: { fontSize: "13px", fontWeight: "700", color: "#0f172a" },
  userRole: { fontSize: "11px", color: "#64748b" },
  topAvatarContainer: { width: "36px", height: "36px", borderRadius: "50%", overflow: "hidden", backgroundColor: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #cbd5e1", flexShrink: 0 },
  topAvatarImg: { width: "100%", height: "100%", objectFit: "cover" },
  topAvatarFallback: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" },

  // Estilo do Menu Flutuante (Dropdown) igualzinho ao modelo enviado
  dropdownMenu: { position: "absolute", right: 0, top: "calc(100% + 12px)", width: "260px", background: "#ffffff", borderRadius: "8px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0", padding: "12px 0", zIndex: 1000, animation: "fadeIn 0.15s ease" },
  dropdownHeader: { padding: "4px 16px 10px 16px" },
  dropdownName: { fontSize: "12px", fontWeight: "700", color: "#334155", margin: "0 0 2px 0", letterSpacing: "0.3px", wordBreak: "break-all" },
  dropdownEmail: { fontSize: "11px", color: "#64748b", margin: 0, wordBreak: "break-all" },
  dropdownDivider: { height: "1px", backgroundColor: "#e2e8f0", margin: "6px 0" },
  dropdownItem: { width: "100%", display: "flex", alignItems: "center", gap: "12px", padding: "10px 16px", background: "transparent", border: "none", color: "#334155", fontSize: "13px", fontWeight: "500", cursor: "pointer", textAlign: "left", transition: "background 0.1s" },

  mainContent: { flex: 1, padding: "32px 40px", boxSizing: "border-box" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "24px" },
  card: { background: "#1c1c2e", borderRadius: "12px", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" },
  thumbLink: { textDecoration: "none", display: "block" },
  thumb: { position: "relative", width: "100%", aspectRatio: "16/9", background: "#2a2a3e", display: "flex", alignItems: "center", justifyContent: "center" },
  thumbImg: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  playOverlay: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.3)", opacity: 0 },
  info: { padding: "16px 16px 18px", display: "flex", flexDirection: "column", flex: 1 },
  title: { color: "#fff", fontSize: "14px", fontWeight: "600", lineHeight: "1.5", margin: 0 },
  desc: { color: "#aaa", fontSize: "13px", marginTop: "6px", marginBottom: "8px", lineHeight: "1.5" },
  toggleBtn: { background: "none", border: "none", color: "#38bdf8", fontSize: "12px", fontWeight: "600", cursor: "pointer", padding: 0, alignSelf: "flex-start", marginTop: "auto" }
};