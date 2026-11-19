import { gameDevTaskLearning } from './gameDevTaskLearning.js';
import { algorithmsTaskLearning } from './algorithmsTaskLearning.js';
import { swingTaskLearning } from './swingTaskLearning.js';

const taskLearning = { ...gameDevTaskLearning, ...algorithmsTaskLearning, ...swingTaskLearning };

export function taskLearningFor(taskId) {
  return taskLearning[taskId];
}
