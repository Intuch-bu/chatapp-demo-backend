import Database from "better-sqlite3";

const db = new Database("data/app.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS conversation_participants (
    conversation_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,

    PRIMARY KEY (conversation_id, user_id),

    FOREIGN KEY (conversation_id) REFERENCES conversations(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

export type User = {
  id: number;
  name: string;
  role: string;
};

export function findUserById(id: number) {
  return db
    .prepare(
      `
      SELECT id, name, role
      FROM users
      WHERE id = ?
    `,
    )
    .get(id) as User | undefined;
}

export function isConversationParticipant(
  conversationId: number,
  userId: number,
) {
  const participant = db
    .prepare(
      `
      SELECT 1
      FROM conversation_participants
      WHERE conversation_id = ?
        AND user_id = ?
    `,
    )
    .get(conversationId, userId);

  return Boolean(participant);
}

export default db;
