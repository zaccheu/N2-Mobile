import * as SQLite from 'expo-sqlite';

export interface Aluno {
  id: number;
  ra: string;
  nome: string;
}

export interface Trabalho {
  id: number;
  nome: string;
  dataEntrega: string;
  estimativa: number;
  situacao: string;
}

export interface TrabalhoAluno {
  id: number;
  trabalhoId: number;
  alunoId: number;
}

export interface Atividade {
  id?: number;
  trabalhoId?: number;
  descricao: string;
  alunoId: number | null;
  alunoNome?: string;
  situacao: string;
  estimativa: number;
}

export interface AtividadeResumo extends Atividade {
  horasConcluidas: number;
  horasRestantes: number;
  percentual: number;
}

export async function initDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    await db.execAsync('PRAGMA foreign_keys = ON;');

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Alunos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ra TEXT NOT NULL,
        nome TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS Trabalhos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        dataEntrega TEXT NOT NULL,
        estimativa REAL DEFAULT 0,
        situacao TEXT NOT NULL DEFAULT 'Pendente'
      );

      CREATE TABLE IF NOT EXISTS TrabalhoAlunos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trabalhoId INTEGER NOT NULL,
        alunoId INTEGER NOT NULL,
        FOREIGN KEY (trabalhoId) REFERENCES Trabalhos(id) ON DELETE CASCADE,
        FOREIGN KEY (alunoId) REFERENCES Alunos(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS Atividades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trabalhoId INTEGER NOT NULL,
        descricao TEXT NOT NULL,
        alunoId INTEGER,
        situacao TEXT NOT NULL DEFAULT 'Pendente',
        estimativa REAL DEFAULT 0,
        FOREIGN KEY (trabalhoId) REFERENCES Trabalhos(id) ON DELETE CASCADE,
        FOREIGN KEY (alunoId) REFERENCES Alunos(id) ON DELETE SET NULL
      );
    `);
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

// Alunos CRUD
export async function getAlunos(db: SQLite.SQLiteDatabase): Promise<Aluno[]> {
  try {
    const result = await db.getAllAsync('SELECT * FROM Alunos ORDER BY nome');
    return (result ?? []) as Aluno[];
  } catch (error) {
    console.error('Error fetching alunos:', error);
    return [];
  }
}

export async function createAluno(db: SQLite.SQLiteDatabase, ra: string, nome: string): Promise<number> {
  try {
    const result = await db.runAsync('INSERT INTO Alunos (ra, nome) VALUES (?, ?)', [ra, nome]);
    return result?.lastInsertRowId ?? 0;
  } catch (error) {
    console.error('Error creating aluno:', error);
    throw error;
  }
}

export async function updateAluno(db: SQLite.SQLiteDatabase, id: number, ra: string, nome: string): Promise<void> {
  try {
    await db.runAsync('UPDATE Alunos SET ra = ?, nome = ? WHERE id = ?', [ra, nome, id]);
  } catch (error) {
    console.error('Error updating aluno:', error);
    throw error;
  }
}

export async function deleteAluno(db: SQLite.SQLiteDatabase, id: number): Promise<void> {
  try {
    await db.runAsync('DELETE FROM Alunos WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting aluno:', error);
    throw error;
  }
}

// Trabalhos CRUD
export async function getTrabalhos(db: SQLite.SQLiteDatabase): Promise<Trabalho[]> {
  try {
    const result = await db.getAllAsync('SELECT * FROM Trabalhos ORDER BY dataEntrega');
    return (result ?? []) as Trabalho[];
  } catch (error) {
    console.error('Error fetching trabalhos:', error);
    return [];
  }
}

export async function getTrabalhoById(db: SQLite.SQLiteDatabase, id: number): Promise<Trabalho | null> {
  try {
    const result = await db.getFirstAsync('SELECT * FROM Trabalhos WHERE id = ?', [id]);
    return (result as Trabalho) ?? null;
  } catch (error) {
    console.error('Error fetching trabalho by id:', error);
    return null;
  }
}

export async function createTrabalho(
  db: SQLite.SQLiteDatabase,
  nome: string,
  dataEntrega: string,
  situacao: string,
  alunoIds: number[],
  atividades: Atividade[]
): Promise<number> {
  try {
    const estimativa = atividades.reduce((sum, a) => sum + (a?.estimativa ?? 0), 0);

    await db.execAsync('BEGIN TRANSACTION;');

    const trabalhoResult = await db.runAsync(
      'INSERT INTO Trabalhos (nome, dataEntrega, estimativa, situacao) VALUES (?, ?, ?, ?)',
      [nome, dataEntrega, estimativa, situacao]
    );
    const trabalhoId = trabalhoResult?.lastInsertRowId ?? 0;

    for (const alunoId of alunoIds ?? []) {
      await db.runAsync('INSERT INTO TrabalhoAlunos (trabalhoId, alunoId) VALUES (?, ?)', [trabalhoId, alunoId]);
    }

    for (const atividade of atividades ?? []) {
      await db.runAsync(
        'INSERT INTO Atividades (trabalhoId, descricao, alunoId, situacao, estimativa) VALUES (?, ?, ?, ?, ?)',
        [trabalhoId, atividade?.descricao ?? '', atividade?.alunoId, atividade?.situacao ?? 'Pendente', atividade?.estimativa ?? 0]
      );
    }

    await db.execAsync('COMMIT;');
    return trabalhoId;
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    console.error('Error creating trabalho:', error);
    throw error;
  }
}

export async function updateTrabalho(
  db: SQLite.SQLiteDatabase,
  id: number,
  nome: string,
  dataEntrega: string,
  situacao: string,
  alunoIds: number[],
  atividades: Atividade[]
): Promise<void> {
  try {
    const estimativa = atividades.reduce((sum, a) => sum + (a?.estimativa ?? 0), 0);

    await db.execAsync('BEGIN TRANSACTION;');

    await db.runAsync(
      'UPDATE Trabalhos SET nome = ?, dataEntrega = ?, estimativa = ?, situacao = ? WHERE id = ?',
      [nome, dataEntrega, estimativa, situacao, id]
    );

    await db.runAsync('DELETE FROM TrabalhoAlunos WHERE trabalhoId = ?', [id]);
    for (const alunoId of alunoIds ?? []) {
      await db.runAsync('INSERT INTO TrabalhoAlunos (trabalhoId, alunoId) VALUES (?, ?)', [id, alunoId]);
    }

    await db.runAsync('DELETE FROM Atividades WHERE trabalhoId = ?', [id]);
    for (const atividade of atividades ?? []) {
      await db.runAsync(
        'INSERT INTO Atividades (trabalhoId, descricao, alunoId, situacao, estimativa) VALUES (?, ?, ?, ?, ?)',
        [id, atividade?.descricao ?? '', atividade?.alunoId, atividade?.situacao ?? 'Pendente', atividade?.estimativa ?? 0]
      );
    }

    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    console.error('Error updating trabalho:', error);
    throw error;
  }
}

export async function deleteTrabalho(db: SQLite.SQLiteDatabase, id: number): Promise<void> {
  try {
    await db.runAsync('DELETE FROM Trabalhos WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting trabalho:', error);
    throw error;
  }
}

// TrabalhoAlunos
export async function getAlunosByTrabalho(db: SQLite.SQLiteDatabase, trabalhoId: number): Promise<Aluno[]> {
  try {
    const result = await db.getAllAsync(
      'SELECT Alunos.* FROM Alunos INNER JOIN TrabalhoAlunos ON Alunos.id = TrabalhoAlunos.alunoId WHERE TrabalhoAlunos.trabalhoId = ?',
      [trabalhoId]
    );
    return (result ?? []) as Aluno[];
  } catch (error) {
    console.error('Error fetching alunos by trabalho:', error);
    return [];
  }
}

// Atividades
export async function getAtividadesByTrabalho(db: SQLite.SQLiteDatabase, trabalhoId: number): Promise<Atividade[]> {
  try {
    const result = await db.getAllAsync(
      `SELECT Atividades.*, Alunos.nome as alunoNome 
       FROM Atividades 
       LEFT JOIN Alunos ON Atividades.alunoId = Alunos.id 
       WHERE Atividades.trabalhoId = ?`,
      [trabalhoId]
    );
    return (result ?? []) as Atividade[];
  } catch (error) {
    console.error('Error fetching atividades by trabalho:', error);
    return [];
  }
}

export async function getAtividadesComResumo(
  db: SQLite.SQLiteDatabase,
  trabalhoId: number
): Promise<AtividadeResumo[]> {
  try {
    const atividades = await getAtividadesByTrabalho(db, trabalhoId);
    const totalHoras = atividades.reduce((sum, a) => sum + (a?.estimativa ?? 0), 0);

    return atividades.map((a) => {
      const isConcluida = a?.situacao === 'Concluída';
      const horasConcluidas = isConcluida ? (a?.estimativa ?? 0) : 0;
      const horasRestantes = isConcluida ? 0 : (a?.estimativa ?? 0);
      const percentual = isConcluida ? 100 : 0;

      return {
        ...a,
        horasConcluidas,
        horasRestantes,
        percentual,
      };
    });
  } catch (error) {
    console.error('Error fetching atividades com resumo:', error);
    return [];
  }
}

export async function updateAtividadeStatus(
  db: SQLite.SQLiteDatabase,
  id: number,
  novaSituacao: string
): Promise<void> {
  try {
    await db.runAsync(
      'UPDATE Atividades SET situacao = ? WHERE id = ?',
      [novaSituacao, id]
    );
  } catch (error) {
    console.error('Error updating atividade status:', error);
    throw error;
  }
}