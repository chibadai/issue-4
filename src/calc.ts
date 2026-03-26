export function appendInput(current: string, value: string): string {
  if (current === '0' && value !== '.') {
    return value;
  }
  return current + value;
}

export function clearInput(): string {
  return '';
}

export function calculateExpression(expr: string): string {
  if (expr === '') return 'Error';
  try {
    const result = safeEvaluate(expr);
    if (result === null || !isFinite(result)) return 'Error';
    return String(result);
  } catch {
    return 'Error';
  }
}

function safeEvaluate(expr: string): number | null {
  const tokens = tokenize(expr);
  if (tokens === null) return null;
  const parser = new Parser(tokens);
  const result = parser.parseExpression();
  if (parser.pos < parser.tokens.length) return null;
  return result;
}

type Token = { type: 'number'; value: number } | { type: 'op'; value: string };

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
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

class Parser {
  tokens: Token[];
  pos: number;
  constructor(tokens: Token[]) { this.tokens = tokens; this.pos = 0; }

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

export function backspace(current: string): string {
  if (current.length <= 1) return '';
  return current.slice(0, -1);
}
