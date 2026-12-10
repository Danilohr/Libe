import { useState } from "react";

/**
 * Mini dashboard expandível da home do profissional.
 * Responsabilidade: apenas UI (KPIs + expandir/recolher).
 * Dados e auth vêm por props da tela.
 */
export default function DashboardProfissional({
  kpis = [],
  erro = "",
  expandidoConteudo = null,
  titulo = "Resumo do atendimento",
}) {
  const [expandido, setExpandido] = useState(false);

  return (
    <section style={s.painel}>
      <div style={s.cabecalho}>
        <h3 style={s.titulo}>{titulo}</h3>
        <button
          type="button"
          style={s.botao}
          onClick={() => setExpandido((v) => !v)}
          aria-expanded={expandido}
        >
          {expandido ? "Recolher" : "Ver detalhes"}
        </button>
      </div>

      {erro ? <p style={s.erro}>{erro}</p> : null}

      <div style={s.kpiGrid}>
        {kpis.map((k) => (
          <div key={k.label} style={s.kpiCard}>
            <span style={s.kpiIcon}>{k.icon}</span>
            <p style={{ ...s.kpiValor, color: k.cor }}>{k.valor}</p>
            <p style={s.kpiLabel}>{k.label}</p>
            {k.detalhe ? <p style={s.kpiDetalhe}>{k.detalhe}</p> : null}
          </div>
        ))}
      </div>

      {expandido ? (
        <div style={s.detalhe}>
          {expandidoConteudo ?? (
            <p style={s.placeholder}>
              Detalhes e gráfico serão exibidos aqui.
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}

const s = {
  painel: {
    background: "#fff",
    borderRadius: 12,
    padding: "18px 20px 20px",
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
    border: "1px solid #eee",
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  cabecalho: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  titulo: {
    fontSize: 15,
    fontWeight: 700,
    color: "#1a1a2e",
    margin: 0,
  },
  botao: {
    border: "1px solid #dde3ea",
    background: "#f8fafb",
    color: "#334155",
    padding: "8px 12px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  erro: {
    fontSize: 13,
    color: "#b91c1c",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 8,
    padding: "10px 14px",
    margin: 0,
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 14,
  },
  kpiCard: {
    background: "#f8fafb",
    borderRadius: 12,
    padding: "20px 16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    border: "1px solid #eee",
  },
  kpiIcon: { fontSize: 22 },
  kpiValor: { fontSize: 26, fontWeight: 800, margin: 0 },
  kpiLabel: {
    fontSize: 12,
    color: "#888",
    margin: 0,
    textAlign: "center",
  },
  kpiDetalhe: {
    fontSize: 11,
    color: "#94a3b8",
    margin: 0,
    textAlign: "center",
  },
  detalhe: {
    borderTop: "1px solid #eee",
    paddingTop: 14,
  },
  placeholder: {
    margin: 0,
    fontSize: 13,
    color: "#94a3b8",
    textAlign: "center",
    padding: "20px 8px",
  },
};
