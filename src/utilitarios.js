// Formata um número como percentual no padrão brasileiro (ex: 93,40%)
export function formatarPercentual(valor) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'indisponível';
  return `${valor.toFixed(2).replace('.', ',')}%`;
}
