---
name: Nếp Studio
description: A bilingual personal shop for small objects used every day.
colors:
  primary: "#e9653b"
  primary-deep: "#9c3d25"
  tertiary: "#65704f"
  tertiary-deep: "#435033"
  neutral-paper: "#eeeadf"
  neutral-light: "#f8f5eb"
  neutral-ink: "#24251f"
  neutral-muted: "#625e53"
  neutral-rule: "#c9c4b5"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(3.2rem, 6.4vw, 6rem)"
    fontWeight: 450
    lineHeight: 0.98
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2.1rem, 4.5vw, 4rem)"
    fontWeight: 450
    lineHeight: 1.1
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(1.35rem, 2vw, 1.8rem)"
    fontWeight: 450
    lineHeight: 1.1
  body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "0.69rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.075em"
rounded:
  square: "0px"
  circle: "50%"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.neutral-light}"
    rounded: "{rounded.square}"
    padding: "11px 16px"
    height: "45px"
  button-primary-hover:
    backgroundColor: "{colors.neutral-ink}"
    textColor: "{colors.neutral-light}"
  input-underlined:
    backgroundColor: "transparent"
    textColor: "{colors.neutral-ink}"
    rounded: "{rounded.square}"
    padding: "9px 2px"
    height: "43px"
  filter-tab-active:
    backgroundColor: "transparent"
    textColor: "{colors.neutral-ink}"
    rounded: "{rounded.square}"
    padding: "7px 0"
  navigation-link:
    backgroundColor: "transparent"
    textColor: "{colors.neutral-muted}"
    rounded: "{rounded.square}"
    padding: "10px 0"
  language-switch:
    backgroundColor: "transparent"
    textColor: "{colors.neutral-ink}"
    rounded: "{rounded.circle}"
    height: "34px"
  product-entry:
    backgroundColor: "transparent"
    textColor: "{colors.neutral-ink}"
    rounded: "{rounded.square}"
    padding: "0"
---

# Design System: Nếp Studio

## Overview

**Creative North Star: "Maker's Dispatch"**

Nếp Studio presents its catalog as a calm dispatch from one small shop. Warm paper, crisp ink, thin rules, numbered references, and real product photography make the page feel edited and tangible without dressing every control as a stamp.

Fraunces gives product and section headings an editorial voice; DM Sans keeps navigation, prices, forms, and management data direct. The surface stays open and low-chrome so product photographs and clear actions lead.

**Key Characteristics:**
- Warm, continuous paper ground with restrained signal orange.
- Editorial serif headlines paired with practical sans-serif controls.
- Ruled catalog structure, visible item numbers, and photographic products.
- Sample and demo states are stated plainly.

## Colors

The palette pairs warm paper and dark ink with a single orange signal and a quiet olive status color.

### Primary
- **Signal Orange**: a small emphasis for edition marks, selected states, and the bag count.
- **Burnt Clay**: the primary action and the stronger interaction color.

### Tertiary
- **Studio Olive**: availability and published-status indicators.
- **Deep Olive**: supporting status text.

### Neutral
- **Uncoated Paper**: the continuous page ground.
- **Light Paper**: text on dark actions and notices.
- **Warm Ink**: primary text, headings, and the darkest structural line.
- **Muted Ink**: supporting copy and table labels.
- **Paper Rule**: quiet dividers between catalog and management data.

**The Signal Orange Rule.** Keep the bright accent scarce; use the deeper clay for actions rather than filling large surfaces.

## Typography

- **Display Font:** Fraunces (with Georgia, serif fallback)
- **Body Font:** DM Sans (with Arial, sans-serif fallback)
- **Label/Mono Font:** DM Sans; tabular numerals are used for prices and counts.

**Character:** Fraunces supplies a warm editorial contrast without overwhelming product names. DM Sans keeps dense labels, navigation, and operational data legible.

### Hierarchy
- **Display** (450, `clamp(3.2rem, 6.4vw, 6rem)`, 0.98 line-height): dispatch and page titles.
- **Headline** (450, `clamp(2.1rem, 4.5vw, 4rem)`, 1.1 line-height): catalog section titles.
- **Title** (450, `clamp(1.35rem, 2vw, 1.8rem)`, 1.1 line-height): product names.
- **Body** (400, 1rem, 1.5 line-height): general copy; longer descriptions are kept to a readable measure.
- **Label** (600, 0.69rem, 1.4 line-height, 0.075em tracking): compact metadata and table headings, often uppercase.

**The Two-Voice Rule.** Reserve Fraunces for editorial hierarchy; keep controls, labels, and data in DM Sans.

## Layout

The storefront reads as one sheet, with its header, featured item, and catalog separated by rules rather than nested panels. The shell caps at 1600px; desktop product listings use an offset 12-column arrangement, not equal cards. Admin inventory remains a semantic table on desktop and becomes labeled, two-column records on narrow screens.

Page gutters scale with the viewport. At the 760px breakpoint, feature, detail, and form layouts stack and product listings tighten; at 420px, the catalog settles into two columns and header spacing contracts. Preserve clear separation between each item and its price/action row.

## Elevation & Depth

The system is flat at rest. Thin rules and paper tone changes carry structure; there is no general card elevation. A single soft shadow raises transient notices, while focus is shown with a high-contrast outline rather than a glow.

**The Flat Sheet Rule.** Do not add a shadow to ordinary catalog or form surfaces; reserve the existing soft elevation for floating notices.

## Shapes

Catalog, form, and action surfaces are square-edged. The language switch and small edition marks are circular exceptions. Thin borders and underlines carry the form language; avoid pill-shaped containers.

## Components

### Buttons
- **Character:** rectangular, direct, and high-contrast.
- **Primary:** burnt-clay fill, light-paper text, 45px minimum height, and 11px 16px padding; hover changes to ink.
- **Quiet actions:** text-led links and catalog actions remain unfilled.
- **Focus / disabled:** retain a visible 2px focus outline; disabled primary actions use a muted neutral.

### Inputs / Fields
- **Style:** transparent fields with a single bottom rule and square corners.
- **Focus:** use the shared high-contrast outline; do not replace it with a color-only state.
- **Search:** a compact icon, text input, and optional clear action sit on one underlined row.

### Navigation
- **Style:** text-first category links with generous horizontal gaps.
- **Active state:** a thin orange underline and ink text; mobile keeps the navigation readable without converting it into cards.
- **Language:** a 34px circular text control keeps the bilingual switch visible in the header.

### Catalog Entry
- **Image:** use a real, locally served product photograph with `object-fit: cover`.
- **Information:** place a small item reference above the serif product name, then concise description.
- **Price and action:** align them on a ruled row; keep the price numerals easy to compare.

### Inventory Record
- Desktop uses a compact ruled table with product, SKU, price, sample stock, status, and actions.
- Mobile repeats field labels inside each record so the controls and data remain readable without horizontal scrolling.

## Do's and Don'ts

### Do:
- **Do** keep product photography prominent and locally served.
- **Do** preserve the continuous paper ground and thin catalog rules.
- **Do** show prices, item references, and sample/demo status clearly.
- **Do** keep keyboard focus visible and maintain a usable mobile inventory layout.

### Don't:
- **Don't** imply sample items, prices, accounts, or checkout are real commerce.
- **Don't** turn every region into an imitation stamp or a rounded card.
- **Don't** use the bright orange as a large background or as the default for all actions.
- **Don't** replace product photographs with gradients or decorative illustration.
