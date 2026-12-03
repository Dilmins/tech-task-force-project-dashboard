# Project dashboard

A task and weekly-update dashboard. Anyone with the link can open the page; the data needs the team password.

## 1. Create the database (Firebase, free plan)
1. At https://console.firebase.google.com create a project.
2. Build > Firestore Database > Create database (production mode).
3. Firestore > Rules: paste the contents of `firestore.rules`, then Publish.
4. Build > Authentication > Sign-in method: enable Email/Password.
5. Authentication > Users > Add user: the address `team@dashboard.example` and a strong password.
6. Project settings > Your apps > Web: register an app and copy its settings into `config.js`.

Do not skip step 3. Without those rules the data is not protected.

## 2. Publish the page (GitHub Pages)
1. Create an empty public repository on github.com.
2. Push this folder to it.
3. Repository Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.

## 3. Move existing data
In the old dashboard use Export backup. In the new page sign in and use Import backup.

Share the page link and the password separately.
