import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../../components/AppIcon';

const TypingArea = ({ testText, isTestActive, onKeystroke, onTestComplete, className = '' }) => {
  const [userInput, setUserInput] = useState('');
  const [backspaces, setBackspaces] = useState(0);
  const textareaRef = useRef(null);
  const completionSent = useRef(false);
  const words = testText.split(' ');
  const completedWords = userInput.trimEnd().split(' ').length;
  const currentWord = userInput.length === 0 ? 0 : Math.min(userInput.split(' ').length - 1, words.length - 1);

  useEffect(() => {
    if (isTestActive) {
      completionSent.current = false;
      textareaRef.current?.focus();
    }
  }, [isTestActive]);

  useEffect(() => {
    if (!isTestActive) {
      setUserInput('');
      setBackspaces(0);
      completionSent.current = false;
    }
  }, [isTestActive]);

  const handleInputChange = useCallback((event) => {
    if (!isTestActive || completionSent.current) return;

    const nextValue = event.target.value;
    const previousValue = userInput;
    const removedCharacters = Math.max(0, previousValue.length - nextValue.length);
    if (removedCharacters) setBackspaces((count) => count + removedCharacters);

    // Count only newly entered characters; deleted characters are tracked separately.
    let commonPrefixLength = 0;
    while (
      commonPrefixLength < previousValue.length &&
      commonPrefixLength < nextValue.length &&
      previousValue[commonPrefixLength] === nextValue[commonPrefixLength]
    ) {
      commonPrefixLength += 1;
    }

    let addedErrors = 0;
    for (let index = commonPrefixLength; index < nextValue.length; index += 1) {
      const typedChar = nextValue[index];
      const expectedChar = testText[index];
      const isCorrect = typedChar === expectedChar;
      if (!isCorrect) addedErrors += 1;
      onKeystroke?.({
        char: typedChar,
        expectedChar,
        isCorrect,
        charIndex: index,
        backspaceUsed: false,
      });
    }

    setUserInput(nextValue);

    // Finish as soon as the final source character (including punctuation) is entered.
    if (nextValue.length >= testText.length && !completionSent.current) {
      completionSent.current = true;
      onTestComplete?.({
        charactersTyped: nextValue.length,
        backspaces: backspaces + removedCharacters,
        additionalErrors: addedErrors,
      });
    }
  }, [isTestActive, userInput, testText, backspaces, onKeystroke, onTestComplete]);

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-lg font-heading font-medium text-foreground">Typing Area</h3>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="Type" size={16} />
          <span>Word {Math.min(currentWord + 1, words.length)} of {words.length}</span>
        </div>
      </div>

      <div className="p-6 min-h-[300px] max-h-[400px] overflow-y-auto">
        <div className="text-lg leading-relaxed font-data whitespace-pre-wrap">
          {testText.split('').map((expectedChar, index) => {
            const typedChar = userInput[index];
            const isCurrent = isTestActive && index === userInput.length;
            const className = typedChar === undefined
              ? isCurrent ? 'bg-primary text-primary-foreground animate-pulse' : 'text-muted-foreground'
              : typedChar === expectedChar ? 'text-success bg-success/10' : 'text-error bg-error/10';
            return <span key={index} className={className}>{expectedChar === ' ' ? '\u00a0' : expectedChar}</span>;
          })}
          {userInput.length > testText.length && (
            <span className="text-error bg-error/10">{userInput.slice(testText.length)}</span>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-border">
        <textarea
          ref={textareaRef}
          value={userInput}
          onChange={handleInputChange}
          disabled={!isTestActive}
          placeholder={isTestActive ? 'Start typing...' : "Click 'Start Typing Test' to begin"}
          className="w-full h-20 p-3 border border-border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />
        <div className="mt-3 text-sm text-muted-foreground flex items-center space-x-4">
          <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-success/20 rounded" /> <span>Correct</span></span>
          <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-error/20 rounded" /> <span>Error</span></span>
          <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-primary/20 rounded" /> <span>Current</span></span>
        </div>
      </div>
    </div>
  );
};

export default TypingArea;
