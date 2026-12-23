<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Crystal Quest architecture

- The game runs on Phaser 3 inside `src/game/`; React (`src/components/game/`) only draws menus, HUD and touch buttons. Why: keeps game rules independent of the interface.
- React talks to the game only through `GameController` and its typed event bus (`src/game/core/events.ts`); never reach into scenes from components. Why: one seam for pause, restart and future save data.
- Import Phaser as `import * as Phaser from "phaser"` and load `GameController` with a dynamic import inside `useEffect`. Why: Phaser has no default export and cannot run during server rendering.
- Levels are plain data in `src/game/levels/` (tile units) registered in `levels/index.ts`; `LevelScene` builds any level from that data. Why: new stages and worlds need no scene code.
- One folder per concern: `entities/` (player, enemies, items), `systems/` (controls, collisions, score, lives), `scenes/`, `world/` (terrain, background), `assets/` (art). Rules that need no engine (score, lives) stay free of Phaser imports so they can be unit-tested.
- All art is generated in code from pixel maps in `src/game/assets/` (`sprites.ts` is shared with the interface); no emojis or icon fonts as game graphics. Why: one consistent 16-bit look.
