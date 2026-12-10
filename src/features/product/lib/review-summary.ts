/** 1 → "1 avaliação", 3 → "3 avaliações". */
export function reviewCountLabel(count: number) {
  return count === 1 ? "1 avaliação" : `${count} avaliações`;
}
