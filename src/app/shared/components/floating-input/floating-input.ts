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

import { Component, Input, Output, EventEmitter, forwardRef, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { NgIcon } from '@ng-icons/core';

@Component({
  selector: 'app-floating-input',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIcon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FloatingInputComponent),
      multi: true
    }
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="group/floating relative mb-4">
      <!-- Floating label - Material style.
           Sta prima dell'input nel DOM (WCAG 3.3.2): la posizione si regola con :has() sul
           contenitore (gruppo "floating") invece che con peer-*, che vale solo per i fratelli
           successivi. A riposo l'etichetta è in alto; scende al posto del testo solo quando il
           campo è vuoto (placeholder visibile) e non ha il fuoco. -->
      <label
        [for]="inputId"
        class="absolute left-0 top-0 text-xs transition-all duration-200 pointer-events-none
              group-has-[input:placeholder-shown:not(:focus)]/floating:top-5
              group-has-[input:placeholder-shown:not(:focus)]/floating:text-base"
        [class.text-gray-600]="!hasError && !isFocused()"
        [class.text-primary-500]="!hasError && isFocused()"
        [class.text-red-500]="hasError"
      >
        {{ label }}
        @if (required) {
          <span class="text-red-500 ml-0.5">*</span>
        }
      </label>

      <!-- Input field - Material style with bottom border only -->
      <input
        [type]="currentType()"
        [id]="inputId"
        [name]="name"
        [disabled]="disabled"
        [readonly]="readonly"
        [attr.maxlength]="maxlength"
        [attr.inputmode]="inputmode"
        [attr.pattern]="pattern"
        [attr.autocomplete]="autocomplete"
        class="w-full px-0 pt-5 pb-2 bg-transparent border-0 border-b-2 transition-colors
              focus:outline-none focus:ring-0
              placeholder-transparent"
        [class.border-gray-300]="!hasError"
        [class.focus:border-primary-500]="!hasError"
        [class.border-red-500]="hasError"
        [class.focus:border-red-500]="hasError"
        [class.opacity-50]="disabled"
        [class.cursor-not-allowed]="disabled"
        [placeholder]="label"
        [(ngModel)]="value"
        (ngModelChange)="onValueChange($event)"
        (blur)="onBlur()"
        (focus)="onFocus()"
      />

      <!-- Password toggle -->
      @if (type === 'password') {
        <button
          type="button"
          class="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
          (click)="togglePasswordVisibility()"
          [attr.aria-label]="passwordToggleLabel"
          tabindex="-1"
        >
          <ng-icon [name]="showPassword() ? 'bootstrapEyeSlash' : 'bootstrapEye'" class="text-lg"></ng-icon>
        </button>
      }

      <!-- Action button (optional) -->
      @if (actionIcon && type !== 'password') {
        <button
          type="button"
          class="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-primary-500 transition-colors flex items-center justify-center"
          (click)="onActionClick()"
          [title]="actionTitle"
          [attr.aria-label]="actionTitle || null"
          tabindex="-1"
        >
          <ng-icon [name]="actionIcon" class="text-xl"></ng-icon>
        </button>
      }

      <!-- Icon suffix (optional, no action) -->
      @if (iconSuffix && !actionIcon && type !== 'password') {
        <div class="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400">
          <ng-icon [name]="iconSuffix" class="text-lg"></ng-icon>
        </div>
      }

      <!-- Error message -->
      @if (hasError && errorMessage) {
        <p class="mt-1 text-sm text-red-500 flex items-center gap-1">
          <ng-icon name="bootstrapExclamationCircle" class="text-sm"></ng-icon>
          {{ errorMessage }}
        </p>
      }

      <!-- Hint text -->
      @if (hint && !hasError) {
        <p class="mt-1 text-sm text-gray-600">{{ hint }}</p>
      }
    </div>
  `
})
export class FloatingInputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' = 'text';
  @Input() name = '';
  @Input() inputId = `input-${Math.random().toString(36).substring(2, 9)}`;
  @Input() required = false;
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() maxlength?: number;
  @Input() inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
  @Input() pattern?: string;
  @Input() autocomplete?: string;
  @Input() hasError = false;
  @Input() errorMessage = '';
  @Input() hint = '';
  @Input() iconSuffix = '';
  @Input() actionIcon = '';
  @Input() actionTitle = '';
  @Input() passwordToggleLabel = 'Mostra/nascondi password';

  @Output() actionClick = new EventEmitter<void>();

  protected value = '';
  protected readonly showPassword = signal(false);
  protected readonly isFocused = signal(false);

  // Computed current type (for password visibility toggle)
  protected readonly currentType = () => {
    if (this.type === 'password' && this.showPassword()) {
      return 'text';
    }
    return this.type;
  };

  // ControlValueAccessor implementation
  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  protected onValueChange(value: string): void {
    this.value = value;
    this.onChange(value);
  }

  protected onFocus(): void {
    this.isFocused.set(true);
  }

  protected onBlur(): void {
    this.isFocused.set(false);
    this.onTouched();
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  protected onActionClick(): void {
    this.actionClick.emit();
  }
}
