# ui-scrollbars Specification

## Purpose

Defines the app-wide thin, theme-aware, auto-hiding scrollbar styling and scroll-activity behavior provided by `MbkThemeProvider` across all extension pages.

## ADDED Requirements

### Requirement: App-wide thin auto-hiding scrollbars

`MbkThemeProvider` SHALL apply global thin, rounded, theme-aware scrollbars across all scrollable containers whose thumbs remain transparent while idle and appear on container hover, `:focus-within`, or active scrolling. Standard `scrollbar-width`/`scrollbar-color` rules SHALL be gated to browsers without `::-webkit-scrollbar` support so Chromium renders `6px` rounded thumbs while Firefox renders thin auto-hiding scrollbars.

#### Scenario: Scrollbar stays hidden when idle and reveals on hover
- **GIVEN** a page wrapped in `MbkThemeProvider` has a scrollable container
- **WHEN** the container is idle and unhovered
- **THEN** its scrollbar thumb is transparent
- **AND** when the user hovers the container, a thin theme-tinted scrollbar thumb appears

#### Scenario: Scrollbar reveals during scrolling and auto-hides after inactivity
- **GIVEN** a page wrapped in `MbkThemeProvider` has a scrollable container
- **WHEN** the container scrolls
- **THEN** `data-mbk-scrolling="true"` is set on the scrolled element so the scrollbar thumb becomes visible
- **AND** the attribute is removed after scroll inactivity so the thumb hides again when unhovered
