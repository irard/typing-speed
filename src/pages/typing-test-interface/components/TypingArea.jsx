import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../../components/AppIcon';

const FINGER_COLORS = {
  'Left pinky': 'bg-rose-200 border-rose-400 text-rose-950',
  'Left ring': 'bg-orange-200 border-orange-400 text-orange-950',
  'Left middle': 'bg-amber-200 border-amber-400 text-amber-950',
  'Left index': 'bg-lime-200 border-lime-400 text-lime-950',
  'Right index': 'bg-sky-200 border-sky-400 text-sky-950',
  'Right middle': 'bg-indigo-200 border-indigo-400 text-indigo-950',
  'Right ring': 'bg-violet-200 border-violet-400 text-violet-950',
  'Right pinky': 'bg-pink-200 border-pink-400 text-pink-950',
  Thumbs: 'bg-slate-200 border-slate-400 text-slate-950',
};

const FINGER_NAMES = [
  'Left pinky', 'Left ring', 'Left middle', 'Left index', 'Left thumb',
  'Right thumb', 'Right index', 'Right middle', 'Right ring', 'Right pinky',
];

const KEYBOARD_ROWS = [
  ['`','1','2','3','4','5','6','7','8','9','0','-','=','Backspace'],
  ['Tab','q','w','e','r','t','y','u','i','o','p','[',']','\\'],
  ['Caps','a','s','d','f','g','h','j','k','l',';','\'','Enter'],
  ['Shift','z','x','c','v','b','n','m',',','.','/','Shift'],
  ['Ctrl','Windows','Alt','Space','AltGr','Windows','Menu','Ctrl'],
];

const FINGER_BY_KEY = {
  '`':'Left pinky','1':'Left pinky','q':'Left pinky','a':'Left pinky','z':'Left pinky','~':'Left pinky','!':'Left pinky',
  '2':'Left ring','w':'Left ring','s':'Left ring','x':'Left ring','@':'Left ring',
  '3':'Left middle','e':'Left middle','d':'Left middle','c':'Left middle','#':'Left middle',
  '4':'Left index','r':'Left index','f':'Left index','v':'Left index','$':'Left index','5':'Left index','t':'Left index','g':'Left index','b':'Left index','%':'Left index',
  '6':'Right index','y':'Right index','h':'Right index','n':'Right index','^':'Right index','7':'Right index','u':'Right index','j':'Right index','m':'Right index','&':'Right index',
  '8':'Right middle','i':'Right middle','k':'Right middle',',':'Right middle','*':'Right middle','<':'Right middle',
  '9':'Right ring','o':'Right ring','l':'Right ring','.':'Right ring','(':'Right ring','>':'Right ring',
  '0':'Right pinky','p':'Right pinky',';':'Right pinky','/':'Right pinky','-':'Right pinky','=':'Right pinky','[':'Right pinky',']':'Right pinky','\\':'Right pinky','\'':'Right pinky',')':'Right pinky','_':'Right pinky','+':'Right pinky','{':'Right pinky','}':'Right pinky','|':'Right pinky','?':'Right pinky',':':'Right pinky','"':'Right pinky',
  ' ':'Thumbs','Space':'Thumbs','Enter':'Right pinky','Tab':'Left pinky','Caps':'Left pinky','Shift':'Left pinky','Ctrl':'Left pinky','Windows':'Left thumb','Alt':'Left thumb','AltGr':'Right thumb','Menu':'Right pinky',
};

const normalizeKey = (character) => {
  if (!character) return '';
  if (character === ' ') return 'Space';
  return character.toLowerCase() === character ? character : character;
};

const HandsGuide = ({ activeFinger }) => {
  const fingers = [
    { name: 'Left pinky', x: 18, y: 45, height: 62 },
    { name: 'Left ring', x: 31, y: 25, height: 82 },
    { name: 'Left middle', x: 44, y: 16, height: 91 },
    { name: 'Left index', x: 57, y: 23, height: 84 },
    { name: 'Left thumb', x: 72, y: 91, height: 34, rotate: -28 },
    { name: 'Right thumb', x: 128, y: 91, height: 34, rotate: 28 },
    { name: 'Right index', x: 143, y: 23, height: 84 },
    { name: 'Right middle', x: 156, y: 16, height: 91 },
    { name: 'Right ring', x: 169, y: 25, height: 82 },
    { name: 'Right pinky', x: 182, y: 45, height: 62 },
  ];

  return (
    <div className="mt-4 flex justify-center" aria-label="Hand and finger diagram">
      <svg viewBox="0 0 200 130" className="h-44 w-full max-w-md" role="img">
        <rect x="1" y="1" width="198" height="128" rx="10" fill="currentColor" className="text-muted/20" />
        {fingers.map((finger) => {
          const selected = activeFinger === finger.name;
          const fill = selected ? '#3b82f6' : '#f8fafc';
          const stroke = selected ? '#1d4ed8' : '#334155';
          return (
            <g key={finger.name} transform={finger.rotate ? `rotate(${finger.rotate} ${finger.x} ${finger.y})` : undefined}>
              <rect
                x={finger.x - 5}
                y={finger.y}
                width="10"
                height={finger.height}
                rx="5"
                fill={fill}
                stroke={stroke}
                strokeWidth={selected ? 2.5 : 1.5}
              />
              {selected && (
                <circle cx={finger.x} cy={finger.y + 7} r="3.2" fill="#facc15" stroke="#713f12" strokeWidth="1" />
              )}
            </g>
          );
        })}
        <path d="M12 72 C12 108 25 120 32 128 L68 128 C70 118 72 110 78 102 C70 86 66 72 62 62 Z" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
        <path d="M188 72 C188 108 175 120 168 128 L132 128 C130 118 128 110 122 102 C130 86 134 72 138 62 Z" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

const KeyboardGuide = ({ character }) => {
  const key = normalizeKey(character);
  const finger = FINGER_BY_KEY[key] || '';

  return (
    <section className="mt-6 rounded-lg border border-border bg-muted/20 p-4" aria-label="Virtual keyboard and hand guide">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h4 className="font-medium text-foreground">Finger guide</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            Next key: <strong className="text-foreground">{character === ' ' ? 'Space' : character}</strong>
            {finger && <> · Use <strong className="text-foreground">{finger}</strong></>}
          </p>
        </div>
      </div>

      <div className="space-y-1" aria-label="Virtual keyboard">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1">
            {row.map((keyLabel) => {
              const keyName = keyLabel === 'Space' ? ' ' : keyLabel;
              const normalized = normalizeKey(keyName);
              const keyFinger = FINGER_BY_KEY[keyLabel] || FINGER_BY_KEY[normalized] || '';
              const isActive = key === keyLabel || (keyLabel === 'Space' && character === ' ');
              const keyWidth = keyLabel === 'Space' ? 'w-44' : keyLabel === 'Backspace' || keyLabel === 'Enter' ? 'w-16' : keyLabel === 'Tab' || keyLabel === 'Caps' || keyLabel === 'Shift' ? 'w-12' : 'w-7 sm:w-8';
              return (
                <span
                  key={`${rowIndex}-${keyLabel}`}
                  className={`flex h-7 items-center justify-center rounded border text-[10px] font-medium sm:h-8 ${keyWidth} ${FINGER_COLORS[keyFinger] || 'border-border bg-card text-foreground'} ${isActive ? 'ring-2 ring-primary ring-offset-1 scale-110' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {keyLabel === ' ' ? 'SP' : keyLabel}
                </span>
              );
            })}
          </div>
        ))}
      </div>

      <HandsGuide activeFinger={finger} />
      <p className="mt-1 text-center text-xs text-muted-foreground">The highlighted hand finger matches the active keyboard key.</p>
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
    while (commonPrefixLength < previousValue.length && commonPrefixLength < nextValue.length && previousValue[commonPrefixLength] === nextValue[commonPrefixLength]) commonPrefixLength += 1;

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
        <h3 class="text-lg font-heading font-medium text-foreground">Typing Area</h3>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground"><Icon name="Type" size={16} /><span>Word {Math.min(currentWord + 1, words.length)} of {words.length}</span></div>
      </div>
      <div className="p-6 min-h-[300px]">
        <div className="text-lg leading-relaxed font-data">
          {renderedWords}
          {userInput.length > testText.length && <span className="text-error bg-error/10">{userInput.slice(testText.length)}</span>}
        </div>
        <KeyboardGuide character={nextCharacter} />
      </div>
      <div className="p-4 border-t border-border">
        <textarea ref={textareaRef} value={userInput} onChange={handleInputChange} disabled={!isTestActive} placeholder={isTestActive ? 'Start typing...' : "Click 'Start Typing Test' to begin"} className="w-full h-20 p-3 border border-border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed" spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="off" />
        <div className="mt-3 text-sm text-muted-foreground flex items-center space-x-4"><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-success/20 rounded" /> <span>Correct</span></span><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-error/20 rounded" /> <span>Error</span></span><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-primary/20 rounded" /> <span>Current</span></span></div>
      </div>
    </div>
  );
};

export default TypingArea;
