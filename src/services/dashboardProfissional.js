import { supabase } from "./supabase";

const KPIS_VAZIOS = {
  consultasHoje: 0,
  consultasMes: 0,
  avaliacaoMedia: null,
  clientesAtivos: 0,
};

function inicioDoDia(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function inicioDoMes(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function dataRef(agendamento) {
  return agendamento.agendado_para || agendamento.created_at;
}

/**
 * Calcula KPIs a partir dos agendamentos/reviews do profissional.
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
  const limite30 = new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);

  const { data: agendamentos, error } = await supabase
    .from("agendamentos")
    .select("id, aluno_id, status, agendado_para, created_at")
    .eq("profissional_id", userId);

  if (error) throw error;

  const ativos = (agendamentos ?? []).filter((a) => a.status !== "cancelado");

  let consultasHoje = 0;
  let consultasMes = 0;
  const alunosRecentes = new Set();

  for (const a of ativos) {
    const ref = dataRef(a);
    if (!ref) continue;
    const dt = new Date(ref);

    if (dt >= hoje0 && dt < amanha0) consultasHoje += 1;
    if (dt >= mes0 && dt < proxMes0) consultasMes += 1;
    if (dt >= limite30 && a.aluno_id) alunosRecentes.add(a.aluno_id);
  }

  let avaliacaoMedia = null;
  const { data: provider, error: providerError } = await supabase
    .from("providers")
    .select("id")
    .eq("profile_id", userId)
    .maybeSingle();

  if (providerError) throw providerError;

  if (provider?.id) {
    const { data: reviews, error: reviewsError } = await supabase
      .from("provider_reviews")
      .select("rating")
      .eq("provider_id", provider.id);

    if (reviewsError) throw reviewsError;

    if (reviews?.length) {
      const soma = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
      avaliacaoMedia = Math.round((soma / reviews.length) * 10) / 10;
    }
  }

  return {
    consultasHoje,
    consultasMes,
    avaliacaoMedia,
    clientesAtivos: alunosRecentes.size,
  };
}

function formatarHora(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

function statusLista(status) {
  if (status === "confirmado") return "confirmada";
  if (status === "realizado") return "realizada";
  return "pendente";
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

  return (data ?? [])
    .filter((a) => {
      const ref = dataRef(a);
      if (!ref) return false;
      const dt = new Date(ref);
      return dt >= hoje0 && dt < amanha0;
    })
    .map((a) => ({
      id: a.id,
      aluno: a.aluno?.nome_completo ?? "Aluno",
      hora: formatarHora(dataRef(a)),
      tipo: a.assunto || a.aluno?.especialidade || "Atendimento",
      status: statusLista(a.status),
    }));
}

export { KPIS_VAZIOS };
