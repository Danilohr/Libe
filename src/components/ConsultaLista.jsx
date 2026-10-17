import ConsultaCard from "./ConsultaCard";

export default function ConsultaLista({
  items = [],
  carregando = false,
  vazioTexto = "Nenhuma consulta encontrada.",
  onEntrar,
}) {
  if (carregando) {
    return <p style={s.info}>Carregando consultas...</p>;
  }

  if (!items.length) {
    return <p style={s.info}>{vazioTexto}</p>;
  }

  return (
    <div style={s.lista}>
      {items.map((consulta) => (
        <ConsultaCard
          key={consulta.id}
          consulta={consulta}
          onEntrar={onEntrar}
        />
      ))}
    </div>
  );
}

const s = {
  lista: { display: "flex", flexDirection: "column", gap: 12 },
  info: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    padding: "40px 0",
    margin: 0,
  },
};
