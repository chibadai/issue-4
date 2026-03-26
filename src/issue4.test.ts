import { describe, it, expect } from 'vitest';
import { appendInput, clearInput, calculateExpression, backspace } from './calc';

/**
 * Issue #4 要件検証テスト
 *
 * 検証対象:
 * - テスト環境(vitest)が動作すること
 * - calc.ts から4関数がエクスポートされていること
 * - 四則演算・括弧・小数・バックスペースが正常に動作すること
 * - 不正な式入力時に「Error」が返ること
 * - 安全なパーサーで評価されること（eval/Function不使用）
 */

describe('Issue #4: calc.ts のエクスポート確認', () => {
  it('appendInput が関数としてエクスポートされている', () => {
    expect(typeof appendInput).toBe('function');
  });

  it('clearInput が関数としてエクスポートされている', () => {
    expect(typeof clearInput).toBe('function');
  });

  it('calculateExpression が関数としてエクスポートされている', () => {
    expect(typeof calculateExpression).toBe('function');
  });

  it('backspace が関数としてエクスポートされている', () => {
    expect(typeof backspace).toBe('function');
  });
});

describe('Issue #4: 四則演算の網羅的検証', () => {
  it('加算: 100+200=300', () => {
    expect(calculateExpression('100+200')).toBe('300');
  });

  it('減算: 50-80=-30', () => {
    expect(calculateExpression('50-80')).toBe('-30');
  });

  it('乗算: 12*12=144', () => {
    expect(calculateExpression('12*12')).toBe('144');
  });

  it('除算: 100/4=25', () => {
    expect(calculateExpression('100/4')).toBe('25');
  });

  it('演算子の優先順位: 2+3*4=14', () => {
    expect(calculateExpression('2+3*4')).toBe('14');
  });

  it('演算子の優先順位: 10-6/2=7', () => {
    expect(calculateExpression('10-6/2')).toBe('7');
  });

  it('複数演算子の連続: 1+2+3+4=10', () => {
    expect(calculateExpression('1+2+3+4')).toBe('10');
  });

  it('複合式: 10*2+3*4=32', () => {
    expect(calculateExpression('10*2+3*4')).toBe('32');
  });
});

describe('Issue #4: 括弧の検証', () => {
  it('括弧による優先順位変更: (2+3)*4=20', () => {
    expect(calculateExpression('(2+3)*4')).toBe('20');
  });

  it('ネストした括弧: ((2+3))*4=20', () => {
    expect(calculateExpression('((2+3))*4')).toBe('20');
  });

  it('複数の括弧: (1+2)*(3+4)=21', () => {
    expect(calculateExpression('(1+2)*(3+4)')).toBe('21');
  });

  it('深いネスト: ((1+2)*(3+4))+5=26', () => {
    expect(calculateExpression('((1+2)*(3+4))+5')).toBe('26');
  });
});

describe('Issue #4: 小数の検証', () => {
  it('小数の加算: 1.5+2.5=4', () => {
    expect(calculateExpression('1.5+2.5')).toBe('4');
  });

  it('小数の乗算: 0.5*10=5', () => {
    expect(calculateExpression('0.5*10')).toBe('5');
  });

  it('小数の除算: 1/3 が有限小数でない結果を返す', () => {
    const result = calculateExpression('1/3');
    expect(result).not.toBe('Error');
    expect(Number(result)).toBeCloseTo(1 / 3);
  });

  it('小数点から始まる数値: .5+.5=1', () => {
    expect(calculateExpression('.5+.5')).toBe('1');
  });
});

describe('Issue #4: バックスペース機能の検証', () => {
  it('複数文字から最後の1文字を削除', () => {
    expect(backspace('123+')).toBe('123');
  });

  it('1文字のみの場合は空文字列', () => {
    expect(backspace('5')).toBe('');
  });

  it('空文字列に対して空文字列を返す', () => {
    expect(backspace('')).toBe('');
  });

  it('連続バックスペースのシミュレーション', () => {
    let input = '12+3';
    input = backspace(input); // '12+'
    expect(input).toBe('12+');
    input = backspace(input); // '12'
    expect(input).toBe('12');
    input = backspace(input); // '1'
    expect(input).toBe('1');
    input = backspace(input); // ''
    expect(input).toBe('');
  });

  it('括弧をバックスペースで削除できる', () => {
    expect(backspace('(1+2)')).toBe('(1+2');
  });

  it('小数点をバックスペースで削除できる', () => {
    expect(backspace('1.5')).toBe('1.');
    expect(backspace('1.')).toBe('1');
  });
});

describe('Issue #4: 不正な式入力時のError検証', () => {
  it('空文字列はErrorを返す', () => {
    expect(calculateExpression('')).toBe('Error');
  });

  it('演算子のみはErrorを返す', () => {
    expect(calculateExpression('+')).toBe('Error');
  });

  it('連続演算子はErrorを返す', () => {
    expect(calculateExpression('1++')).toBe('Error');
  });

  it('演算子で終わる式はErrorを返す', () => {
    expect(calculateExpression('1+')).toBe('Error');
  });

  it('閉じ括弧が足りない式はErrorを返す', () => {
    expect(calculateExpression('(1+2')).toBe('Error');
  });

  it('開き括弧が足りない式はErrorを返す', () => {
    expect(calculateExpression('1+2)')).toBe('Error');
  });

  it('ゼロ除算はErrorを返す', () => {
    expect(calculateExpression('1/0')).toBe('Error');
  });

  it('アルファベットを含む式はErrorを返す', () => {
    expect(calculateExpression('abc')).toBe('Error');
  });

  it('特殊文字を含む式はErrorを返す', () => {
    expect(calculateExpression('1;2')).toBe('Error');
  });
});

describe('Issue #4: セキュリティ - eval/Function が使われていないことの検証', () => {
  it('JavaScriptコードインジェクションが実行されない', () => {
    // eval が使われていれば、これらは何らかの結果を返す可能性がある
    // 安全なパーサーであればErrorを返すはず
    expect(calculateExpression('alert(1)')).toBe('Error');
  });

  it('constructor等のプロパティアクセスが実行されない', () => {
    expect(calculateExpression('constructor')).toBe('Error');
  });

  it('__proto__ アクセスが実行されない', () => {
    expect(calculateExpression('__proto__')).toBe('Error');
  });

  it('カンマ演算子が実行されない', () => {
    expect(calculateExpression('1,2')).toBe('Error');
  });

  it('代入演算子が実行されない', () => {
    expect(calculateExpression('x=1')).toBe('Error');
  });
});

describe('Issue #4: appendInput による入力構築の統合テスト', () => {
  it('数式「12+34」を1文字ずつ入力構築できる', () => {
    let input = '';
    input = appendInput(input, '1');
    input = appendInput(input, '2');
    input = appendInput(input, '+');
    input = appendInput(input, '3');
    input = appendInput(input, '4');
    expect(input).toBe('12+34');
    expect(calculateExpression(input)).toBe('46');
  });

  it('clearInput で入力をリセットできる', () => {
    const cleared = clearInput();
    expect(cleared).toBe('');
  });

  it('入力→バックスペース→再入力→計算のフロー', () => {
    let input = '';
    input = appendInput(input, '1');
    input = appendInput(input, '0');
    input = appendInput(input, '+');
    input = appendInput(input, '5');
    // 「10+5」から最後の文字を消して「10+」にし、「3」を入力して「10+3」に
    input = backspace(input);
    expect(input).toBe('10+');
    input = appendInput(input, '3');
    expect(input).toBe('10+3');
    expect(calculateExpression(input)).toBe('13');
  });

  it('クリア後に新しい式を入力して計算できる', () => {
    let input = appendInput('', '9');
    input = appendInput(input, '*');
    input = appendInput(input, '9');
    expect(calculateExpression(input)).toBe('81');

    input = clearInput();
    expect(input).toBe('');

    input = appendInput(input, '5');
    input = appendInput(input, '+');
    input = appendInput(input, '5');
    expect(calculateExpression(input)).toBe('10');
  });
});

describe('Issue #4: 単項演算子の検証', () => {
  it('負の数: -5 は -5', () => {
    expect(calculateExpression('-5')).toBe('-5');
  });

  it('負の数の加算: -5+10=5', () => {
    expect(calculateExpression('-5+10')).toBe('5');
  });

  it('正の単項演算子: +5=5', () => {
    expect(calculateExpression('+5')).toBe('5');
  });
});
