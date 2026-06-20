# Silent Echoes: Game Preview & Walkthrough

## 1. Gameplay Preview: The "Mall" Experience
You and your partner spawn in the **Security Van** outside the Shopping Mall.
- **Goal:** Find 3 Power Fuses hidden in the mall to power the Exit Gate.
- **The Catch:** The "Entity" is wandering the halls. She looks like a beautiful, weeping woman from a distance.
- **The Rule:** If you talk too loud (Microphone Input) or run (Footstep noise), she transforms into a multi-limbed nightmare and sprints toward you.

### Visualizing the Mall Layout (ASCII)
```text
FLOOR 1 (Ground)
+---------------------------------------+
|  [SECURITY]       [CLOTHING STORE]    |
|      |                   |            |
| [EXIT GATE] <---- [CENTRAL ATRIUM]    |
|      |          (Hiding Spot: Trash)  |
|  [FOOD COURT]     [TOY STORE]         |
+---------------------------------------+

FLOOR 2 (Upper)
+---------------------------------------+
|  [CINEMA 1]       [CINEMA 2]          |
|      \               /                |
|       \---[BRIDGE]---/                |
|      /               \                |
|  [ARCADE]         [RESTROOMS]         |
+---------------------------------------+
```

---

## 2. Technical Core: How the Code Works

### A. The Ears (MicInputHandler.cs)
This script acts as the "Player's Betrayal". It listens to your real-world voice.
- **Decibel Check:** If your room noise > 0.5 (Threshold), it sends a signal.
- **Impact:** The Entity immediately gets your current `Vector3` position.

### B. The Brain (EntityAI.cs)
A 5-stage Finite State Machine synchronized via Photon PUN 2:
1. **Idle:** Standing still, breathing heavily.
2. **Wandering:** Walking between waypoints (low threat).
3. **Hearing:** Triggered by Mic. The Entity rushes to the sound source.
4. **Chasing:** If she sees you during the Hearing phase, she locks on.
5. **Attacking:** The jumpscare/death trigger.

### C. The World (InteractableObject.cs)
Handles the "Search & Escape" loop:
- Synchronized doors (if you open a door, your friend sees it open).
- Item pickups (if you take a Fuse, it disappears for both).

---

## 3. Getting Started in Unity

1. **Import Photon PUN 2:** From the Unity Asset Store.
2. **Setup NavMesh:** Bake the 'Shopping Mall' environment floor.
3. **Setup Mic:** Attach `MicInputHandler.cs` to the Player Prefab.
4. **Setup AI:** Attach `EntityAI.cs` to your Horror Model.
   - Assign the "Beautiful" and "Terrifying" versions of your 3D models to the script slots.
5. **Connect:** Use `NetworkManagerSimple.cs` on an empty GameObject in your Lobby scene.

## 4. Like Games
- **Phasmophobia:** For the voice-recognition horror.
- **Don't Move:** For the mic-sensitive mechanics.
- **Lethal Company:** For the co-op scavenging and proximity chat.
