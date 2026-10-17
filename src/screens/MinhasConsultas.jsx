import { useEffect, useMemo, useState } from "react";
import ConsultaLista from "../components/ConsultaLista";
import { supabase } from "../services/supabase";

const FILTROS = [
  { id: "todos", label: "Todos" },
  { id: "pendente_confirmacao", label: "Pendentes" },
  { id: "confirmado", label: "Confirmados" },
  { id: "realizado", label: "Realizados" },
];

export default function MinhasConsultas() {
  const [consultas, setConsultas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("todos");
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro("");
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (!authData?.user) {
          if (ativo) {
            setConsultas([]);
            setErro("Faça login para ver suas consultas.");
          }
          return;
        }

        const { data, error } = await supabase
          .from("agendamentos")
          .select(
            "id, aluno_id, profissional_id, assunto, status, room_url, agendado_para, created_at, profissional:profiles!profissional_id(nome_completo, especialidade)",
          )
          .eq("aluno_id", authData.user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;
        if (ativo) setConsultas(data ?? []);
      } catch (err) {
        console.error(err);
        if (ativo) {
          setConsultas([]);
          setErro(err.message || "Erro ao carregar consultas.");
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, []);

  const filtradas = useMemo(() => {
    if (filtro === "todos") return consultas;
    return consultas.filter((c) => c.status === filtro);
  }, [consultas, filtro]);

  function handleEntrar(consulta) {
    if (consulta?.room_url) {
      window.open(consulta.room_url, "_blank");
    }
  }

  return (
    <div>
      <p style={s.sub}>
        Acompanhe atendimentos pendentes, confirmados e já realizados. Quando a
        consulta estiver confirmada, você poderá entrar na chamada de vídeo.
      </p>

      <div style={s.filtros}>
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltro(f.id)}
            style={filtro === f.id ? s.chipAtivo : s.chip}
          >
            {f.label}
          </button>
        ))}
      </div>

      {erro && !carregando && <p style={s.erro}>{erro}</p>}

      <ConsultaLista
        items={filtradas}
        carregando={carregando}
        vazioTexto={
          filtro === "todos"
            ? "Você ainda não tem consultas. Solicite um atendimento em IntérpreteJá."
            : "Nenhuma consulta neste filtro."
        }
        onEntrar={handleEntrar}
      />
    </div>
  );
}

const s = {
  sub: { fontSize: 14, color: "#666", marginBottom: 20, lineHeight: 1.5 },
  filtros: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  chip: {
    border: "1px solid #dde3ea",
    background: "#fff",
    color: "#555",
    padding: "8px 14px",
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  chipAtivo: {
    border: "1px solid #29abe2",
    background: "#29abe2",
    color: "#fff",
    padding: "8px 14px",
    borderRadius: 20,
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
    marginBottom: 16,
  },
};
