import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import NavigationBar from '../../components/ui/NavigationBar';
import ResultsHeader from './components/ResultsHeader';
import DetailedBreakdown from './components/DetailedBreakdown';
import ErrorAnalysis from './components/ErrorAnalysis';
import PerformanceComparison from './components/PerformanceComparison';
import ActionButtons from './components/ActionButtons';

const TestResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [testResults, setTestResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const result = location?.state?.testResults || JSON.parse(localStorage.getItem('currentTestResults') || 'null') || JSON.parse(localStorage.getItem('typingTestResults') || '[]').at(-1);
      setTestResults(result);
    } catch (error) {
      setTestResults(null);
    } finally {
      setIsLoading(false);
    }
  }, [location?.state]);

  const handleRetakeTest = () => {
    localStorage.removeItem('currentTestResults');
    navigate('/typing-test-interface');
  };

  const handleSaveResults = (results) => {
    const savedResults = JSON.parse(localStorage.getItem('typingTestHistory') || '[]');
    savedResults.push({ ...results, id: Date.now(), savedAt: new Date().toISOString() });
    localStorage.setItem('typingTestHistory', JSON.stringify(savedResults));
  };

  if (isLoading) return <div className="min-h-screen bg-background"><NavigationBar /><div className="pt-16 flex items-center justify-center min-h-[400px]"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div></div>;
  if (!testResults) return <div className="min-h-screen bg-background"><NavigationBar /><div className="pt-16 max-w-7xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-semibold mb-4">No Test Results Found</h1><button onClick={() => navigate('/typing-test-interface')} className="bg-primary text-primary-foreground px-6 py-3 rounded-lg">Start Typing Test</button></div></div>;

  return (
    <div className="min-h-screen bg-background"><NavigationBar /><div className="pt-16"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"><div className="space-y-8">
      <ResultsHeader wpm={testResults.wpm} netWpm={testResults.netWpm} grossWpm={testResults.grossWpm} accuracy={testResults.accuracy} testDuration={testResults.testDuration || (testResults.duration ? testResults.duration / 60 : 1)} testType={testResults.testType || testResults.category} isPersonalBest={testResults.isPersonalBest} grade={testResults.grade} finalScore={testResults.finalScore} consistency={testResults.consistency} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8"><div className="lg:col-span-2 space-y-8"><DetailedBreakdown totalKeystrokes={testResults.totalKeystrokes} correctKeystrokes={testResults.correctKeystrokes} incorrectKeystrokes={testResults.incorrectKeystrokes} wordsTyped={testResults.wordsTyped} charactersTyped={testResults.charactersTyped} backspaces={testResults.backspaces} testDuration={testResults.testDuration || 1} /><ErrorAnalysis commonErrors={testResults.commonErrors || []} missedCharacters={testResults.missedCharacters || []} errorPatterns={testResults.errorPatterns || []} /><PerformanceComparison currentResults={testResults} userStats={{}} communityStats={{}} /></div><div><ActionButtons testResults={testResults} onRetakeTest={handleRetakeTest} onSaveResults={handleSaveResults} /></div></div>
    </div></div></div></div>
  );
};
export default TestResults;
