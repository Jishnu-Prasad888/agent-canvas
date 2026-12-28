# Agent Canvas

Talk to coding agents such as Claude Code on the Obsidian Canvas. You write a card, the agent answers inside it, and it can draw plans, diagrams and decisions next to your notes.

![A canvas with a project note, a chat card answered by Claude, a four-step plan and a decision card](docs/images/planning.png)

## What it does

- **Chat in a card.** Start a card with `comm:` and connect it to other cards or notes to give the agent context.
- **Plans, notes and decisions.** Agents draw plans as linked steps and save decisions as notes in your vault.
- **Diagrams.** Agents draw systems and data flows from real, editable cards.
- **Shapes and styles.** Give cards different shapes, colours, fills and hand-drawn lines.
- **Image export.** Save selected cards as a sharp PNG.
- **Edits in place.** Select text or a card, press a shortcut and say what to change.
- **Access per canvas or folder.** Choose where an agent runs and whether it may edit files.

## Requirements

- Obsidian 1.5.0 or later, on desktop
- At least one agent CLI, installed and signed in: [Claude Code](https://claude.com/claude-code) (`claude`), Codex (`codex`) or Gemini (`gemini`). You can add others in the settings.

## Install

1. Clone the plugin into your vault:

   ```sh
   cd /path/to/vault/.obsidian/plugins
   git clone https://github.com/Jishnu-Prasad888/agent-canvas.git
   ```

2. Restart Obsidian.
3. Open **Settings → Community plugins** and turn on **Agent Canvas**.

There is no build step. If the plugin can't find your agent, set the full path under **Agents → Command**, or add its folder to **Extra PATH entries**.

## Chat on a canvas

1. Add a card that starts with `comm:`, for example `comm: which database should this use?`
2. Draw an edge from it to the cards or notes it is about. With no edges, the message is about the whole canvas.
3. Press **Ctrl+Enter** (**Cmd+Enter** on macOS) while typing, or click the send icon on the card.
4. To continue, write on a new line in the same card and send again.

`comm:` uses your default agent. To pick another, write `comm@codex:` or `comm(gemini):`.

For longer replies, set **Conversation style** to thread notes. Each conversation then gets its own note.

## Diagrams

Ask for a diagram in a `comm:` card. The agent draws it as cards and labelled edges, so you can move and edit every part.

![A request flow diagram with a browser, an API, a queue, a worker, Redis and Postgres](docs/images/diagram.png)

## Edit where you are

Select text, place the cursor or pick a card, then press **Ctrl+Alt+C** (**Cmd+Option+C** on macOS). Type an instruction and press **Ctrl+Enter**.

![A prompt box above a selected paragraph, asking the agent to tighten it](docs/images/inline.png)

The edit goes straight into the note. The sidebar keeps the prompt and reply, with buttons to undo the edit, copy the result or use the prompt again. Open it with the chat icon in the left ribbon.

![The edited paragraph, with the prompt and reply in the sidebar](docs/images/chats.png)

## Colours

Start a card with one of these words and it gets a badge and a colour:

| Prefix | Colour |
| --- | --- |
| `plan:` | Cyan |
| `doing:`, `question:` | Yellow |
| `done:` | Green |
| `decision:` | Purple |
| `idea:` | Orange |
| `risk:`, `bug:` | Red |
| `todo:`, `note:` | None |

Edges get colours from labels such as `then`, `depends on`, `blocks` and `implements`. Run **Insert colour legend into this canvas** to see them all, or **Apply semantic colours to this canvas** to colour existing cards.

## Shapes and styles

Text cards can be rectangles, pills, ellipses, diamonds, hexagons, cylinders or notes. Click the shapes icon in the bottom toolbar to add one. To change existing cards, select them and click the shapes icon in the menu above them.

![A flowchart of different shapes, with the style panel open for a selected diamond](docs/images/shapes.png)

You can set the stroke and background colour, fill pattern, stroke width and stroke style, and switch to hand-drawn lines. Agents can use the same shapes and styles in their diagrams.

Styles are saved as extra fields in the `.canvas` file. Without this plugin, the cards look like normal cards.

## Export as an image or PDF

Select one or more cards, right-click and choose **Export as image** or **Export as PDF**, then pick where to save the file. It has only the selected cards and the arrows between them. Selecting a group includes the cards inside it.

- **PDF** keeps text and lines sharp at any zoom, in a small file. Use it for large diagrams. Web pages in cards are left out.
- **Image** saves a PNG at 4× size, or less for large selections: at most 16384 px on a side and 170 megapixels in total, since many apps can't open more. Some image viewers shrink large pictures and make them look blurry.

Both use your current theme. Obsidian zooms around the canvas while it exports an image. Press Esc to cancel.

## What agents can access

Click the folder icon in a canvas header to set access for that canvas, or right-click a folder and choose **Agent access for this folder**. Empty fields are inherited from the parent folder, then from the plugin settings.

![The access dialog, with project folder, repository, extra folders and permission](docs/images/access.png)

| Permission | What the agent may do |
| --- | --- |
| Read only (default) | Read and search files, and use the canvas tools |
| Plan only | Explore and propose plans |
| Can edit files | Edit and create files in the allowed folders |
| Full access | Edit files and run shell commands without asking |

The plugin passes these to each CLI as flags, and the CLI enforces them. You can see and change the flags in the settings. Use **Full access** only for folders you trust.

## Use it from your own terminal

While Obsidian is open, the plugin runs a local MCP server so agents can read and draw on your canvases. To use it from your own Claude Code sessions, run **Copy MCP setup command for terminal agents** and paste the result into a terminal.

| Tools | Purpose |
| --- | --- |
| `canvas_guide`, `canvas_list`, `canvas_read` | Learn the conventions, find and read canvases |
| `canvas_add`, `canvas_update`, `canvas_remove` | Change cards and edges |
| `canvas_add_plan`, `canvas_focus` | Draw a plan, zoom to a card |
| `note_write`, `decision_record` | Write notes and record decisions |
| `thread_list`, `thread_read`, `thread_reply` | Work with thread notes |

The server listens on `127.0.0.1:27183` and needs a token. You can change the port or turn the server off in the settings.

## Privacy

- Your messages, the connected cards and notes, and a summary of the canvas go to the agent CLI you choose, which sends them to its provider.
- The plugin stores its settings, access token and prompt history in `data.json`, `mcp.json` and `prompt-history.json` in the plugin folder. Git ignores these files. Don't share them.

## License

[MIT](LICENSE)

---

The screenshots show a demo vault with sample replies.
