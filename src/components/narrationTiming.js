// Where each sentence starts, as a share of the clip, weighted by how long the sentence is.
export function sentenceMarks(sentences) {
  const weights = sentences.map((sentence) => sentence.length + 12);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let running = 0;
  return weights.map((weight) => {
    const start = running / total;
    running += weight;
    return start;
  });
}

// The sentence being spoken at a given point in the clip.
export function activeIndex(marks, fraction) {
  let index = 0;
  marks.forEach((mark, i) => {
    if (fraction >= mark) index = i;
  });
  return index;
}
