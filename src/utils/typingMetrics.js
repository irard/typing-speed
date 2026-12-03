export const calculateTypingMetrics = ({
  charactersTyped = 0,
  errors = 0,
  elapsedSeconds = 0,
  targetWpm = 60,
  speedWeight = 0.6,
  accuracyWeight = 0.4,
  consistencyBonus = 0,
}) => {
  const elapsedMinutes = elapsedSeconds / 60;
  const grossWpm = elapsedMinutes > 0 ? (charactersTyped / 5) / elapsedMinutes : 0;
  const netWpm = elapsedMinutes > 0 ? Math.max(0, grossWpm - (errors / elapsedMinutes)) : 0;
  const accuracy = charactersTyped > 0
    ? ((charactersTyped - errors) / charactersTyped) * 100
    : 100;
  const speedScore = Math.min(netWpm / targetWpm, 1) * 100;
  let finalScore = (speedScore * speedWeight) + (accuracy * accuracyWeight);
  finalScore = Math.min(100, finalScore + consistencyBonus);

  if (accuracy < 90) finalScore = Math.min(finalScore, 79);

  return {
    grossWpm: Math.round(grossWpm),
    netWpm: Math.round(netWpm),
    wpm: Math.round(netWpm),
    accuracy: Number(accuracy.toFixed(1)),
    speedScore: Number(speedScore.toFixed(1)),
    finalScore: Number(finalScore.toFixed(1)),
    grade: getGrade(finalScore, accuracy),
  };
};

export const getGrade = (score, accuracy = 100) => {
  if (accuracy < 90) return 'C';
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

export const calculateConsistency = (sampleWpm = []) => {
  if (sampleWpm.length < 2) return 100;
  const average = sampleWpm.reduce((sum, value) => sum + value, 0) / sampleWpm.length;
  if (!average) return 0;
  const variance = sampleWpm.reduce((sum, value) => sum + ((value - average) ** 2), 0) / sampleWpm.length;
  const coefficient = Math.sqrt(variance) / average;
  return Math.max(0, Math.round(100 - (coefficient * 100)));
};
