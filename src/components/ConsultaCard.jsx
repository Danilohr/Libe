import ConsultaStatusBadge from "./ConsultaStatusBadge";

function formatarData(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export default function ConsultaCard({ consulta, onEntrar }) {
  const profissional =
    consulta.profissional?.nome_completo ?? "Profissional";
  const especialidade = consulta.profissional?.especialidade;
  const dataRef = consulta.agendado_para || consulta.created_at;
  const podeEntrar =
    consulta.status === "confirmado" && Boolean(consulta.room_url);

  return (
    <div style={s.card}>
      <div style={s.avatar}>
        <svg width={24} height={24} fill="#fff" viewBox="0 0 24 24">
          <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
        </svg>
      </div>

      <div style={s.body}>
        <div style={s.topRow}>
          <p style={s.nome}>{profissional}</p>
          <ConsultaStatusBadge status={consulta.status} />
        </div>
        {especialidade && <p style={s.esp}>{especialidade}</p>}
        <p style={s.meta}>
          <strong>Assunto:</strong> {consulta.assunto}
        </p>
        <p style={s.meta}>
          <strong>Quando:</strong> {formatarData(dataRef)}
        </p>
      </div>

      {podeEntrar && (
        <button style={s.btn} onClick={() => onEntrar?.(consulta)}>
          Entrar na chamada
        </button>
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
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    background: "#29abe2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  body: { flex: 1, minWidth: 0 },
  topRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 2,
  },
  nome: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  esp: { fontSize: 13, color: "#666", margin: "0 0 6px" },
  meta: { fontSize: 13, color: "#555", margin: "2px 0 0" },
  btn: {
    padding: "10px 16px",
    background: "#29abe2",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
    flexShrink: 0,
    fontFamily: "inherit",
  },
};
