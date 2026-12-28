import type { LevelConfig } from '../types';
import { level1AccessHall } from './level1AccessHall';
import { level2SignalVault } from './level2SignalVault';
import { level3NeuralWing } from './level3NeuralWing';
import { level4Archive } from './level4Archive';
import { level5SystemCore } from './level5SystemCore';
import { level6GenesisChamber } from './level6GenesisChamber';

export const ALL_LEVELS: LevelConfig[] = [
  level1AccessHall,
  level2SignalVault,
  level3NeuralWing,
  level4Archive,
  level5SystemCore,
  level6GenesisChamber,
];

