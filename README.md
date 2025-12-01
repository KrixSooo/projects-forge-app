<div align="center">

# 🚀 ProjectForge

**Une application web moderne pour créer, gérer et présenter vos projets techniques**

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SSR](https://img.shields.io/badge/SSR-Enabled-00C853?style=for-the-badge&logo=server&logoColor=white)](https://angular.dev/guide/ssr)
[![Vitest](https://img.shields.io/badge/Vitest-4.0-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

<br />

<img src="https://raw.githubusercontent.com/angular/angular/main/adev/src/assets/images/press-kit/angular_icon_gradient.gif" alt="Angular Logo" width="120" />

<br />

[Démo Live](https://projectforge.dev) · [Signaler un Bug](https://github.com/KrixSooo/portfolio-krixsoo/issues) · [Proposer une Feature](https://github.com/KrixSooo/portfolio-krixsoo/issues)

</div>

---

## ✨ Fonctionnalités

<table>
<tr>
<td width="50%">

### 🎨 Interface Moderne
- Design **dark theme** élégant
- Animations fluides avec **reveal on scroll**
- Responsive design (mobile-first)
- Splash screen immersif

</td>
<td width="50%">

### ⚡ Performance
- **Server-Side Rendering** (SSR)
- Lazy loading des routes
- Optimisation des images
- Score Lighthouse 90+

</td>
</tr>
<tr>
<td width="50%">

### 🔐 Authentification
- Système JWT complet
- Guards de protection des routes
- Intercepteurs HTTP automatiques
- Gestion des sessions

</td>
<td width="50%">

### 🛠️ Architecture
- **Signals** pour le state management
- Standalone components
- Architecture modulaire
- Tests unitaires (107 tests)

</td>
</tr>
</table>

---

## 🖼️ Aperçu

<div align="center">
<img src="https://via.placeholder.com/800x450/0a0a0f/6366f1?text=ProjectForge+Preview" alt="ProjectForge Preview" width="100%" />
</div>

---

## 🚀 Démarrage Rapide

### Prérequis

- **Node.js** 20+ 
- **npm** 10+
- **Angular CLI** 21+

### Installation

```bash
# Cloner le repository
git clone https://github.com/KrixSooo/portfolio-krixsoo.git
cd portfolio-krixsoo/app_angular_ssr

# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev
```

L'application sera accessible sur `http://localhost:4200`

### Mode Production (SSR)

```bash
# Build production
npm run build

# Lancer le serveur SSR
npm run serve:ssr:app_angular_ssr
```

---

## 🐳 Docker

```bash
# Lancer avec Docker Compose
docker-compose up --build

# Ou construire l'image manuellement
docker build -t projectforge .
docker run -p 4000:4000 projectforge
```

---

## 🧪 Tests

```bash
# Lancer les tests en mode watch
npm run test

# Lancer les tests une seule fois
npm run test:run

# Couverture de code
npm run test:coverage
```

| Suite | Tests | Status |
|-------|-------|--------|
| Auth Store | 18 | ✅ |
| Projects Store | 48 | ✅ |
| Auth Service | 13 | ✅ |
| Projects Service | 18 | ✅ |
| Guards & Interceptors | 10 | ✅ |
| **Total** | **107** | ✅ |

---

## 📁 Structure du Projet

```
src/
├── app/
│   ├── core/                 # Services, guards, interceptors
│   │   ├── guards/           # Auth guards
│   │   ├── interceptors/     # HTTP interceptors
│   │   ├── models/           # Interfaces TypeScript
│   │   ├── services/         # Services (Auth, Projects, Contact)
│   │   └── store/            # Signal-based state management
│   │
│   ├── features/             # Feature modules (lazy loaded)
│   │   ├── auth/             # Login, Register
│   │   ├── home/             # Page d'accueil
│   │   ├── projects/         # Liste des projets
│   │   ├── project-detail/   # Détail d'un projet
│   │   ├── editor/           # Éditeur Markdown
│   │   ├── dashboard/        # Tableau de bord
│   │   └── contact/          # Page de contact
│   │
│   └── shared/               # Composants partagés
│       ├── components/       # Header, Footer, Splash...
│       └── directives/       # Reveal directive
│
├── styles/                   # Styles globaux SCSS
└── environments/             # Configuration par environnement
```

---

## 🛠️ Stack Technique

| Catégorie | Technologies |
|-----------|--------------|
| **Frontend** | Angular 21, TypeScript 5.9, SCSS |
| **State** | Angular Signals |
| **SSR** | @angular/ssr, Express |
| **Tests** | Vitest, jsdom |
| **Build** | esbuild, Vite |
| **Deploy** | Docker, GitHub Actions |

---

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push sur la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

---

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

<div align="center">

**Fait avec ❤️ par [Krixsoo](https://github.com/KrixSooo)**

⭐ N'oubliez pas de star le repo si vous l'aimez !

</div>
