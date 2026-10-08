export default function Perfil({ user, onLogout }) {
  return (
    <div style={s.wrapper}>
      <div style={s.card}>
        <div style={s.avatarBlock}>
          <div style={s.avatar}>
            <svg width={48} height={48} fill="#fff" viewBox="0 0 24 24">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
            </svg>
          </div>
          <div>
            <p style={s.userName}>{user?.name ?? "Usuário"}</p>
            <p style={s.userType}>{user?.tipo ?? ""}</p>
          </div>
        </div>
      </div>

      <div style={s.infoCard}>
        <h3 style={s.sectionTitle}>Dados da conta</h3>
        <div style={s.table}>
          <Row label="Nome"   value={user?.name  ?? "—"} />
          <Row label="E-mail" value={user?.email ?? "—"} />
          <Row label="Tipo"   value={user?.tipo  ?? "—"} />
        </div>
      </div>

      <button style={s.btnSair} onClick={onLogout}>Sair da conta</button>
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
  avatar: { width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  userName: { fontSize: 20, fontWeight: 700, color: "#fff", margin: 0 },
  userType: { fontSize: 13, color: "rgba(255,255,255,0.8)", margin: "4px 0 0", textTransform: "capitalize" },
  infoCard: { background: "#fff", borderRadius: 12, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee" },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: "0 0 8px" },
  table: {},
  btnSair: { alignSelf: "flex-start", padding: "12px 28px", background: "transparent", border: "1.5px solid #ef4444", color: "#ef4444", borderRadius: 8, fontWeight: 700, fontSize: 14, fontFamily: "'Inter', sans-serif", cursor: "pointer" },
};
