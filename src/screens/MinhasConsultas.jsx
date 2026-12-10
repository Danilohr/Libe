import { useEffect, useMemo, useState } from "react";
import { supabase } from "../services/supabase";

const FILTROS = [
  { id: "todos", label: "Todos" },
  { id: "agendado", label: "Agendados" },
  { id: "realizado", label: "Realizados" },
  { id: "cancelado", label: "Cancelados" },
];

const ITENS_POR_PAGINA = 5;

export default function MinhasConsultas({ aoReagendar }) {
  const [consultas, setConsultas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("todos");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [erro, setErro] = useState("");

  const [consultaParaAvaliar, setConsultaParaAvaliar] = useState(null);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState("");
  const [enviandoAvaliacao, setEnviandoAvaliacao] = useState(false);

  async function carregarConsultas() {
    setCarregando(true);
    setErro("");
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) {
        setConsultas([]);
        setErro("Faça login para ver suas consultas.");
        setCarregando(false);
        return;
      }

      const { data, error } = await supabase
        .from("agendamentos")
        .select(
          "id, aluno_id, profissional_id, assunto, status, room_url, agendado_para, justificativa_cancelamento, cancelado_por, created_at, profissional:profiles!profissional_id(nome_completo, especialidade), avaliacoes(id, nota, comentario)"
        )
        .eq("aluno_id", authData.user.id)
        .order("agendado_para", { ascending: true });

      if (error) throw error;
      setConsultas(data ?? []);
    } catch (err) {
      console.error(err);
      setConsultas([]);
      setErro(err.message || "Erro ao carregar consultas.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarConsultas();
  }, []);

  // Reinicia para a página 1 sempre que mudar o filtro
  useEffect(() => {
    setPaginaAtual(1);
  }, [filtro]);

  function obterStatusReal(c) {
    if (c.status === "cancelado") return "cancelado";
    if (c.status === "realizado") return "realizado";

    if (c.agendado_para) {
      const [dataPart, horaPart] = c.agendado_para.split("T");
      if (dataPart && horaPart) {
        const [ano, mes, dia] = dataPart.split("-");
        const [hora, minuto] = horaPart.slice(0, 5).split(":");

        const horarioFim = new Date(ano, mes - 1, dia, Number(hora) + 1, minuto);
        const agora = new Date();

        if (agora > horarioFim) {
          return "realizado";
        }
      }
    }

    return "agendado";
  }

  const filtradas = useMemo(() => {
    return consultas.filter((c) => {
      const statusReal = obterStatusReal(c);
      if (filtro === "todos") return true;
      if (filtro === "agendado") return statusReal === "agendado" || statusReal === "pendente_confirmacao";
      return statusReal === filtro;
    });
  }, [consultas, filtro]);

  // Paginação
  const totalPaginas = Math.ceil(filtradas.length / ITENS_POR_PAGINA) || 1;
  const consultasPaginadas = useMemo(() => {
    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
    return filtradas.slice(inicio, inicio + ITENS_POR_PAGINA);
  }, [filtradas, paginaAtual]);

  async function handleCancelar(consulta) {
    if (!window.confirm("Deseja realmente cancelar esta consulta? O horário voltará a ficar disponível para agendamento.")) {
      return;
    }

    try {
      const { error: errAgend } = await supabase
        .from("agendamentos")
        .update({ 
          status: "cancelado",
          cancelado_por: "aluno",
          justificativa_cancelamento: null
        })
        .eq("id", consulta.id);

      if (errAgend) throw errAgend;

      if (consulta.agendado_para) {
        const [dataSlot, horaSlot] = consulta.agendado_para.split("T");
        if (dataSlot && horaSlot) {
          await supabase
            .from("agendas")
            .update({ status: "disponivel" })
            .eq("profissional_id", consulta.profissional_id)
            .eq("data", dataSlot)
            .eq("horario_inicio", horaSlot);
        }
      }

      alert("Consulta cancelada com sucesso.");
      carregarConsultas();
    } catch (err) {
      alert("Erro ao cancelar consulta: " + err.message);
    }
  }

  async function handleEnviarAvaliacao(e) {
    e.preventDefault();
    if (!consultaParaAvaliar) return;

    setEnviandoAvaliacao(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) throw new Error("Utilizador não autenticado.");

      const { error } = await supabase.from("avaliacoes").insert({
        consulta_id: consultaParaAvaliar.id,
        profissional_id: consultaParaAvaliar.profissional_id,
        aluno_id: authData.user.id,
        nota: Number(nota),
        comentario: comentario.trim() || null,
      });

      if (error) throw error;

      alert("Avaliação enviada com sucesso! Obrigado pelo feedback.");
      setConsultaParaAvaliar(null);
      setComentario("");
      setNota(5);
      carregarConsultas();
    } catch (err) {
      alert("Erro ao enviar avaliação: " + err.message);
    } finally {
      setEnviandoAvaliacao(false);
    }
  }

  function formatarDataHora(stringIso) {
    if (!stringIso) return "Data não informada";
    const [dataPart, horaPart] = stringIso.split("T");
    if (!dataPart || !horaPart) return stringIso;

    const [ano, mes, dia] = dataPart.split("-");
    const horaMinuto = horaPart.slice(0, 5);

    return `${dia}/${mes}/${ano}, ${horaMinuto}`;
  }

  function podeEntrarNaChamada(agendadoPara) {
    if (!agendadoPara) return false;
    const [dataPart, horaPart] = agendadoPara.split("T");
    if (!dataPart || !horaPart) return false;

    const [ano, mes, dia] = dataPart.split("-");
    const [hora, minuto] = horaPart.slice(0, 5).split(":");

    const horarioConsulta = new Date(ano, mes - 1, dia, hora, minuto);
    const agora = new Date();
    const diferencaMinutos = (horarioConsulta - agora) / (1000 * 60);

    return diferencaMinutos <= 30 && diferencaMinutos >= -120;
  }

  function podeCancelar(agendadoPara) {
    if (!agendadoPara) return false;
    const [dataPart, horaPart] = agendadoPara.split("T");
    if (!dataPart || !horaPart) return false;

    const [ano, mes, dia] = dataPart.split("-");
    const [hora, minuto] = horaPart.slice(0, 5).split(":");

    const horarioConsulta = new Date(ano, mes - 1, dia, hora, minuto);
    const agora = new Date();
    const diferencaMinutos = (horarioConsulta - agora) / (1000 * 60);

    return diferencaMinutos > 60;
  }

  return (
    <div style={s.wrapper}>
      {/* CABEÇALHO DA PÁGINA */}
      <div style={s.headerContainer}>
        <div>
          <h2 style={s.tituloPrincipal}>Minhas Consultas</h2>
          <p style={s.sub}>Acompanhe seus agendamentos e histórico de atendimentos de forma simples.</p>
        </div>
      </div>

      {/* FILTROS CLEAN */}
      <div style={s.filtrosContainer}>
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

      {carregando ? (
        <div style={s.centerBox}>
          <div style={s.spinner} />
          <p style={{ color: "#64748b", fontSize: "14px", marginTop: "12px" }}>A carregar suas consultas...</p>
        </div>
      ) : filtradas.length === 0 ? (
        <div style={s.vazioBox}>
          <p style={{ fontSize: "15px", fontWeight: "600", color: "#334155", margin: 0 }}>Nenhuma consulta encontrada</p>
          <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>Tente mudar o filtro selecionado acima.</p>
        </div>
      ) : (
        <>
          <div style={s.lista}>
            {consultasPaginadas.map((c) => {
              const dataFmt = formatarDataHora(c.agendado_para);
              const liberado = podeEntrarNaChamada(c.agendado_para);
              const permitidoCancelar = podeCancelar(c.agendado_para);
              const statusReal = obterStatusReal(c);
              const ativo = statusReal === "agendado" || statusReal === "pendente_confirmacao";
              const jaAvaliado = c.avaliacoes && c.avaliacoes.length > 0;
              const canceladoPeloProfissional = c.cancelado_por === "profissional" || (!c.cancelado_por && c.justificativa_cancelamento);

              return (
                <div key={c.id} style={s.card}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <h3 style={s.nomeProf}>{c.profissional?.nome_completo || "Profissional"}</h3>
                      <span style={{
                        ...s.badge,
                        backgroundColor: ativo ? "#eff6ff" : statusReal === "cancelado" ? "#fef2f2" : "#f0fdf4",
                        color: ativo ? "#1d4ed8" : statusReal === "cancelado" ? "#dc2626" : "#15803d",
                        border: `1px solid ${ativo ? "#bfdbfe" : statusReal === "cancelado" ? "#fecaca" : "#bbf7d0"}`
                      }}>
                        {ativo ? "Agendado" : statusReal.charAt(0).toUpperCase() + statusReal.slice(1)}
                      </span>
                    </div>
                    
                    <p style={s.esp}>{c.profissional?.especialidade || "Especialista"}</p>
                    
                    <div style={s.detalhesGrid}>
                      <span style={s.detalheItem}>📌 <strong>Assunto:</strong> {c.assunto}</span>
                      <span style={s.detalheItem}>📅 <strong>Data:</strong> {dataFmt}</span>
                    </div>

                    {statusReal === "cancelado" && (
                      <div style={canceladoPeloProfissional ? s.boxCancelamentoProf : s.boxCancelamentoAluno}>
                        {canceladoPeloProfissional ? (
                          <>
                            <p style={{ margin: 0, fontWeight: "600" }}>🚫 Cancelado pelo profissional. Você pode reagendar um novo horário.</p>
                            {c.justificativa_cancelamento && (
                              <p style={{ margin: "4px 0 0", fontSize: "12px", opacity: 0.9 }}>
                                <strong>Motivo:</strong> {c.justificativa_cancelamento}
                              </p>
                            )}
                          </>
                        ) : (
                          <p style={{ margin: 0, fontWeight: "500" }}>ℹ️ Cancelado por você.</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div style={s.acoesCard}>
                    {ativo && (
                      <>
                        {liberado && c.room_url ? (
                          <button onClick={() => window.open(c.room_url, "_blank")} style={s.btnEntrar}>
                            Entrar na Chamada 🎥
                          </button>
                        ) : (
                          <span style={s.avisoLiberacao}>O link abre 30 min antes</span>
                        )}
                        
                        {permitidoCancelar ? (
                          <button onClick={() => handleCancelar(c)} style={s.btnCancelar}>
                            Cancelar
                          </button>
                        ) : (
                          <span style={s.avisoPrazo}>Prazo de cancelamento encerrado</span>
                        )}
                      </>
                    )}

                    {statusReal === "cancelado" && aoReagendar && (
                      <button onClick={aoReagendar} style={s.btnEntrar}>
                        Reagendar 📅
                      </button>
                    )}

                    {statusReal === "realizado" && (
                      <div>
                        {jaAvaliado ? (
                          <div style={s.avaliadoBadgeClean}>
                            <span>⭐</span>
                            <span>Avaliado ({c.avaliacoes[0].nota}/5)</span>
                          </div>
                        ) : (
                          <button onClick={() => setConsultaParaAvaliar(c)} style={s.btnAvaliarClean}>
                            <span>⭐</span> Avaliar Atendimento
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* PAGINAÇÃO CLEAN */}
          {totalPaginas > 1 && (
            <div style={s.paginacaoContainer}>
              <button
                onClick={() => setPaginaAtual((prev) => Math.max(prev - 1, 1))}
                disabled={paginaAtual === 1}
                style={paginaAtual === 1 ? s.btnPaginaDisabled : s.btnPagina}
              >
                ← Anterior
              </button>

              <span style={s.infoPagina}>
                Página <strong>{paginaAtual}</strong> de <strong>{totalPaginas}</strong>
              </span>

              <button
                onClick={() => setPaginaAtual((prev) => Math.min(prev + 1, totalPaginas))}
                disabled={paginaAtual === totalPaginas}
                style={paginaAtual === totalPaginas ? s.btnPaginaDisabled : s.btnPagina}
              >
                Próxima →
              </button>
            </div>
          )}
        </>
      )}

      {/* MODAL DE AVALIAÇÃO */}
      {consultaParaAvaliar && (
        <div style={s.modalOverlay}>
          <div style={s.modalBox}>
            <h3 style={{ margin: "0 0 6px 0", color: "#0f172a", fontSize: "17px", fontWeight: "700" }}>Avaliar Atendimento</h3>
            <p style={{ margin: "0 0 18px 0", fontSize: "13px", color: "#64748b", lineHeight: "1.4" }}>
              Como avalia a sua consulta com <strong style={{ color: "#0f172a" }}>{consultaParaAvaliar.profissional?.nome_completo}</strong>?
            </p>

            <form onSubmit={handleEnviarAvaliacao} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={s.labelModal}>Sua Classificação</label>
                <select
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  style={s.selectNota}
                >
                  <option value="5">⭐⭐⭐⭐⭐ 5 - Excelente</option>
                  <option value="4">⭐⭐⭐⭐ 4 - Muito Bom</option>
                  <option value="3">⭐⭐⭐ 3 - Bom</option>
                  <option value="2">⭐⭐ 2 - Regular</option>
                  <option value="1">⭐ 1 - Ruim</option>
                </select>
              </div>

              <div>
                <label style={s.labelModal}>Comentário (Opcional)</label>
                <textarea
                  placeholder="Partilhe a sua experiência..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  style={s.textarea}
                  rows={3}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => setConsultaParaAvaliar(null)}
                  style={s.btnCancelarModal}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviandoAvaliacao}
                  style={s.btnEnviarModal}
                >
                  {enviandoAvaliacao ? "A enviar..." : "Enviar Avaliação"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  wrapper: { maxWidth: "900px", margin: "0 auto", paddingBottom: "40px", fontFamily: '"Inter", system-ui, sans-serif' },
  headerContainer: { marginBottom: "20px" },
  tituloPrincipal: { fontSize: "22px", fontWeight: "700", color: "#0f172a", margin: "0 0 4px 0" },
  sub: { fontSize: "13px", color: "#64748b", margin: 0 },
  
  filtrosContainer: { display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" },
  chip: { border: "1px solid #e2e8f0", background: "#ffffff", color: "#475569", padding: "7px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer", transition: "all 0.15s ease" },
  chipAtivo: { border: "1px solid #2563eb", background: "#2563eb", color: "#ffffff", padding: "7px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer", boxShadow: "0 2px 4px rgba(37, 99, 235, 0.2)" },
  
  erro: { fontSize: "13px", color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "12px", marginBottom: "16px" },
  centerBox: { textAlign: "center", padding: "48px 0" },
  vazioBox: { backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "40px", textAlign: "center" },
  
  lista: { display: "flex", flexDirection: "column", gap: "12px" },
  card: { backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02)", transition: "box-shadow 0.2s ease" },
  nomeProf: { fontSize: "15px", fontWeight: "700", color: "#0f172a", margin: 0 },
  esp: { fontSize: "13px", color: "#64748b", margin: "2px 0 10px 0" },
  detalhesGrid: { display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", color: "#334155" },
  detalheItem: { display: "inline-block" },
  
  boxCancelamentoProf: { marginTop: "12px", padding: "10px 14px", backgroundColor: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", color: "#991b1b", fontSize: "12px" },
  boxCancelamentoAluno: { marginTop: "12px", padding: "10px 14px", backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", color: "#475569", fontSize: "12px" },
  
  badge: { padding: "3px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.3px" },
  
  acoesCard: { display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end", minWidth: "160px" },
  btnEntrar: { padding: "8px 16px", backgroundColor: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  btnCancelar: { padding: "6px 12px", backgroundColor: "transparent", border: "1px solid #ef4444", color: "#ef4444", borderRadius: "8px", fontWeight: "600", fontSize: "12px", cursor: "pointer" },
  
  btnAvaliarClean: { display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px", backgroundColor: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  avaliadoBadgeClean: { display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px", backgroundColor: "#f1f5f9", color: "#475569", border: "1px solid #e2e8f0", borderRadius: "8px", fontWeight: "600", fontSize: "12px" },

  avisoLiberacao: { fontSize: "12px", color: "#94a3b8", fontStyle: "italic", textAlign: "right" },
  avisoPrazo: { fontSize: "11px", color: "#94a3b8", fontStyle: "italic", maxWidth: "160px", textAlign: "right" },

  // Paginação
  paginacaoContainer: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px", padding: "0 4px" },
  btnPagina: { padding: "8px 16px", backgroundColor: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#334155", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  btnPaginaDisabled: { padding: "8px 16px", backgroundColor: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: "8px", color: "#94a3b8", fontWeight: "600", fontSize: "13px", cursor: "not-allowed" },
  infoPagina: { fontSize: "13px", color: "#64748b" },

  // Modal
  modalOverlay: { position: "fixed", inset: 0, backgroundColor: "rgba(15, 23, 42, 0.5)", backdropFilter: "blur(2px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 },
  modalBox: { backgroundColor: "#fff", padding: "28px", borderRadius: "16px", width: "400px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0" },
  labelModal: { display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" },
  selectNota: { width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13px", backgroundColor: "#fff", outline: "none", color: "#0f172a", cursor: "pointer" },
  textarea: { width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13px", resize: "vertical", boxSizing: "border-box", outline: "none", color: "#0f172a", fontFamily: "inherit" },
  btnCancelarModal: { flex: 1, padding: "10px", backgroundColor: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  btnEnviarModal: { flex: 1, padding: "10px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "pointer" }
};