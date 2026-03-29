import { Component, EventEmitter, HostBinding, Input, Output } from '@angular/core';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'ghost'
  | 'toolbar-ghost'
  | 'link'
  | 'article-link'
  | 'swatch';

export type ButtonSize = 'default' | 'small';
export type ButtonType = 'button' | 'submit';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'default';
  @Input() compact = false;
  @Input() disabled = false;
  @Input() type: ButtonType = 'button';
  @Input() swatchColor?: string;
  @Input() active = false;

  @Output() readonly clicked = new EventEmitter<void>();

  private static readonly DISPLAY_BY_VARIANT: Partial<Record<ButtonVariant, string>> = {
    'article-link': 'contents',
    swatch: 'inline-flex',
  };

  private static readonly CLASS_BY_VARIANT: Partial<Record<ButtonVariant, string>> = {
    primary: 'primary',
    secondary: 'secondary',
    danger: 'danger',
    ghost: 'ghost',
    'toolbar-ghost': 'ghost-toolbar',
  };

  @HostBinding('style.display')
  protected get hostDisplay(): string {
    return ButtonComponent.DISPLAY_BY_VARIANT[this.variant] ?? 'inline-block';
  }

  protected get className(): string {
    switch (this.variant) {
      case 'link':
        return 'linkish';

      case 'article-link':
        return 'article-link';

      case 'swatch':
        return this.buildSwatchClassName();

      default:
        return this.buildButtonClassName();
    }
  }

  protected handleClick(): void {
    if (this.disabled) return;
    this.clicked.emit();
  }

  private buildSwatchClassName(): string {
    return this.active ? 'switcher active' : 'switcher';
  }

  private buildButtonClassName(): string {
    const classes = [
      'btn',
      ButtonComponent.CLASS_BY_VARIANT[this.variant],
      this.size === 'small' ? 'small' : '',
      this.compact ? 'compact' : '',
    ];

    return classes.filter(Boolean).join(' ');
  }
}