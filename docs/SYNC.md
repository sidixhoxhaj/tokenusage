# Sync between computers

Optional. Token Usage can add up usage from all your computers through a [Supabase](https://supabase.com) project that you own. There is
no Token Usage server, and the app works fully without sync.

Each machine sends only **counts** to your own Supabase project: tokens per hour, model, project folder
name, session id, start and end times, and tool-call counts. **Prompts, replies, file contents and full
paths never leave the machine.** Rows are protected by row-level security, so only your login can read
them. The login is kept in a file only your user can read (apps running as you can read it too; see
[SECURITY.md](../SECURITY.md)). Signing out revokes it on all your machines.

## Set up with an access token

1. In the app's setup (or **Settings → Data Sync → Set Up Sync…**) turn on sync. Create a token at
   [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) (the app
   shows the address with a Copy button) and paste it. Either kind of token works:
   - **For one project:** give it Database (read and write), API key secrets (read) and Project
     settings (read). The app uses that project; if it isn't listed, paste the project's URL.
   - **For your organization** (or a legacy token): the app can also create a new project.
2. Pick a project, or let the app create a free one, then choose the email and password you'll sign in
   with. The app adds the tables and security rules, turns off public sign-ups on a project it
   created, and creates your account. The token isn't saved: delete it in Supabase afterwards.
3. On your other computers, do the same and pick the same project (or enter its URL and key and sign in).

## Set up by hand

1. Create a Supabase project, or use an existing one (all tables are prefixed `tokenusage_`).
2. Open **SQL Editor** and run the files in [`supabase/migrations/`](../supabase/migrations/) in order.
   A project set up for MyCode Stats (tables starting with `mycode_`) needs only the files it hasn't run
   yet. Once `0005_rename_to_tokenusage.sql` has run, don't run 0001–0004 again.
3. Go to **Authentication → Users → Add user** and create a user with an email and password.
4. Go to **Authentication → Sign In / Providers** and turn off **Allow new users to sign up**.
5. Copy the **Project URL** and the **publishable key** from **Project Settings → API Keys**.

With manual setup, open **Settings → Data Sync → Set Up Sync…** on every machine, choose **Already have a project?**,
paste the URL and key, and sign in.

## After setup

Each refresh pushes only changed rows and pulls the other machines' rows.

**Remove a device's data:** **Settings → Data Sync → Danger zone** deletes everything this device uploaded and turns off sync here. A computer you no longer use (or one that was renamed) can be removed under
**Settings → Data Sync → Devices**; it disappears from all your devices on their next sync.
