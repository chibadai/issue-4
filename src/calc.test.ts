import { describe, it, expect } from 'vitest';
import { appendInput, clearInput, calculateExpression, backspace } from './calc';

describe('appendInput', () => {
  it('数字を追加できる', () => {
    expect(appendInput('', '5')).toBe('5');
  });

  it('複数の数字を連結できる', () => {
    expect(appendInput('1', '2')).toBe('12');
  });

  it('初期値が0のとき、数字入力で0が置き換わる', () => {
    expect(appendInput('0', '5')).toBe('5');
  });

  it('初期値が0のとき、小数点は置き換えずに追加される', () => {
    expect(appendInput('0', '.')).toBe('0.');
  });

  it('演算子を追加できる', () => {
    expect(appendInput('5', '+')).toBe('5+');
  });

  it('括弧を追加できる', () => {
    expect(appendInput('', '(')).toBe('(');
    expect(appendInput('(5+3', ')')).toBe('(5+3)');
  });
});

describe('clearInput', () => {
  it('空文字列を返す', () => {
    expect(clearInput()).toBe('');
  });
});

describe('calculateExpression', () => {
  it('加算を計算できる', () => {
    expect(calculateExpression('1+2')).toBe('3');
  });

  it('減算を計算できる', () => {
    expect(calculateExpression('10-3')).toBe('7');
  });

  it('乗算を計算できる', () => {
    expect(calculateExpression('4*5')).toBe('20');
  });

  it('除算を計算できる', () => {
    expect(calculateExpression('10/2')).toBe('5');
  });

  it('複合式を計算できる', () => {
    expect(calculateExpression('2+3*4')).toBe('14');
  });

  it('括弧を含む式を計算できる', () => {
    expect(calculateExpression('(2+3)*4')).toBe('20');
  });

  it('小数の計算ができる', () => {
    expect(calculateExpression('0.1+0.2')).toBe(String(0.1 + 0.2));
  });

  it('不正な式の場合はErrorを返す', () => {
    expect(calculateExpression('1++')).toBe('Error');
  });

  it('空文字の場合はErrorを返す', () => {
    expect(calculateExpression('')).toBe('Error');
  });
});

describe('backspace', () => {
  it('最後の1文字を削除できる', () => {
    expect(backspace('123')).toBe('12');
  });

  it('1文字の場合は空文字列を返す', () => {
    expect(backspace('5')).toBe('');
  });

  it('空文字列の場合は空文字列を返す', () => {
    expect(backspace('')).toBe('');
  });

  it('演算子を削除できる', () => {
    expect(backspace('5+')).toBe('5');
  });

  it('小数点を削除できる', () => {
    expect(backspace('3.')).toBe('3');
  });

  it('括弧を削除できる', () => {
    expect(backspace('(5+3)')).toBe('(5+3');
  });
});
