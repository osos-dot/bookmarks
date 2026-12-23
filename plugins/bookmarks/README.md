# Bookmarks

Save key moments in long Claude chats and find them again. Works with **Claude chats** (claude.ai and the desktop app) and **Claude Code**.

Type `bookmark this` in a chat. Claude writes a title, a folder, a short takeaway and an exact quote, and saves them to a private bookmarks page in your own Claude account.

## Try it

Three example prompts:

1. **Save a decision.** After Claude answers something you want to keep, type:
   `bookmark this pricing decision`
2. **See everything you saved.** Type:
   `show my bookmarks` (or just `*`)
3. **Go back to one.** Type:
   `go to pricing`
   Claude gives you the chat link and the exact words to search for.

After saving, you can also say `move to <folder>` or `rename <new title>`. In Claude Code, `/bookmarks` opens a side pane with your list.

## Install

**Before you start: you need a paid Claude plan** (Pro, Max, Team or Enterprise). The bookmarks page can't save on a free plan.

### In Claude chats (no coding, no terminal)

**Use a computer, not a phone.** Add it on the website or in the desktop app. We haven't tested it on phones.

1. Open [claude.ai/customize/plugins](https://claude.ai/customize/plugins).
2. Click the **Add** button next to the search box, then **Add marketplace**. Don't use the search box: it can't find Bookmarks yet.
3. In the window that opens, paste `osos-dot/bookmarks` and confirm.
4. Find **Bookmarks** in the plugin list, open it and click **Add**.
5. Start a **new** chat and ask Claude anything.
6. Type `bookmark this`. The first time, Claude creates your private bookmarks page. If it asks for permission, allow it.

Then try `show my bookmarks`, and `go to` plus a word from the title.

| If this happens | Do this |
|---|---|
| "No results match" | You pasted into the search box. Clear it, then click **Add**, **Add marketplace**, and paste there |
| Nothing special happens when you type `bookmark this` | Type `/`, choose **bookmark** from the Bookmarks plugin, and send |
| Claude says it can't make or save to the page | Turn on code execution and file creation in **Settings > Capabilities**, then start a new chat |
| Claude asks for the chat's address | Copy it from your browser's address bar and paste it. Claude often can't see it by itself |
| "Marketplace sync failed" | Check the spelling of `osos-dot/bookmarks`. Still failing? Tell us in [Issues](https://github.com/osos-dot/bookmarks/issues) |

### In Claude Code

If you already added Bookmarks to your Claude account above, skip this: Claude Code picks it up the next time you start it.

Otherwise, inside Claude Code, type:

```
/plugin install bookmarks --marketplace osos-dot/bookmarks
```

You need Claude Code 2.1.287 or later (`claude --version`), signed in with your claude.ai account (`/login`). Older versions than 2.1.339 ask you to confirm and choose a scope: pick **Install for you (user scope)**. If it says to reload, type `/reload-plugins`.

You also get a side pane with your list. Open it with `/bookmarks`.

## How you get back to a message

1. Open the chat from the bookmark's link.
2. Press Cmd+F (Ctrl+F on Windows) and paste the quote.
3. Nothing found? Long chats hide older messages. Scroll up to load them and search again.

The plugin does not scroll to the message for you, because it never opens or reads your other chats.

## What it runs, stores and sends

- **On your first save**, Claude creates a bookmarks page (a Claude artifact) in your account and pins it to your sidebar. If you already have one, it uses that.
- **On each save**, it writes the title, folder, takeaway, quote, chat link, project name and time to that page. It takes them from the current conversation only.
- **On your computer, in Claude Code only**, it keeps one small file, `~/.claude/bookmarks.json`, with the link to your page.
- **In Claude Code**, the side pane opens when a session starts. It reads your bookmarks page then and after each reply, to keep the list current.
- **The page** loads its fonts from Google Fonts, so your browser contacts Google when you open it.
- **Nothing goes to the maker.** There is no tracking and no analytics in the plugin.

See [PRIVACY.md](PRIVACY.md).

## Remove it

In Claude chats, remove Bookmarks on the Plugins page. In Claude Code, use `/plugin`. To delete your data, delete the bookmarks page in claude.ai and, if you used Claude Code, the file `~/.claude/bookmarks.json`.

## Support

Report a problem or ask a question in [GitHub Issues](https://github.com/osos-dot/bookmarks/issues).

Independent tool. Not affiliated with Anthropic. MIT license.
