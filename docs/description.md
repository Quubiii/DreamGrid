# DREAM//GRID — Project Description

## Overview

DREAM//GRID is a standalone, offline-first tabletop display system designed to support physical tabletop role-playing game (TTRPG) sessions. It combines a dedicated display, a compact computer, and a web-based control panel that allows the Game Master to manage the visual environment of a game in real time.

The project is inspired by **Wrocław Dream 2137**, a custom cyberpunk TTRPG setting, but is designed to remain system-agnostic and suitable for other tabletop role-playing games.

## Project Goal

The goal of DREAM//GRID is to enhance traditional tabletop sessions by replacing printed maps with an interactive digital display, while preserving the use of physical dice, miniatures, character sheets, and other tabletop accessories.

The device should provide a simple and reliable experience without requiring technical knowledge, an internet connection, or external infrastructure.

## Target Users

- **Game Master (GM):** Manages maps, controls their visibility, prepares scenes, and configures the device through a web-based administration panel.
- **Players:** Interact with physical miniatures and accessories while viewing the content presented on the tabletop display.

## Core Features

### Map Management

- Upload, browse, rename, and delete static image maps.
- Store maps and their thumbnails locally on the device.
- Monitor disk usage and available storage capacity.

### Live Session Control

- Select and display maps in real time.
- Preview maps privately before presenting them to players.
- Adjust map position, scale, and rotation.
- Reveal or conceal selected map areas using fog of war.
- Configure the digital frame and grid, or temporarily hide the displayed map.
- Add points with action.

### Device Access and Networking

- Provide access to the administration panel from a phone, tablet, or computer through a web browser.
- Support both a dedicated Wi-Fi hotspot and an existing local network.
- Display the current connection address and dynamically generated login credentials on the device's startup screen.
- Automatically transition to a welcome screen after successful authentication.
- Restore the dedicated hotspot when a configured network is unavailable or a network change fails.

### Visual Customization

- Provide two visual themes: Neutral and Cyberpunk.
- Allow customization of the welcome screen and digital display frame.
- Preserve the original appearance of maps regardless of the selected interface theme.

## Hardware Concept

DREAM//GRID is built around a Dell Wyse 5070 thin client, a monitor integrated into a protective tabletop enclosure, and a wireless network adapter.

The Dell acts as the application server, local data storage, and display controller. The administration panel runs in the browser of the Game Master's device.

## Design Principles

- **Offline-first:** All essential features must work without internet access.
- **Autonomous:** The device must operate independently of external servers, cloud services, and public domains.
- **Local data ownership:** Maps, settings, and saved session data remain on the device.
- **Secure by design:** Administrative access is protected by session-specific credentials and appropriate authorization controls.
- **Resilient:** A temporary loss of the administrative connection must not interrupt the currently displayed map.
- **User-friendly:** Normal operation should not require a keyboard, mouse, terminal, or manual system configuration on the device.
- **System-agnostic:** The application must not depend on the rules of a specific TTRPG system.

## Scope and Limitations

DREAM//GRID is a tabletop presentation and session control system, not a full virtual tabletop (VTT). Automated dice rolls, character sheet management, combat automation, and online multiplayer are outside the initial project scope.

## Expected Outcome

A self-contained tabletop device that starts automatically, provides clear connection instructions, and allows the Game Master to control the visual environment of a physical TTRPG session from a separate device.

DREAM//GRID should feel like a dedicated tabletop product rather than a general-purpose computer connected to a monitor.