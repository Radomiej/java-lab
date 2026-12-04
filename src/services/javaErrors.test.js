import {expect,it} from 'vitest';
import {formatJavaRuntimeError,readJavaError} from '../../public/vendor/teavm/java-errors.js';
it('preserves a student throw message and reports the available Java line',()=>{
 const text=formatJavaRuntimeError(new Error('IllegalArgumentException: Podaj predkosc dodatnia\n at lab.Chaser.move(Chaser.java:12)'));
 expect(text).toContain('Podaj predkosc dodatnia');expect(text).toContain('Chaser.java, linia 12');expect(text).not.toContain('http');
});
it('explains common Java failures without exposing a Wasm trace',()=>{
 for(const [error,hint] of [['NullPointerException','null'],['ArrayIndexOutOfBoundsException','Indeks'],['NumberFormatException','liczby'],['ArithmeticException','zero'],['ClassCastException','Rzutowanie'],['StackOverflowError','rekurencję']]){
  const text=formatJavaRuntimeError(error+'\n at lab.Chaser::onUpdate (wasm://wasm/1:0)');
  expect(text).toContain(hint);expect(text).toContain('Chaser.java');expect(text).not.toContain('wasm://');
 }
});
it('uses the captured Java exception message in preference to a generic trap',()=>{
 const app={exports:{errorText:()=> 'Obiekt Enemy → CharacterController2D: brakuje Collider2D.'}};
 const text=formatJavaRuntimeError(new Error('unreachable'),readJavaError(app));
 expect(text).toContain('Enemy');expect(text).toContain('Collider2D');expect(text).not.toContain('unreachable');
 expect(readJavaError({exports:{errorText:()=>{throw new Error('disposed');}}})).toBe('');
});
