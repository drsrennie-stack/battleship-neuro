# Accessibility Compliance Notes

## 1. Project

- Project: Vital Strike (anatomy and physiology review game)
- Files covered: anatomy-armada.html (the game), anatomy-armada-share.jpg (link preview picture)
- Date: November 15, 2026 (updated for the popup layout, dropdown menus, warm maroon buttons, question levels and the course card bank)

## 2. WCAG version and level

Target: WCAG 2.2 AA, with AAA contrast where achievable.

| Criterion | Level | Status | How it is met |
|---|---|---|---|
| 1.1.1 Non-text content | A | Met | Every grid square has a text label (for example "C4, hit"). Decorative effects are hidden from assistive technology. |
| 1.3.1 Info and relationships | A | Met | Landmarks, heading order, a labeled group for the Anatomy and Physiology checkboxes, a labeled group for the topic checkboxes, and a definition list for the scoreboard. |
| 1.4.1 Use of color | A | Met | Hits show an X, misses show a ring, and answer feedback uses text tags, so nothing depends on color alone. |
| 1.4.3 / 1.4.6 Contrast | AA / AAA | Met with one exception | See the audit in section 3. The warm maroon title word and step numerals are an approved brand exception. |
| 1.4.10 Reflow | AA | Met | Single column layout at 390 px wide with no horizontal scrolling. |
| 1.4.11 Non-text contrast | AA | Met | Controls, ship shapes and focus rings are 3:1 or higher. |
| 2.1.1 Keyboard | A | Met | Every control works from the keyboard. The enemy grid uses arrow keys to move and Enter or Space to fire. |
| 2.2.1 Timing adjustable | A | Met | There is no timer on any question or turn. |
| 2.3.1 Three flashes | A | Met | Explosions are a single burst and do not flash repeatedly. |
| 2.3.3 Animation from interactions | AAA | Met | All motion is removed when the reader has "reduce motion" turned on. |
| 2.4.1 Bypass blocks | A | Met | Skip link to the game. |
| 2.4.3 Focus order | A | Met | The game runs in a native modal dialog. Focus moves to the new question, the feedback, or the grid as each phase begins, and returns to Start game when the dialog closes. |
| 2.4.7 / 2.4.11 Focus visible | AA | Met | 3 px focus ring on every control. |
| 2.5.8 Target size | AA | Met | Grid squares are about 44 px at phone width and larger on desktop. All buttons are well above the 24 px minimum. |
| 3.3.2 Labels or instructions | A | Met | The checkboxes and buttons have visible labels. The Topic and Level menus show their names as the starting text and keep an accessible name after a choice is made. |
| 4.1.2 Name, role, value | A | Met | Sound toggle uses aria-pressed. Grid squares report whether they can be fired on. |
| 4.1.3 Status messages | AA | Met | Hits, misses, sunk ships and results are announced through a polite live region. |

## 3. Color contrast audit

| Text or element | Foreground | Background | Ratio |
|---|---|---|---|
| White body text on page | #FFFFFF | #060B1A | 19.6:1 |
| Soft text on page | #D5DAE6 | #060B1A | 14.0:1 |
| Gold eyebrow on page | #E0B861 | #060B1A | 10.5:1 |
| Warm maroon headline word "Strike" and 01 to 04 numerals (large, decorative) | #8A3324 | #060B1A | 2.4:1, does not pass |
| Red result numbers on end screen (large) | #EE7A8B | #060B1A | 7.3:1 |
| Navy text on gold Topics and Level menus | #060B1A | #E0B861 | 10.5:1 |
| Navy text on white Topics list | #060B1A | #FFFFFF | 19.6:1 |
| Red X hit marker on water (non-text) | #FF3B52 | #16306A | 3.6:1 |
| White text on warm maroon buttons | #FFFFFF | #8A3324 | 8.1:1 |
| Card body text on white | #1E3D4C | #FFFFFF | 11.5:1 |
| Card heading on white | #060B1A | #FFFFFF | 19.6:1 |
| Warm maroon eyebrow on white | #8A3324 | #FFFFFF | 8.1:1 |
| Text on correct-answer fill | #1E3D4C | #EDF1F3 | 10.1:1 |
| White on navy tag | #FFFFFF | #1E3D4C | 11.5:1 |
| White on warm maroon tag | #FFFFFF | #8A3324 | 8.1:1 |
| White X on hit square (large bold symbol) | #FFFFFF | #D8374F | 4.6:1 |
| White miss ring on water (non-text) | #FFFFFF | #16306A | 12.6:1 |
| Ship shape on water (non-text) | #9FB0CC | #16306A | 5.7:1 |
| Gold focus ring on water (non-text) | #E0B861 | #16306A | 6.7:1 |
| Answer button border on white (non-text) | #75818E | #FFFFFF | 4.0:1 |

All pairs pass AA except the warm maroon headline word and step numerals on the dark page (2.4:1), which are a brand color choice approved by Dr. Rennie. The title is also in the browser title and each numeral sits beside a text label. All other text pairs pass AAA except the X on a hit square, which passes AAA for large text.

## 4. Keyboard navigation flow verified

Verified with automated browser tests that played complete games at desktop (1200 px) and phone (390 px) widths.

1. Skip link
2. Sound and How to play buttons in the banner, Anatomy and Physiology checkboxes, Topic menu button (opens a list with one checkbox per body system and a + button that shows the topics inside each system, closes with Escape), Level menu (a standard select), Start game. A message says what is still missing if Start game is pressed too early. The game opens in a modal dialog that holds focus and closes with Escape or the Close game button.
3. Question heading receives focus, then the four answer buttons in order
4. Feedback heading receives focus, then the Go to the grid or Continue button
5. Focus moves to the enemy grid. Arrow keys move between squares and Enter fires.
6. End screen heading receives focus, then Play again and Change question set
7. Sound and Close game buttons are in the bar at the top of the dialog

## 5. Screen reader testing

Not yet tested with a screen reader. The markup was written for screen reader use (landmarks, labels on every square, live announcements for every hit, miss and sunk ship), but no reader has been run against it.

## 6. Known limitations and remediation plan

- The 3D battlefield is drawn on a canvas that is hidden from assistive technology. The regular grid buttons stay in the page for keyboard and screen reader use, and the square in focus is highlighted in the 3D view. Mouse and touch players click the 3D grid directly.
- If the 3D library cannot load, WebGL is unavailable, or the player has "reduce motion" turned on, the game uses the flat boards.
- The opening intro plays by itself when the page loads. It tells a short story for about 40 seconds, with each line on screen for about six seconds, then waits on the title for the player to press Press start. A Skip intro button is there the whole time (WCAG 2.2.2). The directions are also in the How to play window, opened with the "?" button. With "reduce motion" on, the intro is skipped entirely.
- Theme music starts with the intro where the browser allows it, and otherwise when the player presses Press start or Skip intro, and a sound button in the banner turns it off (WCAG 1.4.2). It fades out when the game starts.
- Screen reader testing is still needed. Plan: run one full game in VoiceOver or NVDA and confirm the announcements read in a sensible order.
- A blind player can fire on the enemy grid and hears every result, but the layout of their own fleet is summarized (ships afloat and hits taken) instead of read square by square.
- Sound effects have no captions. Every sound has a matching text announcement, and sound can be turned off.

## 7. Reviewer

Prepared by Claude for Dr. Sharilyn Rennie. Awaiting her review.

## Update, November 15, 2026 (phone layout, levels, music)

- Topic menu: tapping or clicking a body system name now checks it. Before, the menu closed without selecting. Fixed by making the menu container focusable by script only (tabindex -1). Keyboard order is unchanged.
- Phone layout: single column, question card first, battlefield below. Enemy grid squares are about 39 px wide on a 390 px phone, which meets the WCAG 2.2 minimum target size of 24 px (2.5.8, AA) but not the 44 px AAA size (2.5.5). The keyboard and screen reader grid is unchanged.
- Wording: "click" changed to "pick" so the hints fit touch, mouse and keyboard.
- Levels: Easy uses course cards tagged DOK 1. Advanced uses DOK 2 and 3. Expert has starter sets only so far.
- Music: the theme now starts on the first tap, click or key press if the browser blocked it at page load. The music note button still turns all sound off (1.4.2 Audio Control).
- Tested on an emulated iPhone 13 in Chromium only. Not yet tested on a real phone or with a phone screen reader (VoiceOver, TalkBack).

## Update, November 15, 2026 (phone view switching)

- On screens up to 860 px wide the game shows one view at a time: the question card, or the battlefield after "Go to the grid". The battlefield stays up until the shots are used, then the next question returns. Nothing depends on scrolling, which was unreliable inside the Kajabi page.
- The hidden view is removed from the tab order and from screen readers (display none for the card, visibility hidden for the battlefield). The keyboard and screen reader grid is unchanged.
- Top bar on phones is shorter (about 133 px, was 196 px) so the question card starts higher.
- Scroll jumps are instant, with no smooth scrolling.
- Tested at emulated phone size (390 px) and laptop size (1280 by 640) in Chromium. Not yet tested on a real phone or inside Kajabi.

## Update, November 15, 2026 (resume, rank, host scrolling)

- Resume game: closing the game window (Close game, Escape, or a phone's back gesture) pauses the game. A Resume game button appears on the start page. This prevents losing a game through an accidental action (WCAG 3.3.4 spirit, error prevention).
- The opening story plays once per visit. A page reload goes straight to the start page.
- Rank: total correct answers on the device set a rank (Ensign to Fleet Admiral). Saved in the browser's local storage only. No name, no account, nothing sent to a server. A promotion is announced in the feedback heading and in the live region.
- "Go to the grid" always switches to the battlefield. When the game is inside an iframe it also sends the host page a message (type "iframe-scroll") so the host can scroll to the right place.
- A small build number shows in the footer so the loaded version can be confirmed.

## Update, December 6, 2026 (stockpile mode and blast missiles)

- New "How to play" menu on the start screen with two choices: Fire as you go (the game as it was) and Stockpile, then battle. It is a standard select with a label for screen readers.
- Stockpile, then battle: the player answers 20 questions first. Each right answer adds a missile, each wrong answer gives the enemy one, and three right in a row earns a blast missile. The battle then runs until a fleet is sunk or both sides are out of missiles. A hit does not use up a missile. If the missiles run out, whoever sank more ships wins.
- Missile counts are shown as text on every question, feedback and status card ("Your missiles", "Blast missiles", "Enemy missiles") and are read out after each answer and each shot. Nothing depends on color.
- The blast missile is chosen with two buttons in a labeled group. Each reports whether it is pressed (aria-pressed), and the choice is announced. A blast hits the chosen square and the four squares next to it, and the result is announced as one sentence ("Blast at D4: 2 hits and 3 misses.").
- Contrast: navy on white for the count tags and the unpressed button is 11.5:1, and white on navy for the pressed button is 11.5:1.
- On a phone the view stops at the missile buttons when it is the player's turn, with the grid right under them.
- Tested in Chromium: one full game in the original mode before and after the change, and full stockpile games at about 40%, 80%, 100% and 0% correct, one at phone size (390 px, touch) and one on the 3D battlefield. In every stockpile game the missile counts matched the answers given, and there were no script errors or sideways scrolling. Not tested: a real phone, Safari or Firefox, a screen reader, sound, or the page inside Kajabi.

## Update, December 6, 2026 (points and smaller question text)

- Points in both ways of playing: 100 for a right answer, 50 for a hit, 300 for a ship sunk and 500 for sinking the whole fleet. The score shows in a fourth box in the top bar and on the end screen, with the player's best score for that mode. The best score is saved on the player's device only and is read out with the end-of-game announcement.
- Question text is smaller, with tighter spacing, so a question and its four answers fit on one phone screen. On a phone the answers are about 14.6 px and the question about 16.7 px. Text still reflows and can be zoomed to 200% (1.4.4, 1.4.10).
- Measured in Chromium at 390 px wide over 60 Advanced questions: the tallest question card went from 890 px to 568 px, and every card now fits within 660 px.
- Tested in Chromium: full games in both modes at desktop and phone size and on the 3D board. The score matched right answers, hits and ships sunk in every game, with no script errors or sideways scrolling. Not tested: a real phone, Safari, a screen reader, or the page inside Kajabi.

## Update, December 6, 2026 (miss penalties and the end screen)

- A wrong answer now costs 50 points, and a wrong answer that follows another wrong answer costs 100. The score never goes below zero. The points lost are stated in the feedback text and read out.
- The end screen is rebuilt as a game-style after-action report: a large Victory, Defeat or Draw title, the score counting up, four stat tiles (questions correct, questions answered, enemy ships sunk, your ships lost), the rank line, and the buttons, with the questions to review underneath.
- The large title word is decorative and hidden from screen readers. The heading under it carries the result ("You sank the enemy fleet."), and the result, score and best score are announced together. Win, loss and draw are told apart by the word, not only by its color.
- Contrast on the dark background: gold title and labels 10.5:1, red Defeat title #E2705E 6.3:1 (large text), white numbers 19:1, soft gray text 13:1.
- The radar sweep, the title stamp, the tile fade-in and the score count-up all stop when "reduce motion" is on. The radar is a slow rotation, not a flash.
- The stat tiles are a definition list, so each number is tied to its label. Buttons in this screen have square corners.
- Tested in Chromium at desktop and phone size: wins and losses in both modes, the points checked after every answer, no script errors and no sideways scrolling. Not tested: a real phone, Safari, a screen reader, or the page inside Kajabi.

## Update, December 6, 2026 (soft black, game-style start screen, class leaderboard)

- The page background is soft black (#141416) in place of navy. Contrast on it: white text 18:1, soft gray text 13:1, gold labels 9.9:1.
- The start screen is restyled as a game menu: a large title over the ship photo and a "Mission setup" panel with four numbered choices (Subject, Topic, Level, How to play). Each control now has a visible label as well as its accessible name. The controls, tab order and Start game button are the same as before.
- Field borders on the dark panel are #8A8F98 (5.6:1 against the background, above the 3:1 needed for controls). A checked subject shows a check mark as well as a gold tint.
- Class leaderboard on the end screen. It is optional: a student types a class code from the instructor and a made-up tag, then chooses Post my score. Both fields have visible labels, errors are given as text in a status line that is announced, and the board is a real table with a caption and column headers. The student's own row is marked with the words "(you)", not only color.
- Privacy: only the tag, class code, way of playing, score and question counts are sent, and only when the student chooses to post. No names, emails or accounts. The form tells students not to use their real name. Scores are stored in a Supabase table. Students can add scores and read the board; they cannot change or delete rows.
- Tested: the menu at desktop and phone size with no sideways scrolling; the leaderboard form against a stand-in server (empty and invalid entries refused with a message, one post per game, board drawn with the player's row marked); the database rules directly (valid scores accepted, bad tags, bad class codes and oversized scores refused, changes and deletes refused). Not tested: a real post from a browser to the live database, a real phone, Safari, a screen reader, or the page inside Kajabi.

## December 6, 2026: battle scenes (Build 1206-8)

Files: anatomy-armada.html, index.html, cinematic.js (new), ships folder (new, eight WebP pictures, about 780 KB in total).

What changed
- Each shot the student fires now plays a short 3D scene over the game: target lock, launch, the missile's flight, then a miss (about 4 seconds), a hit (about 5 seconds), or the ship sinking (about 11 seconds).
- The four ships are now carrier, destroyer, submarine and patrol boat, to match the ship artwork. The cruiser was renamed destroyer and the old two-square destroyer was renamed patrol boat. Lengths did not change.
- A Scenes button sits beside the Sound button. The choice is remembered on the device.

Accessibility
- Reduced motion (2.3.3): when the device asks for reduced motion, scenes never play and the Scenes button is hidden. The game uses its earlier plain shot effect.
- Pause, stop, hide (2.2.2): every scene has a Skip button and a Turn scenes off button. Focus moves to Skip when a scene starts and returns to the square the student fired on when it ends.
- Flashes (2.3.1): one flash at impact per scene. Nothing flashes more than three times in a second.
- Screen readers (4.1.3): the scene is decorative. Its canvases and on-screen labels are hidden from assistive technology. The result of the shot is announced by the game's live region after the scene, as before.
- Keyboard (2.1.1): Skip and Turn scenes off are buttons, reachable with Tab and operated with Enter or Space. Target size is 44 px high.
- Contrast (1.4.3): Skip is white on #8A3324 (8.5:1). Turn scenes off is white on near black (over 15:1).
- Sound: scene sounds follow the Sound button.
- Fallback: if cinematic.js or the ships folder is missing, if 3D is not available, or if a picture fails to load, the game plays the earlier plain shot effect.

Tested in Chromium (software rendering)
- Classic mode at 1280 px: miss, hit and sink scenes; Skip; Turn scenes off; all four ship types as targets.
- Stockpile mode at 1280 px: miss, hit and sink scenes.
- Phone size (390 px): miss, hit and sink scenes, scene shown over the board in a 4:3 frame.
- Scene file missing, reduced motion on, and 3D library blocked: the game still plays and marks every shot.

Not tested
- A real phone, Safari, frame rate on older devices, the sound mix inside the game, a screen reader, the Kajabi embed.

Known limits
- Enemy shots do not have a scene yet. They use the earlier effect.
- Ships are built from two flat pictures each, so a view from directly ahead or astern looks stepped. Scene cameras stay at side and three-quarter angles.

## December 6, 2026: night board, enemy shot scenes, deeper red, opening inside an embed (Build 1206-9)

- Board: the 3D battlefield and the flat board now use the same night look as the battle scenes: near-black sea, moonlight, amber grid lines. Grid lines are amber on near black (about 8:1). Hit and miss marks did not change.
- Enemy shots now have a scene too: a threat warning, the incoming missile, then "Missed us", "We are hit" or "Ship lost". About 3.5 seconds, or about 7 when a ship is lost. Same Skip and Turn scenes off buttons, same reduced motion rule, same fallback.
- Red: "Strike" in the title and the Defeat title are #C8321F. On the soft black background that is 3.4:1, which passes for large text (1.4.3 allows 3:1 at this size). It is not used for body text.
- Opening inside an embed: when the game sits inside another page (Kajabi), the opening story, title and Press start button now stay in the top part of the frame (at most 760 px tall, or one and a half times the width on phones), so they are on screen on a phone.
- Tested in Chromium: player and enemy scenes at desktop and phone size, the night board in 3D and flat, the opening inside a tall frame at phone width. No script errors.
- Not tested: a real phone, Safari, a screen reader, the live Kajabi page.

## December 6, 2026: setup row, two-player matches (Builds 1206-10 and 1206-11)

Setup row
- Subject, Topic, Level and How to play are the same height (50 px) and start on the same line, with an even gap. Measured at 1440, 1000, 820 and 390 px wide. No sideways scrolling.

Two-player matches ("Play a classmate")
- One player starts a match and gets a 4 letter code. The other types the code, or opens an invite link that fills it in. The host's subject, topics and level are used on both devices.
- Each player places their own ships (pick a ship, pick a square, Rotate, Shuffle), then presses Ready.
- Each player answers their own questions. A right answer earns a shot at the other fleet and a hit earns another shot. A wrong answer earns no shot. The first to sink all four ships wins. If a player leaves, the other wins.
- A table can play as one team on one device by typing a table name as the tag.
- Privacy: messages go through Supabase Realtime broadcast in the Sandbox-Developer project. Only a tag, the match code and the shots are sent, and nothing is stored on the server. The tag is optional and the form says not to use a real name. The tag is remembered on the device only.
- Capacity: the Supabase organization is on the Pro plan, which allows 500 devices connected at once (Supabase Realtime limits page, checked December 6, 2026). A class of 30 uses 30.

Accessibility of the match box
- It is a modal dialog with a heading. Every input has a visible label. Messages (errors, "the other player is ready") are announced through a status region.
- Ship placement works with the keyboard: the ship buttons, the 49 squares, Rotate, Shuffle and Ready are all buttons. Each square is named with its position and what is on it ("C4, destroyer"). The chosen ship is shown by aria-pressed as well as color.
- Buttons are at least 44 px high. Grid squares are about 40 px on a phone (above the 24 px minimum in 2.5.8).
- Contrast: gold text on soft black 9.9:1, white 18:1, ship squares against empty squares 5.9:1.
- Known limit: the 49 squares are 49 tab stops. Arrow key movement would be better and is not built yet.

Tested in Chromium
- A full match between two browser tabs using a built-in test switch that links the tabs directly: host without a setup is told what to do, the invite link fills in the code, a third player is refused, ships can be moved, turned and shuffled and the layout stays valid, a wrong answer gives no shot, hits, misses and sinkings show on both devices, the winner sees Victory and the other sees Defeat. Run at desktop and phone size, no script errors.
- Solo play still works: player scenes, enemy scenes, and play with the scene file missing.

Not tested
- The live Supabase connection. The test machine cannot reach supabase.co, so the real server path has only been checked against Supabase's documentation. It needs one real match between two devices.
- The Send an invite button's share sheet and text message link (they need a real phone).
- A real phone, Safari, a screen reader, the Kajabi embed.

## December 6, 2026: opening inside an embed, Topic menu loading (Build 1206-12)

- Opening inside an embed: while the opening story and title play, the page behind them is hidden and cut to the same height, so the start screen no longer shows underneath on a phone. The frame grows to full height when the opening ends. Tested in a phone-sized host page that resizes the frame from the height message.
- Topic menu: after a subject is checked the list shows "Loading the topics." and then fills in one go. The built-in starter sets are listed only if a subject's course cards cannot be loaded. Topics checked before a second subject is added stay checked. Tested with a slowed download.

## December 6, 2026: opening plays on every load (Build 1206-13)

- The opening story now plays each time the page loads, reloads included. Before, it played once per browser tab. Skip intro is always available, reduced motion still turns the opening off, and an invite link still goes straight to the Join box. Tested: first load, two reloads, and an invite link.

## December 6, 2026: Expert level off, added cards (Build 1206-14)

- The Expert level is removed from the Level menu for now, and the one Expert set is no longer listed. The cards are still in the file and can be switched back on.
- New file vital-strike-added-cards.js holds cards written for the game to bring thin topics up to 30 Easy and 30 Advanced. The game adds them to the topic with the same id. The course card banks are not changed.
- First batch: 51 cards for Abdominal wall muscles (26 Easy, 25 Advanced). Each has one correct answer, an explanation of it, and a note for each wrong choice. Correct answers are spread across A to D (13, 13, 13, 12).
- These cards were written by Claude and have not been reviewed by Dr. Rennie yet. Each is marked in the file, and a CSV for review was handed over with them.
- Tested: the topic shows 30 questions at each level, the Level menu lists Easy and Advanced only, and a game on the new cards shows an explanation under all four choices.

## December 6, 2026: abdominal wall cards revised and approved

- The 51 added cards for Abdominal wall muscles were reviewed against the Vital Strike Question Bank Quality Standard: 13 kept, 38 revised, no wrong keyed answers, 7 misleading statements corrected, 18 DOK levels changed.
- Dr. Rennie confirmed the arcuate line is outside the course objectives, so no card mentions it, and approved the cards that were marked for her review.
- vital-strike-added-cards.js now holds the revised cards. By the revised DOK levels they are 37 Easy and 14 Advanced, so the topic has 41 Easy and 19 Advanced in the game. Advanced is still below target.
- Every card has feedback for all four choices. Tested: the topic loads 41 and 19, and a game starts on the Advanced set.

## Build 1207-1: Class game (projector plus phone answer pads)

Date: December 7, 2026. Files covered: anatomy-armada.html, index.html.

What changed
- New Class game button on the setup screen. The instructor chooses the percent correct needed to fire (50 to 90, default 80), the time for each question, and whether one student who answered correctly picks the square.
- The projector screen shows a room code and a QR code. Phones open an answer page (address ends in ?class=CODE) or join by typing the code.
- Phones show the question and four answers, then the correct answer with its explanation. One student may get a grid to pick the square.
- Privacy: phones send a random device id, the answer picked and a square. No names, no accounts, nothing stored on a server. The id and the phone's own answers stay in that browser tab's session storage only.

WCAG 2.2 AA
- Class game window: labelled selects, checkbox and code field (label for and id), status messages in a role=status region, focus moved into the window when it opens.
- Projector question card in a class game: answers are plain text, not buttons, so nothing unusable is in the tab order. The answered count is in an aria-live region. Show the answer is a button.
- Phone answer page: one main landmark, h1 with the room, the question as h2, answers are buttons with aria-pressed, minimum height 56px. Grid squares are buttons named by square (A1 to G7) with hit or miss in the name, each about 48px on a 390px phone. Focus moves to the heading when the screen changes.
- Results never rely on color alone: text says Correct, Not quite, hit or miss.
- Contrast: white on #141416 is 18.3:1, gold #E0B861 on #141416 is 9.9:1, soft text #D5DAE6 on #141416 is 13.1:1, dark text #141416 on white answers 18.3:1 and on the gold chosen answer 9.9:1, white on the maroon hit square #8A3324 is 8.6:1.
- No new motion was added. The timer is text.

Tested (automated, one projector page and five phone pages at 390 by 844, messages over the local test switch)
- Room opens, QR code drawn, five phones join and are counted.
- 80 percent correct earns the shot, 60 percent gives the enemy the shot, an unanswered phone counts against the class.
- Question closes when everyone has answered, when the timer ends, and when Show the answer is pressed.
- A random correct student gets the grid only after Go to the grid, fires, and keeps the shot after a hit. The instructor can fire from the projector.
- Late joiner and a reloaded phone catch up. End of game and closing the room reach the phones. A solo game still works afterward.
- No console errors.

Not tested
- The live connection through the server with real phones on classroom wifi (the two-player mode uses the same service and works live).
- The QR code library loading from the public CDN on the live site (the test supplied the same library locally). If it fails to load, the room code and link still show.
- A screen reader on a real phone. Keyboard and names were checked in code only.

Known limits
- Fire as you go rules only. Stockpile mode is not offered in a class game.
- The instructor's device keeps the room. If that page reloads, open a new room.
