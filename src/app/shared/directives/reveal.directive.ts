import {
  Directive,
  ElementRef,
  Input,
  OnInit,
  OnDestroy,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type RevealAnimation =
  | 'fade'
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'zoom'
  | 'flip';

@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef);
  private platformId = inject(PLATFORM_ID);
  private observer: IntersectionObserver | null = null;

  @Input('appReveal') animation: RevealAnimation = 'fade-up';
  @Input() revealDelay = 0;
  @Input() revealDuration = 600;
  @Input() revealThreshold = 0.1;
  @Input() revealOnce = true;

  private hasRevealed = false;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.setupInitialState();
    this.setupObserver();
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private setupInitialState(): void {
    const element = this.el.nativeElement as HTMLElement;

    // Set initial hidden state
    element.style.opacity = '0';
    element.style.transition = `all ${this.revealDuration}ms cubic-bezier(0.4, 0, 0.2, 1) ${this.revealDelay}ms`;

    // Apply initial transform based on animation type
    switch (this.animation) {
      case 'fade':
        // Just fade, no transform
        break;
      case 'fade-up':
        element.style.transform = 'translateY(40px)';
        break;
      case 'fade-down':
        element.style.transform = 'translateY(-40px)';
        break;
      case 'fade-left':
        element.style.transform = 'translateX(40px)';
        break;
      case 'fade-right':
        element.style.transform = 'translateX(-40px)';
        break;
      case 'zoom':
        element.style.transform = 'scale(0.9)';
        break;
      case 'flip':
        element.style.transform = 'perspective(600px) rotateX(-30deg)';
        break;
    }
  }

  private setupObserver(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.reveal();
            if (this.revealOnce) {
              this.observer?.unobserve(entry.target);
            }
          } else if (!this.revealOnce && this.hasRevealed) {
            this.hide();
          }
        });
      },
      { threshold: this.revealThreshold }
    );

    this.observer.observe(this.el.nativeElement);
  }

  private reveal(): void {
    const element = this.el.nativeElement as HTMLElement;
    this.hasRevealed = true;

    element.style.opacity = '1';
    element.style.transform = 'none';
  }

  private hide(): void {
    this.setupInitialState();
    this.hasRevealed = false;
  }
}
