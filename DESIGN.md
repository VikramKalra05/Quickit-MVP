# Design System Strategy: Hyperlocal Cyberpunk

## 1. Overview & Creative North Star: "The Neon Grid"
The Creative North Star for this design system is **The Neon Grid**. Unlike generic e-commerce platforms that prioritize flat, safe layouts, this system treats the interface as a high-fidelity digital terminal. We are blending the gritty, high-contrast aesthetics of a futuristic cityscape with the precision of a professional data tool.

To move beyond a "template" look, we employ **Intentional Asymmetry**. Containers should not always be perfectly balanced; small decorative "data fragments" or offset glow effects break the rigid grid. We use overlapping elements—such as a product image bleeding over its container’s edge—to create a sense of three-dimensional space within a two-dimensional screen.

---

## 2. Colors & Surface Logic
The palette is rooted in a deep, void-like atmosphere, punctuated by high-energy gas-discharge hues.

### The Palette (Material Design Tokens)
*   **Background (`#131318`):** The absolute base. It is not pure black, allowing for "darker-than-background" shadows.
*   **Primary Cyan (`#00f5ff`):** The "User Intent" color. Used for confirmations and primary actions.
*   **Secondary Magenta (`#ffb0cf`):** The "Discovery" color. Used for brand moments and shopping highlights.
*   **Tertiary Amber (`#ffb952`):** The "Attention" color. Used for warnings, pending states, and prices.

### The "No-Line" Rule
Traditional 1px solid borders are strictly prohibited for sectioning. To define space:
1.  **Tonal Shifts:** Place a `surface-container-low` section against a `surface` background.
2.  **Luminescent Definition:** Use the `primary-container` color at 10% opacity as a subtle "wash" to define a region.
3.  **Scanline Dividers:** Instead of lines, use a 2px tall repeating pattern of noise or a gradient fade.

### Surface Hierarchy & Nesting
Treat the UI as a series of stacked hardware modules. 
*   **Base:** `surface-dim` (The deep background).
*   **Section:** `surface-container-low` (Subtle lift for categories).
*   **Card:** `surface-container` (The main interactive surface).
*   **Floating/Active:** `surface-bright` with `backdrop-blur` (Glassmorphism).

---

## 3. Typography
The typography system balances "Tech-Utility" with "High-Readability."

*   **Display & Headline (Space Grotesk):** These are your "Editorial" voices. Use `headline-lg` for glitch-effect titles. The wide apertures and geometric construction of Space Grotesk feel engineered and futuristic.
*   **Body (Plus Jakarta Sans):** For descriptions and merchant details. This clean sans-serif ensures that even in a high-contrast environment, readability is never sacrificed.
*   **Labels & Prices (Space Grotesk - All Caps/Monospaced feel):** Use `label-md` for prices and status pills. These should feel like data readouts on a HUD (Heads-Up Display).

---

## 4. Elevation & Depth: Tonal Layering
We do not use standard drop shadows. Depth is an emission of light, not a casting of shadow.

*   **The Layering Principle:** Stacking tiers (e.g., `surface-container-lowest` on `surface-container-low`) creates a "recessed" look. To "lift" an object, use `surface-bright` with a 15% opacity `primary` glow.
*   **Ambient Glows:** Floating elements (like the Bottom Nav) use a large-radius (24px), low-opacity (8%) glow matching the `primary` or `secondary` token, rather than black shadows.
*   **The "Ghost Border" Fallback:** If a container needs a edge, use `outline-variant` at 15% opacity. It should look like a faint light leak, not a stroke.
*   **Glassmorphism:** For the mobile bottom navigation, use a `surface-container` color with 70% opacity and a `20px blur`. This allows the "neon" of the scrollable content to bleed through as the user browses.

---

## 5. Components

### Buttons
*   **Primary:** Solid `primary-container`. On hover, trigger a "flicker" animation (opacity shift 100% -> 80% -> 100% in 50ms).
*   **Secondary:** `outline-variant` "Ghost Border" with `secondary` text.
*   **State:** Use `primary-fixed-dim` for pressed states to simulate a "power-down" effect.

### Shop & Product Cards
*   **Visual Structure:** No dividers. Separate the image from the text using a `1.1rem` (5) spacing gap.
*   **Edge Treatment:** Apply a `primary` glow to the top-left and bottom-right corners only (asymmetric glow) to mimic hardware LEDs.

### Status Pills
*   **Pending:** `tertiary-container` text on `surface-container-high` background.
*   **Confirmed:** `primary-container` text.
*   **Delivered:** Custom Green (Success) glow.
*   **Cancelled:** `error` token.
*   *Note:* All pills use `Space Grotesk` All-Caps at `label-sm` size.

### Input Fields
*   **Style:** `surface-container-lowest` background. No border. A 2px `primary` underline that expands from the center on focus.
*   **Helper Text:** Use `label-sm` with a monospace feel to look like system terminal feedback.

---

## 6. Do's and Don'ts

### Do
*   **DO** use the Spacing Scale strictly. Cyberpunk can feel cluttered; generous use of `2.25rem` (10) and `3.5rem` (16) vertical spacing is required to maintain a premium editorial feel.
*   **DO** use 0px border radius. Sharp edges are mandatory to maintain the "Hardware/Terminal" aesthetic.
*   **DO** use subtle noise textures on large `surface` areas to prevent "flat" digital banding.

### Don't
*   **DON'T** use rounded corners. Even a 2px radius breaks the aggressive, tech-first immersion of this system.
*   **DON'T** use standard blue/grey shadows. They muddy the neon palette.
*   **DON'T** use icons with varying stroke weights. Use a consistent, thin-line icon set that matches the `outline` token weight.