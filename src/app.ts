let currentInput: string = '';

function getDisplay(): HTMLElement {
  return document.getElementById('display')!;
}

function appendToDisplay(value: string): void {
  if (currentInput === '0' && value !== '.') {
    currentInput = value;
  } else {
    currentInput += value;
  }
  getDisplay().textContent = currentInput;
}

function clearDisplay(): void {
  currentInput = '';
  getDisplay().textContent = '0';
}

function calculate(): void {
  try {
    const result = safeEvaluate(currentInput);
    if (result === null || !isFinite(result)) {
      getDisplay().textContent = 'Error';
      currentInput = '';
      return;
    }
    getDisplay().textContent = String(result);
    currentInput = String(result);
  } catch {
    getDisplay().textContent = 'Error';
    currentInput = '';
  }
}

type AppToken = { type: 'number'; value: number } | { type: 'op'; value: string };

function safeEvaluate(expr: string): number | null {
  if (expr === '') return null;
  const tokens = tokenizeExpr(expr);
  if (tokens === null) return null;
  const parser = new ExprParser(tokens);
  const result = parser.parseExpression();
  if (parser.pos < parser.tokens.length) return null;
  return result;
}

function tokenizeExpr(expr: string): AppToken[] | null {
  const tokens: AppToken[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === ' ') { i++; continue; }
    if ('+-*/()'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
    } else if (ch >= '0' && ch <= '9' || ch === '.') {
      let num = '';
      while (i < expr.length && (expr[i] >= '0' && expr[i] <= '9' || expr[i] === '.')) {
        num += expr[i++];
      }
      const value = Number(num);
      if (isNaN(value)) return null;
      tokens.push({ type: 'number', value });
    } else {
      return null;
    }
  }
  return tokens;
}

class ExprParser {
  tokens: AppToken[];
  pos: number;
  constructor(tokens: AppToken[]) { this.tokens = tokens; this.pos = 0; }

  parseExpression(): number {
    let left = this.parseTerm();
    while (this.pos < this.tokens.length) {
      const t = this.tokens[this.pos];
      if (t.type === 'op' && (t.value === '+' || t.value === '-')) {
        this.pos++;
        const right = this.parseTerm();
        left = t.value === '+' ? left + right : left - right;
      } else break;
    }
    return left;
  }

  parseTerm(): number {
    let left = this.parseUnary();
    while (this.pos < this.tokens.length) {
      const t = this.tokens[this.pos];
      if (t.type === 'op' && (t.value === '*' || t.value === '/')) {
        this.pos++;
        const right = this.parseUnary();
        left = t.value === '*' ? left * right : left / right;
      } else break;
    }
    return left;
  }

  parseUnary(): number {
    const t = this.tokens[this.pos];
    if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
      this.pos++;
      const val = this.parsePrimary();
      return t.value === '-' ? -val : val;
    }
    return this.parsePrimary();
  }

  parsePrimary(): number {
    const t = this.tokens[this.pos];
    if (!t) throw new Error('Unexpected end');
    if (t.type === 'number') { this.pos++; return t.value; }
    if (t.type === 'op' && t.value === '(') {
      this.pos++;
      const val = this.parseExpression();
      const closing = this.tokens[this.pos];
      if (!closing || closing.type !== 'op' || closing.value !== ')') throw new Error('Missing )');
      this.pos++;
      return val;
    }
    throw new Error('Unexpected token');
  }
}

function backspaceDisplay(): void {
  if (currentInput.length <= 1) {
    currentInput = '';
    getDisplay().textContent = '0';
  } else {
    currentInput = currentInput.slice(0, -1);
    getDisplay().textContent = currentInput;
  }
}

function createButton(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.textContent = label;
  if (className) btn.className = className;
  btn.addEventListener('click', onClick);
  return btn;
}

function buildUI(): void {
  // CSS注入
  const style = document.createElement('style');
  style.textContent = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #1a1a2e;
      font-family: 'Segoe UI', sans-serif;
    }
    .calculator {
      background: #16213e;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.3);
      width: 320px;
    }
    .display {
      background: #0f3460;
      color: #e94560;
      font-size: 2.4rem;
      text-align: right;
      padding: 16px 20px;
      border-radius: 12px;
      margin-bottom: 20px;
      min-height: 72px;
      word-break: break-all;
      overflow: hidden;
    }
    .buttons {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
    }
    button {
      padding: 18px;
      font-size: 1.3rem;
      border: none;
      border-radius: 10px;
      cursor: pointer;
      transition: transform 0.1s, background 0.2s;
      color: #fff;
      background: #533483;
    }
    button:active { transform: scale(0.95); }
    button.operator { background: #e94560; }
    button.clear { background: #2b2d42; color: #e94560; }
    button.equals {
      background: #0f3460;
      grid-column: span 2;
    }
  `;
  document.head.appendChild(style);

  // 電卓コンテナ
  const calculator = document.createElement('div');
  calculator.className = 'calculator';

  // ディスプレイ
  const display = document.createElement('div');
  display.className = 'display';
  display.id = 'display';
  display.textContent = '0';
  calculator.appendChild(display);

  // ボタングリッド
  const buttons = document.createElement('div');
  buttons.className = 'buttons';

  const buttonDefs: [string, string, () => void][] = [
    ['C', 'clear', () => clearDisplay()],
    ['BS', 'clear', () => backspaceDisplay()],
    ['(', 'operator', () => appendToDisplay('(')],
    [')', 'operator', () => appendToDisplay(')')],
    ['7', '', () => appendToDisplay('7')],
    ['8', '', () => appendToDisplay('8')],
    ['9', '', () => appendToDisplay('9')],
    ['÷', 'operator', () => appendToDisplay('/')],
    ['4', '', () => appendToDisplay('4')],
    ['5', '', () => appendToDisplay('5')],
    ['6', '', () => appendToDisplay('6')],
    ['×', 'operator', () => appendToDisplay('*')],
    ['1', '', () => appendToDisplay('1')],
    ['2', '', () => appendToDisplay('2')],
    ['3', '', () => appendToDisplay('3')],
    ['-', 'operator', () => appendToDisplay('-')],
    ['0', '', () => appendToDisplay('0')],
    ['.', '', () => appendToDisplay('.')],
    ['=', 'equals', () => calculate()],
    ['+', 'operator', () => appendToDisplay('+')],
  ];

  for (const [label, className, onClick] of buttonDefs) {
    buttons.appendChild(createButton(label, className, onClick));
  }

  calculator.appendChild(buttons);
  document.body.appendChild(calculator);
}

buildUI();
