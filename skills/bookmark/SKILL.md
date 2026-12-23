---
name: bookmark
description: Save or find a key chat moment. Save when the user types 'bookmark this' or /bookmark; list when they type '*' alone; find a saved bookmark when they type 'go to' or '*' followed by words that match one.
---

# ⭐ Bookmarks

Never ask the user for a format. They type `bookmark this` (optionally a few words); you do the rest.

Work only with the current conversation and the user's own bookmarks page. Never open, read or search other chats.

## Where bookmarks live
- Config file: `~/.claude/bookmarks.json` = `{"pageUrl": "https://claude.ai/artifact/..."}`.
- The page is an Artifact with the `db` capability, owned by the user. Bookmarks are documents in its collection `bookmarks` (ArtifactData tool). Folders the user creates on the page are in collection `folders`.

## Setup (first save only, or when the config file is missing)
1. Look for an existing page: Artifact `list`, and pick one the user owns whose title starts with "⭐ Bookmarks". If none, publish `${CLAUDE_PLUGIN_ROOT}/page/index.html` as a new artifact with `capabilities: {"db": {}}` and `icon: "star"`.
2. Pin it (Artifact `action: "pin"`).
3. Write the config file with its url. Tell the user in one line that their private bookmarks page is ready and pinned, with the link.

If the Artifact tool isn't available: say so in one line and stop. Don't claim anything was created, pinned or saved.

## Save ("bookmark this", "bookmark this <words>", /bookmark)
1. Target = the most recent substantive message before the command, in this conversation (not the command itself). Extra words are a title hint.
2. Fill every field yourself:
   - `title`: 4-9 words, says WHAT was said or decided
   - `folder`: one-level subject; reuse an existing folder if one fits, else a short new noun
   - `takeaway`: 1-2 lines, so the user rarely needs to open the chat
   - `quote`: 3-6 exact consecutive words from the target message, plain text only, unique if possible
   - `link`: the current chat URL if known; else empty, and say so in one line
   - `project`: current project name, if any; `at`: ISO time now; `source`: "claude"
3. ArtifactData `set`, doc id `bm-YYYYMMDD-<slug>`.
4. Reply in ONE line: `⭐ Saved: <title> · <folder>`. The user can say "move to <folder>" or "rename <x>". If the save failed, say that instead.

## List ("*" alone, "my bookmarks")
1. ArtifactData `list` the collection (limit 500).
2. Group by folder (A-Z, Unsorted last). Inside: `order` ascending, then newest first.
3. One line each: `n. ⭐ <title> · <date>`, numbered across folders. Then the page link in one line.
4. A reply of a number or `* <n>` finds that bookmark.

## Find ("go to <words>", "* <words>")
Treat "go to <words>" as a bookmark only when the words match a saved one; otherwise answer normally.
1. Match the words against title, takeaway, quote and folder. If unsure, show the top 3.
2. Reply with:
   - the title, date and takeaway
   - the chat link, if there is one
   - the quote alone in a code block, so it is easy to copy
   - one line: "Open the chat, press Cmd+F (Ctrl+F on Windows), paste the quote. Not found? Scroll up to load older messages and search again."
3. Don't open the chat or search it for the user.
