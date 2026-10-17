const LABELS = {
  pendente_confirmacao: "Pendente",
  confirmado: "Confirmado",
  realizado: "Realizado",
  cancelado: "Cancelado",
};

const COLORS = {
  pendente_confirmacao: { bg: "#fef3c7", color: "#d97706" },
  confirmado: { bg: "#dbeafe", color: "#2563eb" },
  realizado: { bg: "#dcfce7", color: "#16a34a" },
  cancelado: { bg: "#f1f5f9", color: "#64748b" },
};

export default function ConsultaStatusBadge({ status }) {
  const label = LABELS[status] ?? status;
  const palette = COLORS[status] ?? COLORS.cancelado;

  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 700,
        padding: "4px 10px",
        borderRadius: 20,
        background: palette.bg,
        color: palette.color,
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {label}
    </span>
  );
}
