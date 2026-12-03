import React from 'react';
import Icon from '../../../components/AppIcon';

const ResultsHeader = ({ wpm, netWpm, grossWpm, accuracy, testDuration, testType = 'Standard', isPersonalBest = false, grade = 'F', finalScore = 0, consistency = 0, className = '' }) => {
  const displayedWpm = netWpm ?? wpm;
  const getWPMRating = (value) => value >= 100 ? { label: 'Advanced', color: 'text-success', bgColor: 'bg-success/10' } : value >= 60 ? { label: 'Good', color: 'text-accent', bgColor: 'bg-accent/10' } : value >= 40 ? { label: 'Average', color: 'text-warning', bgColor: 'bg-warning/10' } : { label: 'Needs Practice', color: 'text-error', bgColor: 'bg-error/10' };
  const getAccuracyRating = (value) => value >= 98 ? { label: 'Perfect', color: 'text-success' } : value >= 95 ? { label: 'Excellent', color: 'text-success' } : value >= 90 ? { label: 'Good', color: 'text-accent' } : { label: 'Needs Work', color: 'text-error' };
  const wpmRating = getWPMRating(displayedWpm);
  const accuracyRating = getAccuracyRating(accuracy);

  return (
    <div className={`bg-card rounded-lg border border-border p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6"><div><h1 className="text-2xl font-heading font-semibold text-foreground mb-1">Test Results</h1><p className="text-muted-foreground">{testType} Test • {testDuration} minute{testDuration !== 1 ? 's' : ''}</p></div>{isPersonalBest && <div className="flex items-center space-x-2 bg-success/10 text-success px-3 py-1 rounded-full"><Icon name="Trophy" size={16} /><span className="text-sm font-medium">Personal Best!</span></div>}</div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
        <div><div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center"><div><div className="text-2xl font-data font-bold text-primary">{displayedWpm}</div><div className="text-xs text-muted-foreground">Net WPM</div></div></div><div className={`mt-3 inline-flex px-2 py-1 rounded-full text-xs ${wpmRating.bgColor} ${wpmRating.color}`}>{wpmRating.label}</div></div>
        <div><div className="w-24 h-24 mx-auto rounded-full bg-accent/10 flex items-center justify-center"><div><div className="text-2xl font-data font-bold text-accent">{accuracy}%</div><div className="text-xs text-muted-foreground">Accuracy</div></div></div><div className="mt-3 text-xs text-muted-foreground">{accuracyRating.label}</div></div>
        <div><div className="w-24 h-24 mx-auto rounded-full bg-secondary/10 flex items-center justify-center"><div><div className="text-2xl font-data font-bold text-secondary">{grade}</div><div className="text-xs text-muted-foreground">Grade</div></div></div><div class="mt-3 text-xs text-muted-foreground">{finalScore}/100</div></div>
        <div><div class="w-24 h-24 mx-auto rounded-full bg-muted flex items-center justify-center"><div><div className="text-2xl font-data font-bold text-foreground">{grossWpm ?? '--'}</div><div class="text-xs text-muted-foreground">Gross WPM</div></div></div></div>
        <div><div class="w-24 h-24 mx-auto rounded-full bg-muted flex items-center justify-center"><div><div className="text-2xl font-data font-bold text-foreground">{consistency}%</div><div class="text-xs text-muted-foreground">Consistency</div></div></div></div>
      </div>
    </div>
  );
};
export default ResultsHeader;
