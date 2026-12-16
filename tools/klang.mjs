// Lange Laute: VOICEVOX spricht いい als zwei angesetzte i. Im Japanischen ist es ein durchgehender Laut,
// bei dem höchstens die Tonhöhe sinkt. Hier werden die Silben verbunden und das Ergebnis nachgemessen.

const sameVowel = (a, b) => b && !b.consonant && a.vowel.toLowerCase() === b.vowel.toLowerCase() && /^[aiueo]$/i.test(a.vowel);

/** Ersetzt gleiche, aufeinanderfolgende Vokale durch viele kurze Stücke mit gleitender Tonhöhe. */
export function glide(query) {
  for (const phrase of query.accent_phrases) {
    const out = [];
    for (let i = 0; i < phrase.moras.length; ) {
      let j = i + 1;
      while (sameVowel(phrase.moras[i], phrase.moras[j])) j++;
      const group = phrase.moras.slice(i, j);
      i = j;
      if (group.length < 2) {
        out.push(group[0]);
        continue;
      }
      let t = 0;
      const points = group.map((m) => {
        const middle = t + m.vowel_length / 2;
        t += m.vowel_length;
        return [middle, m.pitch];
      });
      const pitchAt = (x) => {
        if (x <= points[0][0]) return points[0][1];
        for (let k = 1; k < points.length; k++) {
          if (x > points[k][0]) continue;
          const f = (x - points[k - 1][0]) / (points[k][0] - points[k - 1][0]);
          return points[k - 1][1] + (points[k][1] - points[k - 1][1]) * f * f * (3 - 2 * f);
        }
        return points.at(-1)[1];
      };
      const n = Math.max(2, Math.round(t / 0.0215));
      for (let k = 0; k < n; k++) {
        out.push({
          ...group[0],
          consonant: k ? null : group[0].consonant,
          consonant_length: k ? null : group[0].consonant_length,
          vowel_length: t / n,
          pitch: pitchAt(((k + 0.5) * t) / n),
        });
      }
    }
    phrase.moras = out;
  }
  return query;
}

/** Verlängert nur die Silben, die zu einem langen Laut gehören. */
export function stretch(query, factor) {
  for (const { moras } of query.accent_phrases) {
    const long = moras.map((m, i) => sameVowel(m, moras[i + 1]) || (i > 0 && sameVowel(moras[i - 1], m)));
    moras.forEach((m, i) => long[i] && (m.vowel_length *= factor));
  }
  return query;
}

/** Zeitspannen der langen Laute in Sekunden. */
export function longVowels(query) {
  const spans = [];
  let t = query.prePhonemeLength / query.speedScale;
  for (const phrase of query.accent_phrases) {
    phrase.moras.forEach((m, i) => {
      t += (m.consonant_length ?? 0) / query.speedScale;
      const end = t + m.vowel_length / query.speedScale;
      if (i > 0 && sameVowel(phrase.moras[i - 1], m)) {
        const last = spans.at(-1);
        if (last && Math.abs(last.to - t) < 1e-6) last.to = end;
        else spans.push({ from: t - phrase.moras[i - 1].vowel_length / query.speedScale, to: end });
      }
      t = end;
    });
    t += (phrase.pause_mora?.vowel_length ?? 0) / query.speedScale;
  }
  return spans;
}

/** Wie stark bricht der Ton in der Spanne ein? Absacken in dB und Anteil rauer Stellen. */
export function seam(samples, rate, { from, to }) {
  const loud = [];
  let rough = 0;
  const half = Math.round(rate * 0.012);
  for (let i = Math.round((from + 0.035) * rate); i < (to - 0.04) * rate; i += Math.round(rate * 0.005)) {
    let energy = 0;
    for (let k = -half; k < half; k++) energy += (samples[i + k] ?? 0) ** 2;
    loud.push(10 * Math.log10(energy / (2 * half) + 1e-9));
    let best = 0;
    for (let lag = Math.floor(rate / 420); lag < rate / 75; lag++) {
      let ab = 0;
      let aa = 0;
      let bb = 0;
      for (let k = -half; k < half; k++) {
        const a = samples[i + k] ?? 0;
        const b = samples[i + k + lag] ?? 0;
        ab += a * b;
        aa += a * a;
        bb += b * b;
      }
      best = Math.max(best, ab / Math.sqrt(aa * bb || 1));
    }
    if (best < 0.8) rough++;
  }
  let dip = 0;
  for (let i = 1; i < loud.length - 1; i++) {
    dip = Math.max(dip, Math.min(Math.max(...loud.slice(0, i)), Math.max(...loud.slice(i + 1))) - loud[i]);
  }
  return { dip, rough: rough / Math.max(1, loud.length) };
}
