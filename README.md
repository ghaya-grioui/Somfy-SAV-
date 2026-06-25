# SOMFY SAV

Application web professionnelle pour la gestion des fiches de prise en charge SAV SOMFY.

## Prérequis

- **Node.js** v18 ou supérieur — https://nodejs.org
- **npm** (inclus avec Node.js)
- **PostgreSQL** — https://www.postgresql.org/download/

## Structure du projet

```
somfy-sav/
├── client/     # Frontend React + Vite + Tailwind CSS
└── server/     # Backend Express + PostgreSQL (Drizzle ORM)
```

## Installation et démarrage

### Étape 1 — Configurer PostgreSQL

1. Installez PostgreSQL si ce n'est pas déjà fait
2. Créez une base de données :
   ```sql
   CREATE DATABASE somfy_sav;
   ```

### Étape 2 — Configurer le serveur (backend)

```bash
cd server
cp .env.example .env
```

Éditez `.env` et renseignez votre connexion PostgreSQL :
```
DATABASE_URL=postgresql://postgres:votremotdepasse@localhost:5432/somfy_sav
PORT=3001
```

Installez les dépendances et initialisez la base de données :
```bash
npm install
npm run db:push
npm run dev
```

Le serveur démarre sur **http://localhost:3001**

### Étape 3 — Démarrer le frontend (dans un nouveau terminal)

```bash
cd client
npm install
npm run dev
```

L'application est accessible sur **http://localhost:5173**

## URLs de l'application

| Page | URL |
|------|-----|
| Formulaire SAV | http://localhost:5173/ |
| Confirmation | http://localhost:5173/success |
| Liste des dossiers | http://localhost:5173/tickets |

## Export Excel centralisé

Chaque nouvelle fiche SAV est enregistrée dans PostgreSQL et synchronisée dans un seul fichier Excel central :

- Fichier généré : `server/data/somfy_sav_tickets.xlsx`
- Une seule feuille Excel
- Une ligne par fiche SAV
- Téléchargement de la version à jour : `GET /api/tickets/export/xlsx`

## Stack technique

| Composant | Technologie |
|-----------|-------------|
| Frontend | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Routing | Wouter |
| Formulaires | React Hook Form + Zod |
| Backend | Node.js + Express 5 |
| Base de données | PostgreSQL |
| ORM | Drizzle ORM |

## Couleurs SOMFY

- Jaune accent : `#F9B800`
- Bleu foncé : `#003B5C`

## Scripts disponibles

### Serveur (`server/`)
| Commande | Description |
|----------|-------------|
| `npm run dev` | Démarrer en mode développement |
| `npm run db:push` | Initialiser/mettre à jour la base de données |

### Client (`client/`)
| Commande | Description |
|----------|-------------|
| `npm run dev` | Démarrer le serveur de développement |
| `npm run build` | Construire pour la production |
| `npm run preview` | Prévisualiser la build de production |
