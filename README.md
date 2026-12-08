# ⚔️ Brawl-Sticks 2D: Story Arcade & Arena Brawler (`v3.8.0`)

A fast-paced, high-performance 2D Stickman Fighting Web Game built using **HTML5 Canvas**, **Vanilla JavaScript**, and **Synthesized Web Audio API**. Play solo in **Story Arcade Mode** through a 5-stage tournament ladder ending in a giant **Final Boss Battle**, practice against smart AI, battle a friend locally, or jump into a 4-fighter **2v2 Team Brawl**!

![HTML5 Canvas](https://img.shields.io/badge/Engine-HTML5_Canvas-00f0ff?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/Logic-Vanilla_JS-ffd700?style=for-the-badge)
![Web Audio](https://img.shields.io/badge/Audio-Synthesized_Web_Audio-ff0055?style=for-the-badge)
![PWA Ready](https://img.shields.io/badge/PWA-100%25_Offline-00ff66?style=for-the-badge)
![Gamepad](https://img.shields.io/badge/Gamepad-HTML5_API-purple?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-v3.8.0-00ff66?style=for-the-badge)

---

## 🌟 Major Features in v3.5.0

### 🎮 1. HTML5 Gamepad & Controller API Support
* **Plug-and-Play**: Connect Xbox, PlayStation, or generic USB/Bluetooth controllers anytime.
* **Status Badge**: Glowing `🎮 GAMEPAD CONNECTED` status indicator in the top navigation bar.
* **Full Mapping**: Move, jump, light attack, heavy attack, block/parry, evasive dash, cinematic ultimate, and pause directly from your gamepad.

---

### ⚡ 2. Ghost Health (Damage Trail Lag Bar)
* **Fighting Game Polish**: Health bars now feature an underlying golden "ghost trail" (`#ffd700`) that holds and smoothly shrinks over 450ms when damage is taken.
* Works seamlessly across 1v1, Story Arcade, and 2v2 modes.

---

### 📱 3. Progressive Web App (PWA) & 100% Offline Capability
* **Installable**: One-click install via the `INSTALL APP` button or browser install prompt.
* **100% Offline**: Integrated `sw.js` cache-first Service Worker caches all game assets, canvas renderer, styles, and synth sound engine for zero-connection play.
* **Custom App Icon**: Includes 512×512 high-resolution neon vector clash icon and standalone landscape manifest.

---

### 🏆 4. Career Stats & Trophies System with Secret Unlockable Hats
* **Persistent Career Records**: Tracks Matches Played, Matches Won, Win Rate %, Boss Clears, Highest Combo Hits, and Flawless/Perfect Rounds in `localStorage`.
* **Trophy Achievements**:
  * 🩸 **First Blood**: Win your first match.
  * 👑 **Overlord Slayer**: Defeat the Stage 5 Shadow Overlord in Arcade Mode &rarr; **Unlocks Secret Hat: DEMON (Crimson Glowing Horns)**!
  * 🔥 **Combo God**: Pull off a 10+ hit combo &rarr; **Unlocks Secret Hat: HALO (Golden Glowing Halo)**!
  * 🌟 **Untouchable**: Win a round without taking any damage &rarr; **Unlocks Secret Hat: VALKYRIE (Cyan Winged Helm)**!
  * 👁️ **Wave Survivor**: Reach Wave 5 in Endless Survival Mode &rarr; **Unlocks Secret Hat: PHANTOM (Violet Cyber Visor)**!
* **Showcase Modal**: View career metrics and unlocked trophies by clicking `🏆 TROPHIES` in the top header or pause menu.

---

### 💨 5. Evasive Dash & Hit-Stop Micro-Freeze Impact Frames
* **Evasive Dash**: Press `Shift` (P1), `Numpad 0` (P2), `RB` (Gamepad), or the on-screen `DASH` touch button for 14 frames of invulnerability with fading holographic afterimages.
* **Hit-Stop Impact Frames**: Heavy strikes and projectile collisions briefly freeze the frame for 2–4 micro-frames, delivering crisp, visceral arcade impact before physics resumes.

---

### 📜 6. Story Arcade Pre-Match Dialogue Cutscenes
* **Pre-Fight Comic Overlays**: Pre-fight dialogue overlays featuring character avatar portraits, speaker titles, and stage taunts across all 5 ladder stages.
* **Final Boss: Shadow Overlord**: 350 HP Shadow Overlord with 2-phase Boss Rage Mode at 50% HP.

---

### ⚡ 7. Perfect Parry & Counter-Attack System
* **Frame-Perfect Counter**: Tapping Block initiates a **6-frame (0.1s) Perfect Parry Window**.
* **Zero Damage & Attacker Stun**: Timed blocks take 0 damage, trigger a bright golden shockwave, play a metallic chime, and stun the attacker for 24 frames!

---

### 🎬 8. Ultimate Move Cinematic Camera Zoom
* Activating a Signature Special (`⚡ ULT`) triggers a 30-frame cinematic freeze with 1.35x zoom and glowing letterbox skill banners.

---

### 🎵 9. Multi-Layer Web Audio Synthwave Music Engine
* Multi-oscillator 80s synthwave basslines, arpeggios, and hi-hat percussion generated procedurally in real-time.
* Speeds up tempo dynamically when entering critical low HP!

---

### 🥷 10. 8 Unique Character Classes & Signature Specials (`⚡ ULT`)

| Class Icon & Name | Specialty | Signature Special Move (`⚡ ULT`) |
| :--- | :--- | :--- |
| **🥷 NINJA** | High Speed & Agility | **Shadow Teleport Slash**: Instantly teleports behind target for a whirlwind slash |
| **🥊 BRAWLER** | High HP & Tankiness | **Earthbreaker Foot Slam**: Slams ground sending rock debris & launch shockwaves |
| **🔮 WEAVER** | Ranged Energy Attacks | **Supernova Plasma Sphere**: Fires a glowing plasma orb projectile across arena |
| **⚔️ KNIGHT** | Balanced Melee Fighter | **Phantom Blade Execution**: High-speed slide dash extending phantom beam blade |
| **⚡ STORM** | Lightning Ranged Spells | **Lightning Spear Thunder Storm**: Fires high-velocity thunderbolt spear |
| **🏹 HUNTER** | Multi-Arrow Ranged | **Celestial Arrow Volley**: Shoots a 3-arrow spread projectile barrage |
| **🔥 INFERNO** | Heavy Fire Attacks | **Volcanic Flame Pillar**: Erupts a giant fiery pillar with camera shake |
| **☯️ MONK** | Martial Ki Energy | **Dragon Palm Ki Blast**: Releases a concentrated Ki palm blast |

---

### 🌋 11. Interactive 2D Stage Arenas & Hazards
* **🌋 VOLCANIC MAGMA PIT**: Magma floor burn edges and falling fire meteorites.
* **🌆 CYBERPUNK NEON ROOFTOP**: Elevated cyber catwalks and electric perimeter shock fences.
* **⛩️ CELESTIAL SKY DOJO**: Floating sky platforms with falling sakura cherry blossom petals.
* **🌑 VOID CITADEL**: Shadow Overlord's obsidian citadel with elevated platforms and void lightning strikes.

---

## 🎮 Controls & Keybindings

### Player 1 (Left Side / Blue Team)
* **Move Left / Right**: `A` / `D` (or Left / Right Arrow in 1P mode)
* **Jump**: `W` (or Up Arrow)
* **Block / Slide / Parry**: `S` (or Down Arrow)
* **Evasive Dash**: `Left Shift`
* **Light Punch**: `F` (or Left Mouse Click)
* **Heavy Kick**: `G` (or Right Mouse Click)
* **Signature Special (`⚡ ULT`)**: `H`

### Player 2 (Right Side / Red Team)
* **Move Left / Right**: `Left Arrow` / `Right Arrow`
* **Jump**: `Up Arrow`
* **Block / Slide / Parry**: `Down Arrow`
* **Evasive Dash**: `Numpad 0`
* **Light Punch**: `J`
* **Heavy Kick**: `K`
* **Signature Special (`⚡ ULT`)**: `L`

### 🎮 Gamepad / Controller (Player 1 & Handheld Consoles)
* **Move / Block (Ground) / Drop Platform**: Left Analog Stick / D-Pad
* **Jump**: `A` / `Cross` (Button 0)
* **Evasive Dash**: `B` / `Circle` (Button 1)
* **Light Attack (3-Hit Combo)**: `X` / `Square` (Button 2)
* **Heavy Attack / Air Dive (`Down + Heavy`)**: `Y` / `Triangle` (Button 3)
* **Signature Special (`⚡ ULT`)**: `RB` / `R1` or `RT` / `R2` (Button 5 / 7)
* **Pause / Resume**: `Start` / `Options` (Button 9)
* **Full Handheld Menu Navigation**: `D-Pad / Stick` moves selection, `A` confirms, `B` goes back/closes modals, `LB` fills Ult & `Select` toggles Hitboxes in Training Dojo.

### General Shortcuts
* **Pause / Resume Match**: `P` or `ESC` (or HUD `⏸️ PAUSE` button)

---

## 📜 Changelog & Version History

### Version 3.8.0 (Latest Release)
* **📱 Full Handheld & Mobile Support**: Overhauled touch controls with hold-to-block/slide, a dedicated `⬆️ JUMP` touch button, `touchcancel` safety, haptic feedback (`navigator.vibrate`), safe-area full-screen mobile modals, auto-hiding touch controls when a gamepad connects, and full **Gamepad Menu Navigation** (`D-Pad` + `A` Confirm + `B` Back) for Steam Deck / ROG Ally / mobile controllers.
* **♾️ Endless Survival Mode & 4th Trophy**: Fight scaling enemy waves (with Boss waves every 5th round and `+35%` HP recovery between waves), tracked in `CareerManager` with the **Wave Survivor** trophy unlocking the secret **👁️ PHANTOM** visor.
* **🥊 3-Hit Light Combo Chains & Aerial Dive Kick**: Chain Light Attacks (`Jab → Cross → Launching Uppercut`) and press `Down + Heavy` while airborne for a fast **Aerial Dive Kick**.
* **🤝 2P Co-op in 2v2 Team Brawl**: Added a `CPU ALLY` / `P2 CO-OP` toggle so Player 2 can fight alongside Player 1 against two CPUs.
* **🎵 Per-Arena Synthwave Music, Volume Sliders & Compact Setup**: Added unique synth scales for all 4 arenas, persisted Music/SFX volume sliders in Settings, and a compact 4×2 class picker grid.

### Version 3.7.0
* **🥋 Training Dojo Mode & Hitbox Visualizer**: Added a dedicated practice mode with infinite timer (`∞`), auto-regenerating HP, Dummy behavior toggle (`STAND` / `BLOCK` / `SPAR`), instant Max Ult (`R`), and live hitbox/hurtbox overlay (`F1`).
* **🌑 4th Arena — Void Citadel**: Added the **Void Citadel** stage with elevated shadow platforms and periodic void strikes (now also the Stage 5 Final Boss arena).
* **🎯 Class-Aware Ranged AI**: `WEAVER`, `STORM`, `HUNTER`, and `MONK` CPUs now zone at mid-range and fire ranged Heavy projectiles instead of blindly rushing into melee.
* **💨 Double-Tap Dash & UI Polish**: Implemented `220ms` double-tap directional dash, human-readable keybind labels, consistent `🏠 MAIN MENU` reset to Mode Select, and fixed setup modal clipping on shorter viewports (`v4.4.0` cache).

### Version 3.6.0
* **60Hz Fixed-Timestep Physics**: Normalized `gameLoop()` with a `60Hz` accumulator so movement, projectiles, and AI run at identical speed on 60Hz, 120Hz, and 144Hz+ displays.
* **Perfect Parry & Combo Fixes**: Passing `attacker` in melee collisions now properly stuns & cancels the attacker's swing on Perfect Parry; `comboTimer` now decays after 75 frames between hits.
* **Bespoke Ultimates & Ranged Heavy Moves**: Added custom Ultimate animations, projectiles, and hitboxes for `INFERNO` (Volcanic Flame Pillar), `MONK` (Dragon Ki Wave), `STORM` (Thunder Spear), and `HUNTER` (3-Arrow Fan Volley), plus ranged Heavy attacks for caster/bow classes and a Class Info Strip in setup.
* **Elevated Platforms & Dynamic Music**: Added one-way floating platforms to **Cyber Rooftop** and **Celestial Sky Dojo** (press `S` / `Down` to drop through), plus automatic fast-tempo synthwave music below 30% HP.
* **2v2 HUD & Clean Round Resets**: Added `P3`/`P4` class badges, special meters, distinct ally colors, overhead role tags, frame-driven countdowns (safe to pause/exit mid-countdown), round hazard cleanup, `LICENSE`, and aligned Service Worker cache (`v4.3.0`).

### Version 3.5.5
* **Reduced Dash / Leap Velocity**: Reduced evasive dash and leap speed from `14.0` down to `10.0` px/frame for balanced, controllable movement.
* **Cache Busting**: Bumped Service Worker & asset query strings to `v4.2.5`.

### Version 3.5.4
* **2.5 px/frame CPU Speed Cap**: Specifically set and capped CPU movement speed to `2.5` px/frame max in 1v1 and Story Arcade modes for casual/beginner friendly pacing.
* **Cache Busting**: Bumped Service Worker & asset query strings to `v4.2.3`.

### Version 3.5.3
* **15% Additional Speed Reduction**: Reduced base ground movement speed by an additional 15% (`3.78` -> `3.21` px/frame) across all game modes for smooth, readable arcade movement.
* **Instant Asset Cache Busting**: Updated Service Worker and HTML5 script cache tags to `v4.2.2`.

### Version 3.5.2
* **Tighter Tactical Movement**: Reduced base ground movement speed by 10% across all game modes (`4.2` -> `3.78` px/frame) for improved spacing and combat control.

### Version 3.5.1
* **Beginner CPU Difficulty**: Reduced CPU hit speed & aggression. Restricted CPU blocking, parrying, and dodging to Hard mode only (disabled in Easy & Normal).
* **Faster Ultimate Comeback Charge**: Boosted `⚡ ULT` signature special meter gain when taking damage from +20 to +45.

### Version 3.5.0
* **HTML5 Gamepad API**: Plug-and-play Xbox, PlayStation, USB controller support with auto-mapping.
* **Ghost Health**: Delayed golden damage trail lag bars for fighters.
* **PWA & Offline Mode**: `manifest.json`, high-res SVG app icon, Service Worker cache-first offline capability, and install button.
* **Career & Trophies**: Persistent career record tracking and 4 trophies with 3 secret hats (`DEMON`, `HALO`, `VALKYRIE`).
* **Evasive Dash & Hit-Stop**: Invulnerable dash with fading afterimages and micro-freeze hit-stop impact frames.

### Version 3.0.0
* Added Story Arcade dialogue cutscenes, Perfect Parry counter system, Ultimate Move cinematics, and multi-layer synthwave Web Audio music engine.

### Version 2.9.3
* Multi-step menu flow, settings gear modal, dynamic color victory announcements, exit game screen, and tactical combat pacing balance.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
