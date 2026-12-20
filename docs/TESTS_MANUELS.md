# Plan de tests manuels (à exécuter sur MongoDB local)

1. `GET /` sans token : 200.
2. `GET /api/v1/students` sans token : 401.
3. Login avec `admin@ecole.test` / `Examen2027!` : 200 et token.
4. `GET /api/v1/students?page=1&per_page=2` avec Bearer : 200 et `meta`.
5. `GET /api/v1/students?name=Jean` : résultat filtré.
6. `POST /api/v1/students` avec name/email/phone : 201 ; email déjà utilisé : 409.
7. `GET /api/v1/courses?sort=price` : cours triés par prix croissant.
8. `GET /api/v1/courses/:id` : présence du formateur et `enrollment_count`.
9. `POST /api/v1/enrollments` avec un couple étudiant/cours déjà inscrit : 409.
10. `PATCH /api/v1/enrollments/:id/complete` : status `completed`.
11. `DELETE /api/v1/courses/:id` avec inscription active : 409.
12. `POST /api/v1/courses/:id/generate-description` : description enregistrée (nécessite fournisseur IA configuré) ; appel suivant réutilise la description.
13. `GET /api/v1/courses/:id/description` sans token : 200 ou 404 si pas encore générée.
14. Webhook avec signature invalide : 401 ; webhook `payment.succeeded` signé : 200 et inscription mise à jour en `paid` / `active`.

Pour le webhook, signer les octets EXACTS du corps JSON transmis. Ne pas reformater le JSON entre le calcul HMAC et l'envoi.
