import { getDB } from './index';
import { UserProfile } from '@/types/models';
import * as SQLite from 'expo-sqlite';

export async function getUserProfile(): Promise<UserProfile | null> {
  const db = await getDB();
  const result = await db.getFirstAsync<UserProfile>(
    'SELECT height, weight, goal FROM user_profile WHERE id = ?',
    ['user']
  );
  return result ?? null;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const db = await getDB();
  const { height, weight, goal } = profile;

  // Check if profile exists
  const existingProfile = await getUserProfile();

  if (existingProfile) {
    // Update existing profile
    await db.runAsync(
      'UPDATE user_profile SET height = ?, weight = ?, goal = ? WHERE id = ?',
      [height, weight, goal, 'user']
    );
  } else {
    // Insert new profile
    await db.runAsync(
      'INSERT INTO user_profile (id, height, weight, goal) VALUES (?, ?, ?, ?)',
      ['user', height, weight, goal]
    );
  }
}

export async function deleteUserProfile(): Promise<void> {
  const db = await getDB();
  await db.runAsync('DELETE FROM user_profile WHERE id = ?', ['user']);
}
