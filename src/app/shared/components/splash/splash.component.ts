import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-splash',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './splash.component.html',
  styleUrl: './splash.component.scss',
})
export class SplashComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);

  @Output() splashComplete = new EventEmitter<void>();

  isAnimating = signal(true);
  isExiting = signal(false);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Start exit animation after 2 seconds
      setTimeout(() => {
        this.isExiting.set(true);

        // Complete and emit after exit animation
        setTimeout(() => {
          this.isAnimating.set(false);
          this.splashComplete.emit();
        }, 500);
      }, 2000);
    } else {
      // Skip splash on server
      this.isAnimating.set(false);
      this.splashComplete.emit();
    }
  }
}
