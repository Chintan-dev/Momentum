# Momentum: Google login, database and admin

| Part | Where it runs | Cost |
| --- | --- | --- |
| The app | GitHub Pages, same address as now: https://chintan-dev.github.io/Momentum/ | Free |
| Login and database | Firebase (Google) | Free plan, no card needed |

**Do not move the app to another address.** Everyone's current data is stored in their browser for
this exact address. On a new address the app would open empty.

Do steps 1 to 4 before you deploy. It takes about 15 minutes, once.

## 1. Create the Firebase project

1. Open https://console.firebase.google.com and create a project, for example `momentum`.
2. Google Analytics is not needed. Stay on the free **Spark** plan.

## 2. Turn on Google login

1. Go to **Security > Authentication** and open the **Sign-in method** tab.
2. Enable **Google**, choose a support email, and save. Leave every other method off.
3. In the **Settings** tab, open **Authorized domains** and add `chintan-dev.github.io`.

## 3. Create the database and lock it

1. Go to **Databases & Storage > Firestore** and click **Create database**.
2. Choose a location near your users, for example `asia-south1` (Mumbai). It cannot be changed later.
3. Choose **Production mode**. Never choose Test mode: it lets anyone read everything.
4. Open the **Rules** tab, delete what is there, paste the whole of [firestore.rules](firestore.rules), and click **Publish**.

## 4. Connect the app

1. Open **Project settings** (the gear), and under **Your apps** add a **Web** app. Do not tick Firebase Hosting.
2. Firebase shows a `firebaseConfig`. Copy four of its values into `FIREBASE`, near the top of the script in `index.html`:

```js
const FIREBASE = {
  apiKey: 'AIza...',
  authDomain: 'your-project.firebaseapp.com',
  projectId: 'your-project',
  appId: '1:...:web:...'
};
```

## 5. Deploy

Commit `index.html`, `sw.js` and `firestore.rules`, and push to `main`. GitHub Pages updates in a minute or two.

## 6. Make yourself the admin

1. Open the app and sign in with your Google account.
2. In Firebase, go to **Authentication > Users** and copy your **User UID**.
3. In **Firestore > Data**, start a collection named `admins`. Use your User UID as the document ID, add a field `role` with the value `admin`, and save.
4. Reload the app. **Users** appears in the menu (on a phone, under **More**).

## 7. Tell your users

> Open Momentum as usual and press **Continue with Google**. Do this on every device you use, with the same account.

What is already on each device is added to their account the first time they sign in there. Until
then the app keeps working as before, but they are not counted on the Users page.

## Security

**The four values in `index.html` are not secrets.** Every visitor's browser needs them, and Google
designed them to be public. They only say which project to talk to. The published rules decide who
can read or write, so step 3 matters most.

| | Own habits, tasks, journal | Names, emails, last active, counts |
| --- | --- | --- |
| A signed-in user | Only their own | No |
| The admin, in the app | Only their own | Yes, everyone |
| Anyone not signed in | No | No |
| Owners of the Firebase project, in the Firebase console | Everyone's | Yes, everyone |

- Never put a service-account file (`.json` with a `private_key`) in this repository. The app does not need one.
- Turn on 2-step verification for the GitHub account and for the Google account that owns the project.
  Whoever gets into those can change the app or open the database.
- Only add people to the Firebase project if you trust them with everyone's data.
- Optional: in the Google Cloud console, under **APIs & Services > Credentials**, limit the browser key to the websites
  `https://chintan-dev.github.io/*` and `https://your-project.firebaseapp.com/*`. Both are needed, or Google login stops working.

## Working without internet

After one visit with internet, the app also opens without it. Changes are saved on the device and sync by
themselves when the connection returns. If the app was closed by then, they sync the next time it is opened.

## Changing the app later

- If you change what is stored, raise `CLOUD_V` in `index.html`. Old open tabs then stop syncing and ask for a reload.
- To update Firebase, change `FIREBASE_SDK` in `index.html`. Nothing else needs to change.
