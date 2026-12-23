---
name: bookmark
description: Save or find a key moment in a Claude chat. Save when the user types 'bookmark this' or /bookmark; list when they type '*' alone or 'show my bookmarks'; find a saved bookmark when they type 'go to' or '*' followed by words that match one.
---

# ⭐ Bookmarks

Never ask the user for a format. They type `bookmark this` (optionally a few words); you do the rest.

Work only with the current conversation and the user's own bookmarks page. Never open, read or search other chats.

## Where bookmarks live
On one private page: an artifact with the `db` capability, owned by the user, whose title starts with "⭐ Bookmarks". Bookmarks are documents in its collection `bookmarks`. Folders the user creates on the page are in collection `folders`.

This skill runs in Claude chats, Cowork and Claude Code. Use the artifact tools this session has. Load them first if they are deferred:

| Step | Claude Code (`Artifact`, `ArtifactData`) | Artifacts server tools |
|---|---|---|
| Find the page | `Artifact` list | `list_artifacts`, query "Bookmarks" |
| Create it | publish with `capabilities: {"db": {}}` | `publish_files` (or `publish_version`), then `declare_capabilities` with `{"db": {}}` |
| Pin it | `Artifact` pin | `pin_artifact` |
| Read | `ArtifactData` list | `db_list` |
| Write | `ArtifactData` set or update | `db_write` |

## Find the page (every time)
1. In Claude Code, if `~/.claude/bookmarks.json` exists, use its `pageUrl`. In a chat, skip this: files there don't last.
2. Otherwise list the user's artifacts and pick the one they own whose title starts with "⭐ Bookmarks". If the list call fails, say so and stop. Never create a second page because a lookup failed.
3. None found and the user is saving: create it from `assets/index.html` in this skill's folder (`${CLAUDE_SKILL_DIR}/assets/index.html`). Publish that file unchanged, title "⭐ Bookmarks", icon "star", with the `db` capability, then pin it. Tell the user in one line that their private bookmarks page is ready, with the link.
4. None found and the user is listing or finding: say there are no bookmarks yet and that `bookmark this` saves the first one.
5. In Claude Code only, write `~/.claude/bookmarks.json` = `{"pageUrl": "https://claude.ai/artifact/..."}`.

If this session has no artifact tools, or the page can't store data: say so in one line, with the likely fix, and stop. In a chat that is a paid plan plus Settings > Capabilities > code execution and file creation. In Claude Code it is `/login` with a claude.ai account. Never claim something was created, pinned or saved when it wasn't.

## Save ("bookmark this", "bookmark this <words>", /bookmark)
1. Target = the most recent substantive message before the command, in this conversation (not the command itself). Extra words are a title hint.
2. Fill every field yourself:
   - `title`: 4-9 words, says WHAT was said or decided
   - `folder`: one-level subject; reuse an existing folder if one fits, else a short new noun
   - `takeaway`: 1-2 lines, so the user rarely needs to open the chat
   - `quote`: 3-6 exact consecutive words from the target message, plain text only, unique if possible
   - `link`: the current chat URL, only if you actually know it; else empty. Never guess one
   - `project`: current project name, if any; `at`: ISO time now; `source`: "claude"
3. Write it as a new document in `bookmarks`, id `bm-YYYYMMDD-<slug>`.
4. Reply in ONE line: `⭐ Saved: <title> · <folder>`. The user can say "move to <folder>" or "rename <x>". If the save failed, say that instead.
5. If `link` is empty, add one line: "To add the link, paste this chat's address here." When the user pastes it, update that bookmark's `link`.

## List ("*" alone, "show my bookmarks")
1. Read the whole `bookmarks` collection.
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
