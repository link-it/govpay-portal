/*
 * GovPay - Porta di Accesso al Nodo dei Pagamenti SPC
 * http://www.gov4j.it/govpay
 *
 * Copyright (c) 2014-2026 Link.it srl (http://www.link.it).
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3, as published by
 * the Free Software Foundation.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'pay-title-deco',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <!-- variant 'bar': barra a sinistra; 'line': linea orizzontale sopra -->
    <div [class]="variant === 'bar' ? 'flex flex-col items-stretch mb-12' : 'mb-12'">
      <div
        [class]="variant === 'bar' ? 'h-0.5 mb-4 self-stretch rounded-l shrink-0' : 'w-full h-0.5 mb-4 rounded'"
        [style.background-color]="decoColor"
      ></div>
      <!-- Titolo della pagina (h1) o di una sua sezione (h2): stesso aspetto -->
      @switch (level) {
        @case (1) {
          <h1 class="text-2xl font-normal text-gray-900"><ng-container [ngTemplateOutlet]="testo" /></h1>
        }
        @case (2) {
          <h2 class="text-2xl font-normal text-gray-900"><ng-container [ngTemplateOutlet]="testo" /></h2>
        }
        @default {
          <div class="text-2xl font-normal text-gray-900"><ng-container [ngTemplateOutlet]="testo" /></div>
        }
      }
    </div>

    <ng-template #testo>
      @if (text) {
        {{ text }}
      } @else {
        <ng-content></ng-content>
      }
    </ng-template>
  `
})
export class TitleDecoComponent {
  @Input() variant: 'bar' | 'line' = 'bar';
  @Input() decoColor: string = 'var(--theme-title-deco-bg, #bbdefb)';
  @Input() text: string = '';
  /** Livello del titolo: 1 per il titolo della pagina, 2 per una sezione, null per nessun titolo. */
  @Input() level: 1 | 2 | null = 1;
}
