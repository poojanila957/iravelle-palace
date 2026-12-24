# Deployment and launch guide

Status: not deployed. Nothing here makes the site public until you decide to.

Host: Cloudflare Pages (free account, no domain needed). Menu names can change; follow the current screens if they differ.

## 1. Deploy (you do the sign-in steps)
1. Create or sign in to a Cloudflare account.
2. Workers & Pages > create a Pages project > connect to Git.
3. Give the Cloudflare GitHub app access to `poojanila957/iravelle-palace` only.
4. Settings:

| Setting | Value |
|---|---|
| Project name | iravelle-palace (if free) |
| Production branch | `build` (`main` holds only the README) |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `NODE_VERSION` = `22` |

The first deployment is reachable by anyone who has the link. To avoid that, do step 2 straight away and share no link before it is done.

## 2. Keep it private (Cloudflare Access)
The default access policy covers preview links only. To protect the main `*.pages.dev` address too:
1. Project > Settings > Enable access policy.
2. Manage the policy > Access > Applications > select the project > Configure.
3. Under Public hostname, remove the `*` from the Subdomain field and save (rename the application if it reports an error).
4. Back in the project's Settings, enable the access policy again for previews.
5. Check there are two policies: the main address and previews.
6. Add the email addresses allowed to view.

Cloudflare may ask you to set up Zero Trust first. Check the plan and any payment prompt before accepting.

Source: https://developers.cloudflare.com/pages/platform/known-issues/

Test in a private browser window: you should see a login page, not the site.

## 3. Checks before showing it
- [ ] Real Android phone and iPhone: menu, explorer, touch drag, speed
- [ ] Safari, Firefox, Chrome, Edge
- [ ] All menu links and each suite page
- [ ] Enquiry form shows the "nothing was sent" message
- [ ] Footer "fictional property" notice present
- [ ] `/robots.txt` shows `Disallow: /`

## 4. Public launch (needs your explicit approval)
Remove the Access policies for the main address. Keep `noindex`, `robots.txt` and the footer notice, so the demo is not mistaken for a real hotel.

A custom domain is optional and may cost money. If you add one while the site is private, it needs its own Access application.

## Updating and rollback
- A push to `build` redeploys.
- To undo: Deployments > choose an earlier successful one > roll back.
- Take offline: delete the Pages project.

## Private preview in Claude
`npm run build && python3 scripts/preview_copy.py` makes `dist-preview/`, which is what the private preview page holds. It is separate from hosting and does not update by itself.
