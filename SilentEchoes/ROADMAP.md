# Silent Echoes: Project Roadmap & Architecture

## 1. Game Overview
**Title:** Silent Echoes
**Genre:** 2-Player Co-op Online Horror
**Platforms:** PC & Mobile (Cross-platform)
**Core Hook:** "Your voice is your enemy." The game uses real-time microphone input to trigger the AI Entity's aggression.

---

## 2. Level Design & Architectural Layout

### Map A: 2-Floor Shopping Mall
*   **Atmosphere:** Flickering neon lights, desolate hallways, eerie mall music echoes.
*   **Level 1 (Ground Floor):**
    *   **Central Atrium:** Wide open space, dangerous because of lack of cover.
    *   **Department Stores:** Tight aisles, plenty of hiding spots behind counters.
    *   **Food Court:** Scattered chairs and tables (physics objects that make noise if bumped).
    *   **Security Room:** Contains the 'Master Key' or monitor feed.
*   **Level 2 (First Floor):**
    *   **Bridge Walkways:** Overlook the atrium.
    *   **Cinema Complex:** Dark, narrow corridors, jumpscare potential.
    *   **Staff Corridors:** Service elevators and maintenance stairs.
*   **Objective:** Find 3 'Power Fuses' to restore power to the Main Exit Gate.

### Map B: Haunted School
*   **Atmosphere:** Cramped, claustrophobic, heavy fog in courtyard.
*   **Ground Floor:**
    *   **Classrooms:** Interconnected via vents.
    *   **Principal's Office:** Requires 'Silver Key'.
    *   **Gymnasium:** Large echoey space where mic sensitivity is increased.
*   **Basement:**
    *   **Boiler Room:** Hot, noisy environment that can mask player footsteps but not screams.
    *   **Locker Rooms:** Hiding spots.
*   **Objective:** Collect 4 'Ritual Pages' and burn them in the Courtyard to open the Front Gate.

---

## 3. Game Loop Logic

1.  **Spawn:** Players start in a 'Safe Zone' (Van or Entrance).
2.  **Scavenge:** Search for items (Keys, Flashlight batteries, Quest items).
3.  **Interaction:**
    *   **Locked Doors:** Require specific keys or lockpicking minigame.
    *   **Noise Makers:** Bumping into chairs or dropping items generates 'Sound Events'.
4.  **The Threat:** The Entity wanders. If a player speaks/screams above the threshold, the Entity transforms and hunts.
5.  **Exit Sequence:** Once objectives are met, a loud alarm sounds, triggering a 'Final Hunt' where the Entity knows player locations.

---

## 4. Monetization & Economy System

### Currency: Soul Coins
*   **Earned by:** Completing levels, surviving long durations, finding hidden 'Soul Remnants'.
*   **Used for:** Character skins, flashlight upgrades, noise-dampening boots (temporary buffs).

### Real-Money Integration (IAP)
*   **Top-up Menu:** Buy bundles of Soul Coins.
*   **Architecture:**
    *   **Client:** Unity IAP listener.
    *   **Server:** Verify receipt with Apple/Google Play store.
    *   **Database:** Update `user_balance` in the cloud.

---

## 5. System Architecture
*   **Engine:** Unity 2022.3+
*   **Networking:** Photon Fusion or Pun 2 (Room-based matchmaking).
*   **Voice:** Photon Voice 2 (Integrated with decibel detection).
*   **AI:** NavMesh-based Pathfinding with custom FSM.
