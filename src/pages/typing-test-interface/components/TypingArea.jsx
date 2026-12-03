import React, { useState, useEffect, useRef, useCallback } from 'react';
import Icon from '../../../components/AppIcon';

const TypingArea = ({ testText, isTestActive, onKeystroke, onTestComplete, className = '' }) => {
  const [userInput, setUserInput] = useState('');
  const [typedCharacters, setTypedCharacters] = useState([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [errors, setErrors] = useState([]);
  const [backspaces, setBackspaces] = useState(0);
  const textareaRef = useRef(null);
  const words = testText.split(' ');

  useEffect(() => {
    if (isTestActive) textareaRef.current?.focus();
  }, [isTestActive]);

  useEffect(() => {
    if (!isTestActive) {
      setUserInput('');
      setTypedCharacters([]);
      setWordIndex(0);
      setErrors([]);
      setBackspaces(0);
    }
  }, [isTestActive]);

  const handleInputChange = useCallback((event) => {
    if (!isTestActive) return;

    const nextValue = event.target.value;
    const previousLength = userInput.length;
    let nextErrors = errors;

    if (nextValue.length < previousLength) {
      setBackspaces((value) => value + 1);
    }

    if (nextValue.length >= previousLength) {
      const start = previousLength;
      const added = nextValue.slice(start);
      added.split('').forEach((typedChar, offset) => {
        const absoluteIndex = start + offset;
        const expectedWord = words[wordIndex] || '';
        const expectedChar = nextValue === '' ? '' : expectedWord[absoluteIndex];
        const isCorrect = typedChar === expectedChar;

        onKeystroke?.({
          char: typedChar,
          expectedChar,
          isCorrect,
          wordIndex,
          charIndex: absoluteIndex,
          backspaceUsed: false,
        });

        if (!isCorrect) {
          nextErrors = [...nextErrors, { intended: expectedChar, typed: typedChar, wordIndex }];
        }
      });
    }

    setErrors(nextErrors);
    setTypedCharacters(nextValue.split(''));
    setUserInput(nextValue);

    if (nextValue.endsWith(' ')) {
      const typedWord = nextValue.trim();
      const expectedWord = words[wordIndex];
      if (typedWord !== expectedWord) {
        // Errors are already tracked character by character.
      }

      if (wordIndex + 1 >= words.length) {
        onTestComplete?.({ backspaces: backspaces + (nextValue.length < previousLength ? 1 : 0) });
        return;
      }

      setWordIndex((value) => value + 1);
      setUserInput('');
    }
  }, [isTestActive, userInput, words, wordIndex, errors, backspaces, onKeystroke, onTestComplete]);

  const charAt = (word, wordIndexValue, charIndex) => {
    if (wordIndexValue !== wordIndex) return '';
    return typedCharacters[charIndex] || '';
  };

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-lg font-heading font-medium text-foreground">Typing Area</h3>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="Type" size={16} />
          <span>Word {wordIndex + 1} of {words.length}</span>
        </div>
      </div>

      <div className="p-6 min-h-[300px] max-h-[400px] overflow-y-auto">
        <div className="text-lg leading-relaxed font-data">
          {words.map((word, index) => (
            <span key={index} className={`inline-block mr-2 mb-1 px-1 rounded ${
              index === wordIndex ? 'bg-primary/10 border-b-2 border-primary' :
              index < wordIndex ? 'text-success' : 'text-muted-foreground'
            }`}>
              {word.split('').map((char, charIndex) => {
                const typedChar = index === wordIndex ? charAt(word, index, charIndex) : '';
                const charClass = typedChar
                  ? typedChar === char ? 'text-success bg-success/10' : 'text-error bg-error/10'
                  : index === wordIndex && charIndex === typedCharacters.length ? 'bg-primary text-primary-foreground animate-pulse' : '';
                return <span key={charIndex} className={charClass}>{char}</span>;
              })}
            </span>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-border">
        <textarea
          ref={textareaRef}
          value={userInput}
          onChange={handleInputChange}
          onKeyDown={(event) => { if (event.key === 'Backspace') setBackspaces((value) => value + 1); }}
          disabled={!isTestActive}
          placeholder={isTestActive ? 'Start typing...' : "Click 'Start Typing Test' to begin"}
          className="w-full h-20 p-3 border border-border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed"
          spellCheck={false}
          autoComplete="off"
        />
        <div className="mt-3 text-sm text-muted-foreground flex items-center space-x-4">
          <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-success/20 rounded" /> <span>Correct</span></span>
          <span class="flex items-center space-x-1"><span className="w-3 h-3 bg-error/20 rounded" /> <span>Error</span></span>
          <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-primary/20 rounded" /> <span>Current</span></span>
        </div>
      </div>
    </div>
  );
};

export default TypingArea;
