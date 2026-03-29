import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ConfirmDialogService {
  readonly state = signal<{
    message: string;
    resolve: (value: boolean) => void;
  } | null>(null);

  confirm(message: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.state.set({ message, resolve });
    });
  }

  answer(value: boolean): void {
    const s = this.state();
    if (s) {
      s.resolve(value);
      this.state.set(null);
    }
  }
}
