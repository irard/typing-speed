import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../../components/AppIcon';

/* ------------------------------------------------------------------ */
/*  Finger guide: keyboard + translucent outlined fingers                */
/* ------------------------------------------------------------------ */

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

const SHIFTED_KEYS = { '~':'`','!':'1','@':'2','#':'3','$':'4','%':'5','^':'6','&':'7','*':'8','(':'9',')':'0','_':'-','+':'=','{':'[','}':']','|':'\\',':':';','"':"'",'<':',','>':'.','?':'/' };
const SHIFT_OF = Object.fromEntries(Object.entries(SHIFTED_KEYS).map(([shifted, base]) => [base, shifted]));
const getActiveKey = (character) => !character ? '' : character === ' ' ? 'Space' : SHIFTED_KEYS[character] || character.toLowerCase();

/* ---- Keyboard layout (SVG units) ---- */
const KEY_W = 18;
const KEY_H = 20;
const PITCH = 20;
const HOME_Y = 60;
const MIRROR = 248; // hands are mirrored around x = 124

const LAYOUT = [
  { y: 16, x: 10, keys: ['`','1','2','3','4','5','6','7','8','9','0','-','='] },
  { y: 38, x: 20, keys: ['q','w','e','r','t','y','u','i','o','p','[',']','\\'] },
  { y: HOME_Y, x: 25, keys: ['a','s','d','f','g','h','j','k','l',';',"'"] },
  { y: 82, x: 35, keys: ['z','x','c','v','b','n','m',',','.','/'] },
];

const HOME_KEYS = new Set(['a', 's', 'd', 'f', 'j', 'k', 'l', ';']);

const KEYS = LAYOUT.flatMap((row) =>
  row.keys.map((label, i) => ({ label, cx: row.x + KEY_W / 2 + i * PITCH, cy: row.y }))
);

const KEY_POS = Object.fromEntries(KEYS.map((k) => [k.label, [k.cx, k.cy]]));
KEY_POS.Space = [124, 104];

const SPACE_BAR = { x: 64, y: 94, w: 120, h: 20 };
const MODIFIERS = [
  { label: 'Ctrl', x: 10, w: 28 },
  { label: 'Alt', x: 40, w: 22 },
  { label: 'Alt Gr', x: 186, w: 26 },
  { label: 'Ctrl', x: 214, w: 28 },
];

// Grey like the reference: middle-finger columns darker, home row green.
const keyFill = ({ label }) => {
  const finger = FINGER_BY_KEY[label];
  const isMiddle = finger === 'Left middle' || finger === 'Right middle';
  if (HOME_KEYS.has(label)) return isMiddle ? '#6ee7a0' : '#a7f3c0';
  return isMiddle ? '#d1d5db' : '#f3f4f6';
};

/* ---- Hands ---- */
const mirrorX = (x) => MIRROR - x;

const LEFT_FINGERS = [
  { name: 'Left pinky', base: [22, 112], tipX: 34, width: 15 },
  { name: 'Left ring', base: [45, 105], tipX: 54, width: 16 },
  { name: 'Left middle', base: [69, 101], tipX: 74, width: 16 },
  { name: 'Left index', base: [92, 105], tipX: 94, width: 16 },
].map((f) => ({ name: f.name, base: f.base, rest: [f.tipX, HOME_Y - 7], width: f.width }));

const RIGHT_FINGERS = LEFT_FINGERS.map((f) => ({
  ...f,
  name: f.name.replace('Left', 'Right'),
  base: [mirrorX(f.base[0]), f.base[1]],
  rest: [mirrorX(f.rest[0]), f.rest[1]],
}));

const LEFT_THUMB = { name: 'Thumbs', base: [94, 140], rest: [112, 111], width: 17, spaceTarget: [108, 103] };
const RIGHT_THUMB = {
  name: 'Thumbs',
  base: [mirrorX(LEFT_THUMB.base[0]), LEFT_THUMB.base[1]],
  rest: [mirrorX(LEFT_THUMB.rest[0]), LEFT_THUMB.rest[1]],
  width: LEFT_THUMB.width,
  spaceTarget: [mirrorX(LEFT_THUMB.spaceTarget[0]), LEFT_THUMB.spaceTarget[1]],
};

const ALL_FINGERS = [...LEFT_FINGERS, LEFT_THUMB, RIGHT_THUMB, ...RIGHT_FINGERS];

// Closed capsule from the finger base to the fingertip.
const fingerPath = ([bx, by], [tx, ty], width) => {
  const r = width / 2;
  const dx = tx - bx;
  const dy = ty - by;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const p = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  return [
    `M${p(bx - nx * r, by - ny * r)}`,
    `L${p(tx - nx * r, ty - ny * r)}`,
    `A${r} ${r} 0 0 1 ${p(tx + nx * r, ty + ny * r)}`,
    `L${p(bx + nx * r, by + ny * r)}`,
    `A${r} ${r} 0 0 1 ${p(bx - nx * r, by - ny * r)}`,
    'Z',
  ].join(' ');
};

const HAND_STROKE = '#0f172a';
const HAND_FILL = '#ffffff';

const HandsOnKeyboardGuide = ({ character }) => {
  const activeKey = getActiveKey(character);
  const activeFinger = FINGER_BY_KEY[character] || FINGER_BY_KEY[activeKey] || '';

  // Draw the active finger last so it sits on top.
  const orderedFingers = [...ALL_FINGERS].sort(
    (a, b) => Number(a.name === activeFinger) - Number(b.name === activeFinger)
  );

  return (
    <section className="mt-6 rounded-lg border border-border bg-muted/20 p-4" aria-label="Hands on keyboard finger guide">
      <div className="mb-3">
        <h4 className="font-medium text-foreground">Finger guide</h4>
        <p className="mt-1 text-sm text-muted-foreground">
          Next key: <strong className="text-foreground">{character === ' ' ? 'Space' : character || '—'}</strong>
          {activeFinger && <> · Use <strong className="text-foreground">{activeFinger}</strong></>}
        </p>
      </div>

      <div className="mx-auto max-w-2xl">
        <svg
          viewBox="0 0 290 200"
          className="w-full"
          role="img"
          aria-label={`${activeFinger || 'Hands'} over the keyboard${activeKey ? `, reaching for ${activeKey}` : ''}`}
        >
          {/* Keycaps */}
          {KEYS.map((key) => {
            const isActive = activeKey === key.label;
            const shifted = SHIFT_OF[key.label];
            return (
              <g key={key.label}>
                <rect
                  x={key.cx - KEY_W / 2}
                  y={key.cy - KEY_H / 2}
                  width={KEY_W}
                  height={KEY_H}
                  rx="3"
                  fill={isActive ? '#93c5fd' : keyFill(key)}
                  stroke={isActive ? '#2563eb' : '#6b7280'}
                  strokeWidth={isActive ? 1.4 : 0.6}
                />
                {shifted ? (
                  <>
                    <text x={key.cx} y={key.cy - 1.5} textAnchor="middle" fontSize="6" fill="#0f172a">{shifted}</text>
                    <text x={key.cx} y={key.cy + 6.5} textAnchor="middle" fontSize="6.5" fontWeight={isActive ? '700' : '400'} fill="#0f172a">{key.label}</text>
                  </>
                ) : (
                  <text x={key.cx} y={key.cy + 2.8} textAnchor="middle" fontSize="8" fontWeight={isActive ? '700' : '400'} fill="#0f172a">{key.label.toUpperCase()}</text>
                )}
              </g>
            );
          })}

          {/* Bottom row: modifiers + space bar */}
          {MODIFIERS.map((mod, i) => (
            <g key={`${mod.label}-${i}`}>
              <rect x={mod.x} y={SPACE_BAR.y} width={mod.w} height={SPACE_BAR.h} rx="3" fill="#f9fafb" stroke="#d1d5db" strokeWidth="0.6" />
              <text x={mod.x + mod.w / 2} y={SPACE_BAR.y + 12} textAnchor="middle" fontSize="6" fill="#9ca3af">{mod.label}</text>
            </g>
          ))}
          <rect
            x={SPACE_BAR.x}
            y={SPACE_BAR.y}
            width={SPACE_BAR.w}
            height={SPACE_BAR.h}
            rx="3"
            fill={activeKey === 'Space' ? '#93c5fd' : '#d1d5db'}
            stroke={activeKey === 'Space' ? '#2563eb' : '#6b7280'}
            strokeWidth={activeKey === 'Space' ? 1.4 : 0.6}
          />

          {/* Fingers only: the active finger's tip reaches for the key and returns. */}
          {orderedFingers.map((finger, index) => {
            const isActive = Boolean(character) && finger.name === activeFinger;
            const target = activeKey === 'Space' && finger.spaceTarget ? finger.spaceTarget : KEY_POS[activeKey];
            const restD = fingerPath(finger.base, finger.rest, finger.width);
            const reachD = isActive && target ? fingerPath(finger.base, target, finger.width) : null;
            const color = FINGER_COLORS[finger.name] || '#3b82f6';

            return (
              <path
                key={`${finger.name}-${index}-${reachD ? activeKey : 'idle'}`}
                d={restD}
                fill={isActive ? color : HAND_FILL}
                fillOpacity={isActive ? 0.55 : 0.3}
                stroke={isActive ? '#1d4ed8' : HAND_STROKE}
                strokeWidth={isActive ? 1.3 : 0.9}
                strokeLinejoin="round"
              >
                {reachD && (
                  <animate
                    attributeName="d"
                    values={`${restD};${reachD};${restD}`}
                    keyTimes="0;0.45;1"
                    dur="0.9s"
                    repeatCount="indefinite"
                  />
                )}
              </path>
            );
          })}
        </svg>
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Green keys are the home row. The highlighted finger reaches for the next key and returns.
      </p>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Typing area (unchanged)                                            */
/* ------------------------------------------------------------------ */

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
