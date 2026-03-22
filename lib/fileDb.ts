import fs from 'fs/promises';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');

export const getFilePath = (collection: string) =>
  path.join(dataDir, `${collection}.json`);

export const readData = async <T>(collection: string): Promise<T[]> => {
  try {
    const filePath = getFilePath(collection);
    const json = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(json || '[]');
  } catch {
    return [];
  }
};

export const writeData = async <T>(collection: string, data: T[]) => {
  await fs.mkdir(dataDir, { recursive: true });

  const filePath = getFilePath(collection);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
};