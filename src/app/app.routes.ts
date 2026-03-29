import { Routes } from '@angular/router';

import { ArticleListComponent } from './features/article-list/article-list.component';
import { ArticleViewerComponent } from './features/article-viewer/article-viewer.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: ArticleListComponent },
  { path: 'view/:id', component: ArticleViewerComponent },
  { path: '**', redirectTo: '' },
];
