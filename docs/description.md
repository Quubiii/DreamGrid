
# DREAM//GRID - Project Description

## Overview

DREAM//GRID is a standalone, offline-first tabletop support system
designed to enhance physical tabletop role-playing game (TTRPG)
sessions.

It combines a dedicated display, a compact computer, and a web-based
administration panel that allows the Game Master to prepare scenes,
manage visual materials, and control the presentation environment
in real time.

The system is designed to support the complete tabletop session
workflow, including preparation, live gameplay, and post-session
documentation.

Optional player-facing features allow participants to manage digital
character sheets, track character resources and inventory, and
access shared session reports without replacing traditional
tabletop gameplay.

The project is inspired by **Wrocław Dream 2137**, a custom
cyberpunk TTRPG setting, but is designed to remain system-agnostic
and suitable for other tabletop role-playing games.

## Project Goal

The goal of DREAM//GRID is to enhance traditional tabletop sessions
by providing a flexible digital presentation environment while
preserving physical dice, miniatures, character sheets, and other
tabletop accessories.

The system should support the Game Master's storytelling,
reduce repetitive administrative tasks, and simplify the
preparation and documentation of game sessions.

The device should provide a simple, responsive, and reliable
experience without requiring technical knowledge, an internet
connection, or external infrastructure.

Players should remain free to choose between traditional
paper-based gameplay and optional digital assistance.

## Target Users

- **Game Master (GM):** Prepares scenes, manages visual assets,
  controls the tabletop display, configures the device, manages
  optional player participation, and prepares session documentation.

- **Players:** Participate in physical tabletop gameplay using
  miniatures, dice, and other traditional accessories. Players may
  optionally access a web-based player panel to manage their
  character information.

## Core Features

### Asset Library and Storage Management

- Upload, browse, preview, categorize, rename, and delete assets.
- Support static maps, illustrations, handouts, and backgrounds.
- Support PNG, JPEG, WebP, PDF, plain text, and Markdown files.
- Import compatible Universal VTT map exports.
- Preserve imported map grid metadata where available.
- Support maps exported from external editors and games,
  including RimWorld, through supported file formats.
- Store original assets and applicable thumbnails locally.
- Reuse assets across multiple scenes without unnecessary
  duplication of source files.
- Monitor disk usage and available storage capacity.
- Identify unused assets and their storage requirements.
- Remove unnecessary assets individually or in groups.
- Prevent accidental deletion of assets referenced by retained
  scenes, sessions, reports, or device configuration.
- Protect the device against insufficient storage capacity.
- Apply configurable file size, resolution, and processing limits
  appropriate for the target hardware.

### Scene Management and Live Presentation

- Create, prepare, edit, duplicate, and organize scenes.
- Support Battlemap, World Map, Scene Illustration, Handout,
  and Ambient presentation modes.
- Preview prepared scenes privately before publishing them.
- Adjust image position, scale, rotation, and fitting.
- Present PDF documents and navigate individual pages.
- Present plain text and formatted Markdown content.
- Create text-based narrative scenes without external files.
- Display configurable text overlays independently of
  the underlying scene content.
- Customize text appearance, alignment, and positioning.
- Reveal or conceal selected map areas using fog of war.
- Define named visibility zones using rectangle and polygon tools.
- Configure digital frames and grid settings.
- Temporarily hide displayed content using blackout.
- Preserve the current presentation when the GM temporarily
  loses connection.
- Support responsive navigation across maps within the
  supported resource limits.

### Physical Grid and Miniature Calibration

- Provide configurable tactical grids for battlemap presentation.
- Display a circular calibration reference on the tabletop screen.
- Allow the GM to place a physical miniature on the displayed
  reference and adjust its diameter to match the miniature base.
- Calculate an appropriate grid cell size from the confirmed
  calibration reference.
- Allow additional spacing between miniature bases.
- Preserve calibration settings across device restarts.
- Keep physical grid calibration independent of individual
  image transformations.

### Game Session Management

- Create, prepare, start, pause, resume, and end game sessions.
- Organize multiple scenes within a game session.
- Preserve recoverable session and presentation state.
- Support flexible, non-linear gameplay without imposing a
  predefined narrative sequence.
- Allow the GM to prepare additional scenes during gameplay.
- Allow sessions to be conducted without tactical maps.

### Device Access and Networking

- Provide access to the administration panel from a phone,
  tablet, or computer through a web browser.
- Support both a dedicated Wi-Fi hotspot and an existing
  local network.
- Display the current connection address and dynamically
  generated login credentials on the device's startup screen.
- Automatically transition to a welcome screen after successful
  authentication.
- Restore the dedicated hotspot when a configured network
  is unavailable or a network change fails.
- Separate administrative, player, and tabletop display access.


### Visual Customization

- Provide three built-in visual themes:
  - OVERDRIVE: magenta and cyan neon cyberpunk.
  - BLACKOUT: yellow and cyan neon cyberpunk.
  - CLOUD: a light, calm, system-agnostic interface.
- Use OVERDRIVE as the default visual theme.
- Allow independent theme configuration for the administration
  panel and tabletop system screens.
- Allow customization of neon intensity and visual effects.
- Provide theme-specific startup and welcome screen presentation.
- Allow decorative animations to be reduced or disabled.
- Allow customization of the welcome screen and digital
  display frame.
- Preserve the original appearance of visual assets regardless
  of the selected interface theme.
- Preserve visual preferences across device restarts.

### Internationalization and Localization

- Provide Polish and English interface languages.
- Allow the interface language to be changed without restarting
  the application.
- Allow independent language configuration for the administration
  panel and tabletop system screens.
- Preserve language preferences across device restarts.
- Provide all required translations locally.
- Support Polish characters in all interface typography.
- Preserve user-generated content in its original language.
- Allow additional languages to be introduced in future releases.


## Planned Extensions

The following features extend the core tabletop presentation
system and are planned for development after the initial release.

### Optional Player Access

- Allow the GM to enable or disable digital player participation.
- Allow players to join a game session through a local
  web-based player panel.
- Allow the GM to approve, manage, and revoke player access.
- Preserve player and character data independently of temporary
  browser connections.
- Allow players to participate without installing an application,
  creating an external account, or accessing the internet.
- Preserve full support for traditional paper-based gameplay.

### Character Management

- Provide optional digital character sheets.
- Support configurable, system-agnostic character sheet templates.
- Allow players to manage their own character statistics,
  health, resources, inventory, and notes.
- Allow the GM to manage participating characters.
- Synchronize authorized character updates during gameplay.
- Preserve character information across game sessions.
- Record meaningful changes to character state for session
  documentation.

### Session Journal

- Automatically record selected gameplay and presentation events.
- Maintain a chronological timeline of recorded session events.
- Record character resource and inventory changes when digital
  character management is used.
- Allow the GM to add narrative notes and comments during
  or after gameplay.
- Support manual entries for events that occur outside the
  digital system.
- Preserve recorded session information for later review.

### Session Reports and PDF Export

- Create an editable report draft from recorded session events
  and GM journal entries.
- Allow the GM to edit event descriptions, exclude events,
  and add custom narrative content.
- Support custom report sections, summaries, comments, and
  optional session statistics.
- Allow the GM to preview and approve the report before export.
- Support private GM reports and reports intended for players.
- Export completed reports as PDF documents.
- Protect private GM information and unrevealed narrative
  content from accidental disclosure.

## Session Workflow

### Before the Session

The GM uploads visual materials, prepares scenes, calibrates
the physical grid, and optionally prepares character sheets
and narrative notes.

### During the Session

The GM controls the tabletop display, publishes scenes,
adjusts map visibility, and manages the presentation environment.

Players continue to interact physically with the tabletop.
Those who choose to use digital assistance may access their
character information through the player panel.

When session journaling is available, meaningful digital events
are recorded automatically, while the GM may add narrative
notes manually.

### After the Session

The GM may review saved session information, prepare an
editable session report, export it as a PDF document, and
remove unnecessary local data.

## Hardware Concept

DREAM//GRID is built around a Dell Wyse 5070 thin client,
a monitor integrated into a protective tabletop enclosure,
and a wireless network adapter.

The target device provides 32 GB of local storage and
limited computational resources.

The Dell acts as the application server, local data storage,
and display controller.

The administration panel and optional player panel run
in the browsers of connected user devices.

The application should minimize unnecessary resource usage
and remain responsive while presenting gameplay content,
processing assets, and performing background operations.

## Design Principles

- **Offline-first:** All essential features must work without
  internet access.

- **Autonomous:** The device must operate independently of
  external servers, cloud services, and public domains.

- **Local data ownership:** Visual assets, settings, character
  information, and saved session data remain under local
  user control.

- **Secure by design:** Administrative and player access must
  be protected by appropriate authentication and authorization
  controls.

- **Privacy by design:** Private GM information and restricted
  player data must not be exposed to unauthorized clients.

- **Resilient:** Temporary connection loss must not interrupt
  currently displayed content or destroy saved gameplay state.

- **Resource-efficient:** Memory, processor usage, network
  traffic, and storage consumption must remain appropriate
  for the target hardware.

- **User-friendly:** Normal operation should not require a
  keyboard, mouse, terminal, or manual system configuration
  on the device.

- **System-agnostic:** The application must not depend on
  the rules of a specific TTRPG system.

- **Optional digital assistance:** Players must not be required
  to use personal electronic devices to participate in gameplay.

- **GM-controlled:** The Game Master remains responsible for
  storytelling, gameplay decisions, and the publication of
  narrative content.

## Scope and Limitations

DREAM//GRID is a physical tabletop presentation and session
support system, not a full virtual tabletop (VTT).

Optional digital character management and session documentation
are intended to complement traditional gameplay rather than
automate its rules.

Automated dice rolls, combat automation, initiative enforcement,
online multiplayer, physical miniature tracking, and integration
with specific TTRPG rulesets remain outside the project scope.

Digital character management, player access, and session reports
are planned extensions beyond the initial release.

## Expected Outcome

A self-contained tabletop device that starts automatically,
provides clear connection instructions, and allows the Game
Master to control the visual environment of a physical TTRPG
session from a separate device.

The system should support the complete session lifecycle:
preparation, live gameplay, and post-session documentation.

DREAM//GRID should feel like a dedicated tabletop product
rather than a general-purpose computer connected to a monitor.

The technology should support the game without becoming
the focus of the game itself.
