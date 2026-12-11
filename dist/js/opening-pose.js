const smooth = (x) => x * x * (3 - 2 * x);
const clamp = (x) => Math.max(0, Math.min(1, x));

export function openingPose(progress) {
  const beats = [[0, 0], [2 / 8, .085], [5 / 8, .22], [1, .36]];
  for (let i = 1; i < beats.length; i++) {
    const [end, next] = beats[i];
    if (progress <= end) {
      const [start, previous] = beats[i - 1];
      const local = (progress - start) / (end - start);
      return previous + (next - previous) * smooth(clamp((local - .25) * 2));
    }
  }
  return .36;
}
