import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../services/supabase";
import { rotulo } from "../utils/especialidades";

const normalizar = (t = "") =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export default function Profissionais() {
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const [busca, setBusca] = useState("");
  const [especialidade, setEspecialidade] = useState("todas");
  const [ordem, setOrdem] = useState("az");

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, nome_completo, especialidade")
      .eq("tipo", "profissional")
      .eq("status", "aprovado");

    if (error) {
      console.error(error);
      setErro("Não foi possível carregar os profissionais.");
    } else {
      setLista(data ?? []);
    }
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const especialidades = useMemo(() => {
    const mapa = new Map();
    lista.forEach((p) => {
      const chave = (p.especialidade ?? "interprete").trim().toLowerCase();
      mapa.set(chave, rotulo(p.especialidade));
    });
    return [...mapa.entries()].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
  }, [lista]);

  const filtrada = useMemo(() => {
    const termo = normalizar(busca);
    const resultado = lista.filter((p) => {
      const chave = (p.especialidade ?? "interprete").trim().toLowerCase();
      const bateEsp = especialidade === "todas" || chave === especialidade;
      const bateNome = !termo || normalizar(p.nome_completo).includes(termo);
      return bateEsp && bateNome;
    });
    resultado.sort((a, b) =>
      ordem === "az"
        ? a.nome_completo.localeCompare(b.nome_completo, "pt-BR")
        : b.nome_completo.localeCompare(a.nome_completo, "pt-BR")
    );
    return resultado;
  }, [lista, busca, especialidade, ordem]);

  const filtrando = busca.trim() !== "" || especialidade !== "todas";

  function limpar() {
    setBusca("");
    setEspecialidade("todas");
  }

  return (
    <div>
      <p style={s.sub}>Intérpretes e especialistas aprovados na plataforma</p>

      {!carregando && !erro && lista.length > 0 && (
        <div style={s.controles}>
          <div style={s.linha}>
            <label htmlFor="busca-profissional" style={s.srOnly}>
              Buscar profissional pelo nome
            </label>
            <input
              id="busca-profissional"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar pelo nome"
              style={s.busca}
            />

            <label htmlFor="ordem-profissional" style={s.srOnly}>
              Ordem da lista
            </label>
            <select
              id="ordem-profissional"
              value={ordem}
              onChange={(e) => setOrdem(e.target.value)}
              style={s.select}
            >
              <option value="az">A - Z</option>
              <option value="za">Z - A</option>
            </select>
          </div>

          {especialidades.length > 1 && (
            <div style={s.chips} role="group" aria-label="Filtrar por especialidade">
              <button
                type="button"
                onClick={() => setEspecialidade("todas")}
                aria-pressed={especialidade === "todas"}
                style={especialidade === "todas" ? s.chipAtivo : s.chip}
              >
                Todos
              </button>
              {especialidades.map(([chave, nome]) => (
                <button
                  key={chave}
                  type="button"
                  onClick={() => setEspecialidade(chave)}
                  aria-pressed={especialidade === chave}
                  style={especialidade === chave ? s.chipAtivo : s.chip}
                >
                  {nome}
                </button>
              ))}
            </div>
          )}

          <p style={s.contagem} role="status" aria-live="polite">
            {filtrando
              ? `${filtrada.length} de ${lista.length} profissionais`
              : `${lista.length} profissionais`}
          </p>
        </div>
      )}

      {carregando && (
        <p style={s.info} role="status">
          Carregando...
        </p>
      )}

      {!carregando && erro && (
        <div style={s.erroBox} role="alert">
          <p style={s.erroTxt}>{erro}</p>
          <button type="button" onClick={carregar} style={s.btnSec}>
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erro && lista.length === 0 && (
        <p style={s.info}>Nenhum profissional disponível no momento.</p>
      )}

      {!carregando && !erro && lista.length > 0 && filtrada.length === 0 && (
        <div style={s.info}>
          <p style={{ margin: 0 }}>Nenhum profissional encontrado com esses filtros.</p>
          <button type="button" onClick={limpar} style={{ ...s.btnSec, marginTop: 12 }}>
            Limpar filtros
          </button>
        </div>
      )}

      <div style={s.grid}>
        {filtrada.map((p) => (
          <div key={p.id} style={s.card}>
            <div style={s.avatar} aria-hidden="true">
              <svg width={28} height={28} fill="#fff" viewBox="0 0 24 24">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={s.nome}>{p.nome_completo}</p>
              <p style={s.esp}>{rotulo(p.especialidade)}</p>
            </div>
            <span style={s.badge}>Disponível</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  sub: { fontSize: 14, color: "#666", marginBottom: 20 },
  info: { fontSize: 14, color: "#888", textAlign: "center", padding: "40px 0" },
  controles: { marginBottom: 20, display: "flex", flexDirection: "column", gap: 12 },
  linha: { display: "flex", flexWrap: "wrap", gap: 10 },
  busca: {
    flex: "1 1 240px",
    maxWidth: 420,
    boxSizing: "border-box",
    fontSize: 14,
    padding: "10px 14px",
    border: "1px solid #d4d4d8",
    borderRadius: 10,
    background: "#fff",
    color: "#1a1a2e",
  },
  select: {
    fontSize: 14,
    padding: "10px 12px",
    border: "1px solid #d4d4d8",
    borderRadius: 10,
    background: "#fff",
    color: "#1a1a2e",
    cursor: "pointer",
  },
  chips: { display: "flex", flexWrap: "wrap", gap: 8 },
  chip: {
    fontSize: 13,
    fontWeight: 600,
    color: "#2563EB",
    background: "#fff",
    border: "1px solid #2563EB",
    borderRadius: 20,
    padding: "6px 14px",
    cursor: "pointer",
  },
  chipAtivo: {
    fontSize: 13,
    fontWeight: 600,
    color: "#fff",
    background: "#2563EB",
    border: "1px solid #2563EB",
    borderRadius: 20,
    padding: "6px 14px",
    cursor: "pointer",
  },
  contagem: { fontSize: 12, color: "#888", margin: 0 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: 16,
  },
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
    width: 52,
    height: 52,
    borderRadius: "50%",
    background: "#2563EB",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  nome: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  esp: { fontSize: 13, color: "#666", margin: "3px 0 0" },
  badge: {
    fontSize: 11,
    fontWeight: 700,
    color: "#fff",
    background: "#22c55e",
    padding: "4px 10px",
    borderRadius: 20,
    flexShrink: 0,
  },
  btnSec: {
    fontSize: 13,
    fontWeight: 600,
    color: "#2563EB",
    background: "#fff",
    border: "1px solid #2563EB",
    borderRadius: 8,
    padding: "7px 14px",
    cursor: "pointer",
  },
  erroBox: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 12,
    padding: "18px 20px",
    marginBottom: 16,
    textAlign: "center",
  },
  erroTxt: { fontSize: 14, color: "#b91c1c", margin: "0 0 12px" },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
  },
};