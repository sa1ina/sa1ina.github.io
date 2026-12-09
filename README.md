# salina: website guide

This folder is your whole website. It is plain HTML, CSS and JavaScript, with no build step, so what you see in these files is what goes online.

## What's in here

| file | what it is | will you edit it? |
|---|---|---|
| `index.html`, `garden.html` | the homepage (beads) and the community garden page | rarely |
| `layout.html` | the layout and words for both of those pages | sometimes |
| `why.html` | the me! page: about you and your socials (buy goes to Etsy, contact opens an email draft) | yes, often |
| `art.html` | all the art on one page, one section per craft | yes, often |
| `css/pages.css` | the look of the me! and art pages | rarely |
| `css/home.css` | a few homepage styles | rarely |
| `js/config.js` | your Supabase keys | once |
| `js/home.js` | the bead thread, create panel and garden | only for the crafts list |
| `js/menu.js` | closes the collapsible menu when you click away or press escape | no |
| `js/garden.js`, `js/renderer.js` | behind-the-scenes code | no |
| `404.html` | the "this bead rolled away" page for broken links | rarely |
| `../salina-setup/supabase/setup.sql` | the garden database setup (kept outside this folder so it never goes online) | run once |
| `../salina-setup/supabase/reset.sql` | ways to clear out the garden (also kept outside this folder) | when you want a fresh start |
| `images/` | the favicon and the embossed background | add your photos here |

---

## Part 1: Put the site online with GitHub Pages

You'll do this part yourself, because it means creating an account.

1. Go to **github.com** and sign up. Your username becomes part of your web address: `https://USERNAME.github.io`.
2. Click **+** (top right) and choose **New repository**.
   - For the shortest address, name it exactly `USERNAME.github.io`, using your own username.
   - Any other name, such as `salina`, also works. The address becomes `https://USERNAME.github.io/salina/`.
   - Choose **Public**. GitHub Pages needs a public repository on a free account.
   - Click **Create repository**.
3. On the new repository page, click **uploading an existing file**.
4. Open this `salina-website` folder in Finder. Select **everything inside it**: the folders `css`, `js` and `images`, plus all the files. Drag it all into the browser.
   - On a Mac, press **Cmd + Shift + .** in Finder to show hidden files, so `.nojekyll` gets uploaded too.
   - Click **Commit changes**.
5. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main`, and the folder to `/ (root)`. Click **Save**.
6. Wait a minute or two, then refresh. The page shows your live link. Open it on your phone to check.

**To update the site later:** open the file on github.com, click the pencil icon, edit it, and click **Commit changes**. You can also drag in a new version of the file with **Add file → Upload files**. The live site updates within a minute or two.

---

## Part 2: Connect the shared community garden with Supabase

Until you do this, the garden works but saves only on each visitor's own computer.

1. Go to **supabase.com** and sign up. The free plan is enough. Create a **New project**, name it something like `salina-garden`, choose a region near you, and let it generate a database password. You won't need that password for the website.
2. When the project is ready, open **SQL Editor → New query**. Paste in everything from `salina-setup/supabase/setup.sql` (next to this folder) and click **Run**. You should see "Success".
3. Open **Project Settings → API** (it may be listed under *API Keys* / *Data API*). Copy two things:
   - the **Project URL**, which looks like `https://abcdefgh.supabase.co`
   - the **publishable** key (`sb_publishable_…`), or on older projects the **anon public** key
4. Open `js/config.js` and paste them in:
   ```js
   window.SALINA_CONFIG = {
     supabaseUrl: 'https://abcdefgh.supabase.co',
     supabaseKey: 'sb_publishable_...'
   };
   ```
   This key is designed to be public. **Never** paste the **secret** or **service_role** key anywhere on the site.
5. Upload the changed `config.js` to GitHub, putting it back in the `js` folder.

### Approving garden pieces

New pieces wait for you, so nothing appears on your portfolio until you've seen it.

- In Supabase, go to **Table Editor → garden_pieces**.
- To approve a piece, set its `approved` box to `true`. It appears for everyone on the next page load.
- To remove spam or anything you don't want, select the row and delete it.
- **To reset the whole garden,** open `salina-setup/supabase/reset.sql` (next to this folder). It has two options: *hide everything* (you can bring pieces back later) or *delete everything* (permanent). Paste the one you want into the SQL Editor and run it.

The person who planted a piece sees it in their own browser right away, with the note *"it blooms for everyone once salina waters it."*

Visitors can only *add* pieces. They can't edit, approve or delete anything. The database also rejects names over 40 characters, links that don't start with http(s), and oversized designs.

---

## Part 3: Editing your content

- **Menu pages:** replace the `[bracketed text]` in `why.html` and `art.html`.
- **Etsy link:** the **buy** menu link in each page points to `salinamakesthings.etsy.com`. To change it, search the `.html` files for that address.
- **The 7 crafts in the beads:** in `js/home.js`, find the line that starts with `const names = [`.
- **A line about each craft and the "your sketch goes here" boxes:** these are placeholders until your photos are ready. When you have scans or photos, put them in `images/` and we'll wire them in together.

### Previewing on your computer before uploading

The homepage and garden page need a small local server to preview, because they load `layout.html`. Open Terminal in this folder and run:

```bash
ruby -run -e httpd . -p 8080
```

Then visit `http://localhost:8080`. Press Ctrl + C to stop.
