# 🎨 Smart Image Cropper

Une application Vue.js moderne pour créer des aperçus d'images optimisés pour les réseaux sociaux avec un système de dark/light mode intégré.

##  Fonctionnalités

### Upload et Traitement d'Images
- **API Uploadcare** : Upload sécurisé vers CDN avec clé `9e95283888384dc0eae1`
- **Barre de progression** : Affichage en temps réel du processus d'upload
- **Gestion d'erreurs** : Messages d'erreur clairs et informatifs

###  Aperçus Réseaux Sociaux
- **12 plateformes supportées** : Facebook, Instagram, Twitter, LinkedIn, YouTube, TikTok, Pinterest, Snapchat, Open Graph, Email, Facebook Ads, Google Banner Ads
- **Formats multiples** : Profile pictures, Cover photos, Posts, Stories, Events, etc.
- **Recadrage intelligent** : Adaptation automatique aux dimensions de chaque plateforme
- **Téléchargement direct** : Boutons de téléchargement pour chaque aperçu

### Interface Moderne
- **Dark/Light mode** : Basculement automatique avec persistance
- **Animations fluides** : Transitions et effets hover
- **Layout sidebar** : Interface de type dashboard professionnel

###  Architecture Technique
- **Vue 3 Composition API** : Code moderne et réactif
- **Composable personnalisé** : `useImageProcessor` avec transformations réactives
- **Styles centralisés** : SCSS avec variables CSS pour le thème
- **Uploadcare CDN** : Performance optimisée pour les images

## Composants Principaux

### App.vue
- **Header moderne** : Logo 
- **Layout sidebar** : Upload et actions dans la sidebar
- **Zone de contenu** : Affichage des aperçus
- **Footer minimaliste** : Copyright 
- **Dark/Light mode** : Toggle avec persistance

### FileUploader.vue
- **Upload multiple** : Drag et drop et sélection de fichiers
- **API Uploadcare** : Intégration avec CDN
- **Barre de progression** : Feedback visuel


### SocialMediaPreviews.vue
- **Sélecteur de plateformes** : Boutons "Tout sélectionner/effacer"
- **Grille dynamique** : Affichage responsive des plateformes
- **Filtrage intelligent** : Sélection/désélection par plateforme

### PlatformPreview.vue
- **Cartes d'aperçus** : Design moderne avec hover effects
- **Recadrage automatique** : Adaptation aux dimensions cibles
- **États visuels** : Loading, error, success, pending


### Fonctionnalités
- **Basculement automatique** : Détection des préférences système
- **Persistance** : Sauvegarde dans localStorage
- **Transitions fluides** : Changement en douceur
- **Cohérence visuelle** : Tous les éléments adaptés

## 📱 Plateformes Supportées

### Facebook
- Profile picture (180x180)
- Cover photo (820x312)
- Image post (1200x630)
- Marketplace (1200x1200)
- Stories (1080x1920)
- Link image (1200x630)
- Event image (1920x1005)
- Instant articles (1200x1200)

### Instagram
- Profile picture (110x110)
- Post (1080x1080)
- Stories (1080x1920)
- IGTV cover (420x654)

### Twitter
- Profile picture (400x400)
- Header image (1500x500)
- Post image (1200x675)

### LinkedIn
- Profile picture (400x400)
- Cover image (1584x396)
- Post image (1200x627)

### Autres Plateformes
- YouTube, TikTok, Pinterest, Snapchat
- Open Graph, Email
- Facebook Ads, Google Banner Ads

##  Design System

### Couleurs
- **Primary** : Bleu moderne (#007bff / #4dabf7)
- **Success** : Vert (#28a745 / #51cf66)
- **Error** : Rouge (#dc3545 / #ff6b6b)
- **Background** : Gris clair / Noir (#f5f5f5 / #1a1a1a)


### Animations
- **Transitions** : 0.3s ease pour tous les éléments
- **Hover effects** : Transform et box-shadow
- **Loading states** : Spinners et progress bars
