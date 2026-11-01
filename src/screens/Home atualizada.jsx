import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import Feed from "./Feed";
import Profissionais from "./Profissionais";
import Perfil from "./Perfil";
import Chamada from "./Chamada";
import MinhasConsultas from "./MinhasConsultas";

const PLACEHOLDER = [
  { id: "v1", titulo: "Módulo 1 — Introdução ao Curso", youtube_url: null },
  { id: "v2", titulo: "Módulo 2 — Fundamentos Básicos", youtube_url: null },
  { id: "v3", titulo: "Módulo 3 — Técnicas Avançadas", youtube_url: null },
  { id: "v4", titulo: "Módulo 4 — Projeto Prático", youtube_url: null },
  { id: "v5", titulo: "Módulo 5 — Dicas e Truques", youtube_url: null },
  { id: "v6", titulo: "Módulo 6 — Conclusão e Revisão", youtube_url: null },
];

function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);
const ChatIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
);
const UsersIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
);
const VideoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
);
const ClipboardIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>
);
const UserProfileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);

export default function Home({ aoSair, userType = "Aluno" }) {
  const [aulas, setAulas] = useState(PLACEHOLDER);
  const [dadosUsuario, setDadosUsuario] = useState({ id: null, name: "Carregando...", email: "...", tipo: "Aluno / Paciente", avatar_url: null });
  
  const [visaoAtiva, setVisaoAtiva] = useState(() => {
    return localStorage.getItem("libe_aluno_visao") || "conteudos";
  });

  useEffect(() => {
    localStorage.setItem("libe_aluno_visao", visaoAtiva);
  }, [visaoAtiva]);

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

          setDadosUsuario({
            id: authData.user.id,
            name: nomeReal,
            email: authData.user.email || "—",
            tipo: profile?.tipo || "Aluno / Paciente",
            avatar_url: profile?.avatar_url || profile?.foto_url || null,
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

  return (
    <div style={s.container}>
      {/* Barra Lateral (Sidebar) */}
      <aside style={s.sidebar}>
        <div style={s.profileHeader}>
          <div style={s.avatarContainer}>
            {dadosUsuario.avatar_url ? (
              <img src={dadosUsuario.avatar_url} alt="Avatar" style={s.avatarImg} />
            ) : (
              <div style={s.avatarFallback}>
                <svg width="24" height="24" fill="#cbd5e1" viewBox="0 0 24 24">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                </svg>
              </div>
            )}
          </div>
          <div style={s.profileText}>
            <p style={s.profileTitle}>{dadosUsuario.name.split(" ")[0]}</p>
            <p style={s.profileSubtitle}>Área do Aluno</p>
          </div>
        </div>

        <nav style={s.navMenu}>
          <button 
            style={visaoAtiva === "conteudos" ? s.navButtonActive : s.navButton}
            onClick={() => setVisaoAtiva("conteudos")}
          >
            <span style={s.icon}><CalendarIcon /></span>
            Meus Conteúdos
          </button>

          <button 
            style={visaoAtiva === "chamada" ? s.navButtonActive : s.navButton}
            onClick={() => setVisaoAtiva("chamada")}
          >
            <span style={s.icon}><VideoIcon /></span>
            IntérpreteJá
          </button>

          <button
            style={visaoAtiva === "consultas" ? s.navButtonActive : s.navButton}
            onClick={() => setVisaoAtiva("consultas")}
          >
            <span style={s.icon}><ClipboardIcon /></span>
            Minhas Consultas
          </button>

          <button 
            style={visaoAtiva === "feed" ? s.navButtonActive : s.navButton}
            onClick={() => setVisaoAtiva("feed")}
          >
            <span style={s.icon}><ChatIcon /></span>
            Feed da Comunidade
          </button>

          <button 
            style={visaoAtiva === "profissionais" ? s.navButtonActive : s.navButton}
            onClick={() => setVisaoAtiva("profissionais")}
          >
            <span style={s.icon}><UsersIcon /></span>
            Profissionais
          </button>

          <button 
            style={visaoAtiva === "perfil" ? s.navButtonActive : s.navButton}
            onClick={() => setVisaoAtiva("perfil")}
          >
            <span style={s.icon}><UserProfileIcon /></span>
            Meu Perfil
          </button>
        </nav>

        <div style={s.sidebarFooter}>
          <p style={s.roleText}>Aluno / Paciente</p>
          {aoSair && (
            <button style={s.logoutButton} onClick={aoSair}>
              Sair
            </button>
          )}
        </div>
      </aside>

      {/* Conteúdo Principal Dinâmico */}
      <main style={s.mainContent}>
        {visaoAtiva === "conteudos" && (
          <div>
            <header style={s.header}>
              <h1 style={s.sectionTitle}>APRENDENDO LIBRAS — BÁSICO</h1>
            </header>

            <div style={s.grid}>
              {aulas.map((a) => {
                const vid = getYouTubeId(a.youtube_url);
                const thumb = vid ? `https://img.youtube.com/vi/${vid}/mqdefault.jpg` : null;
                return (
                  <a key={a.id} href={a.youtube_url ?? "#"} target={a.youtube_url ? "_blank" : "_self"} rel="noreferrer" style={s.card}>
                    <div style={s.thumb}>
                      {thumb ? <img src={thumb} alt={a.titulo} style={s.thumbImg} /> : <PlayIcon />}
                      {vid && <span style={s.playOverlay}><PlayIcon big /></span>}
                    </div>
                    <div style={s.info}>
                      <p style={s.title}>{a.titulo}</p>
                      {a.descricao && <p style={s.desc}>{a.descricao}</p>}
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {visaoAtiva === "chamada" && (
          <div>
            <header style={s.header}>
              <h1 style={s.sectionTitle}>INTÉRPRETEJÁ</h1>
            </header>
            <Chamada user={dadosUsuario} />
          </div>
        )}

        {visaoAtiva === "consultas" && (
          <div>
            <header style={s.header}>
              <h1 style={s.sectionTitle}>MINHAS CONSULTAS</h1>
            </header>
            <MinhasConsultas />
          </div>
        )}

        {visaoAtiva === "feed" && (
          <div>
            <Feed />
          </div>
        )}

        {visaoAtiva === "profissionais" && (
          <div>
            <header style={s.header}>
              <h1 style={s.sectionTitle}>PROFISSIONAIS APROVADOS</h1>
            </header>
            <Profissionais />
          </div>
        )}

        {visaoAtiva === "perfil" && (
          <div>
            <header style={s.header}>
              <h1 style={s.sectionTitle}>MEU PERFIL</h1>
            </header>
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
          </div>
        )}
      </main>
    </div>
  );
}

function PlayIcon({ big }) {
  const size = big ? 40 : 32;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="#29abe2"><path d="M8 5v14l11-7z" /></svg>;
}

const s = {
  container: { display: "flex", minHeight: "100vh", backgroundColor: "#f4f7f6", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
  sidebar: { width: "280px", backgroundColor: "#1e3a8a", color: "#fff", display: "flex", flexDirection: "column", padding: "24px 12px", boxSizing: "border-box", flexShrink: 0 },
  profileHeader: { display: "flex", alignItems: "center", marginBottom: "30px", padding: "0 8px", borderBottom: "1px solid rgba(255,255,255,0.15)", paddingBottom: "20px" },
  avatarContainer: { width: "50px", height: "50px", borderRadius: "50%", overflow: "hidden", marginRight: "12px", flexShrink: 0, backgroundColor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" },
  avatarFallback: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" },
  avatarImg: { width: "100%", height: "100%", objectFit: "cover" },
  profileText: { display: "flex", flexDirection: "column" },
  profileTitle: { fontSize: "16px", fontWeight: "700", color: "#fff", margin: "0 0 2px 0" },
  profileSubtitle: { fontSize: "12px", color: "#cbd5e1", margin: 0 },
  navMenu: { display: "flex", flexDirection: "column", gap: "6px", flex: 1 },
  navButton: { background: "transparent", border: "none", color: "#cbd5e1", padding: "12px 16px", textAlign: "left", borderRadius: "8px", cursor: "pointer", fontSize: "14px", fontWeight: "500", display: "flex", alignItems: "center" },
  navButtonActive: { background: "#2563eb", border: "none", color: "#fff", padding: "12px 16px", textAlign: "left", borderRadius: "8px", cursor: "pointer", fontSize: "14px", fontWeight: "600", display: "flex", alignItems: "center" },
  icon: { marginRight: "10px", display: "flex", alignItems: "center" },
  sidebarFooter: { marginTop: "auto", padding: "20px 8px 8px", borderTop: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" },
  roleText: { fontSize: "12px", color: "#cbd5e1", margin: 0 },
  logoutButton: { background: "#ef4444", border: "none", color: "#fff", padding: "6px 16px", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "700" },
  mainContent: { flex: 1, padding: "32px 40px", boxSizing: "border-box", overflowY: "auto" },
  header: { marginBottom: "24px" },
  sectionTitle: { fontSize: "14px", fontWeight: "700", color: "#1a1a2e", letterSpacing: "0.5px", margin: 0, textTransform: "uppercase" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "24px" },
  card: { background: "#1c1c2e", borderRadius: "12px", overflow: "hidden", textDecoration: "none", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" },
  thumb: { position: "relative", width: "100%", aspectRatio: "16/9", background: "#2a2a3e", display: "flex", alignItems: "center", justifyContent: "center" },
  thumbImg: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  playOverlay: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.3)", opacity: 0 },
  info: { padding: "16px 16px 18px" },
  title: { color: "#fff", fontSize: "14px", fontWeight: "600", lineHeight: "1.5", margin: 0 },
  desc: { color: "#aaa", fontSize: "13px", marginTop: "6px", marginBottom: 0, lineHeight: "1.5" },
};