import {
  Component,
  signal,
  computed,
  inject,
  PLATFORM_ID,
  HostListener,
  Input,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';

import { AuthStore } from '../../../core/store/auth.store';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  host: {
    '[class.has-banner]': 'hasBanner',
  },
})
export class HeaderComponent {
  @Input() hasBanner = false;

  private platformId = inject(PLATFORM_ID);
  private authStore = inject(AuthStore);
  private authService = inject(AuthService);
  private router = inject(Router);

  isScrolled = signal(false);
  isMobileMenuOpen = signal(false);
  showUserMenu = signal(false);

  // Use auth store
  isAuthenticated = this.authStore.isAuthenticated;
  currentUser = computed(() => {
    const user = this.authStore.user();
    if (!user) return null;
    return { name: user.name, avatar: user.avatar };
  });

  navItems = [
    { path: '/', label: 'Accueil', exact: true },
    { path: '/projects', label: 'Projets', exact: false },
    { path: '/contact', label: 'Contact', exact: true },
  ];

  @HostListener('window:scroll')
  onScroll(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled.set(window.scrollY > 20);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.header__user')) {
      this.showUserMenu.set(false);
    }
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  toggleUserMenu(): void {
    this.showUserMenu.update((v) => !v);
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.showUserMenu.set(false);
      this.router.navigate(['/']);
    });
  }
}
