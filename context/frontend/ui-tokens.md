# 🎨 Frontend Design Tokens & Visual Hierarchy

> **System:** Virtual Karaoke World (VKW)  
> **Target Display:** Vertical Livestream 9:16 (1080 x 1920 px) in OBS Studio Browser Source

---

## 1. Color Palette (Cyberpunk Neon KTV)

```css
:root {
  /* Primary Cyber Accents */
  --color-neon-pink: #FF007F;
  --color-neon-purple: #8A2BE2;
  --color-neon-cyan: #00F0FF;
  --color-neon-gold: #FFD700;
  
  /* Status & Team PK Accents */
  --color-pk-red: #FF3366;
  --color-pk-blue: #0088FF;
  --color-success: #00FF88;
  --color-warning: #FFBB00;
  --color-danger: #FF2244;

  /* Stage Backgrounds & PBR Material Ambient */
  --bg-stage-dark: #0A0A12;
  --bg-surface-translucent: rgba(18, 18, 30, 0.75);
  --bg-card-glass: rgba(255, 255, 255, 0.08);

  /* Typography Colors */
  --text-primary: #FFFFFF;
  --text-secondary: #B0B5C6;
  --text-muted: #6C7289;
  --text-gold-glow: #FFE57F;
}
```

---

## 2. Typography Scale

- **Display / Song Title:** `font-family: 'Inter', sans-serif; font-weight: 800; font-size: 28px; line-height: 34px;`
- **Artist / Subtext:** `font-weight: 600; font-size: 20px; line-height: 26px; color: var(--text-secondary);`
- **Karaoke Lyrics (LED Screen):** `font-weight: 900; font-size: 42px; text-shadow: 0 0 20px rgba(255, 215, 0, 0.6);`
- **HUD Badges & Ranks:** `font-weight: 700; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em;`

---

## 3. Spacing & 9:16 Vertical Grid

- **Canvas Dimensions:** Exact `1080px` width by `1920px` height (1:1.777 aspect ratio).
- **Safe Zone Padding:**
  - Top Safe Margin: `120px` (accounts for TikTok live banner, stream health badges).
  - Bottom Safe Margin: `380px` (clears TikTok comment input and chat overlay stream).
  - Right Safe Margin: `140px` (clears TikTok follow, share, and gift icon buttons).
  - Left Safe Margin: `40px`.

---

## 4. Hardware-Accelerated Animation Tokens

```css
/* All HUD transitions must use transform and opacity only */
--transition-fast: transform 150ms cubic-bezier(0.4, 0, 0.2, 1), opacity 150ms ease-out;
--transition-bounce: transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1);
```
