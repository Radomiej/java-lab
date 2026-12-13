import {collectionLearning} from './collections.js';
import {swingBasicsLearning} from './swingBasics.js';
import { gameDevTaskLearning } from './gameDevTaskLearning.js';
import { algorithmsTaskLearning } from './algorithmsTaskLearning.js';
import { swingTaskLearning } from './swingTaskLearning.js';

const taskLearning = { ...collectionLearning, ...gameDevTaskLearning, ...algorithmsTaskLearning, ...swingTaskLearning, ...swingBasicsLearning };

export function taskLearningFor(taskId) {
  return taskLearning[taskId];
}
