# Audit d'Architecture & Dette Technique

## 🔵 Gravité Faible

### Mode `output: 'server'` sur un site majoritairement statique
- **Constat** : `astro.config.mjs` utilise `output: 'server'` avec `@astrojs/vercel` alors que les pages de documentation sont statiques (la liste des commandes est chargée côté client).
- **Piste** : Évaluer la bascule vers `output: 'static'` lors d'un prochain cycle de test de déploiement Vercel.

### Exposition de pages au format Markdown brut
- **Constat** : `public/llms.txt` est désormais présent, mais il n'existe pas encore d'endpoint exposant chaque page en Markdown brut.
