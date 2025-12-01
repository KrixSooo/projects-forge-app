import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private meta = inject(Meta);
  private title = inject(Title);

  features = [
    {
      icon: 'edit',
      title: 'Éditeur Markdown',
      description: 'Créez du contenu riche avec un éditeur Markdown et une prévisualisation en temps réel.'
    },
    {
      icon: 'tag',
      title: 'Tags & Catégories',
      description: 'Organisez vos projets avec des tags personnalisés et une recherche puissante.'
    },
    {
      icon: 'image',
      title: 'Galerie d\'images',
      description: 'Ajoutez des screenshots et images pour illustrer vos projets.'
    },
    {
      icon: 'shield',
      title: 'Sécurisé',
      description: 'Authentification JWT sécurisée et protection des données.'
    },
    {
      icon: 'zap',
      title: 'Performance',
      description: 'Rendu SSR ultra-rapide et optimisé pour le SEO.'
    },
    {
      icon: 'responsive',
      title: 'Responsive',
      description: 'Design adaptatif parfait sur tous les appareils.'
    }
  ];

  stats = [
    { value: '100+', label: 'Projets créés' },
    { value: '50+', label: 'Utilisateurs actifs' },
    { value: '99.9%', label: 'Disponibilité' }
  ];

  ngOnInit(): void {
    this.title.setTitle('ProjectForge — Atelier interactif de projets');
    this.meta.updateTag({ name: 'description', content: 'Créez, gérez et présentez vos projets techniques avec ProjectForge. Éditeur Markdown, tags, images et plus.' });
  }
}
