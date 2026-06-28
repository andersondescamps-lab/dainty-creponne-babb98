# 🔐 Herosmentalite — Système d'accès sécurisé aux formations

## Structure du projet

```
herosmentalite/
├── netlify.toml                        ← Config Netlify
├── netlify/
│   └── functions/
│       ├── verify-token.js             ← API: vérifie le token d'achat
│       └── check-session.js            ← API: vérifie la session active
└── public/
    ├── index.html                      ← Page d'entrée (saisie du code)
    └── formation.html                  ← Les 2 formations protégées
```

---

## 🚀 Mise en ligne sur Netlify (5 minutes)

### Étape 1 — Créer un compte Netlify
Va sur https://netlify.com et crée un compte gratuit.

### Étape 2 — Déployer le projet
1. Dans Netlify, clique **"Add new site" → "Deploy manually"**
2. Glisse-dépose le dossier `herosmentalite/` complet
3. Netlify te donne une URL du type `https://xyz.netlify.app`
4. ✅ C'est en ligne !

### Étape 3 — Configurer le secret de session
1. Dans Netlify → Site settings → **Environment variables**
2. Ajoute la variable :
   - Clé : `SESSION_SECRET`
   - Valeur : une longue chaîne aléatoire (ex: `hm_sk_2025_xyz_abc_def_ghi_jkl`)
3. Redéploie le site

---

## 🔑 Ajouter des tokens après chaque paiement Stripe

Ouvre le fichier `netlify/functions/verify-token.js` et modifie la section `VALID_TOKENS` :

```javascript
const VALID_TOKENS = {
  "TOK_JEAN123": { email: "jean@example.com", name: "Jean Dupont", expires: null },
  "TOK_MARIE456": { email: "marie@example.com", name: "Marie Martin", expires: null },
  // Ajoute un token par acheteur
};
```

Génère des tokens aléatoires avec : https://randomkeygen.com/

**Format recommandé :** `TOK_` + 8 caractères aléatoires en majuscules
**Exemple :** `TOK_KZ9M4XWP`

Après avoir ajouté un token → redéploie → envoie le token par email à l'acheteur.

---

## 📧 Email à envoyer après paiement Stripe

```
Objet : 🔐 Ton accès formation Herosmentalite

Bonjour [Prénom],

Ton paiement a bien été reçu. Voici ton code d'accès personnel :

CODE : TOK_XXXXXXXX

Pour accéder à ta formation :
1. Va sur : https://ton-site.netlify.app
2. Entre ton code
3. Accède aux 2 formations en illimité

⚠️ Ce code est personnel et non transférable.

Herosmentalite
```

---

## 🤖 Automatisation avec Stripe Webhooks (optionnel, avancé)

Pour générer les tokens automatiquement après chaque paiement Stripe :

1. Crée une nouvelle Netlify Function `netlify/functions/stripe-webhook.js`
2. Écoute l'événement `checkout.session.completed`
3. Génère un token aléatoire, l'ajoute à une base de données (Supabase gratuit)
4. Envoie l'email automatiquement (avec Resend.com — 100 emails/jour gratuits)

Contacte un développeur ou demande à Claude pour cette partie si besoin.

---

## 🛡️ Ce que le système protège

| Protection | Statut |
|-----------|--------|
| Accès sans paiement | ✅ Bloqué (token requis) |
| Partage du lien seul | ✅ Bloqué (session vérifiée) |
| Clic droit | ✅ Désactivé |
| Ctrl+S / Ctrl+U / Ctrl+P | ✅ Désactivé |
| Impression | ✅ Bloquée (CSS @media print) |
| Watermark avec nom acheteur | ✅ Actif |
| DevTools (basique) | ✅ Contenu flouté |
| Screenshot / Screen record | ⚠️ Impossible à bloquer (limite OS) |

---

## ⚠️ Note importante sur les screenshots

Il est **techniquement impossible** d'empêcher les screenshots ou screen recordings sur n'importe quel site web — c'est une fonction du système d'exploitation, pas du navigateur.

Ce que le watermark fait : si quelqu'un partage un screenshot, **son nom apparaît dessus**. Ça décourage fortement le partage et permet d'identifier la source.

---

## 📞 Support

Email : contact@herosmentalite.com
