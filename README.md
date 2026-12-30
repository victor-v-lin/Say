# Say

A quiet place to message friends. By vLin.

Planned address: https://victor-v-lin.github.io/Say/

Plain HTML, CSS and JavaScript with no build step. Messages are stored in Firestore and keep an offline copy on the device while signed in.

## Connect Firebase

1. The config for project `vlin-630d0` is already in `firebaseConfig` in `index.html`.
2. Authentication > Sign-in method: Google and Email/Password.
3. Authentication > Settings > Authorized domains: `victor-v-lin.github.io`.
4. Firestore Database > Rules: add the `match /apps/say { ... }` block from `firestore.rules` to the existing rules. Publishing replaces the whole rule set, so keep the rules other apps rely on.

## Data

- `apps/say/people/{uid}`: name and email, so friends can find each other
- `apps/say/users/{uid}`: private read marks, pins and preferences
- `apps/say/chats/{uidA__uidB}`: the friendship and the latest message
- `apps/say/chats/{uidA__uidB}/messages/{id}`: the messages

Say shares sign-in and the offline cache with Altar on this address, so keep the Firebase SDK version in `FB` the same as Altar's.

After changing files, raise the cache name in `sw.js` (`say-v1` to `say-v2`).

© 2026 vLin. All rights reserved.
