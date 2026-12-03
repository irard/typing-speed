import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../../components/AppIcon';

const FINGER_COLORS = {
  'Left pinky': '#ef4444',
  'Left ring': '#f59e0b',
  'Left middle': '#22c55e',
  'Left index': '#0ea5e9',
  'Right index': '#0ea5e9',
  'Right middle': '#6366f1',
  'Right ring': '#eab308',
  'Right pinky': '#22c55e',
  Thumbs: '#64748b',
};

const KEY_ROWS = [
  [
    ['`', 11], ['1', 25], ['2', 39], ['3', 53], ['4', 67], ['5', 81], ['6', 95], ['7', 109], ['8', 123], ['9', 137], ['0', 151], ['-', 165], ['=', 179],
  ],
  [
    ['q', 19], ['w', 33], ['e', 47], ['r', 61], ['t', 75], ['y', 89], ['u', 103], ['i', 117], ['o', 131], ['p', 145], ['[', 159], [']', 173], ['\\', 187],
  ],
  [
    ['a', 23], ['s', 37], ['d', 51], ['f', 65], ['g', 79], ['h', 93], ['j', 107], ['k', 121], ['l', 135], [';', 149], ["'", 163],
  ],
  [
    ['z', 31], ['x', 45], ['c', 59], ['v', 73], ['b', 87], ['n', 101], ['m', 115], [',', 129], ['.', 143], ['/', 157],
  ],
];

const KEY_Y = [22, 43, 64, 85];
const KEY_X = Object.fromEntries(KEY_ROWS.flatMap((row, rowIndex) => row.map(([key, x]) => [key, [x, KEY_Y[rowIndex]]])));
KEY_X.Space = [109, 108];

const FINGER_BY_KEY = {
  '`':'Left pinky','1':'Left pinky','q':'Left pinky','a':'Left pinky','z':'Left pinky',
  '2':'Left ring','w':'Left ring','s':'Left ring','x':'Left ring',
  '3':'Left middle','e':'Left middle','d':'Left middle','c':'Left middle',
  '4':'Left index','r':'Left index','f':'Left index','v':'Left index','5':'Left index','t':'Left index','g':'Left index','b':'Left index',
  '6':'Right index','y':'Right index','h':'Right index','n':'Right index','7':'Right index','u':'Right index','j':'Right index','m':'Right index',
  '8':'Right middle','i':'Right middle','k':'Right middle',',':'Right middle',
  '9':'Right ring','o':'Right ring','l':'Right ring','.':'Right ring',
  '0':'Right pinky','p':'Right pinky',';':'Right pinky','/':'Right pinky','-':'Right pinky','=':'Right pinky','[':'Right pinky',']':'Right pinky','\\':'Right pinky',"'":'Right pinky',
  ' ':'Thumbs', Space:'Thumbs',
};

const FINGERS = [
  { name: 'Left pinky', x: 17, y: 126, length: 38 },
  { name: 'Left ring', x: 35, y: 115, length: 49 },
  { name: 'Left middle', x: 53, y: 110, length: 54 },
  { name: 'Left index', x: 71, y: 116, length: 48 },
  { name: 'Thumbs', x: 91, y: 154, length: 27 },
  { name: 'Thumbs', x: 127, y: 154, length: 27 },
  { name: 'Right index', x: 147, y: 116, length: 48 },
  { name: 'Right middle', x: 165, y: 110, length: 54 },
  { name: 'Right ring', x: 183, y: 115, length: 49 },
  { name: 'Right pinky', x: 201, y: 126, length: 38 },
];

const SHIFTED_KEYS = { '~':'`','!':'1','@':'2','#':'3','$':'4','%':'5','^':'6','&':'7','*':'8','(':'9',')':'0','_':'-','+':'=','{':'[','}':']','|':'\\',':':';','"':"'",'<':',','>':'.','?':'/' };
const getActiveKey = (character) => !character ? '' : character === ' ' ? 'Space' : SHIFTED_KEYS[character] || character.toLowerCase();

const HandsOnKeyboardGuide = ({ character }) => {
  const activeKey = getActiveKey(character);
  const target = KEY_X[activeKey] || KEY_X.Space;
  const activeFinger = FINGER_BY_KEY[character] || FINGER_BY_KEY[activeKey] || '';

  return (
    <section className="mt-6 rounded-lg border border-border bg-muted/20 p-4" aria-label="Transparent hands on keyboard finger guide">
      <div className="mb-3">
        <h4 className="font-medium text-foreground">Finger guide</h4>
        <p className="mt-1 text-sm text-muted-foreground">
          Next key: <strong className="text-foreground">{character === ' ' ? 'Space' : character || '—'}</strong>
          {activeFinger && <> · Use <strong className="text-foreground">{activeFinger}</strong></>}
        </p>
      </div>
      <div className="mx-auto max-w-xl">
        <svg viewBox="0 0 218 188" className="w-full" role="img" aria-label={`${activeFinger || 'Hands'} hovering over keyboard${activeKey ? ` and reaching toward ${activeKey}` : ''}`}>
          <rect x="1" y="1" width="216" height="186" rx="10" fill="#cbd5e1" fillOpacity="0.16" stroke="#94a3b8" strokeOpacity="0.3" />
          <text x="109" y="10" textAnchor="middle" fontSize="5" fill="#475569">KEYBOARD · TRANSPARENT HAND POSITION GUIDE</text>

          {/* Keyboard keycaps */}
          {KEY_ROWS.map((row, rowIndex) => row.map(([label, x]) => {
            const y = KEY_Y[rowIndex];
            const isActive = activeKey === label;
            return (
              <g key={`${rowIndex}-${label}`}>
                <rect x={x - 5.5} y={y - 6.5} width="11" height="13" rx="2" fill={isActive ? '#bfdbfe' : '#f8fafc'} fillOpacity={isActive ? 0.95 : 0.78} stroke={isActive ? '#2563eb' : '#475569'} strokeWidth={isActive ? 1.2 : 0.55} />
                <text x={x} y={y + 1.8} textAnchor="middle" fontSize="5.5" fontWeight={isActive ? '700' : '400'} fill="#0f172a">{label.toUpperCase()}</text>
              </g>
            );
          }))}
          <rect x="77" y="102" width="64" height="12" rx="3" fill={activeKey === 'Space' ? '#bfdbfe' : '#f8fafc'} fillOpacity="0.82" stroke={activeKey === 'Space' ? '#2563eb' : '#475569'} strokeWidth="0.65" />
          <text x="109" y="110" textAnchor="middle" fontSize="5" fill="#0f172a">SPACE</text>

          {/* Semi-transparent palms behind the keys, like hands resting over a keyboard. */}
          <path d="M4 175 Q6 148 11 133 L14 124 Q17 119 20 127 L27 147 L31 119 Q33 112 37 119 L45 145 L49 113 Q51 107 55 114 L62 146 L67 121 Q70 116 73 123 L80 153 Q86 146 92 147 L99 158 L98 178 Q84 184 63 184 L22 184 Q9 182 4 175Z" fill="#f8fafc" fillOpacity="0.35" stroke="#334155" strokeOpacity="0.68" strokeWidth="1" />
          <path d="M214 175 Q212 148 207 133 L204 124 Q201 119 198 127 L191 147 L187 119 Q185 112 181 119 L173 145 L169 113 Q167 107 163 114 L156 146 L151 121 Q148 116 145 123 L138 153 Q132 146 126 147 L119 158 L120 178 Q134 184 155 184 L196 184 Q209 182 214 175Z" fill="#f8fafc" fillOpacity="0.35" stroke="#334155" strokeOpacity="0.68" strokeWidth="1" />

          {/* Fingers hover over the keyboard. The active finger repeatedly reaches the target key and returns. */}
          {FINGERS.map((finger, index) => {
            const isActive = finger.name === activeFinger && Boolean(character);
            const dx = isActive ? target[0] - finger.x : 0;
            const dy = isActive ? target[1] - finger.y : 0;
            const color = isActive ? (FINGER_COLORS[finger.name] || '#3b82f6') : '#ffffff';
            return (
              <g key={`${finger.name}-${index}`}>
                <g>
                  {isActive && (
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      values={`0 0; ${dx} ${dy}; 0 0`}
                      keyTimes="0;0.45;1"
                      dur="0.9s"
                      repeatCount="indefinite"
                    />
                  )}
                  <rect x={finger.x - 4.5} y={finger.y} width="9" height={finger.length} rx="4.5" fill={color} fillOpacity={isActive ? 0.82 : 0.42} stroke={isActive ? '#1d4ed8' : '#334155'} strokeOpacity={isActive ? 0.95 : 0.58} strokeWidth={isActive ? 1.3 : 0.75} />
                  <ellipse cx={finger.x} cy={finger.y + 3} rx="3.5" ry="2.7" fill={isActive ? '#fde047' : '#e2e8f0'} fillOpacity={isActive ? 0.95 : 0.55} stroke="#334155" strokeOpacity="0.65" strokeWidth="0.55" />
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">Hands hover transparently over the keys; the recommended finger reaches for the next letter.</p>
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
    return <React.Fragment key={`word-${wordIndex}`}><span className="inline-block whitespace-nowrap">{word.split('').map((expectedChar, indexInWord) => {
      const index = wordStart + indexInWord;
      const typedChar = userInput[index];
      const isCurrent = isTestActive && index === userInput.length;
      const characterClass = typedChar === undefined ? isCurrent ? 'bg-primary text-primary-foreground animate-pulse' : 'text-muted-foreground' : typedChar === expectedChar ? 'text-success bg-success/10' : 'text-error bg-error/10';
      return <span key={index} className={characterClass}>{expectedChar}</span>;
    })}</span>{wordIndex < words.length - 1 && <span aria-hidden="true">{' '}</span>}</React.Fragment>;
  });

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      <div className="flex items-center justify-between p-4 border-b border-border"><h3 className="text-lg font-heading font-medium text-foreground">Typing Area</h3><div className="flex items-center space-x-2 text-sm text-muted-foreground"><Icon name="Type" size={16} /><span>Word {Math.min(currentWord + 1, words.length)} of {words.length}</span></div></div>
      <div className="p-6 min-h-[300px]"><div className="text-lg leading-relaxed font-data">{renderedWords}{userInput.length > testText.length && <span className="text-error bg-error/10">{userInput.slice(testText.length)}</span>}</div><HandsOnKeyboardGuide character={nextCharacter} /></div>
      <div className="p-4 border-t border-border"><textarea ref={textareaRef} value={userInput} onChange={handleInputChange} disabled={!isTestActive} placeholder={isTestActive ? 'Start typing...' : "Click 'Start Typing Test' to begin"} className="w-full h-20 p-3 border border-border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed" spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="off" /><div className="mt-3 text-sm text-muted-foreground flex items-center space-x-4"><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-success/20 rounded" /><span>Correct</span></span><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-error/20 rounded" /><span>Error</span></span><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-primary/20 rounded" /><span>Current</span></span></div></div>
    </div>
  );
};

export default TypingArea;
