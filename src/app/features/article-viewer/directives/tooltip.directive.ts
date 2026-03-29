import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Directive({
  selector: '[appTooltip]',
  standalone: true,
})
export class TooltipDirective {
  readonly appTooltip = input<string>('');

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly doc = inject(DOCUMENT);
  private tip: HTMLDivElement | null = null;

  @HostListener('mouseenter')
  onEnter(): void {
    const text = this.appTooltip();
    if (!text) {
      return;
    }
    this.tip = this.doc.createElement('div');
    this.tip.className = 'app-tooltip-floating';
    this.tip.setAttribute('role', 'tooltip');
    this.tip.textContent = text;
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.tip.style.position = 'fixed';
    this.tip.style.left = `${rect.left}px`;
    this.tip.style.top = `${rect.bottom + 4}px`;
    this.tip.style.zIndex = '100';
    this.doc.body.appendChild(this.tip);
  }

  @HostListener('mouseleave')
  onLeave(): void {
    this.tip?.remove();
    this.tip = null;
  }
}
