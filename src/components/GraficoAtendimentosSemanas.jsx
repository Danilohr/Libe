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
 * Gráfico de barras realizados x cancelados por semana.
 * Responsabilidade: apenas UI — dados chegam prontos por props.
 */
export default function GraficoAtendimentosSemanas({
  dados = [],
  carregando = false,
  erro = "",
}) {
  const vazio = dados.every((d) => !d.realizados && !d.cancelados);

  return (
    <div style={s.bloco}>
      <h4 style={s.titulo}>Atendimentos nas últimas 4 semanas</h4>

      {erro ? (
        <p style={s.erro}>{erro}</p>
      ) : carregando ? (
        <p style={s.info}>Carregando gráfico...</p>
      ) : vazio ? (
        <p style={s.info}>
          Nenhum atendimento realizado ou cancelado nas últimas 4 semanas.
        </p>
      ) : (
        <div style={s.grafico}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dados} margin={{ top: 8, right: 8, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="semana"
                tickFormatter={(v) => `Sem. ${v}`}
                fontSize={12}
              />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip labelFormatter={(v) => `Semana de ${v}`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="realizados"
                name="Realizados"
                fill="#22c55e"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="cancelados"
                name="Cancelados"
                fill="#f87171"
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
  titulo: { fontSize: 14, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  grafico: { width: "100%", height: 240 },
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
