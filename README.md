# Medieval Defense

A browser-based tower defense game where you defend your village from waves of enemies using a variety of strategic towers. Built with Vanilla JavaScript and HTML5 Canvas.

## Features

*   **Diverse Tower Types:**
    *   **Archer:** Reliable basic tower with balanced stats.
    *   **Mage:** Long-range sniper that deals high damage to single targets.
    *   **Cannon:** Heavy artillery that deals splash damage to groups of enemies.
    *   **Ballista:** Rapid-firing tower for handling fast, weak enemies.
    *   **Tesla:** Unleashes lightning attacks.
    *   **Frost:** Slows down enemies, giving your other towers more time to attack.

*   **Deep Upgrade System:**
    *   Customize each tower with upgrades for **Damage**, **Range**, and **Speed**.
    *   **Strategic Choices:** Towers are limited to a maximum of 5 total upgrades, and you can only specialize in 2 upgrade paths per tower. Choose wisely!
    *   **Visual Progression:** Towers grow visually stronger, emitting glows and particles as they are upgraded.

*   **Dynamic Gameplay:**
    *   **Wave System:** Fight through increasingly difficult waves of enemies with scaling health and speed.
    *   **Economy:** Earn gold by defeating enemies to build more towers and purchase upgrades.
    *   **Game Speed:** Toggle between 1x and 2x game speed to pace the action.
    *   **Auto-Start:** Option to automatically start the next wave for continuous action.

*   **Save & Load:**
    *   Your progress (money, lives, wave, map state) is saved locally so you can resume your game later.

*   **Rich Visuals:**
    *   Procedurally generated backgrounds including dynamic skies, mountains, forests, and a detailed town.
    *   Visual effects like particle explosions, screen shake, and floating combat text.

## How to Play

1.  **Start the Game:** Open `index.html` in your web browser.
2.  **Place Towers:**
    *   Click on a tower icon in the bottom menu to select it.
    *   Click on the grass area of the map to place the tower.
    *   Ensure you have enough gold (displayed in the top stats bar).
3.  **Defend:**
    *   Click "Start Wave" to begin the enemy assault.
    *   Enemies will travel along the path towards the village.
    *   Your goal is to kill them before they reach the end of the path.
4.  **Upgrade:**
    *   Click on any placed tower to open the Upgrade Panel on the right.
    *   Spend gold to improve the tower's stats.
    *   You can also sell towers if you need to reorganize your defense.
5.  **Status:**
    *   Keep an eye on your Lives (HP). If it reaches 0, the game is over.

## Technologies

*   **HTML5 Canvas:** For high-performance 2D rendering.
*   **Vanilla JavaScript:** Core game logic, physics, and rendering without external game engines.
*   **CSS3:** Styling for the UI overlays and menus.

## Installation

No installation required! Since this is a client-side web application:

1.  Clone or download the repository.
2.  Open the `index.html` file in any modern web browser (Chrome, Firefox, Edge, Safari).
