import { type SQLiteDatabase } from 'expo-sqlite';
 
export type Desenvolvimento = {
    id: number;
    nome: string;
    usuario: string;
    senha: string;
    observacao: string | null;
};
 
// Chamada pelo SQLiteProvider (onInit). Cria/atualiza a estrutura do banco.
export async function migrateDb(db: SQLiteDatabase) {
  const DATABASE_VERSION = 1;
 
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = row?.user_version ?? 0;
 
  if (currentVersion >= DATABASE_VERSION) return;
 
  if (currentVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';
      CREATE TABLE senhasapp (
        id         INTEGER    PRIMARY KEY,
        nome       TEXT (80)  NOT NULL,
        usuario    TEXT (200) NOT NULL,
        senha      TEXT (300) NOT NULL,
        datainsert TEXT (20)  NOT NULL
                            DEFAULT (strftime('%d/%m/%Y %H:%M', 'now', 'localtime') ),
        observacao TEXT (400) 
      );
    `);
    currentVersion = 1;
  }
 
  // Próximas migrações:
  // if (currentVersion === 1) { ... currentVersion = 2; }
 
  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
 
// ---------- Repositório (CRUD) ----------
 
export function listar(db: SQLiteDatabase) {
  return db.getAllAsync<Desenvolvimento>(
    'SELECT * FROM senhasapp ORDER BY id DESC'
  );
}
 
export function buscarPorId(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Desenvolvimento>(
    'SELECT * FROM senhasapp WHERE id = ?',
    id
  );
}
 
export async function inserir(
  db: SQLiteDatabase,
  d: Omit<Desenvolvimento, 'id'>
) {
  const r = await db.runAsync(
    'INSERT INTO senhasapp (nome, usuario, senha, observacao) VALUES (?, ?, ?, ?)',
    d.nome,
    d.usuario,
    d.senha,
    d.observacao
  );
  return r.lastInsertRowId;
}
 
export function atualizar(db: SQLiteDatabase, d: Desenvolvimento) {

    return db.runAsync(
        "UPDATE senhasapp SET nome = ?, usuario = ?, senha = ?, observacao = ?, datainsert = strftime('%d/%m/%Y %H:%M', 'now', 'localtime') WHERE id = ?",
        d.nome,
        d.usuario,
        d.senha,
        d.observacao,
        d.id
    );
}
 
export function excluir(db: SQLiteDatabase, id: number) {
  return db.runAsync('DELETE FROM senhasapp WHERE id = ?', id);
}
 