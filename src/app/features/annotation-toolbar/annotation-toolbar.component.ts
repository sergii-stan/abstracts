import type { HexColor } from '@core/types';

import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ButtonComponent } from '@shared/button/button.component';

type ColorPallet = {
  primal: HexColor[],
  additional: HexColor[],
  custom: HexColor[]
}

const COLORS_PALLET: ColorPallet = {
    primal: [
      "#22c55e",
      "#3b82f6",
      "#a855f7",
      "#ef4444",
      "#f97316",
      "#eab308",
      "#ec4899",
    ] as const,
    additional: [
      "#00FF00",
      "#FFA500",
      "#800080",
      "#00FFFF",
      "#FF00FF",
      "#FFC0CB",
      "#A52A2A",
      "#000000",
      "#FFFFFF",
      "#808080",
      "#D3D3D3",
      "#2F4F4F",
      "#4CAF50",
      "#2196F3",
      "#FF5722",
      "#9C27B0",
      "#607D8B"   
    ] as const,
    custom: []
}


const ADDITONAL_COLORS: HexColor[] = [
  '#22c55e',
  '#3b82f6',
  '#a855f7',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#ec4899',
] as const;

@Component({
  selector: 'app-annotation-toolbar',
  standalone: true,
  imports: [FormsModule, ButtonComponent],
  templateUrl: './annotation-toolbar.component.html',
  styleUrl: './annotation-toolbar.component.scss',
})
export class AnnotationToolbarComponent {
  readonly visible = input(false);
  readonly position = input({ top: 0, left: 0 });

  readonly apply = output<{ color: HexColor; note: string }>();
  readonly cancel = output<void>();

  protected readonly colors = COLORS_PALLET;
  protected selectedColor: HexColor = COLORS_PALLET.primal[0];
  protected note = '';

  protected pick(color: HexColor): void {
    this.selectedColor = color;
  }

  protected submit(): void {
    this.apply.emit({ color: this.selectedColor, note: this.note });
    this.note = '';
  }

  protected dismiss(): void {
    this.note = '';
    this.cancel.emit();
  }
}
