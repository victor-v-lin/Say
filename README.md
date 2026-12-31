# Say

A quiet place to message friends. By vLin Labs.

Live: https://victor-v-lin.github.io/Say/

Plain HTML, CSS and JavaScript with no build step. Messages are stored in Firestore and keep an offline copy on the device while signed in.

## Connect Firebase

1. The config for project `vlin-630d0` is already in `firebaseConfig` in `index.html`.
2. Authentication > Sign-in method: Google and Email/Password.
3. Authentication > Settings > Authorized domains: `victor-v-lin.github.io`.
4. Firestore Database > Rules: add the `match /apps/say { ... }` block from `firestore.rules` (also on its own in `say-rules.txt`) to the existing rules. Publishing replaces the whole rule set, so keep the rules other apps rely on.

## Data

- `apps/say/people/{uid}`: name and email, opened by id only
- `apps/say/emails/{email}`: points an exact email to its person, so friends can find each other without a member list
- `apps/say/users/{uid}`: private read marks, pins and preferences
- `apps/say/chats/{uidA__uidB}`: the friendship and the latest message
- `apps/say/chats/{uidA__uidB}/messages/{id}`: the messages
- `apps/say/groups/{id}`: a group's name, members and latest message
- `apps/say/groups/{id}/messages/{id}`: the group's messages

Say shares sign-in and the offline cache with Altar on this address, so keep the Firebase SDK version in `FB` the same as Altar's.

The styles between the "vLin Labs shared" comments are the same block as in Cedar, Altar, Deeper, Write and FirstIndex.

After changing icons or the manifest, raise `CACHE` in `sw.js`.

© 2026 vLin Labs. All rights reserved.
