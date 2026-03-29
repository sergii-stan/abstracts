import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router} from '@angular/router';

import { ArticleDepositoryService } from '@core/services/article-depository.service';
import { ConfirmDialogService } from '@core/services/confirm-dialog.service';
import { ButtonComponent } from '@shared/button/button.component';

@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [DatePipe, ButtonComponent],
  templateUrl: './article-list.component.html',
  styleUrl: './article-list.component.scss',
})
export class ArticleListComponent {
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmDialogService);
  protected readonly depo = inject(ArticleDepositoryService);

  protected readonly sortedArticles = computed(() =>
    [...this.depo.articles()].sort((a, b) => b.updatedAt - a.updatedAt),
  );

  protected createArticle(): void {
    const createdArticle = this.depo.createArticle('Новая статья', 'Текст можно редактировать');
    this.router.navigate(['/view', createdArticle.id]);
  }

  protected openArticle(id: string): void {
    this.router.navigate(['/view', id]);
  }

  protected async deleteArticle(id: string, title: string): Promise<void> {
    const ok = await this.confirm.confirm(`Удалить “${title}”?`);
    if (ok) {
      this.depo.deleteArticle(id);
    }
  }
}
