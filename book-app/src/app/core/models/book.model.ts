export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationDate: string; // ISO date string yyyy-MM-dd
}

export type BookPayload = Omit<Book, 'id'>;
