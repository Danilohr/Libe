import { useState, useEffect } from "react";
import { supabase } from "./services/supabase";

import Login from "./Login";
import Cadastro from "./Cadastro";
import EsqueciSenha from "./EsqueciSenha";
import NovaSenha from "./NovaSenha";
import AdminPainel from "./AdminPainel";

import Home from "./screens/Home";
import Chamada from "./screens/Chamada";
import Profissionais from "./screens/Profissionais";
import Perfil from "./screens/Perfil";

const NAV = [
  { id: "home",          label: "Início",        Icon: IconHome   },
  { id: "chamada",       label: "Chamada",       Icon: IconPhone  },
  { id: "profissionais", label: "Profissionais", Icon: IconPeople },
  { id: "perfil",        label: "Perfil",        Icon: IconPerson },
];

export default function App() {
  const [tela, setTela] = useState("login");
  const [tab, setTab]   = useState("home");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace("#", "?"));
    if (params.has("code") || window.location.href.includes("type=recovery")) {
      setTela("nova-senha");
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setTela("nova-senha");
    });
    return () => subscription.unsubscribe();
  }, []);

  async function aoLogarSucesso() {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("nome_completo, email, tipo, foto_url")
        .eq("id", authUser.id)
        .maybeSingle();
      setUser({
        id: authUser.id,
        name: profile?.nome_completo ?? authUser.email,
        email: profile?.email ?? authUser.email,
        tipo: profile?.tipo ?? "utilizador",
        foto_url: profile?.foto_url ?? null,
      });
    }
    setTela("app");
    setTab("home");
  }

  async function aoSair() {
    await supabase.auth.signOut();
    setUser(null);
    setTela("login");
  }

  function aoSalvarPerfil(profileData) {
    setUser((prev) => ({
      ...prev,
      name: profileData.name || prev.name,
      foto_url: profileData.foto_url,
    }));
  }

  if (tela === "login")       return <AuthShell><Login aoIrParaCadastro={() => setTela("cadastro")} aoIrParaEsqueciSenha={() => setTela("esqueci-senha")} aoLogarSucesso={aoLogarSucesso} aoIrParaAdmin={() => setTela("admin")} /></AuthShell>;
  if (tela === "cadastro")    return <AuthShell><Cadastro aoVoltarLogin={() => setTela("login")} /></AuthShell>;
  if (tela === "esqueci-senha") return <AuthShell><EsqueciSenha aoVoltarLogin={() => setTela("login")} /></AuthShell>;
  if (tela === "nova-senha")  return <AuthShell><NovaSenha aoConcluir={() => setTela("login")} /></AuthShell>;
  if (tela === "admin")       return <AdminPainel aoSair={() => setTela("login")} />;

  const screens = {
    home:          <Home />,
    chamada:       <Chamada user={user} />,
    profissionais: <Profissionais />,
    perfil:        <Perfil user={user} onLogout={aoSair} onProfileSaved={aoSalvarPerfil} />,
  };

  return (
    <div style={s.root}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.logo}>
          <svg width={28} height={28} fill="#fff" viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
          <span style={s.logoText}>Libe</span>
        </div>

        <div style={s.userInfo}>
          <div style={s.userAvatar}>
            {user?.foto_url ? (
              <img
                src={user.foto_url}
                alt="Avatar"
                style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              <svg width={20} height={20} fill="#29abe2" viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
            )}
          </div>
          <div>
            <p style={s.userName}>{user?.name ?? "Usuário"}</p>
            <p style={s.userType}>{user?.tipo ?? ""}</p>
          </div>
        </div>

        <nav style={s.nav}>
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              style={{
                ...s.navBtn,
                background: tab === n.id ? "rgba(255,255,255,0.15)" : "transparent",
                color: tab === n.id ? "#fff" : "rgba(255,255,255,0.65)",
                borderLeft: tab === n.id ? "3px solid #fff" : "3px solid transparent",
              }}
            >
              <n.Icon />
              <span style={s.navLabel}>{n.label}</span>
            </button>
          ))}
        </nav>

        <button style={s.sairBtn} onClick={aoSair}>
          <svg width={18} height={18} fill="currentColor" viewBox="0 0 24 24"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
          Sair
        </button>
      </aside>

      {/* Conteúdo principal */}
      <div style={s.main}>
        <header style={s.topbar}>
          <h1 style={s.pageTitle}>
            {NAV.find(n => n.id === tab)?.label ?? "Início"}
          </h1>
          <span style={s.topbarUser}>{user?.email ?? ""}</span>
        </header>
        <div style={s.content}>
          {screens[tab]}
        </div>
      </div>
    </div>
  );
}

function AuthShell({ children }) {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8f9fa",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }}>
      {children}
    </div>
  );
}

const s = {
  root: {
    display: "flex",
    height: "100vh",
    fontFamily: "'Inter', sans-serif",
    background: "#f0f4f8",
  },
  sidebar: {
    width: 220,
    background: "#29abe2",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    padding: "0 0 16px",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "22px 20px 18px",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
    marginBottom: 12,
  },
  logoText: { color: "#fff", fontSize: 20, fontWeight: 700, letterSpacing: 1 },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 16px 16px",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
    marginBottom: 8,
  },
  userAvatar: {
    width: 36, height: 36, borderRadius: "50%",
    background: "#fff",
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  userName: { color: "#fff", fontSize: 13, fontWeight: 600, margin: 0, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  userType: { color: "rgba(255,255,255,0.7)", fontSize: 11, margin: "2px 0 0", textTransform: "capitalize" },
  nav: { flex: 1, display: "flex", flexDirection: "column", gap: 2, padding: "0 8px" },
  navBtn: {
    border: "none", cursor: "pointer",
    display: "flex", alignItems: "center", gap: 12,
    padding: "11px 14px", borderRadius: 8,
    transition: "background 0.2s",
    fontFamily: "'Inter', sans-serif",
    fontSize: 14, fontWeight: 500,
    width: "100%", textAlign: "left",
  },
  navLabel: { fontSize: 14 },
  sairBtn: {
    margin: "0 16px",
    padding: "10px 14px",
    background: "rgba(255,255,255,0.1)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: 8,
    color: "#fff",
    cursor: "pointer",
    display: "flex", alignItems: "center", gap: 8,
    fontSize: 13, fontWeight: 500,
    fontFamily: "'Inter', sans-serif",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  topbar: {
    background: "#fff",
    borderBottom: "1px solid #e8edf2",
    padding: "16px 32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },
  pageTitle: { fontSize: 20, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  topbarUser: { fontSize: 13, color: "#888" },
  content: {
    flex: 1,
    overflowY: "auto",
    padding: "28px 32px",
  },
};

function IconUser()   { return <svg width={20} height={20} fill="#fff" viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" /></svg>; }
function IconHome()   { return <svg width={20} height={20} fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" /></svg>; }
function IconPhone()  { return <svg width={20} height={20} fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" /></svg>; }
function IconPeople() { return <svg width={20} height={20} fill="currentColor" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" /></svg>; }
function IconPerson() { return <svg width={20} height={20} fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" /></svg>; }
