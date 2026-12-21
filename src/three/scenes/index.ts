import type { SceneSpec } from '../scene';
import { lowerScenes } from './lower';
import { spineScenes, headScenes } from './spine-head';
import { trunkScenes } from './trunk';
import { upperScenes } from './upper';
import { moreScenes } from './more';

export const scenes: Record<string, SceneSpec> = { ...trunkScenes, ...upperScenes, ...lowerScenes, ...spineScenes, ...headScenes, ...moreScenes };
