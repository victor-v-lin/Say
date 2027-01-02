# Say

A quiet place to message friends. By vLin Labs.

Live: https://victor-v-lin.github.io/Say/

Plain HTML, CSS and JavaScript with no build step. Messages are stored in Firestore and keep an offline copy on the device while signed in.

## Connect Firebase

1. The config for project `vlin-630d0` is already in `firebaseConfig` in `index.html`.
2. Authentication > Sign-in method: Google and Email/Password.
3. Authentication > Settings > Authorized domains: `victor-v-lin.github.io`.
4. Firestore Database > Rules: publish the full `firestore.rules` from the FirstIndex repo. Publishing replaces every rule in the project, so never publish this repo's copy on its own: it would lock the other apps out.

## Data

- `apps/say/people/{uid}`: name and email, opened by id only
- `apps/say/emails/{email}`: points an exact email to its person, so friends can find each other without a member list
- `apps/say/users/{uid}`: private read marks, pins, mutes, kept messages (as pointers, not copies) and preferences
- `apps/say/chats/{uidA__uidB}`: the friendship and the latest message
- `apps/say/chats/{uidA__uidB}/messages/{id}`: the messages. `reply` is the id of the message being answered; `plan` is what, when and where, and `going` holds each person's answer
- `apps/say/groups/{id}`: a group's name, members and latest message
- `apps/say/groups/{id}/messages/{id}`: the group's messages

Muting is checked by the notification sender in the Brief repo (`notify/`), which reads `mute` from `apps/say/users/{uid}`.

Say shares sign-in and the offline cache with Altar on this address, so keep the Firebase SDK version in `FB` the same as Altar's.

The styles between the "vLin Labs shared" comments are the same block as in Cedar, Altar, Deeper, Write and FirstIndex.

After changing icons or the manifest, raise `CACHE` in `sw.js`.

© 2026 vLin Labs. All rights reserved.

## Privacy

Personal content is encrypted on the person's device before it is stored (`lock.js`, the same file in every vLin Labs app). Signing in opens it, because the key is kept in the account, so never say that vLin Labs can't read it. A few people kept their own recovery code from January 2, 2027; for them that is true until they turn it off.

- Never log a key, a code or anything a person wrote.
- Keep `privacy.html` true: change it, and its date, whenever the app changes what it stores or shares.
