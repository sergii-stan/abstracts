import { Injectable } from '@angular/core';

const PREFIX = 'abstracts:';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  getItem(key: string): string | null {
    return localStorage.getItem(`${PREFIX}${key}`);
  }

  setItem(key: string, value: string): void {
    return localStorage.setItem(`${PREFIX}${key}`, value);
  }

  removeItem(key: string): void {
    return localStorage.removeItem(`${PREFIX}${key}`);
  }
}
