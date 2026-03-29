import { Injectable, signal } from '@angular/core';

import type { Annotation } from '../models/annotation.model';
import type { Article, ArticleId } from '../models/article.model';
import { rangesOverlap } from '../utils/annotation-render.utils';
import { StorageService } from './storage.service';

const ARTICLES_STORAGE_KEY = 'articles';
const ANNOTATIONS_STORAGE_KEY = 'annotations';
const UNTITLED_ARTICLE_TITLE = 'Без заголовка';

function generateId(): string {
  return crypto.randomUUID();
}

@Injectable({
  providedIn: 'root',
})
export class ArticleDepositoryService {
  private readonly articleState = signal<Article[]>([]);
  private readonly annotationState = signal<Annotation[]>([]);

  readonly articles = this.articleState.asReadonly();
  readonly annotations = this.annotationState.asReadonly();

  constructor(private readonly storageService: StorageService) {
    this.loadStateFromStorage();
  }

  articleById(articleId: ArticleId): Article | undefined {
    return this.articleState().find((article) => article.id === articleId);
  }

  annotationsForArticle(articleId: ArticleId): Annotation[] {
    return this.annotationState().filter(
      (annotation) => annotation.articleId === articleId,
    );
  }

  createArticle(title: string, body: string): Article {
    const timestamp = Date.now();

    const article: Article = {
      id: generateId(),
      title: title.trim() || UNTITLED_ARTICLE_TITLE,
      body,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.articleState.update((articles) => [...articles, article]);
    this.persistArticles();

    return article;
  }

  updateArticle(articleId: ArticleId, title: string, body: string): void {
    const timestamp = Date.now();

    this.articleState.update((articles) =>
      articles.map((article) =>
        article.id === articleId
          ? {
              ...article,
              title: title.trim() || UNTITLED_ARTICLE_TITLE,
              body,
              updatedAt: timestamp,
            }
          : article,
      ),
    );

    this.reconcileAnnotationsAfterBodyChange(articleId, body);
    this.persistArticles();
    this.persistAnnotations();
  }

  deleteArticle(articleId: ArticleId): void {
    this.articleState.update((articles) =>
      articles.filter((article) => article.id !== articleId),
    );

    this.annotationState.update((annotations) =>
      annotations.filter((annotation) => annotation.articleId !== articleId),
    );

    this.persistArticles();
    this.persistAnnotations();
  }

  addAnnotation(
    articleId: ArticleId,
    startIndex: number,
    endIndex: number,
    color: string,
    comment: string,
    selectedText: string,
  ): Annotation | null {
    const article = this.articleById(articleId);

    if (!article) {
      return null;
    }

    const normalizedStartIndex = Math.max(0, Math.min(startIndex, endIndex));
    const normalizedEndIndex = Math.min(
      article.body.length,
      Math.max(startIndex, endIndex),
    );

    if (normalizedEndIndex <= normalizedStartIndex) {
      return null;
    }

    const existingAnnotations = this.annotationsForArticle(articleId);

    const overlapsExistingAnnotation = existingAnnotations.some((annotation) =>
      rangesOverlap(
        annotation.startIndex,
        annotation.endIndex,
        normalizedStartIndex,
        normalizedEndIndex,
      ),
    );

    if (overlapsExistingAnnotation) {
      return null;
    }

    const annotation: Annotation = {
      id: generateId(),
      articleId,
      startIndex: normalizedStartIndex,
      endIndex: normalizedEndIndex,
      color,
      comment: comment.trim(),
      selectedText,
    };

    this.annotationState.update((annotations) => [...annotations, annotation]);
    this.persistAnnotations();

    return annotation;
  }

  deleteAnnotation(annotationId: string): void {
    this.annotationState.update((annotations) =>
      annotations.filter((annotation) => annotation.id !== annotationId),
    );

    this.persistAnnotations();
  }

  private reconcileAnnotationsAfterBodyChange(
    articleId: ArticleId,
    updatedBody: string,
  ): void {
    const articleAnnotations = this.annotationState().filter(
      (annotation) => annotation.articleId === articleId,
    );

    const reconciledAnnotations: Annotation[] = [];

    for (const annotation of articleAnnotations) {
      const selectedTextStartIndex = updatedBody.indexOf(annotation.selectedText);

      if (selectedTextStartIndex === -1) {
        continue;
      }

      reconciledAnnotations.push({
        ...annotation,
        startIndex: selectedTextStartIndex,
        endIndex: selectedTextStartIndex + annotation.selectedText.length,
      });
    }

    this.annotationState.update((allAnnotations) => [
      ...allAnnotations.filter((annotation) => annotation.articleId !== articleId),
      ...reconciledAnnotations,
    ]);
  }

  private loadStateFromStorage(): void {
    const rawArticles = this.storageService.getItem(ARTICLES_STORAGE_KEY);
    const rawAnnotations = this.storageService.getItem(ANNOTATIONS_STORAGE_KEY);

    try {
      if (rawArticles) {
        const parsedArticles = JSON.parse(rawArticles) as Article[];
        const articles = Array.isArray(parsedArticles) ? parsedArticles : [];
        const fallbackTimestamp = Date.now();

        this.articleState.set(
          articles.map((article) => ({
            ...article,
            createdAt: article.createdAt ?? fallbackTimestamp,
            updatedAt: article.updatedAt ?? fallbackTimestamp,
          })),
        );
      }
    } catch {
      this.articleState.set([]);
    }

    try {
      if (rawAnnotations) {
        const parsedAnnotations = JSON.parse(rawAnnotations) as Annotation[];
        const annotations = Array.isArray(parsedAnnotations) ? parsedAnnotations : [];

        this.annotationState.set(
          annotations
            .filter(
              (annotation) =>
                annotation &&
                typeof annotation.id === 'string' &&
                typeof annotation.articleId === 'string' &&
                typeof annotation.startIndex === 'number' &&
                typeof annotation.endIndex === 'number' &&
                typeof annotation.selectedText === 'string' &&
                typeof annotation.color === 'string',
            )
            .map((annotation) => ({
              ...annotation,
              comment:
                typeof annotation.comment === 'string' ? annotation.comment : '',
            })),
        );
      }
    } catch {
      this.annotationState.set([]);
    }
  }

  private persistArticles(): void {
    this.storageService.setItem(
      ARTICLES_STORAGE_KEY,
      JSON.stringify(this.articleState()),
    );
  }

  private persistAnnotations(): void {
    this.storageService.setItem(
      ANNOTATIONS_STORAGE_KEY,
      JSON.stringify(this.annotationState()),
    );
  }
}