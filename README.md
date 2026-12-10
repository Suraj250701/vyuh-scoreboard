# Esports Tournament Scorecard — Match Control + Stream Overlay

A white-label war scorecard for any organiser or tournament. Netlify Functions + Netlify Blobs, no Firebase.
Deploy the whole folder to Netlify (drag-and-drop or repo).

## Pages
- `/` — **Match Control** (operator). Set organiser, tournament, round, **3v3 / 5v5 / 10v10**, accent colour and logos; per team: organisation, team name, colour, logo and player names; then enter stars and destruction %.
- `/overlay.html?room=ROOM` — **Full scorecard overlay** for OBS (Browser Source 1920×1080, transparent).
- `/overlay.html?room=ROOM&mode=bug` — **Compact score bar**.
- Add `&preview=1` to preview the overlay in a normal browser tab.

- `/war-stats.html?room=ROOM` (add `&bg=0` for values/logos only) — **War Stats graphic** (1280×720 design, scales to any size). Appears when you press PUBLISH RESULT, hides on HIDE OVERLAY. Shows total stars, average destruction % and average time per team, plus team logo and name.
- **Print / Download:** open `/war-stats.html?room=ROOM&tools=1` (or press PRINT / DOWNLOAD in Match Control). Buttons appear top-right once a result is published: **Download PNG** saves a 1920×1080 image, **Print** prints one full-page 16:9 sheet (choose "Save as PDF" to get a PDF). The buttons never show without `&tools=1`, so OBS is unaffected. Logo hosts must allow cross-origin images to be embedded in the PNG; otherwise a letter is used.
- `/stream.html?room=ROOM` — **Stream frame + side stats** (default: **only the values** on a transparent page, aligned to the pills of your own overlay image; add `&pills=1` to draw white pills, `&frame=1` to draw the full frame image with the green windows cut out). Stars / % / time update **live** as you type attacks. Add `&live=0` to show only the published result, `&preview=1` to preview in a browser.

Per-attack **time** is optional (`m:ss`, or plain seconds); the overlays show the **average** attack time (attacks with no time entered are ignored).

Use a different `?room=` per tournament or per stage — each room keeps its own branding and match data.

## Winter match-result scoreboard (Match Control page)
`/` shows a **Match Result scoreboard** built from the supplied winter artwork (`assets/ws/`): the frame, snow, lanterns, VS medal and gold/stone styling are the artwork itself, with all changing text removed and replaced by live data (tournament/round, organiser, team names/orgs/logos/colours, per-player stars, attack time and destruction, total stars, average time, team destruction, WINNER plaque, penalties). The Discord post image (IMAGE → "Winter scoreboard (players)") is drawn from the same artwork by `result-image.js`. 3v3 matches the artwork exactly; 5v5 and 10v10 repeat the artwork's player rows.

## Publishing
Typing never touches the overlay. Fill every attack for both teams, press **PUBLISH RESULT**, and the whole scorecard goes live at once. Later corrections show as "UNPUBLISHED CHANGES" until you press **UPDATE OVERLAY**. **HIDE OVERLAY** removes it.
Winner rule: Total Stars → Total Destruction → lower Average Attack Time → Draw. (Time only breaks a tie if both teams have times entered and they differ; otherwise it stays a draw.)

## Per-player share on the overlay
You still enter each attack's real destruction (e.g. 100%). The full scorecard overlay shows each player's **share of the team total** (destruction ÷ team size), so in 5v5 a 3★ 100% attack shows as 3★ 20%, in 3v3 as 33.33%, in 10v10 as 10%. The shares add up to the team's destruction shown in the header, and the live stream pills (`stream.html`) accumulate the same way after every attack (e.g. 5v5: 100% → 20%, then +80% → 36%).

## Penalties (optional)
Every team panel has a collapsible **PENALTY (OPTIONAL)** section. Enter **stars to deduct**, **destruction % to deduct** and an optional **reason**. The penalty is subtracted from that team's *totals* (never below 0), and the adjusted numbers drive everything: team stats, average destruction, the winner rule, the full overlay, the compact bar, War Stats and the live stream stats. The overlay shows a red `PENALTY −1★ −5%` tag (with the reason on the full overlay) under the affected team. Leave the fields empty and nothing changes. Penalties are cleared by RESET.

## Notes
- Branding is entirely configurable (no tournament or organiser is hard-coded). Logos are optional image URLs (https).
- Switching format keeps entered data.
- 3★ auto-fills 100% if destruction is empty.
- Fonts (Barlow / Barlow Condensed) are bundled in `fonts/`.

## Discord result post (bot integration)
Pressing **PUBLISH RESULT** can also post the result to Discord through the Vyuh utility bot: a "New match result" embed with the tournament + **round name**, the winner line (stars and avg destruction %) and a generated Match Result image (`result-image.js`, per-player stars and % for both teams).

1. Set up the bot side (see the bot README, section "Match results from the scorecard website").
2. In Match Control, open the **Discord result post** panel, enter **Bot URL** and **Publish key**, tick *Post to Discord on publish*, then press **TEST**. (Optionally set a default URL in `bot-config.js`. The key is stored only in each operator's browser.)
3. Publish as usual. **PUBLISH RESULT** now always sends **both** the winter scoreboard ("New match result") and the War Stats graphic as two messages (War Stats text: "📊 War Stats — Here's the full breakdown of TEAM1 vs TEAM2 in ROUND."). They go to the same channel by default; set `WAR_STATS_CHANNEL_ID` on the bot to send the War Stats message to a different channel. **UPDATE OVERLAY** after a correction edits both messages; a new round/match (different round or team names) posts a new pair. The single **POST TO DISCORD** button forces a fresh pair. There is no image selector any more.
