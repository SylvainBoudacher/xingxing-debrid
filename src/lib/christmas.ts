// Saison de Noël : du 1er décembre au 5 janvier inclus, chaque année.
export function isChristmasSeason(date: Date): boolean {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 5);
}

// Évalué au lancement : rien ne change en pleine session.
export const CHRISTMAS = isChristmasSeason(new Date());
