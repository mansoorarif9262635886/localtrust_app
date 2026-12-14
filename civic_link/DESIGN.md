---
name: Civic Link
colors:
  surface: '#f9f9f9'
  surface-dim: '#d9dada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f3'
  surface-container: '#edeeee'
  surface-container-high: '#e7e8e8'
  surface-container-highest: '#e2e3e2'
  on-surface: '#191c1c'
  on-surface-variant: '#404847'
  inverse-surface: '#2e3131'
  inverse-on-surface: '#f0f1f0'
  outline: '#707978'
  outline-variant: '#c0c8c7'
  surface-tint: '#386663'
  primary: '#386663'
  on-primary: '#ffffff'
  primary-container: '#a2d2ce'
  on-primary-container: '#2d5b59'
  inverse-primary: '#a0d0cc'
  secondary: '#506260'
  on-secondary: '#ffffff'
  secondary-container: '#d0e4e1'
  on-secondary-container: '#546664'
  tertiary: '#815342'
  on-tertiary: '#ffffff'
  tertiary-container: '#f8bba6'
  on-tertiary-container: '#764939'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#bbece8'
  primary-fixed-dim: '#a0d0cc'
  on-primary-fixed: '#00201f'
  on-primary-fixed-variant: '#1e4e4c'
  secondary-fixed: '#d3e6e4'
  secondary-fixed-dim: '#b7cac8'
  on-secondary-fixed: '#0d1e1d'
  on-secondary-fixed-variant: '#394a48'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#f5b9a4'
  on-tertiary-fixed: '#321206'
  on-tertiary-fixed-variant: '#663c2c'
  background: '#f9f9f9'
  on-background: '#191c1c'
  surface-variant: '#e2e3e2'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-margin: 24px
  gutter: 16px
  stack-sm: 4px
  stack-md: 12px
  stack-lg: 24px
---

## Brand & Style

The design system is built on a foundation of **Utility-First Modernism**. It prioritizes clarity and accessibility to serve a diverse age demographic, from tech-savvy youth to the elderly. The brand personality is neighborly but professional, moving away from the "infinite scroll" dopamine loops of social media and toward a tool-based interface that facilitates real-world action.

The aesthetic utilizes a clean, systematic approach with high-quality whitespace and a palette that favors organic, desaturated tones over digital-neon vibrancy. It avoids unnecessary decoration, using subtle tonal layering and clear structural boundaries to define the interface. The emotional goal is to provide a sense of local stability, safety, and efficient cooperation.

## Colors

This design system uses a logic-driven color palette to differentiate types of community information, shifting toward a more muted, sophisticated organic palette:

- **Primary (Sage Teal):** Used for core navigation, primary actions, and verified status. It represents a grounded, reliable utility.
- **Secondary (Slate Moss):** Reserved for secondary actions and supporting UI elements, providing a calm, professional backdrop.
- **Tertiary (Coral Dust):** Used for highlighting special community queries or alerts. Its soft tone ensures users feel informed and invited rather than alarmed.
- **Neutral (Warm Gray):** A range of neutral tones used to establish hierarchy and background surfaces, maintaining a soft, accessible interface.

Surface colors should prioritize high contrast ratios (WCAG AA minimum) to ensure readability for users with visual impairments.

## Typography

The typography system relies on **Inter** for its exceptional legibility and neutral, systematic character. The scale is intentionally generous to accommodate older users.

- **Headlines:** Use Bold (700) or Semi-Bold (600) weights with slight negative letter-spacing for a modern, compact feel.
- **Body Text:** Use a 16px base size for standard readability. For long-form community posts, 18px is preferred.
- **Labels:** Used for metadata, status badges, and utility text. These are slightly tracked out to improve legibility at small sizes.

## Layout & Spacing

The design system employs a **Fluid-Fixed Hybrid Grid**. Content is housed in a centered container with a maximum width of 1280px on desktop, while transitioning to a full-width fluid layout on mobile devices.

- **8pt Grid System:** All padding, margins, and component heights must be multiples of 8px.
- **Mobile:** 16px side margins with vertical stacks of 12px for feed items.
- **Desktop:** 24px side margins with a 12-column grid. Feed items typically span 6–8 columns, with a 4-column sidebar for map views or community stats.

## Elevation & Depth

To maintain a "utility" feel, the design system avoids heavy shadows or complex gradients. Instead, it uses **Tonal Layering** and **Soft Ambient Shadows**:

- **Level 0 (Background):** Base canvas surface.
- **Level 1 (Cards/Containers):** Used for feed items and list rows. Includes a very soft, diffused shadow and a subtle 1px border.
- **Level 2 (Overlays/Modals):** High-elevation shadows to focus attention on critical actions or map details.

Interactive elements use a "pressed" state where the shadow is removed and the background color shifts slightly, providing tactile feedback without skeuomorphism.

## Shapes

The shape language is **Rounded (0.5rem)**. This choice strikes a balance between the friendliness of a community app and the structural precision of a utility tool.

- **Small Components (Checkboxes, Inputs):** 0.5rem radius.
- **Medium Components (Cards, Buttons):** 1rem radius (`rounded-lg`).
- **Large Components (Modals, Bottom Sheets):** 1.5rem radius (`rounded-xl`).
- **Badges/Indicators:** Always use the "Pill" shape (full rounding) to differentiate them from functional buttons.

## Components

### Buttons
Primary buttons use the Sage Teal with white text. They must have a minimum height of 48px to ensure a large touch target for all users. Secondary actions use the Slate Moss outlined style or tonal variation.

### Cards
Feed items are contained in cards with a subtle 1px border. The header of the card should clearly display the "Category Badge" in the top right. Footer actions on cards (e.g., "Offer Help") should be prominent and use the Primary color.

### Badges & Status
Status indicators are displayed in small pill-shaped badges. Verification status and "Trusted Local Hero" indicators use the Primary Teal color with a checkmark icon to denote reliability and community verification.

### Map Pins
Pins are circular with a white border. Use high-contrast category icons inside:
- **Services:** Wrench icon on Primary Teal.
- **Alerts:** Exclamation icon on Tertiary Coral.
- **Medical/Social:** Distinct icons on specific thematic backgrounds within the palette.

### Inputs
Text fields use a 1px border that thickens and changes to Primary Teal on focus. Labels are always visible above the input field (no floating labels) to aid cognitive accessibility.