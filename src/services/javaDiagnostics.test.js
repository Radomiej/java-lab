import {it,expect} from 'vitest';
import {diagnosticsText} from './javaDiagnostics.js';
it('explains a compiler error while preserving the original detail and location',()=>{
 const text=diagnosticsText([{fileName:'EnemyAI.java',lineNumber:12,message:'cannot find symbol\n symbol: method chase()'}]);
 expect(text).toContain('EnemyAI.java, linia 12');expect(text).toContain('Nie znaleziono nazwy');expect(text).toContain('method chase()');
});
it('explains required interface implementations, syntax and unknown errors',()=>{
 expect(diagnosticsText([{message:'Enemy is not abstract and does not override abstract method run()'}])).toContain('Brakuje wymaganej metody');
 expect(diagnosticsText([{message:"';' expected"}])).toContain('średnik');
 expect(diagnosticsText([{message:'custom compiler diagnostic'}])).toBe('custom compiler diagnostic');
});
