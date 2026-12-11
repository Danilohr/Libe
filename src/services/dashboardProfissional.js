import { supabase } from "./supabase";

const KPIS_VAZIOS = {
  consultasHoje: 0,
  consultasMes: 0,
  proximasSemana: 0,
  taxaRealizacaoMes: null,
  avaliacaoMedia: null,
  totalAvaliacoes: 0,
  clientesAtivos: 0,
};

const DIA_MS = 24 * 60 * 60 * 1000;
const DURACAO_CONSULTA_MS = 60 * 60 * 1000;

function inicioDoDia(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function inicioDoMes(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

// agendado_para guarda o horário do slot como se fosse UTC (14:00 local -> "14:00+00");
// as demais telas leem data e hora direto do texto, sem converter fuso.
function dataDoAgendamento(a) {
  if (a.agendado_para) {
    const [dataPart, horaPart = "00:00"] = a.agendado_para.split("T");
    const [ano, mes, dia] = dataPart.split("-").map(Number);
    const [hora, minuto] = horaPart.slice(0, 5).split(":").map(Number);
    return new Date(ano, mes - 1, dia, hora, minuto);
  }
  return a.created_at ? new Date(a.created_at) : null;
}

// Mesma regra de MinhasConsultas/AgendaProfissional: "agendado" vira realizado
// quando já passou o horário de término (início + 1h).
function statusReal(a, agora = new Date()) {
  if (a.status === "cancelado" || a.status === "realizado") return a.status;
  const dt = a.agendado_para ? dataDoAgendamento(a) : null;
  if (dt && agora.getTime() > dt.getTime() + DURACAO_CONSULTA_MS) {
    return "realizado";
  }
  return "agendado";
}

/**
 * Calcula KPIs a partir dos agendamentos e avaliações do profissional.
 * Responsabilidade: apenas dados do dashboard (recebe userId já autenticado).
 */
export async function fetchKpisProfissional(userId) {
  if (!userId) return { ...KPIS_VAZIOS };

  const agora = new Date();
  const hoje0 = inicioDoDia(agora);
  const amanha0 = new Date(hoje0);
  amanha0.setDate(amanha0.getDate() + 1);
  const mes0 = inicioDoMes(agora);
  const proxMes0 = new Date(mes0);
  proxMes0.setMonth(proxMes0.getMonth() + 1);
  const limite30 = new Date(agora.getTime() - 30 * DIA_MS);
  const fimSemana = new Date(hoje0.getTime() + 7 * DIA_MS);

  const { data: agendamentos, error } = await supabase
    .from("agendamentos")
    .select("id, aluno_id, status, agendado_para, created_at")
    .eq("profissional_id", userId);

  if (error) throw error;

  let consultasHoje = 0;
  let consultasMes = 0;
  let proximasSemana = 0;
  let realizadasMes = 0;
  let canceladasMes = 0;
  const alunosRecentes = new Set();

  for (const a of agendamentos ?? []) {
    const dt = dataDoAgendamento(a);
    if (!dt) continue;
    const status = statusReal(a, agora);
    const noMes = dt >= mes0 && dt < proxMes0;

    if (status === "cancelado") {
      if (noMes) canceladasMes += 1;
      continue;
    }

    if (dt >= hoje0 && dt < amanha0) consultasHoje += 1;
    if (noMes) consultasMes += 1;
    if (noMes && status === "realizado") realizadasMes += 1;
    if (status === "agendado" && dt >= agora && dt < fimSemana) {
      proximasSemana += 1;
    }
    if (dt >= limite30 && a.aluno_id) alunosRecentes.add(a.aluno_id);
  }

  const encerradasMes = realizadasMes + canceladasMes;
  const taxaRealizacaoMes = encerradasMes
    ? Math.round((realizadasMes / encerradasMes) * 100)
    : null;

  const { data: avaliacoes, error: avaliacoesError } = await supabase
    .from("avaliacoes")
    .select("nota")
    .eq("profissional_id", userId);

  if (avaliacoesError) throw avaliacoesError;

  let avaliacaoMedia = null;
  if (avaliacoes?.length) {
    const soma = avaliacoes.reduce((acc, r) => acc + Number(r.nota || 0), 0);
    avaliacaoMedia = Math.round((soma / avaliacoes.length) * 10) / 10;
  }

  return {
    consultasHoje,
    consultasMes,
    proximasSemana,
    taxaRealizacaoMes,
    avaliacaoMedia,
    totalAvaliacoes: avaliacoes?.length ?? 0,
    clientesAtivos: alunosRecentes.size,
  };
}

function formatarHora(dt) {
  if (!dt) return "—";
  const hora = String(dt.getHours()).padStart(2, "0");
  const minuto = String(dt.getMinutes()).padStart(2, "0");
  return `${hora}:${minuto}`;
}

/**
 * Consultas do profissional para o dia atual (lista da home).
 * Responsabilidade: apenas dados — recebe userId já autenticado.
 */
export async function fetchProximasConsultasHoje(userId) {
  if (!userId) return [];

  const hoje0 = inicioDoDia();
  const amanha0 = new Date(hoje0);
  amanha0.setDate(amanha0.getDate() + 1);

  const { data, error } = await supabase
    .from("agendamentos")
    .select(
      "id, assunto, status, agendado_para, created_at, aluno:profiles!aluno_id(nome_completo, especialidade)",
    )
    .eq("profissional_id", userId)
    .neq("status", "cancelado")
    .order("agendado_para", { ascending: true });

  if (error) throw error;

  const agora = new Date();
  return (data ?? [])
    .map((a) => ({ a, dt: dataDoAgendamento(a) }))
    .filter(({ dt }) => dt && dt >= hoje0 && dt < amanha0)
    .sort((x, y) => x.dt - y.dt)
    .map(({ a, dt }) => ({
      id: a.id,
      aluno: a.aluno?.nome_completo ?? "Aluno",
      hora: formatarHora(dt),
      tipo: a.assunto || a.aluno?.especialidade || "Atendimento",
      status: statusReal(a, agora) === "realizado" ? "realizada" : "agendada",
    }));
}

const SEMANAS_GRAFICO = 4;

/**
 * Realizados x cancelados por semana (últimas 4 semanas, a última termina hoje).
 * Responsabilidade: apenas dados do gráfico — recebe userId já autenticado.
 */
export async function fetchAtendimentosPorSemana(userId) {
  if (!userId) return [];

  const amanha0 = new Date(inicioDoDia());
  amanha0.setDate(amanha0.getDate() + 1);

  const semanas = Array.from({ length: SEMANAS_GRAFICO }, (_, i) => {
    const inicio = new Date(
      amanha0.getTime() - (SEMANAS_GRAFICO - i) * 7 * DIA_MS,
    );
    return {
      inicio,
      fim: new Date(inicio.getTime() + 7 * DIA_MS),
      semana: inicio.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
      realizados: 0,
      cancelados: 0,
    };
  });

  const { data, error } = await supabase
    .from("agendamentos")
    .select("status, agendado_para, created_at")
    .eq("profissional_id", userId);

  if (error) throw error;

  const agora = new Date();
  for (const a of data ?? []) {
    const status = statusReal(a, agora);
    if (status === "agendado") continue;
    const dt = dataDoAgendamento(a);
    if (!dt) continue;
    const semana = semanas.find((s) => dt >= s.inicio && dt < s.fim);
    if (!semana) continue;
    if (status === "realizado") semana.realizados += 1;
    else semana.cancelados += 1;
  }

  return semanas.map(({ semana, realizados, cancelados }) => ({
    semana,
    realizados,
    cancelados,
  }));
}

function dataLocalISO(d) {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/**
 * Horários ocupados x disponíveis por dia nos próximos 7 dias (tabela agendas).
 * Horários fechados não entram na taxa de ocupação.
 * Responsabilidade: apenas dados — recebe userId já autenticado.
 */
export async function fetchOcupacaoAgendaSemana(userId) {
  const vazio = { dias: [], taxaOcupacao: null };
  if (!userId) return vazio;

  const hoje0 = inicioDoDia();
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(hoje0);
    d.setDate(d.getDate() + i);
    return {
      data: dataLocalISO(d),
      dia: d.toLocaleDateString("pt-BR", {
        weekday: "short",
        day: "2-digit",
      }),
      ocupados: 0,
      disponiveis: 0,
    };
  });

  const { data, error } = await supabase
    .from("agendas")
    .select("data, status")
    .eq("profissional_id", userId)
    .gte("data", dias[0].data)
    .lte("data", dias[dias.length - 1].data);

  if (error) throw error;

  for (const slot of data ?? []) {
    const dia = dias.find((d) => d.data === slot.data);
    if (!dia) continue;
    if (slot.status === "ocupado") dia.ocupados += 1;
    else if (slot.status === "disponivel") dia.disponiveis += 1;
  }

  const ocupados = dias.reduce((acc, d) => acc + d.ocupados, 0);
  const abertos = ocupados + dias.reduce((acc, d) => acc + d.disponiveis, 0);

  return {
    dias: dias.map(({ dia, ocupados, disponiveis }) => ({
      dia,
      ocupados,
      disponiveis,
    })),
    taxaOcupacao: abertos ? Math.round((ocupados / abertos) * 100) : null,
  };
}

export { KPIS_VAZIOS };
