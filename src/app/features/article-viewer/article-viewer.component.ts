import {
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';

import { ArticleDepositoryService } from '@core/services/article-depository.service';
import {
  buildAnnotatedSegments,
  rangesOverlap,
} from '@core/utils/annotation-render.utils';
import { rangeToTextOffsets } from '@core/utils/range.utils';
import { ButtonComponent } from '@shared/button/button.component';
import { TooltipDirective } from './directives/tooltip.directive';
import { AnnotationToolbarComponent } from '../annotation-toolbar/annotation-toolbar.component';

type TextRangeOffsets = {
  start: number;
  end: number;
};

type ToolbarPosition = {
  top: number;
  left: number;
};

type ArticleFormModel = {
  title: string;
  body: string;
};

@Component({
  selector: 'app-article-viewer',
  standalone: true,
  imports: [
    FormsModule,
    TooltipDirective,
    AnnotationToolbarComponent,
    ButtonComponent,
  ],
  templateUrl: './article-viewer.component.html',
  styleUrl: './article-viewer.component.scss',
})
export class ArticleViewerComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly depo = inject(ArticleDepositoryService);

  protected readonly contentHost =
    viewChild<ElementRef<HTMLElement>>('contentHost');

  protected readonly articleId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' },
  );

  protected readonly article = computed(() => {
    const id = this.articleId();
    return id ? this.depo.articleById(id) : undefined;
  });

  protected isActive = false;

  protected readonly annotations = computed(() => {
    const id = this.articleId();

    return id
      ? this.depo
          .annotations()
          .filter((annotation) => annotation.articleId === id)
      : [];
  });

  protected articleForm: ArticleFormModel = {
    title: '',
    body: '',
  };

  protected readonly segments = computed(() => {
    return buildAnnotatedSegments(this.articleForm.body, this.annotations());
  });

  protected toolbarVisible = false;
  protected toolbarPosition: ToolbarPosition = { top: 0, left: 0 };

  private pendingRange: TextRangeOffsets | null = null;
  private loadedArticleId = '';

  constructor() {
    const currentArticle = this.article();

    if (currentArticle && this.loadedArticleId !== currentArticle.id) {
      this.syncFormWithArticle(currentArticle.id, currentArticle.title, currentArticle.body);
    }
  }

  protected readonly bodyInput =
    viewChild<ElementRef<HTMLInputElement>>('bodyInput');

  protected onMouseUp(): void {
    const host = this.contentHost()?.nativeElement;
    if (!host) {
      return;
    }

    const selection = window.getSelection();

    if (!this.hasValidSelection(selection)) {
      this.clearPendingSelection();

      this.bodyInput()?.nativeElement.focus();
      return;
    }

    const range = selection.getRangeAt(0);
    const offsets = rangeToTextOffsets(host, range);

    if (!this.isValidOffsets(offsets)) {
      this.hideToolbar();
      return;
    }

    if (this.hasAnnotationOverlap(offsets)) {
      this.clearPendingSelection();
      return;
    }

    this.pendingRange = offsets;
    this.showToolbarAtRange(range);
  }

  protected onTitleChange(): void {
    this.saveArticle();
  }

  protected onBodyChange(): void {
    this.saveArticle();
  }

  protected onApplyAnnotation(event: { color: string; note: string }): void {
    const articleId = this.articleId();
    const pendingRange = this.pendingRange;

    if (!articleId || !pendingRange) {
      return;
    }

    const highlightedText = this.articleForm.body.slice(
      pendingRange.start,
      pendingRange.end,
    );

    const isAdded = this.depo.addAnnotation(
      articleId,
      pendingRange.start,
      pendingRange.end,
      event.color,
      event.note,
      highlightedText,
    );

    this.clearPendingSelection();

    if (!isAdded) {
      alert('Ошибка');
    }
  }

  protected onToolbarCancel(): void {
    this.clearPendingSelection();
  }

  protected removeAnnotation(annotationId: string): void {
    this.depo.deleteAnnotation(annotationId);
  }

  protected goBack(): void {
    this.router.navigate(['/']);
  }

  protected syncViewModel(): void {
    const currentArticle = this.article();
    if (!currentArticle) {
      return;
    }

    if (this.loadedArticleId === currentArticle.id) {
      return;
    }

    this.syncFormWithArticle(
      currentArticle.id,
      currentArticle.title,
      currentArticle.body,
    );
  }

  private syncFormWithArticle(
    articleId: string,
    title: string,
    body: string,
  ): void {
    this.loadedArticleId = articleId;
    this.articleForm = {
      title,
      body,
    };
  }

  private saveArticle(): void {
    const articleId = this.articleId();
    if (!articleId) {
      return;
    }

    this.depo.updateArticle(
      articleId,
      this.articleForm.title,
      this.articleForm.body,
    );
  }

  private hasValidSelection(
    selection: Selection | null,
  ): selection is Selection {
    return !!selection && selection.rangeCount > 0 && !selection.isCollapsed;
  }

  private isValidOffsets(
    offsets: TextRangeOffsets | null,
  ): offsets is TextRangeOffsets {
    return !!offsets && offsets.end > offsets.start;
  }

  private hasAnnotationOverlap(offsets: TextRangeOffsets): boolean {
    const articleId = this.articleId();
    if (!articleId) {
      return false;
    }

    return this.depo.annotationsForArticle(articleId).some((annotation) =>
      rangesOverlap(
        annotation.startIndex,
        annotation.endIndex,
        offsets.start,
        offsets.end,
      ),
    );
  }

  private showToolbarAtRange(range: Range): void {
    const rect = range.getBoundingClientRect();

    this.toolbarPosition = {
      top: rect.bottom + 8,
      left: rect.left,
    };

    this.toolbarVisible = true;
  }

  private hideToolbar(): void {
    this.toolbarVisible = false;
  }

  private clearPendingSelection(): void {
    this.hideToolbar();
    this.pendingRange = null;
    window.getSelection()?.removeAllRanges();
  }
}