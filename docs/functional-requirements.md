# DREAM//GRID - Functional Requirements

**Status:** Draft
**Version:** 0.2.0
**Related document:** [Project Description](description.md)

## 1. Purpose

This document defines the functional requirements of DREAM//GRID
from the user's perspective, independently of implementation
technologies.

DREAM//GRID is a standalone, offline-first tabletop visualization
and narrative presentation system designed to support physical
TTRPG sessions.

The system shall allow the Game Master to present maps,
illustrations, narrative materials, and atmospheric visuals
without replacing traditional tabletop gameplay.

The system shall adapt to the Game Master's storytelling style
rather than requiring the Game Master to adapt their sessions
to the device.

## 2. Requirement conventions

Each functional requirement has a unique identifier:

`FR-<AREA>-<NUMBER>`

Requirements expressed using **shall** define the proposed
initial release (MVP).

Optional enhancements and unresolved business decisions are
listed separately.

### 2.1. Requirement areas

| Code | Area |
| --- | --- |
| DEV | Device Lifecycle |
| AUTH | Authentication and Access |
| SES | Game Session Management |
| AST | Asset Management |
| SCN | Scene Management |
| DSP | Tabletop Display |
| FOG | Fog of War |
| NET | Network Management |
| STO | Storage Management |
| CFG | Visual Customization |
| SYS | System Management |

The AST requirements replace the former MAP requirements
introduced in version 0.1.0.

## 3. Actors and terminology

### 3.1. Actors

#### Game Master (GM)

An authenticated operator responsible for managing assets,
preparing scenes, controlling the tabletop display, and
configuring the device.

#### Player

A participant in a physical tabletop session who views
the content presented on the tabletop display.

Players do not require individual accounts, applications,
or personal devices.

### 3.2. Domain terminology

| Term | Definition |
| --- | --- |
| Device | The autonomous DREAM//GRID hardware and software unit. |
| Asset | A locally stored visual resource, such as a map, illustration, or handout. |
| Asset Library | A collection of visual resources stored on the device. |
| Scene | A reusable presentation configuration containing an optional asset, display mode, and visual settings. |
| Preview | Content prepared privately by the GM before publication. |
| Live Display | Content currently presented to players. |
| Access Session | The period during which a GM is authorized to operate the device. |
| Game Session | A tabletop gameplay session containing prepared scenes and saved presentation state. |
| Fog of War | A visibility mask used to conceal selected areas of a map. |
| Blackout | A temporary display state in which no visual content is presented. |
| Hotspot | A dedicated wireless network created by the device. |

## 4. Display modes

DREAM//GRID shall support multiple presentation modes.

A display mode determines how a scene is presented and which
control tools are available to the Game Master.

### 4.1. Battlemap

A tactical map intended for exploration, combat, and physical
miniature placement.

Supported features:

- Map positioning and scaling.
- Map rotation.
- Configurable grid.
- Physical grid calibration.
- Fog of war.
- Configurable digital frame.

### 4.2. World Map

A geographical or regional map intended for presenting the
game world, cities, districts, and locations.

Supported features:

- Map positioning and scaling.
- Map rotation.
- Optional fog of war.
- Configurable digital frame.

A tactical grid is not required by default.

### 4.3. Scene Illustration

A visual representation of a location, environment, event,
or narrative situation.

This mode is intended to support storytelling without
requiring tactical maps or physical miniatures.

Supported features:

- Image scaling.
- Image positioning.
- Image fitting.
- Configurable digital frame.

### 4.4. Handout

A visual resource containing narrative information intended
to be presented to players.

Examples include:

- Character portraits.
- Mission briefings.
- Letters and messages.
- Corporate documents.
- Wanted posters.
- Evidence.
- In-world advertisements.
- Other fictional narrative materials.

The initial release shall support image-based handouts.

### 4.5. Ambient

A static visual background intended to establish the atmosphere
of a session when no specific map or narrative material
is required.

An ambient scene may contain an image or a solid background color.

### 4.6. Blackout

A temporary display override that hides all currently
presented content.

Blackout is not a scene type and shall not modify or destroy
the underlying scene state.

## 5. Functional requirements

### 5.1. Device Lifecycle (DEV)

| ID | Requirement |
| --- | --- |
| FR-DEV-001 | The device shall automatically start its application and tabletop display after power-on. |
| FR-DEV-002 | The device shall indicate initialization progress and report failures preventing normal operation. |
| FR-DEV-003 | Once ready, the device shall display the active network, current administration panel address, and access credentials. |
| FR-DEV-004 | Successful initial authentication shall hide access credentials and automatically display the welcome screen. |
| FR-DEV-005 | Normal device operation shall not require a locally attached keyboard or mouse. |
| FR-DEV-006 | All core functions shall remain available without internet access or external infrastructure. |
| FR-DEV-007 | The device shall remain operational independently of the connection status of the GM's device. |

### 5.2. Authentication and Access (AUTH)

| ID | Requirement |
| --- | --- |
| FR-AUTH-001 | The device shall generate a random username and password whenever a new access session is initialized. |
| FR-AUTH-002 | The GM shall be able to authenticate through the administration panel using the current credentials. |
| FR-AUTH-003 | Administrative operations shall be available only to authenticated and authorized clients. |
| FR-AUTH-004 | Startup credentials shall be available exclusively through the local tabletop display and protected against unauthorized network access. |
| FR-AUTH-005 | The device shall reject invalid credentials and limit repeated failed authentication attempts. |
| FR-AUTH-006 | Temporary network disconnection or browser refresh shall not automatically terminate an access session. |
| FR-AUTH-007 | Ending an access session shall invalidate its credentials, authentication tokens, and administrative connections. |
| FR-AUTH-008 | After an access session ends, the device shall generate new credentials and return to the connection screen. |
| FR-AUTH-009 | The device shall provide a local access recovery mechanism that does not remove stored assets or game sessions. |
| FR-AUTH-010 | Previously issued credentials shall become invalid after a device restart. |

### 5.3. Game Session Management (SES)

| ID | Requirement |
| --- | --- |
| FR-SES-001 | The GM shall be able to create, start, pause, resume, and end a game session. |
| FR-SES-002 | A game session shall support multiple prepared scenes. |
| FR-SES-003 | The device shall support at most one active game session at a time. |
| FR-SES-004 | A temporary loss of the administrative connection shall not interrupt the active game session or its displayed content. |
| FR-SES-005 | The device shall persist prepared scenes and the current presentation state of a game session. |
| FR-SES-006 | After a device restart, the GM shall be able to resume the last saved unfinished game session or start a new one. |
| FR-SES-007 | Ending a game session shall return the display to the welcome screen without automatically ending administrative access. |
| FR-SES-008 | The GM shall be able to prepare and organize scenes before starting a game session. |
| FR-SES-009 | The GM shall be able to add new scenes during an active game session. |
| FR-SES-010 | The GM shall be able to reorder prepared scenes without modifying the currently displayed scene. |
| FR-SES-011 | Ending an access session shall preserve any recoverable game session state. |
| FR-SES-012 | The GM shall be able to conduct a game session without preparing or displaying tactical maps. |

### 5.4. Asset Management (AST)

| ID | Requirement |
| --- | --- |
| FR-AST-001 | The GM shall be able to upload visual assets from a phone, tablet, or computer. |
| FR-AST-002 | The device shall support static PNG, JPEG, and WebP image files. |
| FR-AST-003 | The device shall validate the actual image format, file size, and image dimensions before accepting an asset. |
| FR-AST-004 | Accepted assets shall be stored locally and remain available after a device restart. |
| FR-AST-005 | The device shall generate a thumbnail for each accepted asset. |
| FR-AST-006 | Each asset shall contain metadata including its name, original file name, dimensions, stored file size, and upload date. |
| FR-AST-007 | The GM shall be able to browse, search, preview, rename, and delete assets. |
| FR-AST-008 | The GM shall be able to categorize assets within the asset library. |
| FR-AST-009 | Supported asset categories shall include battlemaps, world maps, illustrations, handouts, and backgrounds. |
| FR-AST-010 | The GM shall be able to change an asset's category without modifying its source image. |
| FR-AST-011 | A single asset shall be reusable across multiple scenes without requiring duplicate image files. |
| FR-AST-012 | The GM shall be informed of upload progress, successful completion, and failures. |
| FR-AST-013 | Failed uploads shall not create incomplete library entries. |
| FR-AST-014 | The device shall prevent deletion of assets referenced by active or retained scenes, saved game sessions, or device configuration. |
| FR-AST-015 | Deleting an eligible asset shall remove its stored image, thumbnail, and associated library metadata. |

### 5.5. Scene Management (SCN)

| ID | Requirement |
| --- | --- |
| FR-SCN-001 | The GM shall be able to create, edit, duplicate, and delete scenes. |
| FR-SCN-002 | Each scene shall have a name and a selected presentation mode. |
| FR-SCN-003 | A scene shall support an asset selected from the asset library. |
| FR-SCN-004 | Ambient scenes shall support presentation without an associated image asset. |
| FR-SCN-005 | Each scene shall retain its own display configuration. |
| FR-SCN-006 | Scene-specific settings shall include applicable image transformations, background color, frame settings, grid configuration, and fog-of-war state. |
| FR-SCN-007 | Multiple scenes shall be able to reference the same asset while maintaining independent presentation settings. |
| FR-SCN-008 | The GM shall be able to prepare and preview a scene without exposing it to players. |
| FR-SCN-009 | Selecting a scene in the administration panel shall not automatically publish it to the tabletop display. |
| FR-SCN-010 | Publishing a prepared scene shall require an explicit GM action. |
| FR-SCN-011 | The GM shall be able to switch between prepared scenes during an active game session. |
| FR-SCN-012 | Previously configured scene settings shall be restored when a scene is reopened. |
| FR-SCN-013 | The GM shall be able to attach private narrative notes to a scene. |
| FR-SCN-014 | Private GM notes shall never be presented on the player-facing display. |
| FR-SCN-015 | Deleting a scene shall not automatically delete its associated asset. |
| FR-SCN-016 | The device shall prevent deletion of the currently published scene until another scene or display state is selected. |
| FR-SCN-017 | Duplicating a scene shall create an independently editable configuration referencing the original asset. |

### 5.6. Tabletop Display (DSP)

| ID | Requirement |
| --- | --- |
| FR-DSP-001 | The tabletop display shall present connection, welcome, scene, blackout, and system status screens as appropriate. |
| FR-DSP-002 | The GM shall be able to publish a prepared scene to the tabletop display. |
| FR-DSP-003 | Only one scene shall be actively presented at a time. |
| FR-DSP-004 | The device shall support Battlemap, World Map, Scene Illustration, Handout, and Ambient presentation modes. |
| FR-DSP-005 | The GM shall be able to adjust image position, scale, and rotation where applicable. |
| FR-DSP-006 | The GM shall be able to configure the digital frame color and width independently of the source image. |
| FR-DSP-007 | Battlemap mode shall support a configurable square grid. |
| FR-DSP-008 | The GM shall be able to configure grid size, visibility, color, and alignment. |
| FR-DSP-009 | The device shall provide physical grid calibration based on a real-world measurement of the display. |
| FR-DSP-010 | The GM shall be able to enable blackout without losing the underlying scene state. |
| FR-DSP-011 | Disabling blackout shall restore the previously published content. |
| FR-DSP-012 | The administration panel shall provide a live preview of the content currently visible to players. |
| FR-DSP-013 | The administration panel shall provide a separate private preview of prepared content. |
| FR-DSP-014 | Editing unpublished content shall not modify the live display. |
| FR-DSP-015 | The GM shall be able to apply supported live adjustments to the currently published scene. |
| FR-DSP-016 | Changes applied to the live display shall be synchronized in real time. |
| FR-DSP-017 | Reconnected clients shall receive the current display state. |
| FR-DSP-018 | The player-facing display shall not expose administrative controls, private notes, or unpublished scenes. |
| FR-DSP-019 | The device shall preserve the last successfully presented content if a newly requested scene cannot be loaded. |
| FR-DSP-020 | The GM shall be informed of scene publication failures. |
| FR-DSP-021 | The GM shall be able to return the display to the welcome screen without ending the game session. |
| FR-DSP-022 | Source images shall retain their original aspect ratio unless the GM explicitly selects a different fitting behavior. |

### 5.7. Fog of War (FOG)

| ID         | Requirement                                                                                                                    |
|------------|--------------------------------------------------------------------------------------------------------------------------------|
| FR-FOG-001 | The GM shall be able to enable or disable fog of war for compatible scenes.                                                    |
| FR-FOG-002 | Fog of war shall be supported in Battlemap and World Map modes.                                                                |
| FR-FOG-003 | The GM shall be able to define named visibility zones using polygon and rectangle tools.                                       |
| FR-FOG-004 | The GM shall be able to reveal or conceal all defined visibility zones.                                                        |
| FR-FOG-005 | The GM shall be able to view the complete map while editing its visibility mask.                                               |
| FR-FOG-006 | Players shall see only revealed map areas when fog of war is enabled.                                                          |
| FR-FOG-007 | Visibility masks shall remain aligned with the source image when its position, scale, rotation, or display resolution changes. |
| FR-FOG-008 | Fog-of-war state shall be stored independently for each scene within a game session.                                           |
| FR-FOG-009 | Switching between scenes shall not remove previously configured visibility masks.                                              |
| FR-FOG-010 | The GM shall be able to undo the most recent fog-of-war editing operation.                                                     |
| FR-FOG-011 | Fog-of-war adjustments applied to a live scene shall be reflected on the tabletop display in real time.                        |
| FR-FOG-012 | Editing the visibility mask of an unpublished scene shall not affect the live display.                                         |
| FR-FOG-013 | Fog-of-war operations shall not permanently modify the original image asset.                                                   |
| FR-FOG-014 | The saved fog-of-war state shall be recoverable after a device restart.                                                        |
| FR-FOG-015 | The GM shall be able to reveal and conceal individual visibility zones.                                                        |
| FR-FOG-016 | Visibility zones shall be defined independently of display resolution.                                                         |
| FR-FOG-017 | Areas outside reveales visibility zones shall remain concealed while Reveal Zones mode is active.                              |
| FR-FOG-018 | The GM shall be able to create and modify visibility zones before and during a game session.                                   |
| FR-FOG-019 | Changing the fog of war mode shall preserve the visibility state of individual zones.                                          |
| FR-FOG-020 | Visibility zone boundaries and names shall be visible exclusively within the administration panel.                             |
| FR-FOG-021 | The system shall support Disabled, Conceal Zones and Reveal Zones fog of war modes.                                            |
| FR-FOG-022 | Fog of war shall be disabled by default for newly created scenes.                                                              |
| FR-FOG-023 | While Conceal Zones mode is active, only concealed visibility zones shall be hidden.                                           |
| FR-FOG-024 | The GM shall be able to create and modify visibility zones regardless of the active fog of war mode.                           |
| FR-FOG-025 | Changing the fog of war mode shall preserve all defined visibility zones and their geometry.                                   |     

### 5.8. Network Management (NET)

| ID | Requirement |
| --- | --- |
| FR-NET-001 | The device shall be able to create a password-protected Wi-Fi hotspot with a known local address. |
| FR-NET-002 | The GM shall be able to view the current network mode, network name, and administration panel address. |
| FR-NET-003 | The GM shall be able to scan for available wireless networks through the administration panel. |
| FR-NET-004 | The GM shall be able to submit credentials for a selected wireless network. |
| FR-NET-005 | The device shall support switching between its dedicated hotspot and an existing local network. |
| FR-NET-006 | Network switching shall continue independently of the browser connection. |
| FR-NET-007 | A network change shall not stop the local display application. |
| FR-NET-008 | During an intentional network change, the tabletop display shall provide reconnection instructions and the updated panel address when available. |
| FR-NET-009 | The device shall require confirmation of a new network configuration before permanently accepting it. |
| FR-NET-010 | A failed or unconfirmed network configuration shall restore the previous working configuration or the fallback hotspot. |
| FR-NET-011 | The device shall remember confirmed network settings and attempt to reconnect automatically at startup. |
| FR-NET-012 | If a configured network becomes unavailable, the device shall automatically restore its dedicated hotspot. |
| FR-NET-013 | Internet unavailability alone shall not trigger a network fallback. |
| FR-NET-014 | The GM shall be able to return the device to hotspot mode. |
| FR-NET-015 | The GM shall be able to remove previously saved network profiles. |
| FR-NET-016 | The device shall support administration from compatible phones, tablets, and computers connected to an accessible local network. |
| FR-NET-017 | The device shall not require a public domain, public IP address, or external server. |
| FR-NET-018 | Saved wireless network passwords shall not be exposed through the administration interface. |

### 5.9. Storage Management (STO)

| ID | Requirement |
| --- | --- |
| FR-STO-001 | The administration panel shall display actual total, used, and available storage capacity. |
| FR-STO-002 | The panel shall distinguish storage consumed by user assets and related data from other storage usage. |
| FR-STO-003 | The device shall maintain a configurable minimum free-space reserve. |
| FR-STO-004 | The device shall reject uploads that would violate the configured storage reserve, including temporary processing requirements. |
| FR-STO-005 | The GM shall be informed when available storage is insufficient. |
| FR-STO-006 | The GM shall be able to identify the storage size of individual assets. |
| FR-STO-007 | The GM shall be able to free storage space by deleting eligible assets. |
| FR-STO-008 | Storage information shall reflect successful file additions and deletions. |
| FR-STO-009 | Failed uploads and temporary processing files shall be cleaned up without removing existing user data. |
| FR-STO-010 | Insufficient storage capacity shall not unnecessarily interrupt currently displayed content. |
| FR-STO-011 | The device shall report failures to persist game session state or configuration changes. |

### 5.10. Visual Customization (CFG)

| ID | Requirement |
| --- | --- |
| FR-CFG-001 | The device shall provide Neutral and Cyberpunk interface themes. |
| FR-CFG-002 | The GM shall be able to configure the administration panel theme independently of the tabletop system-screen theme. |
| FR-CFG-003 | The GM shall be able to customize the device's displayed name. |
| FR-CFG-004 | The GM shall be able to customize the welcome screen text and background image. |
| FR-CFG-005 | The GM shall be able to configure default digital frame colors and dimensions. |
| FR-CFG-006 | The GM shall be able to configure default display background colors. |
| FR-CFG-007 | Scene-specific visual settings shall override applicable device-wide defaults. |
| FR-CFG-008 | The selected interface theme shall not modify source assets or their fog-of-war state. |
| FR-CFG-009 | Changing the interface theme shall not interrupt an active game session. |
| FR-CFG-010 | Visual preferences shall persist across device restarts. |
| FR-CFG-011 | The GM shall be able to restore default visual settings without removing stored assets or saved game sessions. |

### 5.11. System Management (SYS)

| ID | Requirement |
| --- | --- |
| FR-SYS-001 | The GM shall be able to view the application version and basic device information. |
| FR-SYS-002 | The GM shall be able to view basic system diagnostics and operational status. |
| FR-SYS-003 | The GM shall be able to request a device restart through the administration panel. |
| FR-SYS-004 | The GM shall be able to request a safe device shutdown through the administration panel. |
| FR-SYS-005 | Restart and shutdown operations shall require explicit confirmation. |
| FR-SYS-006 | The device shall save recoverable game session state before a controlled restart or shutdown. |
| FR-SYS-007 | The tabletop display shall indicate that the device is shutting down or restarting. |
| FR-SYS-008 | Recoverable system errors shall not unnecessarily interrupt currently displayed content. |
| FR-SYS-009 | System operations shall be restricted to authorized administrative clients. |

## 6. Preview and live display workflow

The system shall distinguish between prepared content and
published content.

### 6.1. Scene preparation

1. The GM selects or uploads an asset.
2. The GM creates a scene.
3. The GM selects a presentation mode.
4. The GM configures applicable visual settings.
5. The GM optionally prepares fog of war.
6. The GM optionally attaches private narrative notes.
7. The scene becomes available for private preview.

Preparing or editing a scene shall not automatically expose
its content to players.

### 6.2. Scene publication

1. The GM selects a prepared scene.
2. The administration panel displays its private preview.
3. The GM explicitly requests publication.
4. The device validates the scene and its associated resources.
5. The device prepares the new content for presentation.
6. The tabletop display presents the selected scene.
7. The administration panel reflects the new live state.

If publication fails, the previously displayed content
shall remain available.

### 6.3. Live scene adjustments

After a scene has been published, the GM may explicitly
enter live editing mode.

Supported adjustments may include:

- Fog-of-war changes.
- Map positioning.
- Map scaling.
- Map rotation.
- Grid settings.
- Digital frame settings.

Live adjustments shall update the content presented
to players in real time.

### 6.4. Temporary display override

The GM may temporarily override the active scene using
blackout or the welcome screen.

A temporary override shall not destroy the scene state.

The GM shall be able to restore the previously published scene.

## 7. Example narrative workflow

The following example illustrates how DREAM//GRID may support
a physical Wrocław Dream 2137 session.

| Scene | Presentation Mode | Purpose |
| --- | --- | --- |
| Nightclub Interior | Scene Illustration | Establish the atmosphere during a conversation. |
| Corporate Assignment | Handout | Present a mission briefing to the players. |
| Wrocław City Overview | World Map | Present districts and possible destinations. |
| Abandoned Laboratory | Battlemap | Support tactical exploration using physical miniatures. |
| Recovered Documents | Handout | Reveal narrative information discovered during exploration. |
| Night City Background | Ambient | Support dialogue and role-playing without a tactical map. |

The Game Master shall remain free to choose the order of scenes,
skip prepared scenes, create new scenes, or conduct sections
of gameplay without visual materials.

## 8. Optional enhancements (Post-MVP)

The following features are not required for the initial release.

### 8.1. Asset Library

| ID | Enhancement |
| --- | --- |
| OPT-AST-001 | Bulk asset uploads. |
| OPT-AST-002 | Bulk asset deletion. |
| OPT-AST-003 | Custom folders and tags. |
| OPT-AST-004 | Advanced asset filtering and sorting. |
| OPT-AST-005 | Optional image compression and optimization. |
| OPT-AST-006 | Asset import from compatible external map editors. |

### 8.2. Campaign and Session Management

| ID | Enhancement |
| --- | --- |
| OPT-SES-001 | Multiple saved campaigns. |
| OPT-SES-002 | Archived game sessions. |
| OPT-SES-003 | Campaign-specific asset collections. |
| OPT-SES-004 | Reusable scene templates. |
| OPT-SES-005 | Export and import of complete game sessions. |

### 8.3. Display and Presentation

| ID | Enhancement |
| --- | --- |
| OPT-DSP-001 | Temporary visual pointers and location highlights. |
| OPT-DSP-002 | Temporary drawing and annotation tools. |
| OPT-DSP-003 | Text-based narrative messages. |
| OPT-DSP-004 | Simple transitions between scenes. |
| OPT-DSP-005 | Image color and lighting adjustments. |
| OPT-DSP-006 | Hexagonal grid support. |
| OPT-DSP-007 | Animated maps and backgrounds. |
| OPT-DSP-008 | Ambient audio and sound effects. |
| OPT-DSP-009 | Presentation presets for different gameplay situations. |
| OPT-DSP-010 | Direct display of supported document formats. |

### 8.4. Fog of War

| ID | Enhancement |
| --- | --- |
| OPT-FOG-001 | Redo support. |
| OPT-FOG-002 | Rectangle and polygon visibility tools. |
| OPT-FOG-003 | Configurable fog color and appearance. |
| OPT-FOG-004 | Reusable visibility mask presets. |

### 8.5. Network and Device Management

| ID | Enhancement |
| --- | --- |
| OPT-NET-001 | QR code containing the current administration panel address. |
| OPT-NET-002 | Simultaneous hotspot and wireless client operation, subject to hardware support. |
| OPT-NET-003 | Local hostname discovery. |
| OPT-SYS-001 | Complete device backup and restoration. |
| OPT-SYS-002 | Extended hardware monitoring. |
| OPT-SYS-003 | Local application update mechanism. |
| OPT-CFG-001 | Additional interface themes. |
| OPT-CFG-002 | Custom welcome screen layouts. |
| OPT-CFG-003 | Custom boot screen branding. |

## 9. Open decisions

The following decisions must be resolved before implementing
the affected functionality.

| ID | Decision |
| --- | --- |
| OD-001 | Whether multiple authenticated GM devices may operate simultaneously. |
| OD-002 | How local administrative access recovery shall be performed without a connected keyboard or mouse. |
| OD-003 | Maximum accepted asset file size and image dimensions. |
| OD-004 | Default minimum free-space reserve. |
| OD-005 | Network switching confirmation timeout and recovery behavior. |
| OD-006 | Re-authentication behavior following a network address change. |
| OD-007 | Automatic game session persistence frequency and retention policy. |
| OD-008 | Initial fog-of-war visibility state when enabled for the first time. |
| OD-009 | Whether disabling fog of war preserves or resets the saved visibility mask. |
| OD-010 | Default visual theme and welcome screen configuration. |
| OD-011 | Local HTTPS trust and secure credential submission without a public domain. |
| OD-012 | Whether live scene adjustments are automatically persisted as scene configuration changes. |
| OD-013 | Whether asset categories are predefined or user-configurable. |
| OD-014 | How prepared scenes are retained after a game session ends. |
| OD-015 | Whether blackout should remain active when publishing another scene. |
| OD-016 | Whether temporary network recovery messages should automatically replace active gameplay content. |
| OD-017 | Whether physical grid calibration is global or configurable for individual display profiles. |

## 10. External project compatibility

DREAM//GRID may be complemented by an independent
web-based map editor.

The external editor may provide:

- Tile-based map creation.
- Custom pixel art assets.
- Multiple map layers.
- Map composition tools.
- Static image export.

DREAM//GRID shall remain independent of the external editor.

Maps exported from the editor shall be compatible with
DREAM//GRID through supported image formats.

No external editor, account, server, or internet connection
shall be required to operate DREAM//GRID.

## 11. Out of scope

DREAM//GRID is not intended to replace traditional tabletop
role-playing games or implement the rules of a specific system.

The following features are outside the current project scope:

- Automated dice rolls.
- Character sheet management.
- Character statistics and progression.
- Combat automation.
- Initiative and turn enforcement.
- Rules enforcement.
- Artificial intelligence-controlled characters.
- Online multiplayer.
- Individual player accounts.
- Remote administration over the public internet.
- External cloud storage.
- Integrated map creation tools.
- Physical miniature tracking.
- Touchscreen-based player interaction.
- Integration with specific TTRPG rulesets.

Animated maps, audio playback, and extended multimedia
presentation are outside the initial release but may be
considered as future enhancements.

## 12. Product boundaries

DREAM//GRID shall serve as a visual extension of physical
tabletop gameplay.

The system shall not require players to use personal
electronic devices.

The system shall not require the Game Master to prepare
a tactical map for every gameplay situation.

The system shall not impose a predefined narrative structure,
gameplay sequence, or ruleset.

The Game Master shall remain responsible for storytelling,
game mechanics, player interaction, and gameplay decisions.

The primary responsibility of DREAM//GRID is to provide
a reliable, flexible, and immersive visual presentation
environment for physical TTRPG sessions.

## 13. Revision history

| Version | Description |
| --- | --- |
| 0.1.0 | Initial functional requirements focused on map management and tabletop display. |
| 0.2.0 | Extended the product concept with a generalized asset library, scene management, multiple presentation modes, private previews, live publication, and narrative visualization workflows. |
