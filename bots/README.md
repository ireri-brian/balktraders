# Adding a Free Bot

Put a complete Deriv Bot Blockly export (`.xml`) in this root-level folder and push it to GitHub. The build discovers it automatically and lists it in **Free Bots → New Bots**.

The filename becomes the card name: `my_strategy.xml` appears as **My Strategy**. No catalog or component edits are needed. Keep helper fragments and incomplete XML snippets out of this folder; only add bots that can be loaded as complete workspaces.

Quick Strategy templates are a separate catalog and are still configured in `src/pages/bot-builder/quick-strategy/config.ts`.
