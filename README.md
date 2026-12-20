# Examen mi-semestre — API École de Formation

API REST Node.js, Express 5, MongoDB/Mongoose, JWT, Swagger/OpenAPI, Postman, IA compatible OpenAI et webhook HMAC-SHA256.

## Prérequis
- Node.js 20 ou supérieur
- MongoDB local ou MongoDB Atlas
- npm

## Installation
```bash
cd backend
npm install
cp .env.example .env
```
Modifier `MONGODB_URI` et `JWT_SECRET` dans `.env`. Ne jamais committer `.env`.

## Démarrage et données de test
```bash
npm run seed
npm run dev
```
API : http://localhost:5000
Swagger : http://localhost:5000/api/docs

Compte de test : `admin@ecole.test` / `Examen2027!`.

## Tests automatisés
```bash
cd backend
npm test
```
Les tests de base vérifient la route d'accueil, la protection JWT, la validation du login, les signatures webhook valides/invalides et les routes inconnues. Pour valider les opérations MongoDB complètes, lancer MongoDB, exécuter le seeder et tester les routes via Swagger/Postman.

## Authentification
Faire `POST /api/v1/auth/login`, copier `data.token`, puis envoyer `Authorization: Bearer <token>` sur les routes protégées.

## Routes
- `POST /api/v1/auth/login`
- `/api/v1/students` : GET, POST ; `/students/:id` : GET, PUT, DELETE
- `/api/v1/courses` : GET, POST ; `/courses/:id` : GET, PUT, DELETE
- `/api/v1/instructors` : GET, POST
- `/api/v1/enrollments` : GET, POST ; `/enrollments/:id/complete` : PATCH
- `POST /api/v1/courses/:id/generate-description` (JWT)
- `GET /api/v1/courses/:id/description` (public)
- `POST /api/v1/webhooks/payment` (signature HMAC, sans JWT)

Pagination : `?page=1&per_page=15`. Filtre étudiants : `?name=Jean`. Cours : `?instructor_id=<id>&sort=price` ou `sort=-price`. Inscriptions : `?status=active&payment_status=paid`.

## Webhook de paiement
Le corps brut doit être signé avec HMAC-SHA256 et le secret `WEBHOOK_SECRET`. Exemple Python pour calculer la signature :
```python
import hmac, hashlib, json
body = b'{"event":"payment.succeeded","enrollment_id":"ID_MONGO"}'
signature = hmac.new(b'secret_examen_2027', body, hashlib.sha256).hexdigest()
print('sha256=' + signature)
```
En-tête : `X-Webhook-Signature: sha256=<hex>`. Le JSON doit être envoyé exactement comme les octets signés.

## IA
Configurer `OPENAI_API_KEY`, `OPENAI_BASE_URL` et `OPENAI_MODEL` dans `.env` avec un fournisseur compatible OpenAI. Sans configuration ou si le fournisseur échoue, l'API renvoie 503. Une description déjà enregistrée n'est pas régénérée.

## Structure
```text
backend/src/{config,models,controllers,routes,middlewares,services,utils,seeders}
docs/openapi.yaml
postman/
tests/
screenshots/
```

## Sécurité / limites à finaliser avant remise
- Remplacer le secret JWT d'exemple par une valeur longue et aléatoire.
- Garder `.env` hors Git ; ne jamais publier une clé IA.
- Tester chaque endpoint sur la base de données de l'environnement de remise.
- Les captures Swagger et Postman doivent être prises depuis une exécution réelle ; ne pas fabriquer de captures.
