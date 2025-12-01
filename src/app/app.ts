import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { SplashComponent } from './shared/components/splash/splash.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, SplashComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  showHeader = signal(true);
  showFooter = signal(true);
  showSplash = signal(true);
  showBanner = signal(true);

  closeBanner(): void {
    this.showBanner.set(false);
  }

  // Routes without header/footer (full-page layouts)
  private readonly fullPageRoutes = ['/auth/login', '/auth/register'];

  ngOnInit(): void {
    // Skip splash on server
    if (!isPlatformBrowser(this.platformId)) {
      this.showSplash.set(false);
    }

    // Check current route on init
    this.checkRoute(this.router.url);

    // Listen for route changes
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.checkRoute(event.urlAfterRedirects);

        // Scroll to top on navigation (browser only)
        if (isPlatformBrowser(this.platformId)) {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      });
  }

  private checkRoute(url: string): void {
    const isFullPage = this.fullPageRoutes.some((route) => url.startsWith(route));
    this.showHeader.set(!isFullPage);
    this.showFooter.set(!isFullPage);
  }

  onSplashComplete(): void {
    this.showSplash.set(false);
  }
}
