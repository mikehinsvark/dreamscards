# Dreams AI Cards (`dreamscards.com`)

AI-powered Holiday, Birthday, Anniversary & All-Occasions Photo & Video Card Builder with Rep Replication (`https://dreamscards.com/AA0000`), viral recipient-to-builder attribution, and automatic Google Drive Spreadsheet syncing.

## Live Site & Replicated Links

- **Main Studio:** `https://dreamscards.com`
- **Replicated Rep Link Pattern:** `https://dreamscards.com/AA0000` (example live demo: `https://dreamscards.com/AA0233`)
- **Query Parameter Pattern:** `https://dreamscards.com/?rep=AA0000`
- **Rep Replication Hub & Viral Sharing Directory:** `https://dreamscards.com/reps`
- **Permanent Card Share Links:** `https://dreamscards.com/AA0000/c/<card-slug>`

## Hosting Architecture

- **Frontend (`gh-pages` branch):** Hosted on GitHub Pages at `https://dreamscards.com` with `CNAME` (`dreamscards.com`) and SPA `404.html` routing so any replicated rep path (`/AA0000`, `/AA0233`, `/reps`, `/AA0233/c/<slug>`) loads seamlessly.
- **Live API & Cloud Storage Backend:** Powered by the Dreams AI Cards cloud backend (`https://dreamsaicards.manus.space`) with CORS enabled for `https://dreamscards.com` and `https://www.dreamscards.com` (handles card storage, photo/video uploads, AI greetings, Rep Hub analytics, and Google Drive Spreadsheet sync).
