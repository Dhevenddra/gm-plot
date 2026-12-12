---
description: Pre-flight checks, show the final payload, submit after an explicit yes, verify the receipt
---
1. **Time**: run `/time`. If the deadline has passed, say clearly that the submission will be
   recorded as late and how late, and ask whether to go ahead.
2. **Links must open without sign-in** (the server rejects them otherwise). For each of
   `live_url`, `repo_url`, `doc_url`, `resume_url`: `curl -sIL <url>` and confirm a 200 with
   no redirect to a login page. For the repo, confirm it is public. Fix or ask before going on.
3. **Repo hygiene**: confirm `.claude/state/` and `transcripts/` are not in the public repo and
   that no file in the repo contains the access key (grep for it without printing it).
4. **Fields**: full_name, email (the one used to start), phone (with country code),
   current_city, bangalore_hybrid ("Yes" | "Yes, would relocate" | "No"), linkedin_url,
   github_url, doc_url, live_url, repo_url, resume_url; optional x_handle, portfolio_url,
   project_links, note. Ask Dhevenddra for every value you do not have. Never guess one.
   The `note`, if any, must be his own words.
5. Show the complete payload with the access key masked, and ask: "Submit this now?"
6. Only after an explicit yes: call `submit_application`. Save the receipt ID on the `Receipt`
   line of `docs/PROGRESS.md`, then call `check_submission` and confirm what they have on record.
7. Append `- ◆ T+hh:mm submitted — receipt <ID>` to `docs/TIMELINE.md`.
