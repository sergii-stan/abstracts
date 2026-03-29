export type ArticleId = string;

export interface Article {
  id: ArticleId;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}
