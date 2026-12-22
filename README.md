# TRUSTORA

MVP React/TypeScript + Tailwind CSS pour une infrastructure de confiance dans le commerce numérique au Burkina Faso.

Plateforme SaaS TRUSTORA pour la confiance dans le commerce numérique.

## Lancement local

```bash
npm install
npm run dev
```

L’application démarre en mode démonstration jusqu’à la configuration de Supabase.

## Connexion à Supabase

1. Créez un projet Supabase.
2. Dans **SQL Editor**, exécutez `supabase/migrations/202612220001_initial.sql`.
3. Copiez `.env.example` vers `.env.local`.
4. Renseignez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
5. Redémarrez `npm run dev`.

La migration crée les profils, boutiques, commandes, avis vérifiés, réclamations, journaux d’audit et les règles RLS de base.

## Production

```bash
npm run build
npm run preview
```

Avant un déploiement réel :
- désactiver les comptes admin codés en démonstration ;
- compléter les politiques RLS administrateur ;
- ajouter les buckets privés pour les documents d’identité et preuves de livraison ;
- mettre en place la journalisation serveur, les alertes et les sauvegardes ;
- ne jamais accepter ou conserver des fonds sans partenaire de paiement agréé.
