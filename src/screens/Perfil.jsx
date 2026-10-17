import { useState, useRef } from "react";
import { supabase } from "../services/supabase";

export default function Perfil({ user, onLogout, onAtualizarFoto }) {
  const [carregandoFoto, setCarregandoFoto] = useState(false);
  const [hoverAvatar, setHoverAvatar] = useState(false);
  const fileInputRef = useRef(null);

  const tipoExibicao = "Aluno / Paciente";
  const nomeExtraidoDoEmail = user?.email ? user.email.split("@")[0] : "Utilizador";
  const nomeExibicao = user?.name && user.name !== "Utilizador" && user.name !== "Carregando..." 
    ? user.name 
    : nomeExtraidoDoEmail.charAt(0).toUpperCase() + nomeExtraidoDoEmail.slice(1);

  const handleUploadFoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCarregandoFoto(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) throw new Error("Utilizador não autenticado.");

      const userId = authData.user.id;
      const fileExt = file.name.split(".").pop();
      const fileName = `avatar_${userId}_${Date.now()}.${fileExt}`;

      // Envia o ficheiro para o storage
      const { error: uploadError } = await supabase.storage
        .from("posts-imagens")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("posts-imagens")
        .getPublicUrl(fileName);

      const novaUrl = publicUrlData.publicUrl;

      // CORREÇÃO: Incluindo id, avatar_url, nome_completo, email e tipo para satisfazer todas as restrições NOT NULL
      const { error: updateError } = await supabase
        .from("profiles")
        .upsert({ 
          id: userId, 
          avatar_url: novaUrl, 
          nome_completo: nomeExibicao,
          email: authData.user.email,
          tipo: tipoExibicao
        }, { onConflict: "id" });

      if (updateError) throw updateError;

      if (onAtualizarFoto) {
        onAtualizarFoto(novaUrl);
      }
      alert("Foto de perfil atualizada e salva com sucesso!");
    } catch (err) {
      alert("Erro ao atualizar foto: " + err.message);
    } finally {
      setCarregandoFoto(false);
    }
  };

  return (
    <div style={s.wrapper}>
      <div style={s.card}>
        <div style={s.avatarBlock}>
          <div 
            style={s.avatarContainer} 
            onClick={() => fileInputRef.current?.click()}
            onMouseEnter={() => setHoverAvatar(true)}
            onMouseLeave={() => setHoverAvatar(false)}
            title="Clique para alterar a foto"
          >
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Avatar" style={s.avatarImg} />
            ) : (
              <div style={s.avatar}>
                <svg width={48} height={48} fill="#fff" viewBox="0 0 24 24">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                </svg>
              </div>
            )}
            
            {hoverAvatar && (
              <div style={s.overlayCamera}>
                <span style={{ fontSize: "11px", color: "#fff", fontWeight: "700" }}>
                  {carregandoFoto ? "..." : "📷 Alterar"}
                </span>
              </div>
            )}
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUploadFoto} 
            accept="image/*" 
            style={{ display: "none" }} 
          />

          <div>
            <p style={s.userName}>{nomeExibicao}</p>
            <p style={s.userType}>{tipoExibicao}</p>
          </div>
        </div>
      </div>

      <div style={s.infoCard}>
        <h3 style={s.sectionTitle}>Dados da conta</h3>
        <div style={s.table}>
          <Row label="Nome" value={nomeExibicao} />
          <Row label="E-mail" value={user?.email ?? "—"} />
          <Row label="Tipo" value={tipoExibicao} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #f0f0f0" }}>
      <span style={{ fontSize: 14, color: "#888" }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>{value}</span>
    </div>
  );
}

const s = {
  wrapper: { display: "flex", flexDirection: "column", gap: 20, maxWidth: 600 },
  card: { background: "#29abe2", borderRadius: 12, padding: "28px 28px" },
  avatarBlock: { display: "flex", alignItems: "center", gap: 20 },
  avatarContainer: { position: "relative", width: 80, height: 80, borderRadius: "50%", cursor: "pointer", overflow: "hidden", flexShrink: 0 },
  avatar: { width: "100%", height: "100%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" },
  avatarImg: { width: "100%", height: "100%", objectFit: "cover" },
  overlayCamera: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" },
  userName: { fontSize: 20, fontWeight: 700, color: "#fff", margin: 0 },
  userType: { fontSize: 13, color: "rgba(255,255,255,0.8)", margin: "4px 0 0", textTransform: "capitalize" },
  infoCard: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee" },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: "0 0 8px" },
  table: {},
  btnSair: { alignSelf: "flex-start", padding: "12px 28px", background: "transparent", border: "1.5px solid #ef4444", color: "#ef4444", borderRadius: 8, fontWeight: 700, fontSize: 14, fontFamily: "'Inter', sans-serif", cursor: "pointer" },
};