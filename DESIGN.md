---
name: Dartrint
description: A bilingual musical-instrument showroom in a high-contrast orange editorial system.
colors:
  primary: "#ff5a1f"
  primary-deep: "#ff5a1f"
  tertiary: "#b5d18a"
  tertiary-deep: "#b5d18a"
  neutral-paper: "#0b0b0b"
  neutral-light: "#f5f3ef"
  neutral-ink: "#f5f3ef"
  neutral-muted: "#aaa9a6"
  neutral-rule: "#363636"
typography:
  display:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "clamp(3.4rem, 8vw, 7rem)"
    fontWeight: 800
    lineHeight: 0.88
  headline:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "clamp(2.4rem, 4.2vw, 4.6rem)"
    fontWeight: 800
    lineHeight: 0.92
  title:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "clamp(1.35rem, 2vw, 1.8rem)"
    fontWeight: 800
    lineHeight: 0.95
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

# Design System: Dartrint / Orange Edition

## Overview

**Creative North Star: "Orange Edition"**

Dartrint presents its instrument catalog as a high-contrast retail edition. Ink-black surfaces, an exact signal orange, uppercase hierarchy, thin rules, numbered references, and real instrument photography make the showroom feel decisive without borrowing esports names, marks, or content.

DM Sans carries both the assertive display hierarchy and practical interface data. The surface stays open and low-chrome so instrument photography and clear actions lead.

**Key Characteristics:**
- Ink-black continuous ground with a controlled signal orange.
- Bold, uppercase sans-serif hierarchy paired with practical compact controls.
- Ruled catalog structure, visible item numbers, and photographic products.
- Sample and demo states are stated plainly.

## Colors

The palette pairs ink-black ground and light type with a single orange signal and a quiet lime status color.

### Primary
- **Signal Orange**: a small emphasis for edition marks, selected states, and the bag count.
- **Signal Orange**: the primary action and the stronger interaction color.

### Tertiary
- **Lime Signal**: availability and published-status indicators.
- **Lime Signal**: supporting status text.

### Neutral
- **Ink Black**: the continuous page ground.
- **Warm White**: primary type and contrast surfaces.
- **Light Type**: primary text, headings, and action labels.
- **Muted Type**: supporting copy and table labels.
- **Dark Rule**: quiet dividers between catalog and management data.

**The Signal Orange Rule.** Keep the bright accent scarce; use the deeper clay for actions rather than filling large surfaces.

## Typography

- **Display Font:** DM Sans (with Arial, sans-serif fallback)
- **Body Font:** DM Sans (with Arial, sans-serif fallback)
- **Label/Mono Font:** DM Sans; tabular numerals are used for prices and counts.

**Character:** DM Sans is set with decisive uppercase weight in the display hierarchy and stays direct in navigation, labels, and operational data.

### Hierarchy
- **Display** (800, `clamp(3.4rem, 8vw, 7rem)`, 0.88 line-height): dispatch and page titles.
- **Headline** (800, `clamp(2.4rem, 4.2vw, 4.6rem)`, 0.92 line-height): catalog section titles.
- **Title** (800, `clamp(1.35rem, 2vw, 1.8rem)`, 0.95 line-height): product names.
- **Body** (400, 1rem, 1.5 line-height): general copy; longer descriptions are kept to a readable measure.
- **Label** (600, 0.69rem, 1.4 line-height, 0.075em tracking): compact metadata and table headings, often uppercase.

**The Signal Hierarchy Rule.** Use uppercase DM Sans only for the decisive display hierarchy; keep paragraphs, controls, labels, and data direct and readable.

## Layout

The storefront reads as one dark retail edition, with its orange rail, black header, featured item, and catalog separated by rules rather than nested panels. The shell caps at 1600px; desktop product listings use an offset 12-column arrangement, not equal cards. Admin inventory remains a semantic table on desktop and becomes labeled, two-column records on narrow screens.

Page gutters scale with the viewport. At the 760px breakpoint, feature, detail, and form layouts stack and product listings tighten; at 420px, the catalog settles into two columns and header spacing contracts. Preserve clear separation between each item and its price/action row.

## Elevation & Depth

The system is flat at rest. Dark rules and light-on-ink contrast carry structure; there is no general card elevation. A single soft shadow raises transient notices, while focus is shown with a high-contrast outline rather than a glow.

**The Flat Edition Rule.** Do not add a shadow to ordinary catalog or form surfaces; reserve the existing soft elevation for floating notices.

## Shapes

Catalog, form, and action surfaces are square-edged. The language switch and small edition marks are circular exceptions. Thin dark rules and orange active marks carry the form language; avoid pill-shaped containers.

## Components

### Buttons
- **Character:** rectangular, direct, and high-contrast.
- **Primary:** signal-orange fill, ink-black text, 45px minimum height, and 11px 16px padding; hover changes to light type.
- **Quiet actions:** text-led links and catalog actions remain unfilled.
- **Focus / disabled:** retain a visible 2px focus outline; disabled primary actions use a muted neutral.

### Inputs / Fields
- **Style:** transparent fields with a single bottom rule and square corners.
- **Focus:** use the shared high-contrast outline; do not replace it with a color-only state.
- **Search:** a compact icon, text input, and optional clear action sit on one underlined row.

### Navigation
- **Style:** text-first uppercase category links with generous horizontal gaps.
- **Active state:** a 3px orange underline and light text; mobile keeps the navigation readable without converting it into cards.
- **Language:** a 34px circular text control keeps the bilingual switch visible in the header.

### Catalog Entry
- **Image:** use a real, locally served product photograph with `object-fit: cover` and an orange hover wash.
- **Information:** place a small item reference above the serif product name, then concise description.
- **Price and action:** align them on a ruled row; keep the price numerals easy to compare.

### Inventory Record
- Desktop uses a compact ruled table with product, SKU, price, sample stock, status, and actions.
- Mobile repeats field labels inside each record so the controls and data remain readable without horizontal scrolling.

## Do's and Don'ts

### Do:
- **Do** keep product photography prominent and locally served.
- **Do** preserve the continuous ink-black ground, orange signal rail, and thin catalog rules.
- **Do** show prices, item references, and sample/demo status clearly.
- **Do** keep keyboard focus visible and maintain a usable mobile inventory layout.

### Don't:
- **Don't** imply sample items, prices, accounts, or checkout are real commerce.
- **Don't** turn every region into an imitation stamp or a rounded card.
- **Don't** use orange for large content regions beyond the compact signal rail, primary actions, and selected states.
- **Don't** replace product photographs with gradients or decorative illustration.
