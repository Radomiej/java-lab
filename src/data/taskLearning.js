import {swingBasicsLearning} from './swingBasics.js';
import { gameDevTaskLearning } from './gameDevTaskLearning.js';
import { algorithmsTaskLearning } from './algorithmsTaskLearning.js';
import { swingTaskLearning } from './swingTaskLearning.js';

const taskLearning = { ...gameDevTaskLearning, ...algorithmsTaskLearning, ...swingTaskLearning, ...swingBasicsLearning };

export function taskLearningFor(taskId) {
  return taskLearning[taskId];
}
