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

const FINGER_BASES = [
  { name: 'Left pinky', x: 25, y: 128, height: 43 },
  { name: 'Left ring', x: 45, y: 112, height: 59 },
  { name: 'Left middle', x: 65, y: 104, height: 67 },
  { name: 'Left index', x: 85, y: 111, height: 60 },
  { name: 'Left thumb', x: 101, y: 160, height: 29 },
  { name: 'Right thumb', x: 119, y: 160, height: 29 },
  { name: 'Right index', x: 135, y: 111, height: 60 },
  { name: 'Right middle', x: 155, y: 104, height: 67 },
  { name: 'Right ring', x: 175, y: 112, height: 59 },
  { name: 'Right pinky', x: 195, y: 128, height: 43 },
];

const KEY_POSITIONS = {
  '`':[10,18],'1':[24,18],'2':[38,18],'3':[52,18],'4':[66,18],'5':[80,18],'6':[94,18],'7':[108,18],'8':[122,18],'9':[136,18],'0':[150,18],'-':[164,18],'=':[178,18],
  'q':[19,38],'w':[33,38],'e':[47,38],'r':[61,38],'t':[75,38],'y':[89,38],'u':[103,38],'i':[117,38],'o':[131,38],'p':[145,38],'[':[159,38],']':[173,38],'\\':[187,38],
  'a':[23,58],'s':[37,58],'d':[51,58],'f':[65,58],'g':[79,58],'h':[93,58],'j':[107,58],'k':[121,58],'l':[135,58],';':[149,58],"'":[163,58],
  'z':[31,78],'x':[45,78],'c':[59,78],'v':[73,78],'b':[87,78],'n':[101,78],'m':[115,78],',':[129,78],'.':[143,78],'/':[157,78],
  'Space':[108,96],
};

const normalizeKey = (character) => {
  if (!character) return '';
  if (character === ' ') return 'Space';
  const lower = character.toLowerCase();
  const shifted = { '~':'`','!':'1','@':'2','#':'3','$':'4','%':'5','^':'6','&':'7','*':'8','(':'9',')':'0','_':'-','+':'=','{':'[','}':']','|':'\\',':':';','"':"'",'<':',','>':'.','?':'/' };
  return shifted[character] || lower;
};

const getKeyPosition = (key) => KEY_POSITIONS[key] || KEY_POSITIONS[key.toLowerCase()] || KEY_POSITIONS.Space;

const HandsGuide = ({ activeFinger, activeKey }) => {
  const target = getKeyPosition(activeKey);

  return (
    <div className="mt-4 flex justify-center" aria-label="Animated hand and finger diagram">
      <svg viewBox="0 0 220 205" className="h-52 w-full max-w-md" role="img" aria-label={`${activeFinger || 'Hands'} reaching to ${activeKey || 'the keyboard'}`}>
        <rect x="1" y="1" width="218" height="203" rx="10" fill="currentColor" className="text-muted/20" />
        <text x="110" y="12" textAnchor="middle" fontSize="6" fill="#475569">KEYBOARD</text>
        {FINGER_BASES.map((finger) => {
          const isActive = finger.name === activeFinger && Boolean(activeKey);
          const xOffset = isActive ? (target[0] - finger.x) * 0.6 : 0;
          const yOffset = isActive ? target[1] - (finger.y + 3) : 0;
          const fingerColor = isActive ? '#3b82f6' : '#f8fafc';
          const fingerStroke = isActive ? '#1d4ed8' : '#334155';
          return (
            <g key={`${finger.name}-${isActive ? activeKey : 'rest'}`}>
              {isActive && <path d={`M${finger.x} ${finger.y + 3} Q${finger.x + xOffset * 0.3} ${finger.y + yOffset * 0.45} ${target[0]} ${target[1] + 4}`} fill="none" stroke="#60a5fa" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />}
              <g>
                {isActive && (
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values={`0 0; ${xOffset} ${yOffset}; 0 0`}
                    keyTimes="0;0.55;1"
                    dur="0.48s"
                    repeatCount="1"
                  />
                )}
                <rect x={finger.x - 5} y={finger.y} width="10" height={finger.height} rx="5" fill={fingerColor} stroke={fingerStroke} strokeWidth={isActive ? 2 : 1.4} />
                <ellipse cx={finger.x} cy={finger.y + 5} rx="4.2" ry="3.2" fill={isActive ? '#facc15' : '#cbd5e1'} stroke={fingerStroke} strokeWidth="0.8" />
              </g>
            </g>
          );
        })}
        <path d="M13 163 Q14 143 21 135 L31 133 L40 151 L49 132 L58 128 L68 151 L78 128 L87 131 L96 154 L104 157 L109 174 L102 195 L31 195 Q18 183 13 163Z" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
        <path d="M207 163 Q206 143 199 135 L189 133 L180 151 L171 132 L162 128 L152 151 L142 128 L133 131 L124 154 L116 157 L111 174 L118 195 L189 195 Q202 183 207 163Z" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
        <text x="55" y="201" textAnchor="middle" fontSize="6" fill="#475569">LEFT HAND</text>
        <text x="165" y="201" textAnchor="middle" fontSize="6" fill="#475569">RIGHT HAND</text>
      </svg>
    </div>
  );
};

const KeyboardGuide = ({ character }) => {
  const key = normalizeKey(character);
  const finger = FINGER_BY_KEY[character] || FINGER_BY_KEY[key] || '';

  return (
    <section className="mt-6 rounded-lg border border-border bg-muted/20 p-4" aria-label="Virtual keyboard and hand guide">
      <div className="mb-3">
        <h4 className="font-medium text-foreground">Finger guide</h4>
        <p className="mt-1 text-sm text-muted-foreground">
          Next key: <strong className="text-foreground">{character === ' ' ? 'Space' : character || '—'}</strong>
          {finger && <> · Use <strong className="text-foreground">{finger}</strong></>}
        </p>
      </div>
      <div className="space-y-1" aria-label="Virtual keyboard">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1">
            {row.map((keyLabel, index) => {
              const keyName = keyLabel === 'Space' ? ' ' : keyLabel;
              const keyFinger = FINGER_BY_KEY[keyLabel] || FINGER_BY_KEY[keyName] || '';
              const isActive = key === keyLabel || (keyLabel === 'Space' && character === ' ');
              const keyWidth = keyLabel === 'Space' ? 'w-44' : ['Backspace','Enter'].includes(keyLabel) ? 'w-16' : ['Tab','Caps','Shift'].includes(keyLabel) ? 'w-12' : 'w-7 sm:w-8';
              return <span key={`${rowIndex}-${index}`} className={`flex h-7 items-center justify-center rounded border text-[10px] font-medium sm:h-8 ${keyWidth} ${FINGER_COLORS[keyFinger] || 'border-border bg-card text-foreground'} ${isActive ? 'scale-110 ring-2 ring-primary ring-offset-1' : ''}`} aria-current={isActive ? 'true' : undefined}>{keyLabel === ' ' ? 'SP' : keyLabel}</span>;
            })}
          </div>
        ))}
      </div>
      <HandsGuide activeFinger={finger} activeKey={key} />
      <p className="mt-1 text-center text-xs text-muted-foreground">The highlighted finger reaches toward the next key as you type.</p>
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
      <div className="p-6 min-h-[300px]"><div className="text-lg leading-relaxed font-data">{renderedWords}{userInput.length > testText.length && <span className="text-error bg-error/10">{userInput.slice(testText.length)}</span>}</div><KeyboardGuide character={nextCharacter} /></div>
      <div className="p-4 border-t border-border"><textarea ref={textareaRef} value={userInput} onChange={handleInputChange} disabled={!isTestActive} placeholder={isTestActive ? 'Start typing...' : "Click 'Start Typing Test' to begin"} className="w-full h-20 p-3 border border-border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-muted disabled:cursor-not-allowed" spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="off" /><div className="mt-3 text-sm text-muted-foreground flex items-center space-x-4"><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-success/20 rounded" /><span>Correct</span></span><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-error/20 rounded" /><span>Error</span></span><span className="flex items-center space-x-1"><span className="w-3 h-3 bg-primary/20 rounded" /><span>Current</span></span></div></div>
    </div>
  );
};

export default TypingArea;
