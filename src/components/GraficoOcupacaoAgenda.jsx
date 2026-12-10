import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/**
 * Gráfico de barras empilhadas: horários ocupados x disponíveis por dia.
 * Responsabilidade: apenas UI — dados chegam prontos por props.
 */
export default function GraficoOcupacaoAgenda({
  dias = [],
  taxaOcupacao = null,
  carregando = false,
  erro = "",
}) {
  const vazio = dias.every((d) => !d.ocupados && !d.disponiveis);

  return (
    <div style={s.bloco}>
      <div style={s.cabecalho}>
        <h4 style={s.titulo}>Ocupação da agenda nos próximos 7 dias</h4>
        {!carregando && !erro && taxaOcupacao != null ? (
          <span style={s.taxa}>{taxaOcupacao}% ocupada</span>
        ) : null}
      </div>

      {erro ? (
        <p style={s.erro}>{erro}</p>
      ) : carregando ? (
        <p style={s.info}>Carregando ocupação...</p>
      ) : vazio ? (
        <p style={s.info}>
          Nenhum horário aberto nos próximos 7 dias. Abra horários em "Meus
          Horários".
        </p>
      ) : (
        <div style={s.grafico}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dias} margin={{ top: 8, right: 8, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="dia" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="ocupados"
                name="Ocupados"
                stackId="agenda"
                fill="#2563EB"
              />
              <Bar
                dataKey="disponiveis"
                name="Disponíveis"
                stackId="agenda"
                fill="#bfdbfe"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

const s = {
  bloco: { display: "flex", flexDirection: "column", gap: 10 },
  cabecalho: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  titulo: { fontSize: 14, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  taxa: {
    fontSize: 12,
    fontWeight: 700,
    color: "#2563EB",
    background: "#dbeafe",
    padding: "4px 10px",
    borderRadius: 99,
  },
  grafico: { width: "100%", height: 220 },
  info: {
    margin: 0,
    fontSize: 13,
    color: "#94a3b8",
    textAlign: "center",
    padding: "20px 8px",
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
};
