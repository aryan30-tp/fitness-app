import dayjs from 'dayjs';
import * as Crypto from 'expo-crypto';

import { DbChatMessage, DbChatSession } from '@/types/db';
import { ChatSession, ChatMessage, BotResponseContent } from '@/types/models';

import { getDB } from './index';


const parseChatSession = (dbChatSession: DbChatSession): ChatSession => {
  return {
    id: dbChatSession.id,
    title: dbChatSession.title,
    createdAt: dbChatSession.created_at,
  };
};

const parseChatMessage = (dbChatMessage: DbChatMessage): ChatMessage => {
  let botResponseContent: BotResponseContent | { response: string } | undefined;
  if (dbChatMessage.bot_response_content) {
    try {
      botResponseContent = JSON.parse(dbChatMessage.bot_response_content);
    } catch (e) {
      console.error("Failed to parse bot_response_content:", e);
    }
  }
  return {
    id: dbChatMessage.id,
    chatSessionId: dbChatMessage.chat_session_id,
    type: dbChatMessage.type as 'user' | 'bot',
    text: dbChatMessage.text,
    timestamp: dbChatMessage.timestamp,
    botResponseContent: botResponseContent, // Include parsed content
  };
};

export async function createChatSession(title: string): Promise<ChatSession> {
  const db = await getDB();
  const newSession: ChatSession = {
    id: Crypto.randomUUID(),
    title,
    createdAt: dayjs().toISOString(),
  };

  await db.runAsync(
    'INSERT INTO chat_sessions (id, title, created_at) VALUES (?, ?, ?)',
    newSession.id,
    newSession.title,
    newSession.createdAt
  );

  return newSession;
}

export async function saveChatMessage(
  sessionId: string,
  type: 'user' | 'bot',
  text: string,
  botResponseContent?: BotResponseContent | { response: string } // New parameter
): Promise<ChatMessage> {
  const db = await getDB();
  const newMessage: ChatMessage = {
    id: Crypto.randomUUID(),
    chatSessionId: sessionId,
    type,
    text,
    timestamp: dayjs().toISOString(),
    botResponseContent: botResponseContent, // Assign new parameter
  };

  const serializedContent = botResponseContent ? JSON.stringify(botResponseContent) : null;

  await db.runAsync(
    'INSERT INTO chat_messages (id, chat_session_id, type, text, timestamp, bot_response_content) VALUES (?, ?, ?, ?, ?, ?)',
    newMessage.id,
    newMessage.chatSessionId,
    newMessage.type,
    newMessage.text,
    newMessage.timestamp,
    serializedContent // Pass serialized content
  );

  return newMessage;
}

export async function getChatMessages(sessionId: string): Promise<ChatMessage[]> {
  const db = await getDB();
  const messages = await db.getAllAsync<DbChatMessage>(
    'SELECT * FROM chat_messages WHERE chat_session_id = ? ORDER BY timestamp ASC',
    sessionId
  );
  return messages.map(parseChatMessage);
}

export async function getAllChatSessions(): Promise<ChatSession[]> {
  const db = await getDB();
  const sessions = await db.getAllAsync<DbChatSession>(
    'SELECT * FROM chat_sessions ORDER BY created_at DESC'
  );
  return sessions.map(parseChatSession);
}

export async function deleteChatSession(sessionId: string): Promise<void> {
  const db = await getDB();
  await db.runAsync('DELETE FROM chat_sessions WHERE id = ?', sessionId);
  // Due to ON DELETE CASCADE, messages associated with this session will also be deleted.
}

export async function deleteAllChatHistory(): Promise<void> {
  const db = await getDB();
  await db.runAsync('DELETE FROM chat_sessions');
  // ON DELETE CASCADE will handle chat_messages
}
