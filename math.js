function mission(stage, variant = 0) {
  const factor = [3, 5, 4, 6, 8, 9][stage];
  const a = stage === 2 ? 5 : 4,
    b = stage === 3 ? 7 : 6;
  const inputs = variant
    ? [1, 2, 3, 4 + (variant % 2), 6 + (variant % 2), 8 + (variant % 3)]
    : [1, 2, 3, a, b, b + 1];
  const outputs = inputs.map((x) => x * factor);
  const fault = variant ? 1 + (variant % 5) : 5;
  const readings = outputs.slice();
  readings[fault] = variant ? outputs[fault] + 1 + (variant % 3) : outputs[4];
  const choices = [factor, factor - 1, factor + 1];
  for (let i = 0; i < (stage + variant + 1) % 3; i++)
    choices.push(choices.shift());
  return {
    factor,
    inputs,
    outputs,
    readings,
    fault,
    choices,
    answers: [factor, outputs[3], outputs[4], fault, outputs[fault]],
  };
}
// A hint affects only the independence rating, never access to the next task.
function award(group) {
  const earned =
    Number(group.step >= 1) +
    Number(group.step >= 3) +
    Number(group.step === 5);
  return Math.min(earned, group.hints === 0 ? 3 : group.hints <= 2 ? 2 : 1);
}
if (typeof module !== "undefined") module.exports = { mission, award };
