import Avatar from "./Avatar";

export default function ProfessionalCard({ profile, onClick }) {
  const provider = Array.isArray(profile?.providers) ? profile.providers[0] : profile?.providers;
  const isAvailable = provider?.is_available;
  const specialty = provider?.specialty || profile.especialidade || "Intérprete de Libras";

  return (
    <div style={s.card} onClick={onClick}>
      <Avatar fotoUrl={profile.foto_url} size={52} />
      <div style={{ flex: 1 }}>
        <p style={s.nome}>{profile.nome_completo}</p>
        <p style={s.esp}>{specialty}</p>
        {profile.cidade && <p style={s.cidade}>{profile.cidade}</p>}
      </div>
      {isAvailable !== undefined && (
        <span style={{ ...s.badge, background: isAvailable ? "#22c55e" : "#ef4444" }}>
          {isAvailable ? "Disponível" : "Indisponível"}
        </span>
      )}
    </div>
  );
}

const s = {
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "18px 20px",
    display: "flex",
    alignItems: "center",
    gap: 16,
    boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
    border: "1px solid #eee",
    cursor: "pointer",
    transition: "box-shadow 0.2s",
  },
  nome: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  esp: { fontSize: 13, color: "#666", margin: "3px 0 0" },
  cidade: { fontSize: 12, color: "#888", margin: "2px 0 0" },
  badge: {
    fontSize: 11,
    fontWeight: 700,
    color: "#fff",
    padding: "4px 10px",
    borderRadius: 20,
    flexShrink: 0,
  },
};
