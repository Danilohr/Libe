
const ROTULOS = {
  psicologo: "Psicólogo(a)",
  fonoaudiologo: "Fonoaudiólogo(a)",
  professor_interprete: "Professor(a) intérprete",
  interprete: "Intérprete de Libras",
};

export function rotulo(esp) {
  if (!esp) return "Intérprete de Libras";
  const chave = esp.trim().toLowerCase();
  if (ROTULOS[chave]) return ROTULOS[chave];
 
  const t = chave.replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function ordenarPorNome(lista) {
  return [...lista].sort((a, b) =>
    (a.nome_completo ?? "").localeCompare(b.nome_completo ?? "", "pt-BR")
  );
}