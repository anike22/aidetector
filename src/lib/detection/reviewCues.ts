// Relative vocabulary changes are review prompts only. They never change a verdict.
export function vocabularyChanges(rows: ReadonlyArray<{text: string}>): number[] {
  if (rows.length < 20) return [];
  const counts = new Map<string, number>();
  const vocabulary = rows.map(({text}) => {
    const terms = new Set(text.toLowerCase().match(/\p{L}{4,}/gu) ?? []);
    for (const term of terms) counts.set(term,(counts.get(term) ?? 0)+1);
    return terms;
  });

  const total = vocabulary.reduce((n,v) => n+v.size,0);
  if (total < 150) return [];
  let unique = 0;
  for (const n of counts.values()) if (n === 1) unique++;
  const base = unique/total;
  if (base === 0 || base === 1) return [];
  const changes = vocabulary.map((terms,index) => {
    let singletons = 0;
    for (const term of terms) if (counts.get(term) === 1) singletons++;
    const weight = terms.size < 5 ? 0 :
      (singletons - base*terms.size)/Math.sqrt(terms.size*base*(1-base));
    return {index,weight};
  });
  return changes.filter(c => c.weight >= 1.5)
    .sort((a,b) => b.weight-a.weight).slice(0,3).map(c => c.index);
}
