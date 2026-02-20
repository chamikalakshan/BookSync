import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { LoadingService } from '../../services/loading.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
    selector: 'app-loading-spinner',
    standalone: true,
    imports: [AsyncPipe, MatProgressSpinnerModule],
    template: `
    @if (loading.isLoading$ | async) {
      <div class="spinner-overlay">
        <mat-spinner diameter="52" color="accent"></mat-spinner>
      </div>
    }
  `,
    styles: [`
    .spinner-overlay {
      position: fixed;
      inset: 0;
      background: rgba(10, 12, 28, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      backdrop-filter: blur(4px);
    }
  `]
})
export class LoadingSpinnerComponent {
    constructor(public loading: LoadingService) { }
}
