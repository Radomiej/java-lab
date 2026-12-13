import {it,expect} from 'vitest';
import {swingBasics,swingBasicsLearning} from './swingBasics.js';
import {swingLesson} from './swing.js';
import {evaluateTaskCheck} from '../services/taskExecution.js';
import {prepareSwingRequest} from '../services/swingWorkspace.js';
import {createCourseRoutes,resolveCourseRoute} from '../services/courseRoutes.js';

it.each(swingBasics.flatMap(lesson=>lesson.tasks))('checks code and output for $id',task=>{
  const result={ok:true,output:task.outputChecks[0].values.join('\n')};
  expect(evaluateTaskCheck(task,task.starterFiles,result).passed).toBe(false);
  expect(evaluateTaskCheck(task,task.solutionFiles,result).passed).toBe(true);
  expect(evaluateTaskCheck(task,task.solutionFiles,{...result,output:'wrong'}).passed).toBe(false);
  expect(swingBasicsLearning[task.id].prediction.options.filter(x=>x.correct)).toHaveLength(1);
});
it('runs actions without booting the Swing UI',()=>{
  const request=prepareSwingRequest({mode:'events',files:swingBasics[0].tasks[0].solutionFiles});
  expect(request.mode).toBe('console');
  expect(request.files['ActionListener.java']).toContain('void actionPerformed');
  expect(request.files['Main.java']).toContain('import swingx.ActionEvent;');
  expect(request.files['JFrame.java']).toBeUndefined();
});
it('keeps links to the old Swing exercises',()=>{
  const routes=createCourseRoutes([swingLesson]);
  for(const route of routes) for(const old of ['/701-','/703-']) expect(resolveCourseRoute(routes,route.hash.replace('/704-',old))).toBe(route);
});
