# Bookmarks

Save key moments in long Claude chats and find them again.

Type `bookmark this` in a chat. Claude writes a title, a folder, a short takeaway and an exact quote, and saves them to a private bookmarks page in your own Claude account.

## Try it

Three example prompts:

1. **Save a decision.** After Claude answers something you want to keep, type:
   `bookmark this pricing decision`
2. **See everything you saved.** Type:
   `*`
3. **Go back to one.** Type:
   `go to pricing`
   Claude gives you the chat link and the exact words to search for.

After saving, you can also say `move to <folder>` or `rename <new title>`. In Claude Code, `/bookmarks` opens a side pane with your list.

## Install

In Claude Code:

```
/plugin install bookmarks --marketplace osos-dot/bookmarks
```

You need Claude Code 2.1.287 or later, signed in with a claude.ai account (`/login`). The bookmarks page needs Claude's Artifact tools.

## How you get back to a message

1. Open the chat from the bookmark's link.
2. Press Cmd+F (Ctrl+F on Windows) and paste the quote.
3. Nothing found? Long chats hide older messages. Scroll up to load them and search again.

The plugin does not scroll to the message for you, because it never opens or reads your other chats.

## What it runs, stores and sends

- **On your first save**, Claude creates a bookmarks page (a Claude artifact) in your account and pins it to your sidebar. If you already have one, it uses that.
- **On each save**, it writes the title, folder, takeaway, quote, chat link, project name and time to that page. It takes them from the current conversation only.
- **On your computer**, it keeps one small file, `~/.claude/bookmarks.json`, with the link to your page.
- **In Claude Code**, the side pane opens when a session starts. It reads your bookmarks page then and after each reply, to keep the list current.
- **The page** loads its fonts from Google Fonts, so your browser contacts Google when you open it.
- **Nothing goes to the maker.** There is no tracking and no analytics in the plugin.

See [PRIVACY.md](PRIVACY.md).

## Remove it

Uninstall the plugin with `/plugin`. To delete your data, delete the bookmarks page in claude.ai and the file `~/.claude/bookmarks.json`.

## Support

Report a problem or ask a question in [GitHub Issues](https://github.com/osos-dot/bookmarks/issues).

Independent tool. Not affiliated with Anthropic. MIT license.
