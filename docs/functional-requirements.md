# DREAM//GRID - Functional Requirements

**Status:** Draft
**Version:** 0.5.0
**Related document:** [Project Description](description.md)


## 1. Purpose

This document defines the functional requirements of DREAM//GRID
from the user's perspective, independently of implementation
technologies.

DREAM//GRID is a standalone, offline-first tabletop presentation
and session support system designed to enhance physical
TTRPG sessions.

The system shall allow the Game Master to present maps,
illustrations, narrative materials, and atmospheric visuals
without replacing traditional tabletop gameplay.

The system shall support physical miniature placement through
configurable and physically calibrated tactical grids.

The project is intended to support the complete game session
lifecycle, including preparation, live gameplay, and
post-session documentation.

Planned extensions include optional digital player access,
system-agnostic character management, automatic session
event recording, editable session reports, and PDF export.

The system shall adapt to the Game Master's storytelling style
rather than requiring the Game Master to adapt their sessions
to the device.

The system shall remain suitable for resource-constrained
hardware and shall not require external infrastructure.


## 2. Requirement conventions

Each functional requirement has a unique identifier:

`FR-<AREA>-<NUMBER>`

Requirements expressed using **shall** and identified by the
FR prefix define the proposed initial release (MVP).

Planned post-MVP enhancements use the following identifier:

`OPT-<AREA>-<NUMBER>`

Post-MVP enhancements describe the intended long-term product
scope but are not required for the initial release.

Unresolved business decisions use the following identifier:

`OD-<NUMBER>`

Requirement identifiers shall remain stable across document
revisions whenever possible.

Requirements promoted from post-MVP to MVP shall receive an
FR identifier while retaining a reference to their original
OPT identifier.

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
| LOC | Internationalization and Localization |
| SYS | System Management |
| CAL | Physical Grid and Display Calibration |
| PLR | Player Access and Management |
| CHR | Character Management |
| EVT | Session Event Recording |
| JRN | Session Journal |
| RPT | Session Reports and Export |

The AST requirements replace the former MAP requirements
introduced in version 0.1.0.

The CAL requirements extend the physical grid calibration
functionality originally introduced by FR-DSP-009.

The PLR, CHR, EVT, JRN, and RPT areas describe planned
post-MVP extensions.

## 3. Actors and terminology

### 3.1. Actors

#### Game Master (GM)

An authenticated operator responsible for managing assets,
preparing scenes, controlling the tabletop display, organizing
game sessions, and configuring the device.

When the relevant extensions are available, the GM may also
manage player participation, character information, session
journal entries, and session reports.

#### Player

A participant in a physical tabletop session who views
the content presented on the tabletop display.

Players do not require individual accounts, applications,
or personal devices to participate in gameplay.

When optional digital player access is enabled, a player may
join a game session through the player panel and manage
authorized character information.

Digital participation shall remain optional throughout
the game session.

### 3.2. Domain terminology

| Term | Definition |
| --- | --- |
| Device | The autonomous DREAM//GRID hardware and software unit. |
| Asset | A locally stored resource used for tabletop presentation, such as an image, document, or text file. |
| Asset Library | A collection of reusable presentation resources stored on the device. |
| Scene | A reusable presentation configuration containing an optional asset, text content, presentation mode, and visual settings. |
| Preview | Content prepared privately by the GM before publication. |
| Live Display | Content currently presented to players. |
| Access Session | The period during which a GM is authorized to operate the device. |
| Game Session | A tabletop gameplay session containing prepared scenes and saved presentation state. |
| Fog of War | A visibility mask used to conceal selected areas of a map. |
| Blackout | A temporary display state in which no visual content is presented. |
| Hotspot | A dedicated wireless network created by the device. |
| Display Calibration | A saved measurement relating displayed dimensions to physical dimensions or a physical reference object. |
| Calibration Reference | A displayed geometric shape used to match the physical size of a miniature base. |
| Grid Profile | A reusable grid configuration associated with a calibrated physical size. |
| Player Panel | An optional web-based interface providing authorized player functionality. |
| Player Access | A temporary authorization allowing a player to participate digitally in a game session. |
| Character | A persistent representation of a player character and its associated information. |
| Character Sheet Template | A configurable definition of character fields, statistics, and resources. |
| Character Resource | A mutable character value, such as health, mana, ammunition, or currency. |
| Inventory Item | An entry representing an item associated with a character. |
| Session Event | A recorded occurrence representing a meaningful action or state change during a game session. |
| Journal Entry | A manually created note or narrative description associated with a game session. |
| Session Journal | A chronological collection of recorded events and manually created entries. |
| Session Report | An editable document prepared from session information and GM-authored content. |
| Report Export | A generated document representing an approved version of a session report. |
| Asset Kind | The technical type of an asset determining its applicable metadata and processing requirements. |
| Asset Category | A classification describing the intended use of an asset. |
| Text Overlay | Independently configurable text presented above the underlying scene content. |
| Document Page | An individual page of a document selected for presentation. |
| Universal VTT | An interchange format containing map imagery and associated map metadata. |
| Map Grid Metadata | Information describing grid dimensions, cell size, and alignment relative to the source map. |

## 4. Display modes

DREAM//GRID shall support multiple presentation modes.

A display mode determines how a scene is presented and which
control tools are available to the Game Master.

Text overlays shall be supported across all scene
presentation modes.

Blackout shall hide all presentation content,
including text overlays.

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

The initial release shall support image-based handouts,
PDF documents, plain text, and Markdown content.

Supported features:

- Document page selection and navigation.
- Content positioning, scaling, rotation, and fitting
  where applicable.
- Direct creation of narrative text without an uploaded file.
- Configurable text overlays.
- Configurable digital frame.

### 4.5. Ambient

A static visual background intended to establish the atmosphere
of a session when no specific map or narrative material
is required.

An ambient scene may contain an image, a solid background
color, text content, or a combination of these elements.

This mode shall support chapter titles, intermissions,
session announcements, and other narrative messages
without requiring an uploaded image.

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
| FR-AST-001 | The GM shall be able to upload supported assets from a phone, tablet, or computer. |
| FR-AST-002 | The device shall support static PNG, JPEG, and WebP image files, PDF documents, plain text files, and Markdown files. |
| FR-AST-003 | The device shall validate the actual file format, file size, and applicable format-specific constraints before accepting an asset. |
| FR-AST-004 | Accepted assets shall be stored locally and remain available after a device restart. |
| FR-AST-005 | The device shall generate thumbnails for supported assets or provide an appropriate preview representation. |
| FR-AST-006 | Each asset shall contain common metadata including its name, original file name, asset kind, content type, stored file size, upload date, and applicable format-specific metadata. |
| FR-AST-007 | The GM shall be able to browse, search, preview, rename, and delete assets. |
| FR-AST-008 | The GM shall be able to categorize assets within the asset library. |
| FR-AST-009 | Supported asset categories shall include battlemaps, world maps, illustrations, handouts, and backgrounds. |
| FR-AST-010 | The GM shall be able to change an asset's category without modifying its source content. |
| FR-AST-011 | A single asset shall be reusable across multiple scenes without requiring duplicate source files. |
| FR-AST-012 | The GM shall be informed of upload progress, successful completion, and failures. |
| FR-AST-013 | Failed uploads shall not create incomplete library entries. |
| FR-AST-014 | The device shall prevent deletion of assets referenced by active or retained scenes, saved game sessions, current presentation state, device configuration, or other retained content requiring the original asset. |
| FR-AST-015 | Deleting an eligible asset shall remove its stored source file, applicable generated files, and associated library metadata. |
| FR-AST-016 | The GM shall be able to download the stored source file of an asset. For imported map packages, this may be the extracted original image rather than the complete import package. |
| FR-AST-017 | The GM shall be able to identify scenes, saved game sessions, and device settings referencing an asset. |
| FR-AST-018 | The GM shall be able to identify assets that are not referenced by any retained content or active presentation state. |
| FR-AST-019 | The device shall distinguish asset kinds independently of asset categories and presentation modes. |
| FR-AST-020 | The device shall support importing compatible Universal VTT files with dd2vtt, df2vtt, and uvtt extensions. |
| FR-AST-021 | Universal VTT import shall extract and validate the embedded map image and supported grid metadata. |
| FR-AST-022 | Imported map images shall be reusable as standard library assets. |
| FR-AST-023 | The device shall avoid unnecessary duplication of source images contained in imported map packages. |
| FR-AST-024 | Unsupported or invalid import metadata shall not silently produce incorrect scene configuration. |
| FR-AST-025 | The device shall support configurable format-specific limits for file size, image resolution, pixel count, document page count, and text length. |
| FR-AST-026 | Document and text processing shall not execute embedded scripts, executable content, or unauthorized external resource requests. |
| FR-AST-027 | Imported documents, text content, and map packages shall remain usable without internet access. |
| FR-AST-028 | Resource-intensive asset processing shall be bounded to protect active gameplay and essential device operations. |
| FR-AST-029 | The device shall preserve supported grid metadata extracted from imported map packages for subsequent scene configuration. |
| FR-AST-030 | The GM shall be informed when an asset exceeds supported resource limits or contains unsupported content. |

### 5.5. Scene Management (SCN)

| ID | Requirement |
| --- | --- |
| FR-SCN-001 | The GM shall be able to create, edit, duplicate, and delete scenes. |
| FR-SCN-002 | Each scene shall have a name and a selected presentation mode. |
| FR-SCN-003 | A scene shall support an asset selected from the asset library. |
| FR-SCN-004 | Ambient and text-based Handout scenes shall support presentation without an associated asset. |
| FR-SCN-005 | Each scene shall retain its own display configuration. |
| FR-SCN-006 | Scene-specific settings shall include applicable content transformations, background color, frame settings, grid configuration, fog-of-war state, text overlays, and document presentation settings. |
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
| FR-SCN-018 | The GM shall be able to create and edit text content directly within a scene. |
| FR-SCN-019 | A scene shall support independently configurable text overlays where applicable. |
| FR-SCN-020 | Text overlay settings shall include text content, font, size, color, alignment, position, and optional background styling. |
| FR-SCN-021 | The device shall distinguish player-visible narrative text from private GM notes. |
| FR-SCN-022 | Document-based scenes shall preserve the selected document page and applicable presentation settings. |
| FR-SCN-023 | Imported map grid metadata shall be available for scene grid configuration without replacing physical display calibration. |
| FR-SCN-024 | The device shall validate compatibility between an asset kind and the selected presentation mode. |
| FR-SCN-025 | Duplicating a scene shall preserve its document settings and text configuration while allowing independent editing. |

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
| FR-DSP-009 | The device shall provide physical grid calibration according to the requirements defined in the CAL area. |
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
| FR-DSP-023 | The tabletop display shall support plain text and a safe subset of Markdown formatting. |
| FR-DSP-024 | The GM shall be able to select and navigate PDF document pages. |
| FR-DSP-025 | Only the explicitly published document page shall be presented to players. |
| FR-DSP-026 | The GM shall be able to modify supported text and document presentation settings during live gameplay. |
| FR-DSP-027 | Text overlays shall support presentation independently of the underlying image or document content. |
| FR-DSP-028 | Text rendering and document presentation shall remain available offline, including required fonts and rendering resources. |
| FR-DSP-029 | Document and large image rendering shall use bounded memory and processing resources appropriate for the target hardware. |
| FR-DSP-030 | Unpublished document pages and restricted source documents shall not be accessible to unauthorized player-facing clients. |
| FR-DSP-031 | The device shall support responsive positioning and scaling of maps within its supported resolution and resource limits. |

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
| FR-FOG-017 | Areas outside revealed visibility zones shall remain concealed while Reveal Zones mode is active.                              |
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
| FR-STO-012 | The GM shall be able to filter assets that are eligible for deletion. |
| FR-STO-013 | The GM shall be able to select multiple eligible assets for deletion in a single operation. |
| FR-STO-014 | Before confirming an asset deletion operation, the GM shall be informed of the estimated storage space that will be recovered. |
| FR-STO-015 | Permanent deletion of assets or other retained user data shall require explicit confirmation. |
| FR-STO-016 | The device shall revalidate asset deletion eligibility before performing the deletion operation. |
| FR-STO-017 | The GM shall be informed when available storage reaches a configurable low-storage warning threshold. |
| FR-STO-018 | The device shall account for original assets, thumbnails, temporary files, saved sessions, and other application data when reporting storage usage. |
| FR-STO-019 | The GM shall be able to identify and remove retained game session data that is no longer required, subject to applicable dependency and active session restrictions. |
| FR-STO-020 | Storage management operations shall be restricted to authenticated and authorized administrative clients. |
| FR-STO-021 | The device shall preserve sufficient storage capacity for essential application operations when accepting new user data. |
| FR-STO-022 | Failed storage management operations shall not silently leave user-visible data in an inconsistent state. |
| FR-STO-023 | The GM shall be able to sort stored assets by file size and upload date. |
| FR-STO-024 | Storage usage reporting shall account for generated document previews, optimized images, imported map metadata, and other derived asset files. |
| FR-STO-025 | Asset import and conversion shall account for temporary storage requirements before accepting an operation. |


### 5.10. Visual Customization (CFG)

| ID | Requirement |
| --- | --- |
| FR-CFG-001 | The device shall provide three built-in interface themes: OVERDRIVE, BLACKOUT, and CLOUD. |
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
| FR-CFG-012 | OVERDRIVE shall be the default interface theme. |
| FR-CFG-013 | OVERDRIVE and BLACKOUT shall provide neon cyberpunk visual styling, terminal typography, and technology-inspired interface geometry. |
| FR-CFG-014 | CLOUD shall provide a light, system-agnostic interface without neon effects or cyberpunk-specific visual decorations. |
| FR-CFG-015 | The GM shall be able to configure neon effect intensity independently for the administration panel and tabletop system screens. |
| FR-CFG-016 | The GM shall be able to reduce or disable decorative interface animations. |
| FR-CFG-017 | Cyberpunk themes shall provide a decorative neon ignition sequence during application startup when animations are enabled. |
| FR-CFG-018 | Decorative startup effects shall not delay application readiness or misrepresent actual initialization progress. |
| FR-CFG-019 | Interface typography and visual resources shall be available locally without internet access. |
| FR-CFG-020 | All interface themes shall preserve access to the same application functionality. |
| FR-CFG-021 | Interface decorations shall not be applied to presented maps, documents, illustrations, or other gameplay content. |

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


### 5.12. Physical Grid and Display Calibration (CAL)

| ID | Requirement |
| --- | --- |
| FR-CAL-001 | The GM shall be able to enter a dedicated physical grid calibration mode. |
| FR-CAL-002 | The tabletop display shall present a circular calibration reference suitable for physical miniature placement. |
| FR-CAL-003 | The GM shall be able to place a physical miniature on the displayed calibration reference. |
| FR-CAL-004 | The GM shall be able to increase and decrease the diameter of the displayed calibration reference through the administration panel. |
| FR-CAL-005 | Adjustments to the calibration reference shall be reflected on the tabletop display in real time. |
| FR-CAL-006 | The GM shall be able to perform both fine and coarse adjustments to the calibration reference. |
| FR-CAL-007 | The GM shall be able to confirm the calibration once the displayed reference matches the physical miniature base. |
| FR-CAL-008 | The device shall derive a corresponding square grid cell size from the confirmed calibration reference. |
| FR-CAL-009 | The GM shall be able to configure additional spacing between the calibration reference diameter and the resulting grid cell size. |
| FR-CAL-010 | The GM shall be able to use physical miniature matching without knowing the physical dimensions of the display or miniature base. |
| FR-CAL-011 | Confirmed calibration settings shall persist across device restarts. |
| FR-CAL-012 | The GM shall be able to repeat, replace, or reset the saved calibration. |
| FR-CAL-013 | Entering calibration mode shall preserve the previously displayed scene and its presentation state. |
| FR-CAL-014 | Confirming or cancelling calibration shall allow the GM to restore the previously displayed content. |
| FR-CAL-015 | Cancelling calibration shall preserve the previously confirmed calibration settings. |
| FR-CAL-016 | Physical grid calibration shall remain independent of source image position, scale, and rotation. |
| FR-CAL-017 | The GM shall be able to adjust an image to align its existing grid with the calibrated physical grid. |
| FR-CAL-018 | The GM shall be able to hide the generated grid when using an image containing an existing grid. |
| FR-CAL-019 | The system shall detect changes to the display configuration that may invalidate the saved calibration and inform the GM when recalibration is required. |
| FR-CAL-020 | Physical grid calibration shall not require cameras, miniature tracking, or external measurement hardware. |
| FR-CAL-021 | Calibration operations shall be restricted to authenticated and authorized administrative clients. |


### 5.13. Internationalization and Localization (LOC)

| ID | Requirement |
| --- | --- |
| FR-LOC-001 | The device shall provide Polish and English interface languages. |
| FR-LOC-002 | Polish shall be the default interface language. |
| FR-LOC-003 | The GM shall be able to change the interface language without restarting the application. |
| FR-LOC-004 | The GM shall be able to configure the administration panel language independently of the tabletop system-screen language. |
| FR-LOC-005 | Language preferences shall persist across device restarts. |
| FR-LOC-006 | All required translations shall be available locally without internet access. |
| FR-LOC-007 | Interface localization shall include navigation, controls, forms, validation messages, system messages, and application startup screens. |
| FR-LOC-008 | Interface typography shall support all characters required by supported languages. |
| FR-LOC-009 | Dates, times, numbers, and other locale-dependent values shall be formatted according to the selected language where applicable. |
| FR-LOC-010 | Changing the interface language shall not modify user-generated content, source assets, or stored gameplay data. |
| FR-LOC-011 | Changing the interface language shall not interrupt an active game session. |
| FR-LOC-012 | The system shall provide readable fallback text when a translation is unavailable. |
| FR-LOC-013 | Interface language selection shall remain independent of visual theme selection. |


## 6. Preview and live display workflow

The system shall distinguish between prepared content and
published content.

### 6.1. Scene preparation

1. The GM creates a scene.
2. The GM selects a presentation mode.
3. The GM selects, uploads, or imports an asset when applicable.
4. The GM configures applicable visual settings.
5. The GM optionally prepares text content, text overlays,
   or document presentation settings.
6. The GM optionally prepares fog of war.
7. The GM optionally attaches private narrative notes.
8. The scene becomes available for private preview.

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
- Background color settings.
- Text content and text overlay settings.
- Document page navigation.
- Document positioning, scaling, and rotation.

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
| OPT-AST-002 | Promoted to MVP in version 0.3.0. See FR-STO-013. |
| OPT-AST-003 | Custom folders and tags. |
| OPT-AST-004 | Advanced asset filtering and sorting. |
| OPT-AST-005 | Optional image compression and optimization. |
| OPT-AST-006 | Basic Universal VTT import promoted to MVP in version 0.4.0. See FR-AST-020 through FR-AST-024 and FR-AST-029. Other editor-specific imports remain optional. |
| OPT-AST-007 | Detection of identical uploaded files to prevent unnecessary duplicate storage. |
| OPT-AST-008 | Asset usage history, including the date of the most recent use. |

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
| OPT-DSP-003 | Promoted to MVP in version 0.4.0. See FR-SCN-018 through FR-SCN-021. |
| OPT-DSP-004 | Simple transitions between scenes. |
| OPT-DSP-005 | Image color and lighting adjustments. |
| OPT-DSP-006 | Hexagonal grid support. |
| OPT-DSP-007 | Animated maps and backgrounds. |
| OPT-DSP-008 | Ambient audio and sound effects. |
| OPT-DSP-009 | Presentation presets for different gameplay situations. |
| OPT-DSP-010 | PDF, plain text, and Markdown presentation promoted to MVP in version 0.4.0. See FR-AST-002 and FR-DSP-023 through FR-DSP-030. |
| OPT-DSP-011 | Dynamic lighting and automatic visibility based on imported map geometry. |
| OPT-DSP-012 | Multi-resolution image tiling for exceptionally large maps. |
| OPT-DSP-013 | Interactive document annotations and drawing tools. |

### 8.4. Fog of War

| ID | Enhancement |
| --- | --- |
| OPT-FOG-001 | Redo support. |
| OPT-FOG-002 | Promoted to MVP. See FR-FOG-003 and FR-FOG-018. |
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

### 8.6. Physical Grid and Display Calibration

| ID | Enhancement |
| --- | --- |
| OPT-CAL-001 | Multiple saved grid calibration profiles. |
| OPT-CAL-002 | Custom names for saved calibration profiles. |
| OPT-CAL-003 | Optional entry of the actual miniature base diameter in millimeters. |
| OPT-CAL-004 | Calculation of additional physical grid sizes from a calibration reference with known physical dimensions. |
| OPT-CAL-005 | Predefined miniature base size presets. |
| OPT-CAL-006 | Individual calibration profiles for different display configurations. |


### 8.7. Player Access and Management (PLR)

Digital player participation is intended to complement
physical tabletop gameplay.

A game session must remain fully playable without any
digitally connected players.

| ID | Enhancement |
| --- | --- |
| OPT-PLR-001 | A dedicated web-based player panel accessible from compatible phones, tablets, and computers connected to the local network. |
| OPT-PLR-002 | GM-controlled enabling and disabling of digital player participation. |
| OPT-PLR-003 | Session-specific player joining codes. |
| OPT-PLR-004 | Player joining requests containing a player-selected display name. |
| OPT-PLR-005 | GM approval or rejection of player joining requests. |
| OPT-PLR-006 | Individual player authorization after successful session admission. |
| OPT-PLR-007 | GM assignment of authorized characters to participating players. |
| OPT-PLR-008 | A list of connected and disconnected players available to the GM. |
| OPT-PLR-009 | Player reconnection without unnecessary duplication of player or character data. |
| OPT-PLR-010 | GM-controlled revocation of individual player access. |
| OPT-PLR-011 | Invalidation of player access when the associated game session ends. |
| OPT-PLR-012 | Preservation of persistent character data when player access ends. |
| OPT-PLR-013 | Configurable limits on simultaneous digital player participation. |
| OPT-PLR-014 | Separation of player, administrative, and tabletop display authorization. |
| OPT-PLR-015 | Restriction of player access to authorized game session and character information. |
| OPT-PLR-016 | Protection of unpublished scenes, original restricted assets, private GM notes, and administrative operations from player access. |
| OPT-PLR-017 | Local player access without requiring external accounts, internet services, or application installation. |
| OPT-PLR-018 | Rate limiting and expiration of player joining codes to prevent unauthorized admission attempts. |
| OPT-PLR-019 | GM-controlled approval of a returning player's access to an existing character. |


### 8.8. Character Management (CHR)

Character management is intended to provide optional digital
assistance without implementing the rules of a specific
TTRPG system.

Character information should remain reusable across multiple
game sessions.

| ID | Enhancement |
| --- | --- |
| OPT-CHR-001 | Creation, editing, duplication, and deletion of character records by the GM. |
| OPT-CHR-002 | Configurable character sheet templates independent of specific TTRPG rulesets. |
| OPT-CHR-003 | Custom character field names, types, descriptions, and display order. |
| OPT-CHR-004 | Support for numeric, text, multiline text, boolean, resource, and counter fields. |
| OPT-CHR-005 | Configurable current and maximum values for character resources. |
| OPT-CHR-006 | Player-controlled editing of authorized character statistics and resources. |
| OPT-CHR-007 | Quick increment and decrement controls for frequently updated resources. |
| OPT-CHR-008 | Character inventory management, including item names, quantities, and descriptions. |
| OPT-CHR-009 | Addition, modification, and removal of inventory entries by authorized users. |
| OPT-CHR-010 | Character notes and background information. |
| OPT-CHR-011 | Separate private GM notes associated with a character. |
| OPT-CHR-012 | GM access to participating character information and gameplay statistics. |
| OPT-CHR-013 | GM modification of character statistics, resources, and inventory. |
| OPT-CHR-014 | Configurable restrictions on fields editable by players. |
| OPT-CHR-015 | Real-time synchronization of authorized character updates. |
| OPT-CHR-016 | Validation of character updates according to the configured field definitions and value constraints. |
| OPT-CHR-017 | Protection against unintended overwriting of concurrent character updates. |
| OPT-CHR-018 | Persistent storage of confirmed character changes. |
| OPT-CHR-019 | Preservation of character information independently of temporary player connections and game sessions. |
| OPT-CHR-020 | Recording of meaningful character state changes in the session event log. |
| OPT-CHR-021 | Support for correcting previously entered character values without misrepresenting corrections as gameplay events. |
| OPT-CHR-022 | GM-controlled assignment and reassignment of character ownership or player access. |
| OPT-CHR-023 | Protection against unauthorized access to other players' restricted character information. |
| OPT-CHR-024 | Explicit confirmation before permanently deleting character records. |

Character management does not include automated combat
resolution, character progression rules, damage calculation,
dice rolling, or rules enforcement.

### 8.9. Session Event Recording (EVT)

The system should support automatic recording of meaningful
events occurring during a game session.

The event log represents actions observed by the system and
does not represent a complete record of physical gameplay.

| ID | Enhancement |
| --- | --- |
| OPT-EVT-001 | Persistent recording of meaningful events associated with a game session. |
| OPT-EVT-002 | Recording of game session start, pause, resume, and end events. |
| OPT-EVT-003 | Recording of successful scene publications. |
| OPT-EVT-004 | Recording of character resource and statistic changes. |
| OPT-EVT-005 | Recording of inventory additions, modifications, and removals. |
| OPT-EVT-006 | Recording of player admission and departure events. |
| OPT-EVT-007 | Optional recording of visibility zone reveal and conceal operations. |
| OPT-EVT-008 | Recording of event timestamps and associated game session identifiers. |
| OPT-EVT-009 | Recording of the responsible actor and affected entity when applicable. |
| OPT-EVT-010 | Recording of previous and resulting values for supported state changes. |
| OPT-EVT-011 | Support for event categories and optional reasons for state changes. |
| OPT-EVT-012 | Preservation of event descriptions and relevant historical information when referenced entities are renamed or removed. |
| OPT-EVT-013 | Consistency between successfully persisted gameplay changes and their associated recorded events. |
| OPT-EVT-014 | Prevention of duplicate events caused by repeated submission of the same operation. |
| OPT-EVT-015 | Stable chronological ordering of recorded events, including events with identical timestamps. |
| OPT-EVT-016 | Exclusion of unnecessary high-frequency presentation updates from the session event log. |
| OPT-EVT-017 | Preservation of original recorded events independently of subsequent journal or report editing. |
| OPT-EVT-018 | Restricted access to recorded events containing private or administrative information. |
| OPT-EVT-019 | Exclusion of passwords, authentication tokens, and other sensitive access credentials from session event records. |
| OPT-EVT-020 | GM-controlled retention and deletion of completed session event data. |

### 8.10. Session Journal (JRN)

The session journal combines automatically recorded events
with manually authored narrative information.

It should allow the GM to document gameplay without
interrupting the ongoing session.

| ID | Enhancement |
| --- | --- |
| OPT-JRN-001 | A chronological timeline combining recorded session events and manual journal entries. |
| OPT-JRN-002 | Creation of manual journal entries during and after a game session. |
| OPT-JRN-003 | A quick note creation tool accessible from the live control interface. |
| OPT-JRN-004 | Editing and deletion of manually created journal entries. |
| OPT-JRN-005 | Addition of GM comments to automatically recorded events. |
| OPT-JRN-006 | Support for private and player-shareable journal entry classifications. |
| OPT-JRN-007 | Manual recording of gameplay events not observed by the digital system. |
| OPT-JRN-008 | Assignment of custom timestamps or chronological positions to manual journal entries. |
| OPT-JRN-009 | Filtering journal content by event category, character, scene, and time range. |
| OPT-JRN-010 | Marking significant events for later inclusion in session reports. |
| OPT-JRN-011 | Review of completed game session journals. |
| OPT-JRN-012 | Persistent storage of confirmed journal entries and comments. |
| OPT-JRN-013 | Recovery of saved journal information after a device restart. |
| OPT-JRN-014 | Preservation of original recorded events when GM comments are edited or removed. |
| OPT-JRN-015 | GM-controlled deletion of retained journals and associated session documentation, subject to applicable data retention restrictions. |

### 8.11. Session Reports and Export (RPT)

The system should allow the GM to prepare editable session
reports using recorded events, journal entries, and manually
authored content.

Automatically generated report drafts are intended to assist
the GM rather than replace narrative documentation.

The GM retains full control over the final report content.

| ID | Enhancement |
| --- | --- |
| OPT-RPT-001 | Creation of a session report associated with a selected game session. |
| OPT-RPT-002 | Automatic preparation of an initial report draft using recorded session events and journal entries. |
| OPT-RPT-003 | Editing of the report title, description, and session summary. |
| OPT-RPT-004 | Inclusion of a chronological session timeline. |
| OPT-RPT-005 | Editing of automatically prepared event descriptions within the report. |
| OPT-RPT-006 | Exclusion of selected recorded events from the report. |
| OPT-RPT-007 | Addition of manually authored timeline entries. |
| OPT-RPT-008 | Addition, editing, removal, and reordering of custom report sections. |
| OPT-RPT-009 | Support for headings, paragraphs, lists, and basic text formatting. |
| OPT-RPT-010 | Addition of comments and narrative descriptions to selected events. |
| OPT-RPT-011 | Optional grouping of related events into a single narrative description. |
| OPT-RPT-012 | Optional inclusion of participating character summaries. |
| OPT-RPT-013 | Optional inclusion of statistics derived from recorded session events. |
| OPT-RPT-014 | Clear distinction between digitally recorded statistics and complete physical gameplay statistics. |
| OPT-RPT-015 | Optional inclusion of approved illustrations and visual materials. |
| OPT-RPT-016 | Protection against accidental disclosure of concealed map areas when including gameplay images. |
| OPT-RPT-017 | Persistent storage of unfinished report drafts for later editing. |
| OPT-RPT-018 | Report preview before export or publication. |
| OPT-RPT-019 | Export of a completed session report as a PDF document. |
| OPT-RPT-020 | Download of generated reports through the administration panel. |
| OPT-RPT-021 | Support for private GM reports and reports intended for players. |
| OPT-RPT-022 | Default exclusion of private GM information from player-facing report drafts. |
| OPT-RPT-023 | Explicit GM approval before making a report available to players. |
| OPT-RPT-024 | Access to approved player-facing reports through an authorized local player interface. |
| OPT-RPT-025 | Preservation of previously exported report content independently of subsequent gameplay changes. |
| OPT-RPT-026 | Preservation of original session events and character state when report content is edited. |
| OPT-RPT-027 | GM-controlled deletion of saved report drafts and retained report exports. |
| OPT-RPT-028 | Reporting of storage requirements associated with retained reports and their attachments. |
| OPT-RPT-029 | Controlled report generation to prevent excessive processor, memory, or storage consumption. |
| OPT-RPT-030 | Preservation of report drafts when PDF generation fails. |
| OPT-RPT-031 | PDF generation without requiring internet access or external document processing services. |
| OPT-RPT-032 | Support for Unicode text and Polish diacritical characters in exported documents. |
| OPT-RPT-033 | Support for preparing and exporting reports after the associated game session has ended. |
| OPT-RPT-034 | Prevention of unauthorized access to private reports and unpublished report drafts. |
| OPT-RPT-035 | Clear reporting of PDF export failures without interrupting active tabletop presentation. |

## 9. Open decisions

The following decisions must be resolved before implementing
the affected functionality.

| ID | Decision |
| --- | --- |
| OD-001 | Whether multiple authenticated GM devices may operate simultaneously. |
| OD-002 | How local administrative access recovery shall be performed without a connected keyboard or mouse. |
| OD-003 | Default format-specific limits for file size, image dimensions, pixel count, document page count, text length, and import processing resources. |
| OD-004 | Default minimum free-space reserve. |
| OD-005 | Network switching confirmation timeout and recovery behavior. |
| OD-006 | Re-authentication behavior following a network address change. |
| OD-007 | Automatic game session persistence frequency and retention policy. |
| OD-008 | Initial fog-of-war visibility state when enabled for the first time. |
| OD-009 | Resolved. Disabling fog of war shall preserve visibility zones, their geometry, and individual visibility state. See FR-FOG-019 and FR-FOG-025. |
| OD-010 | Partially resolved. OVERDRIVE is the default interface theme. Detailed welcome screen configuration remains to be finalized during system-screen implementation. |
| OD-011 | Local HTTPS trust and secure credential submission without a public domain. |
| OD-012 | Whether live scene adjustments are automatically persisted as scene configuration changes. |
| OD-013 | Whether asset categories are predefined or user-configurable. |
| OD-014 | How prepared scenes are retained after a game session ends. |
| OD-015 | Whether blackout should remain active when publishing another scene. |
| OD-016 | Whether temporary network recovery messages should automatically replace active gameplay content. |
| OD-017 | Whether multiple physical grid calibration profiles should be supported and how they should be associated with display configurations. |
| OD-018 | Default fine and coarse calibration adjustment increments. |
| OD-019 | Default additional spacing between miniature bases and calibrated grid cell boundaries. |
| OD-020 | How saved calibration validity should be determined after display resolution, orientation, or scaling changes. |
| OD-021 | Default low-storage warning thresholds and storage reserve appropriate for the target device. |
| OD-022 | Maximum number of simultaneously connected digital players. |
| OD-023 | Player joining code format, expiration, and reconnection behavior. |
| OD-024 | Player identity recovery and reassignment of persistent characters across game sessions. |
| OD-025 | Character sheet template structure and supported field validation rules. |
| OD-026 | Default permissions for player-editable character fields. |
| OD-027 | Whether players may create characters independently or require GM approval. |
| OD-028 | Default visibility of character notes and inventory information. |
| OD-029 | Default event categories recorded during a game session. |
| OD-030 | Retention and deletion policies for completed session events and journals. |
| OD-031 | Handling of gameplay corrections and their representation in session reports. |
| OD-032 | Default report structure, visual style, and supported customization options. |
| OD-033 | Whether generated PDF exports should be retained on the device or generated on demand. |
| OD-034 | Maximum report size, attachment count, and embedded image resolution. |
| OD-035 | How player-facing reports should be accessed after the associated game session and player access have ended. |
| OD-036 | Whether report attachments should retain independent image copies or reference assets in the asset library. |
| OD-037 | Whether completed game sessions should be archived automatically or explicitly retained by the GM. |
| OD-038 | Target resource usage and responsiveness limits for the deployed hardware under representative gameplay conditions. |
| OD-039 | Supported Markdown formatting subset and local font selection. |
| OD-040 | Handling of encrypted, password-protected, or unsupported PDF documents. |
| OD-041 | Supported Universal VTT versions and optional geometry metadata. |
| OD-042 | Whether exceptionally large maps require optimization, downscaling, or multi-resolution tiling based on target hardware measurements. |
| OD-043 | Whether text overlays shall support multiple independently positioned text elements within a single scene. |
| OD-044 | Default document rendering resolution and document preview generation strategy. |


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

DREAM//GRID shall support map images exported from external
map editors, graphics applications, and games such as RimWorld,
provided that the exported files comply with supported image
formats and resource limits.

The device shall support compatible Universal VTT map packages
without requiring the application that originally created them.

Importing Universal VTT files shall not require DREAM//GRID
to implement a complete virtual tabletop rules engine.

## 11. Out of scope

DREAM//GRID is not intended to replace traditional tabletop
role-playing games or implement the rules of a specific system.

The following features are outside the current project scope:

- Automated dice rolls.
- Automated character progression and leveling rules.
- Automated damage calculation.
- Combat automation.
- Initiative and turn enforcement.
- Rules enforcement.
- Artificial intelligence-controlled characters.
- Automated narrative generation.
- Online multiplayer.
- Mandatory digital player participation.
- External user account registration.
- Remote administration over the public internet.
- External cloud storage.
- Integrated map creation tools.
- Physical miniature tracking.
- Touchscreen-based player interaction.
- Integration with specific TTRPG rulesets.

Optional digital player access, configurable character sheets,
manual character resource management, inventory management,
session journaling, and PDF report generation are planned
post-MVP extensions and are not excluded from the long-term
project scope.

Animated maps, audio playback, and extended multimedia
presentation are outside the initial release but may be
considered as future enhancements.


## 12. Product boundaries

DREAM//GRID shall serve as a digital extension of physical
tabletop gameplay.

The primary responsibility of the system is to provide
a reliable, flexible, and immersive presentation environment
for physical TTRPG sessions.

The system is also intended to support optional character
management and post-session documentation.

The system shall not require players to use personal
electronic devices.

The system shall not require the Game Master to prepare
a tactical map for every gameplay situation.

The system shall not impose a predefined narrative structure,
gameplay sequence, or ruleset.

The system shall not require digital tracking of every
physical gameplay action.

The Game Master shall remain responsible for storytelling,
game mechanics, player interaction, and gameplay decisions.

Digital character information represents values entered
by authorized users rather than automatically enforced
game rules.

Automatically recorded session events represent only actions
observed by the system.

Session reports shall remain subject to GM editing and
approval before player publication.

Private GM information shall remain protected throughout
the preparation, gameplay, and reporting workflows.

### 12.1. Resource constraints

The target hardware is a Dell Wyse 5070 thin client
with 32 GB of local storage.

The device must prioritize reliable tabletop presentation
and essential gameplay control over non-essential processing.

The application shall be designed to minimize unnecessary
memory allocation, processor usage, persistent storage
consumption, and network traffic.

The device shall avoid unnecessary duplication of stored
visual assets.

Resource-intensive operations shall be bounded to prevent
avoidable degradation of active gameplay.

Storage limitations shall be considered when accepting
new assets, retaining session information, and generating
additional documents.

Failure of non-essential operations shall not unnecessarily
interrupt currently displayed gameplay content.

Performance and resource consumption shall be evaluated
on the target hardware using representative gameplay
workloads before release.

## 13. Revision history

| Version | Description |
| --- | --- |
| 0.1.0 | Initial functional requirements focused on map management and tabletop display. |
| 0.2.0 | Extended the product concept with a generalized asset library, scene management, multiple presentation modes, private previews, live publication, and narrative visualization workflows. |
| 0.3.0 | Extended the product concept with miniature-based physical grid calibration, improved storage management, optional player access, system-agnostic character management, automatic session event recording, session journaling, editable session reports, PDF export, and resource-efficiency requirements. |
| 0.4.0 | Extended the initial release with PDF and text presentation, Markdown support, configurable text overlays, Universal VTT import, external map compatibility, format-specific validation, and resource-efficient document and image processing. |
| 0.5.0 | Defined three built-in visual themes, independent theme and language configuration, configurable neon effects, decorative startup behavior, and Polish and English interface localization requirements. |
