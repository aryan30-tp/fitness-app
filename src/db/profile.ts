import { getDB } from './index';
import { UserProfile } from '@/types/models';
import * as SQLite from 'expo-sqlite';

export async function getUserProfile(): Promise<UserProfile | null> {
  const db = await getDB();
  const result = await db.getFirstAsync<{
    height: number;
    weight: number;
    goal: 'cutting' | 'bulking';
    last_weight_height_update?: number;
  }>(
    'SELECT height, weight, goal, last_weight_height_update FROM user_profile WHERE id = ?',
    ['user']
  );
  
  if (!result) return null;
  
  return {
    height: result.height,
    weight: result.weight,
    goal: result.goal,
    lastWeightHeightUpdate: result.last_weight_height_update,
  };
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const db = await getDB();
  const { height, weight, goal, lastWeightHeightUpdate } = profile;

  // Check if profile exists
  const existingProfile = await getUserProfile();

  if (existingProfile) {
    // Update existing profile
    await db.runAsync(
      'UPDATE user_profile SET height = ?, weight = ?, goal = ?, last_weight_height_update = ? WHERE id = ?',
      [height, weight, goal, lastWeightHeightUpdate ?? null, 'user']
    );
  } else {
    // Insert new profile
    await db.runAsync(
      'INSERT INTO user_profile (id, height, weight, goal, last_weight_height_update) VALUES (?, ?, ?, ?, ?)',
      ['user', height, weight, goal, lastWeightHeightUpdate ?? null]
    );
  }
}

export async function deleteUserProfile(): Promise<void> {
  const db = await getDB();
  await db.runAsync('DELETE FROM user_profile WHERE id = ?', ['user']);
}
