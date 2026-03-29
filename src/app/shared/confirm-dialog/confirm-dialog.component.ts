import { Component, inject } from '@angular/core';

import { ConfirmDialogService } from '@core/services/confirm-dialog.service';
import { ButtonComponent } from '@shared/button/button.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
})
export class ConfirmDialogComponent {
  private readonly dialog = inject(ConfirmDialogService);

  readonly state = this.dialog.state;

  confirm(): void {
    this.dialog.answer(true);
  }

  cancel(): void {
    this.dialog.answer(false);
  }
}
