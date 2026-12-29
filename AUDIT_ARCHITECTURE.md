# Audit d'Architecture & Dette Technique

## 🔵 Gravité Faible

### Mode `output: 'server'` sur un site majoritairement statique
- **Constat** : `astro.config.mjs` utilise `output: 'server'` avec `@astrojs/vercel` alors que les pages de documentation sont statiques (la liste des commandes est chargée côté client).
- **Piste** : Évaluer la bascule vers `output: 'static'` lors d'un prochain cycle de test de déploiement Vercel.
