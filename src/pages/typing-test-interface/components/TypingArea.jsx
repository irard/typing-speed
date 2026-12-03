import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../../components/AppIcon';

const FINGER_COLORS = {
  'Left pinky': 'bg-rose-100 border-rose-300 text-rose-900',
  'Left ring': 'bg-orange-100 border-orange-300 text-orange-900',
  'Left middle': 'bg-amber-100 border-amber-300 text-amber-900',
  'Left index': 'bg-lime-100 border-lime-300 text-lime-900',
  'Right index': 'bg-sky-100 border-sky-300 text-sky-900',
  'Right middle': 'bg-indigo-100 border-indigo-300 text-indigo-900',
  'Right ring': 'bg-violet-100 border-violet-300 text-violet-900',
  'Right pinky': 'bg-pink-100 border-pink-300 text-pink-900',
  Thumbs: 'bg-slate-100 border-slate-300 text-slate-900',
};

const KEYBOARD_ROWS = [
  [
    ['q', 'Left pinky'], ['w', 'Left ring'], ['e', 'Left middle'], ['r', 'Left index'], ['t', 'Left index'],
    ['y', 'Right index'], ['u', 'Right index'], ['i', 'Right middle'], ['o', 'Right ring'], ['p', 'Right pinky'],
  ],
  [
    ['a', 'Left pinky'], ['s', 'Left ring'], ['d', 'Left middle'], ['f', 'Left index'], ['g', 'Left index'],
    ['h', 'Right index'], ['j', 'Right index'], ['k', 'Right middle'], ['l', 'Right ring'], [';', 'Right pinky'],
  ],
  [
    ['z', 'Left pinky'], ['x', 'Left ring'], ['c', 'Left middle'], ['v', 'Left index'], ['b', 'Left index'],
    ['n', 'Right index'], ['m', 'Right index'], [',', 'Right middle'], ['.', 'Right ring'], ['/', 'Right pinky'],
  ],
];

const getKeyForCharacter = (character) => {
  if (!character) return '';
  if (character === ' ') return 'space';
  if (character === '?') return '/';
  if (character === '>') return '.';
  if (character === '<') return ',';
  if (character === ':') return ';';
  if (character === '"') return "'";
  if (character === '_') return '-';
  if (character === '+') return '=';
  if (character === '{') return '[';
  if (character === '}') return ']';
  if (character === '|') return '\\';
  if (character === '!') return '1';
  if (character === '@') return '2';
  if (character === '#') return '3';
  if (character === '$') return '4';
  if (character === '%') return '5';
  if (character === '^') return '6';
  if (character === '&') return '7';
  if (character === '*') return '8';
  if (character === '(') return '9';
  if (character === ')') return '0';
  return character.toLowerCase();
};

const getFingerForKey = (key) => {
  if (key === 'space') return 'Thumbs';
  for (const row of KEYBOARD_ROWS) {
    const found = row.find(([letter]) => letter === key);
    if (found) return found[1];
  }
  if ('`~1qaz'.includes(key)) return 'Left pinky';
  if ('2wsx'.includes(key)) return 'Left ring';
  if ('3edc'.includes(key)) return 'Left middle';
  if ('456rtfgvb'.includes(key)) return 'Left index';
  if ('7yuhjnm'.includes(key)) return 'Right index';
  if ('8ik,'.includes(key)) return 'Right middle';
  if ('9ol.'.includes(key)) return 'Right ring';
  if ('0p;/-=[]\\'.includes(key)) return 'Right pinky';
  return '';
};

const KeyboardGuide = ({ character }) => {
  const activeKey = getKeyForCharacter(character);
  const finger = getFingerForKey(activeKey);
  const side = finger.startsWith('Left') ? 'left' : finger.startsWith('Right') ? 'right' : 'both';

  return (
    <section className="mt-6 rounded-lg border border-border bg-muted/20 p-4" aria-label="Keyboard and finger guide">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-medium text-foreground">Finger guide</h4>
          {character ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Next key: <strong className="text-foreground">{character === ' ' ? 'Space' : character}</strong>
              {finger && <> · Use your <strong className="text-foreground">{finger}</strong></>}
            </p>
          ) : <p className="mt-1 text-sm text-muted-foreground">Start typing to see which finger to use.</p>}
        </div>
        <span className="text-2xl" role="img" aria-label={`${side} hand`}>{side === 'left' ? '🤚' : side === 'right' ? '🖐️' : '🙌'}</span>
      </div>

      <div className="space-y-1.5" aria-label="Virtual keyboard">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1">
            {row.map(([key, keyFinger]) => {
              const isActive = activeKey === key;
              return (
                <span
                  key={key}
                  className={`flex h-8 min-w-7 items-center justify-center rounded border px-1 text-xs font-medium sm:h-9 sm:min-w-8 ${FINGER_COLORS[keyFinger]} ${isActive ? 'scale-110 ring-2 ring-primary ring-offset-1' : ''}`}
                  key={key}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {key.toUpperCase()}
                </span>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center pt-1">
          <span className={`flex h-8 w-1/2 max-w-56 items-center justify-center rounded border text-xs font-medium ${FINGER_COLORS.Thumbs} ${activeKey === 'space' ? 'scale-105 ring-2 ring-primary ring-offset-1' : ''}`}>
            SPACE · thumbs
          </span>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Key colors show the recommended finger zone.</p>
    </section>
  );
};

const TypingArea = ({ testText, isTestActive, testCompleted = false, onKeystroke, onTestComplete, className = '' }) => {
  const [userInput, setUserInput] = useState('');
  const [backspaces, setBackspaces] = useState(0);
  const textareaRef = useRef(null);
  const completionSent = useRef(false);
  const words = testText.split(' ');
  const currentWord = userInput.length === 0 ? 0 : Math.min(userInput.split(' ').length - 1, words.length - 1);
  const nextCharacter = testText[userInput.length];

  useEffect(() => {
    if (isTestActive) {
      setUserInput('');
      setBackspaces(0);
      completionSent.current = false;
      textareaRef.current?.focus();
    }
  }, [isTestActive]);

  useEffect(() => {
    if (!isTestActive && !testCompleted) {
      setUserInput('');
      setBackspaces(0);
      completionSent.current = false;
    }
  }, [isTestActive, testCompleted]);

  const handleInputChange = useCallback((event) => {
    if (!isTestActive || completionSent.current) return;

    const nextValue = event.target.value;
    const previousValue = userInput;
    const removedCharacters = Math.max(0, previousValue.length - nextValue.length);
    if (removedCharacters) setBackspaces((count) => count + removedCharacters);

    let commonPrefixLength = 0;
    while (
      commonPrefixLength < previousValue.length &&
      commonPrefixLength < nextValue.length &&
      previousValue[commonPrefixLength] === nextValue[commonPrefixLength]
    ) commonPrefixLength += 1;

    let addedErrors = 0;
    for (let index = commonPrefixLength; index < nextValue.length; index += 1) {
      const typedChar = nextValue[index];
      const expectedChar = testText[index];
      const isCorrect = typedChar === expectedChar;
      if (!isCorrect) addedErrors += 1;
      onKeystroke?.({ char: typedChar, expectedChar, isCorrect, charIndex: index, backspaceUsed: false });
    }

    setUserInput(nextValue);
    if (nextValue.length >= testText.length && !completionSent.current) {
      completionSent.current = true;
      onTestComplete?.({ charactersTyped: nextValue.length, backspaces: backspaces + removedCharacters, additionalErrors: addedErrors });
    }
  }, [isTestActive, userInput, testText, backspaces, onKeystroke, onTestComplete]);

  let characterIndex = 0;
  const renderedWords = words.map((word, wordIndex) => {
    const wordStart = characterIndex;
    characterIndex += word.length + (wordIndex < words.length - 1 ? 1 : 0);
    return (
      <React.Fragment key={`word-${wordIndex}`}>
        <span className="inline-block whitespace-nowrap">
          {word.split('').map((expectedChar, indexInWord) => {
            const index = wordStart + indexInWord;
            const typedChar = userInput[index];
            const isCurrent = isTestActive && index === userInput.length;
            const characterClass = typedChar === undefined
              ? isCurrent ? 'bg-primary text-primary-foreground animate-pulse' : 'text-muted-foreground'
              : typedChar === expectedChar ? 'text-success bg-success/10' : 'text-error bg-error/10';
            return <span key={index} className={characterClass}>{expectedChar}</span>;
          })}
        </span>
        {wordIndex < words.length - 1 && <span aria-hidden="true">{' '}</span>}
      </React.Fragment>
    );
  });

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-lg font-heading font-medium text-foreground">Typing Area</h3>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="Type" size={16} />
          <span>Word {Math.min(currentWord + 1, words.length)} of {words.length}</span>
        </div>
      </div>

      <div className="p-6 min-h-[300px]">
        <div className="text-lg leading-relaxed font-data">
          {renderedWords}
          {userInput.length > testText.length && <span className="text-error bg-error/10">{userInput.slice(testText.length)}</span>}
        </div>
        <KeyboardGuide character={nextCharacter} />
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
