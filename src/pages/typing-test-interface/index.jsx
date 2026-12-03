import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import NavigationBar from '../../components/ui/NavigationBar';
import TestProgressOverlay from '../../components/ui/TestProgressOverlay';
import TestCustomization from './components/TestCustomization';
import TypingArea from './components/TypingArea';
import LiveMetrics from './components/LiveMetrics';
import SettingsPanel from './components/SettingsPanel';
import TestControls from './components/TestControls';
import Icon from '../../components/AppIcon';
import { calculateTypingMetrics, calculateConsistency } from '../../utils/typingMetrics';

const TypingTestInterface = () => {
  const navigate = useNavigate();
  const completionRef = useRef(false);
  const [duration, setDuration] = useState(60);
  const [difficulty, setDifficulty] = useState('medium');
  const [category, setCategory] = useState('general');
  const [isTestActive, setIsTestActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [grossWpm, setGrossWpm] = useState(0);
  const [netWpm, setNetWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [charactersTyped, setCharactersTyped] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [incorrectKeystrokes, setIncorrectKeystrokes] = useState(0);
  const [backspaces, setBackspaces] = useState(0);
  const [consistency, setConsistency] = useState(100);
  const [wpmSamples, setWpmSamples] = useState([]);
  const [commonErrors, setCommonErrors] = useState({});
  const [missedCharacters, setMissedCharacters] = useState([]);
  const [finalMetrics, setFinalMetrics] = useState(null);
  const [isSettingsCollapsed, setIsSettingsCollapsed] = useState(true);
  const [settings, setSettings] = useState({ fontSize: 'medium', theme: 'light', soundEffects: true, showKeyboard: false, highlightErrors: true, showProgress: true, autoRestart: false });

  const texts = {
    general: {
      easy: 'The quick brown fox jumps over the lazy dog. This is a simple sentence for typing practice.',
      medium: 'Technology has revolutionized the way we communicate, work, and live our daily lives. From smartphones to artificial intelligence, innovation continues to shape our future.',
      hard: 'The implementation of sophisticated algorithms requires careful analysis of asymptotic complexity, architectural tradeoffs, and reproducible experimental methodology.'
    },
    programming: {
      easy: 'function hello() { console.log("Hello World"); } let x = 10;',
      medium: 'const fetchData = async (url) => { try { const response = await fetch(url); return response.json(); } catch (error) { console.error(error); } };',
      hard: 'class BinarySearchTree<T> { private root: TreeNode<T> | null = null; insert(value: T): void { this.root = this.insertNode(this.root, value); } }'
    }
  };
  const testText = (texts[category] || texts.general)[difficulty] || texts.general.medium;

  const completeTest = useCallback((finalInput = {}) => {
    if (completionRef.current) return;
    completionRef.current = true;

    const finalCharacters = finalInput.charactersTyped ?? charactersTyped;
    const finalErrors = incorrectKeystrokes + (finalInput.additionalErrors || 0);
    const finalBackspaces = finalInput.backspaces ?? backspaces;
    const elapsedSeconds = Math.max(1, duration - timeRemaining);
    const metrics = calculateTypingMetrics({ charactersTyped: finalCharacters, errors: finalErrors, elapsedSeconds, targetWpm: 60 });

    setGrossWpm(metrics.grossWpm);
    setNetWpm(metrics.netWpm);
    setAccuracy(metrics.accuracy);
    setFinalMetrics(metrics);
    setIsTestActive(false);
    setIsPaused(false);
    setTestCompleted(true);

    const commonErrorList = Object.entries(commonErrors)
      .map(([character, count]) => ({ character, errors: count, frequency: finalCharacters ? (count / finalCharacters) * 100 : 0 }))
      .sort((a, b) => b.errors - a.errors);
    const result = {
      id: Date.now(), date: new Date().toISOString(), duration, difficulty, category,
      grossWpm: metrics.grossWpm, wpm: metrics.netWpm, netWpm: metrics.netWpm,
      accuracy: metrics.accuracy, speedScore: metrics.speedScore, finalScore: metrics.finalScore,
      grade: metrics.grade, consistency,
      wordsTyped: Math.round(finalCharacters / 5), charactersTyped: finalCharacters,
      totalKeystrokes: finalCharacters, correctKeystrokes: Math.max(0, finalCharacters - finalErrors),
      incorrectKeystrokes: finalErrors, backspaces: finalBackspaces,
      commonErrors: commonErrorList, missedCharacters: missedCharacters.slice(0, 8),
      testDuration: elapsedSeconds / 60, testType: category, isPersonalBest: false,
    };

    const saved = JSON.parse(localStorage.getItem('typingTestResults') || '[]');
    saved.push(result);
    localStorage.setItem('typingTestResults', JSON.stringify(saved));
    localStorage.setItem('currentTestResults', JSON.stringify(result));
  }, [charactersTyped, incorrectKeystrokes, backspaces, duration, timeRemaining, commonErrors, missedCharacters, category, difficulty, consistency]);

  useEffect(() => {
    if (!isTestActive || isPaused || timeRemaining <= 0) return undefined;
    const timer = setInterval(() => {
      setTimeRemaining((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          setTimeout(() => completeTest(), 0);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isTestActive, isPaused, timeRemaining, completeTest]);

  useEffect(() => {
    if (!isTestActive || isPaused) return;
    const elapsedSeconds = duration - timeRemaining;
    if (elapsedSeconds <= 0) return;
    const metrics = calculateTypingMetrics({ charactersTyped, errors: incorrectKeystrokes, elapsedSeconds, targetWpm: 60 });
    setGrossWpm(metrics.grossWpm);
    setNetWpm(metrics.netWpm);
    setAccuracy(metrics.accuracy);
    setWpmSamples((samples) => [...samples.slice(-29), metrics.netWpm]);
  }, [duration, timeRemaining, charactersTyped, incorrectKeystrokes, isTestActive, isPaused]);

  useEffect(() => setConsistency(calculateConsistency(wpmSamples)), [wpmSamples]);

  const resetMetrics = () => {
    completionRef.current = false;
    setGrossWpm(0); setNetWpm(0); setAccuracy(100); setCharactersTyped(0);
    setCorrectKeystrokes(0); setIncorrectKeystrokes(0); setBackspaces(0);
    setConsistency(100); setWpmSamples([]); setCommonErrors({}); setMissedCharacters([]);
    setFinalMetrics(null);
  };

  const handleStartTest = () => {
    resetMetrics();
    setIsTestActive(true); setIsPaused(false); setTestCompleted(false);
    setTimeRemaining(duration); setIsSettingsCollapsed(true);
  };
  const handlePauseTest = () => setIsPaused(true);
  const handleResumeTest = () => setIsPaused(false);
  const handleStopTest = () => { setIsTestActive(false); setIsPaused(false); setTestCompleted(false); resetMetrics(); };
  const handleRestartTest = () => { setIsTestActive(false); setIsPaused(false); setTestCompleted(false); setTimeRemaining(duration); resetMetrics(); };

  const handleKeystroke = useCallback((event) => {
    setCharactersTyped((count) => count + 1);
    if (event.isCorrect) {
      setCorrectKeystrokes((count) => count + 1);
    } else {
      setIncorrectKeystrokes((count) => count + 1);
      setCommonErrors((previous) => ({ ...previous, [event.expectedChar || 'missing']: (previous[event.expectedChar || 'missing'] || 0) + 1 }));
      setMissedCharacters((previous) => [...previous, { intended: event.expectedChar, typed: event.char }]);
    }

    const elapsedSeconds = Math.max(1, duration - timeRemaining);
    const nextCharacters = charactersTyped + 1;
    const nextErrors = incorrectKeystrokes + (event.isCorrect ? 0 : 1);
    const metrics = calculateTypingMetrics({ charactersTyped: nextCharacters, errors: nextErrors, elapsedSeconds, targetWpm: 60 });
    setGrossWpm(metrics.grossWpm);
    setNetWpm(metrics.netWpm);
    setAccuracy(metrics.accuracy);
  }, [charactersTyped, incorrectKeystrokes, duration, timeRemaining]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('typingTestSettings');
      if (saved) setSettings(JSON.parse(saved));
    } catch (error) {
      localStorage.removeItem('typingTestSettings');
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      <TestProgressOverlay isActive={isTestActive && !isPaused} testDuration={duration} onTestComplete={completeTest} />
      <div className="pt-16"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between"><div><h1 className="text-3xl font-heading font-bold text-foreground">Typing Test Interface</h1><p className="text-muted-foreground mt-2">Test your typing speed and accuracy with real-time feedback</p></div><div className="flex items-center space-x-2"><Icon name="Keyboard" size={24} className="text-primary" /><span className="text-sm text-muted-foreground">{new Date().toLocaleDateString()}</span></div></div>
        {!isTestActive && !testCompleted && <TestCustomization duration={duration} setDuration={setDuration} difficulty={difficulty} setDifficulty={setDifficulty} category={category} setCategory={setCategory} onStartTest={handleStartTest} isTestActive={isTestActive} className="mb-6" />}
        <TestControls isTestActive={isTestActive} isPaused={isPaused} onStart={handleStartTest} onPause={handlePauseTest} onResume={handleResumeTest} onRestart={handleRestartTest} onStop={handleStopTest} onViewResults={() => navigate('/test-results')} testCompleted={testCompleted} className="mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2"><TypingArea testText={testText} isTestActive={isTestActive && !isPaused} testCompleted={testCompleted} onKeystroke={handleKeystroke} onTestComplete={completeTest} /></div>
          <div className="space-y-6">
            <LiveMetrics wpm={netWpm} accuracy={accuracy} timeRemaining={timeRemaining} wordsTyped={Math.round(charactersTyped / 5)} totalKeystrokes={charactersTyped} correctKeystrokes={correctKeystrokes} />
            {testCompleted && finalMetrics && (
              <section className="bg-card border border-primary/30 rounded-lg p-6" aria-live="polite">
                <h2 className="text-lg font-heading font-semibold text-foreground">Your typing score</h2>
                <div className="mt-4 flex items-end justify-between">
                  <div><p className="text-sm text-muted-foreground">Final score</p><p className="text-4xl font-data font-bold text-primary">{finalMetrics.finalScore}<span className="text-lg">/100</span></p></div>
                  <div className="text-right"><p className="text-sm text-muted-foreground">Grade</p><p className="text-3xl font-bold text-foreground">{finalMetrics.grade}</p></div>
                </div>
                <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Gross WPM</span><span>{finalMetrics.grossWpm}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Net WPM</span><span>{finalMetrics.netWpm}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Speed score (60 WPM target)</span><span>{finalMetrics.speedScore}/100</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Accuracy</span><span>{finalMetrics.accuracy}%</span></div>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Final score = (speed score × 60%) + (accuracy × 40%). Speed score is capped at 100 when net WPM reaches 60.</p>
              </section>
            )}
          </div>
        </div>
        <SettingsPanel isCollapsed={isSettingsCollapsed} onToggle={() => setIsSettingsCollapsed((value) => !value)} settings={settings} onSettingsChange={(value) => { setSettings(value); localStorage.setItem('typingTestSettings', JSON.stringify(value)); }} />
        {testCompleted && <div className="mt-6 bg-success/10 border border-success/20 rounded-lg p-6"><div className="flex items-center space-x-3"><Icon name="CheckCircle" size={24} className="text-success" /><div><h3 className="text-lg font-heading font-semibold text-success">Test Completed!</h3><p className="text-success/80 mt-1">Gross {grossWpm} WPM • Net {netWpm} WPM • {accuracy}% accuracy • Consistency {consistency}%.</p></div></div></div>}
        {isPaused && <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-200"><div className="bg-card border border-border rounded-lg p-8 text-center max-w-md"><Icon name="Pause" size={48} className="text-warning mx-auto mb-4" /><h3 className="text-xl font-heading font-semibold text-foreground mb-2">Test Paused</h3><p className="text-muted-foreground mb-6">Click resume to continue your typing test</p><div className="flex space-x-3 justify-center"><button onClick={handleResumeTest} className="px-6 py-2 bg-primary text-primary-foreground rounded-md">Resume</button><button onClick={handleStopTest} className="px-6 py-2 bg-muted text-muted-foreground rounded-md">End Test</button></div></div></div>}
      </div></div>
    </div>
  );
};

export default TypingTestInterface;
