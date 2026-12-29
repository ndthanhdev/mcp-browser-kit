# Spec Delta: ext-wxt-dashboard

## ADDED Requirements

### Requirement: App uses a larger Gemini-style typography scale

The shared theme (`MbkThemeProvider`) and Dashboard components SHALL use a readable Gemini-inspired typography scale with `16px` (`1rem`) chat prose (`lineHeight: 1.65`), `16px` composer input and sidebar labels, hierarchical markdown headings, and proportionally scaled captions and buttons.

#### Scenario: Chat messages and UI controls use the enlarged readable scale
- **GIVEN** the Dashboard or sidepanel is rendered inside `MbkThemeProvider`
- **WHEN** the user views chat messages, sidebar navigation, and the composer
- **THEN** chat prose, composer input, and sidebar items render at `16px` (`1rem`) with generous line height and clear markdown heading hierarchy
