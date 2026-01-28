import AsyncStorage from '@react-native-async-storage/async-storage';

import exercises from '@/data/exercises';
import { getAllCustomExercises } from '@/db/customExercises';
import { WorkoutSuggestion } from '@/types/models';

export type ExerciseMeta = {
  name: string;
  requiresWeight: boolean;
  usesTime: boolean;
};

const STORAGE_KEY = 'customExercises';

export async function loadCustomExercises(): Promise<ExerciseMeta[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as ExerciseMeta[];
    return [];
  } catch (e) {
    console.warn('Failed to load custom exercises', e);
    return [];
  }
}

export async function saveCustomExercise(meta: ExerciseMeta) {
  try {
    const existing = await loadCustomExercises();
    const filtered = existing.filter((m) => m.name.toLowerCase() !== meta.name.toLowerCase());
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...filtered, meta]));
  } catch (error) {
    console.warn('Failed to save custom exercise:', error);
    throw error;
  }
}

const BODYWEIGHT_HINTS = ['bodyweight', 'bw', 'no weight', 'unweighted', 'none', 'n/a'];
const TIME_HINTS = ['sec', 'second', 'seconds', 'min', 'minute', 'minutes', 'time', 'hold'];
const BODYWEIGHT_EXERCISE_NAMES = [
  'push-up', 'pushup', 'push up', 'pull-up', 'pullup', 'pull up', 'chin-up', 'chinup', 'chin up',
  'dip', 'plank', 'crunch', 'sit-up', 'situp', 'sit up', 'leg raise', 'leg-raise',
  'bodyweight', 'assisted', 'inverted', 'pike', 'superman', 'bridge',
  'lunge', 'squat', 'step-up', 'step up', 'box jump', 'burpee', 'mountain climber', 'climber',
  'handstand', 'wall sit', 'glute', 'calf raise', 'calf', 'air', 'jumping',
  'tuck', 'hollow', 'v-up', 'flutter', 'bicycle', 'russian twist', 'bear crawl',
  'crab walk', 'inchworm', 'high knee', 'butt kick', 'jumping jack', 'jump rope'
];

export function inferMetaFromSuggestion(ex: WorkoutSuggestion['exercises'][number]): ExerciseMeta {
  const repsStr = ex.reps?.toLowerCase?.() || '';
  const weightStr = ex.weight?.toLowerCase?.() || '';
  const nameStr = ex.name?.toLowerCase?.() || '';
  
  // Check if it uses time-based metrics
  const usesTime = TIME_HINTS.some((hint) => repsStr.includes(hint) || weightStr.includes(hint) || nameStr.includes(hint));
  
  // Check if it's a bodyweight exercise (either from hints or from name)
  const isBodyweightByHints = BODYWEIGHT_HINTS.some((hint) => weightStr.includes(hint));
  const isBodyweightByName = BODYWEIGHT_EXERCISE_NAMES.some((hint) => nameStr.includes(hint));
  
  // If time-based, don't require weight; if bodyweight, don't require weight
  const requiresWeight = usesTime ? false : !(isBodyweightByHints || isBodyweightByName);
  
  console.log('[inferMeta]', ex.name, '| weight:', ex.weight, '| reps:', ex.reps, '| detected:', { usesTime, isBodyweightByHints, isBodyweightByName, requiresWeight });
  
  return {
    name: ex.name,
    usesTime,
    requiresWeight,
  };
}

export async function getExerciseMetadata(name: string): Promise<ExerciseMeta> {
  const builtIn = exercises.find((e) => e.name.toLowerCase() === name.toLowerCase());
  if (builtIn) {
    return {
      name: builtIn.name,
      requiresWeight: builtIn.requiresWeight !== false,
      usesTime: builtIn.usesTime === true,
    };
  }

  try {
    const customs = await getAllCustomExercises();
    const custom = customs.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (custom) {
      return {
        name: custom.name,
        requiresWeight: custom.requiresWeight === 1,
        usesTime: custom.usesTime === 1,
      };
    }
  } catch (error) {
    console.warn('Failed to load custom exercises in getExerciseMetadata:', error);
  }

  // default fallback: weight required, reps-based
  return { name, requiresWeight: true, usesTime: false };
}
