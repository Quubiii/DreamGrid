
# DREAM//GRID - Brand Guidelines

**Version:** 1.0.0
**Status:** Approved Art Direction
**Related documents:**
- [Project Description](description.md)
- [Functional Requirements](functional-requirements.md)

## 1. Brand Identity

DREAM//GRID is a standalone, offline-first tabletop
presentation and session support system.

The product is inspired by the Wrocław Dream 2137
cyberpunk setting while remaining suitable for other
tabletop role-playing games.

The visual identity shall support immersion without
interfering with gameplay or the Game Master's workflow.

### 1.1. Brand Name

The official product name is:

DREAM//GRID

The name shall retain its uppercase spelling and
double-slash separator.

The product name shall not be translated.

### 1.2. Brand Mark

The primary brand mark consists of two forward slashes.

The mark represents the visual separator used in the
DREAM//GRID wordmark.

The default standalone mark uses the OVERDRIVE palette.

The browser favicon uses the standalone brand mark
without decorative glow.

### 1.3. Wordmark

The application shall use a shared wordmark component.

The wordmark shall inherit typography, colors, and
decorative effects from the active interface theme.

The component shall remain independent of application
state, navigation, and backend communication.

## 2. Visual Themes

DREAM//GRID provides three built-in visual themes.

| Theme | Category | Color Scheme |
| --- | --- | --- |
| OVERDRIVE | Neon Cyberpunk | Dark |
| BLACKOUT | Neon Cyberpunk | Dark |
| CLOUD | Universal | Light |

OVERDRIVE is the default theme.

All themes share application functionality and
component behavior.

## 3. OVERDRIVE

OVERDRIVE represents a neon-lit cyberpunk environment
with intense magenta, cyan, and ultraviolet accents.

### 3.1. Color Palette

| Token | Value |
| --- | --- |
| Background | #050208 |
| Surface | #16091C |
| Border | #51203F |
| Primary | #FF00A8 |
| Secondary | #00F6FF |
| Tertiary | #9D00FF |
| Text | #FFF0FC |
| Muted text | #B9A5C2 |
| On primary | #050208 |
| Link | #00F6FF |
| Focus | #00F6FF |

### 3.2. Visual Characteristics

- Angular HUD geometry.
- Clipped component corners.
- Magenta neon glow.
- Cyan technical accents.
- Subtle background grid.
- Violet and magenta ambient lighting.
- Terminal-style interface typography.
- Decorative digital transitions.

## 4. BLACKOUT

BLACKOUT is an alternative cyberpunk theme inspired
by high-contrast industrial and technical interfaces.

### 4.1. Color Palette

| Token | Value |
| --- | --- |
| Background | #060700 |
| Surface | #151900 |
| Border | #424C13 |
| Primary | #F4FF00 |
| Secondary | #00E5FF |
| Tertiary | #333900 |
| Text | #F9FFE8 |
| Muted text | #B6BF99 |
| On primary | #060700 |
| Link | #00E5FF |
| Focus | #00E5FF |

### 4.2. Visual Characteristics

- Shared cyberpunk HUD geometry.
- Yellow neon glow.
- Cyan technical accents.
- Dark yellow ambient lighting.
- Subtle background grid.
- Terminal-style interface typography.
- Decorative digital transitions.

BLACKOUT as an interface theme is independent of
the blackout gameplay presentation mode.

## 5. CLOUD

CLOUD is a calm, light, system-agnostic interface
designed for extended tabletop sessions.

It shall remain appropriate for fantasy, horror,
historical, science fiction, and other TTRPG settings.

### 5.1. Color Palette

| Token | Value |
| --- | --- |
| Background | #F5F3EE |
| Surface | #FFFFFF |
| Border | #DDDCD3 |
| Primary | #52755F |
| Secondary | #577065 |
| Tertiary | #D9E1D6 |
| Text | #28332C |
| Muted text | #58645B |
| On primary | #FFFFFF |
| Link | #52755F |
| Focus | #365943 |

### 5.2. Visual Characteristics

- Warm off-white backgrounds.
- Sage green accents.
- Soft component corners.
- Subtle shadows.
- Calm and readable typography.
- Gentle transitions.
- Neutral interface language.
- No neon glow.
- No technological background grid.
- No glitch effects.

## 6. Typography

### 6.1. Font Families

| Role | Font | Supported Weight |
| --- | --- | --- |
| Cyberpunk display | Chakra Petch | 600, 700 |
| Cyberpunk interface | Kode Mono | 400-700 |
| Universal interface | Manrope | 200-800 |

### 6.2. Font Usage

OVERDRIVE and BLACKOUT use Chakra Petch for
headings and wordmarks, and Kode Mono for interface
content.

CLOUD uses Manrope for headings, wordmarks, and
interface content.

### 6.3. Font Distribution

All interface fonts shall be distributed locally
as WOFF2 assets.

Font license files shall be included in the
application distribution.

All supported interface languages shall be
represented correctly by the selected fonts.

External font services and runtime CDN dependencies
shall not be required.

Interface font selection is independent of document
rendering and gameplay text overlay font selection.

## 7. Visual Effects

The following effects define the intended visual
direction. Their implementation is scheduled
across the Design System and system-screen stages.

### 7.1. Neon Glow

Decorative glow may be applied to:

- Brand wordmarks.
- Interactive control accents.
- Active navigation indicators.
- Selected interface panels.
- System status indicators.

Glow shall not reduce text legibility.

### 7.2. Ambient Lighting

Cyberpunk themes may use static radial gradients
to simulate environmental neon lighting.

### 7.3. Data Grid

Cyberpunk interfaces may use a subtle technical
background grid.

This decorative grid is independent of the
calibrated tactical gameplay grid.

### 7.4. Chromatic Aberration

Decorative color separation may be applied to
branding and selected short transitions.

It shall not be applied to normal reading content,
forms, or gameplay assets.

### 7.5. Glitch Transitions

Short digital transitions may be used for selected
cyberpunk interface events.

Continuous decorative glitches shall be avoided.

### 7.6. Terminal Typing

Terminal-style text reveals may be used for
selected startup and system-screen messages.

Essential information shall remain accessible
without waiting for decorative animations.

### 7.7. Transmission Pulse

A short decorative pulse may indicate a successful
scene publication.

The effect shall reflect actual application state
and shall not replace operational feedback.

## 8. Startup Identity

### 8.1. Neon Ignition Sequence

OVERDRIVE and BLACKOUT shall support a decorative
startup sequence representing neon lights powering on.

The intended sequence consists of:

1. A dim initial brand presentation.
2. Brief localized neon ignition effects.
3. Stabilization of the wordmark and visual accents.
4. Transition to actual system information.

The proposed decorative sequence duration is
approximately 1.8 seconds.

The animation shall not block application readiness,
introduce artificial loading delays, or misrepresent
system initialization progress.

Aggressive flashing and full-screen strobe effects
shall not be used.

### 8.2. CLOUD Startup

CLOUD shall use a calm appearance transition
without neon ignition or glitch effects.

### 8.3. Operating System Branding

Built-in Linux boot branding should remain
visually consistent with the application identity.

Operating system startup integration belongs
to the deployment and device configuration stages.

## 9. Accessibility and Performance

- Interface content shall remain readable without glow.
- Important status information shall not rely on color alone.
- Interactive controls shall provide visible keyboard focus.
- Decorative animations shall support reduced-motion settings.
- Decorative animations shall be configurable or removable.
- Interface layouts shall accommodate translated text.
- Expensive continuous visual effects shall be avoided.
- Performance shall be evaluated on the target Dell Wyse 5070.

## 10. Theme Architecture

Themes shall provide values through CSS custom properties.

Shared React components shall consume semantic
design tokens rather than hard-coded theme colors.

Component-specific styles shall use CSS Modules
where appropriate.

Theme selection shall remain independent of
application functionality and domain state.

The administration panel and tabletop system
screens shall support independent theme settings.

Theme preferences shall be preserved locally.

Tabletop preferences intended to be controlled
remotely shall be synchronized through the
device's local application infrastructure.

## 11. Internationalization

Supported interface languages:

- Polish (pl).
- English (en).

The proposed default interface language is Polish.

Language selection shall remain independent of
visual theme selection.

The administration panel and tabletop system
screens shall support independent language settings.

Translation resources shall be distributed locally.

All themes shall accommodate translated content
without requiring separate component implementations.

Product and theme names shall not be translated.

User-generated content shall remain unchanged
when the interface language changes.

## 12. Gameplay Content Isolation

Interface themes and decorative effects shall not
modify the appearance or data of:

- Maps.
- Scene illustrations.
- PDF documents.
- Handouts.
- Narrative text scenes.
- Fog-of-war state.
- Calibrated tactical grids.
- Scene-specific visual configuration.

Application branding and system-screen presentation
shall remain separate from gameplay content rendering.

## 13. Implementation Roadmap

| Stage | Scope |
| --- | --- |
| F02A | Brand identity, typography, wordmark, and visual theme foundations |
| F02B.0 | Internationalization and localization |
| F02B.1 | Semantic design tokens |
| F02B.2 | Theme management and preferences |
| F02B.3 | Shared themed UI components |
| F02B.4 | Decorative animation system |
| F02B.5 | Accessibility and performance verification |
| F03A | Startup, welcome, and system screens |
| F03B | Game Master panel layout |
| L04 | Linux boot branding |

This document defines the approved visual direction
and intended behavior.

It does not indicate that all described features
have already been implemented or verified.
