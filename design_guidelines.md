# Design Guidelines: Voice-to-Arabic Speech Recognition Application

## Design Approach

**Selected Approach:** Design System - Material Design  
**Rationale:** This is a utility-focused application where clarity, immediate feedback, and efficiency are critical. Material Design provides excellent patterns for interactive states, visual feedback, and accessibility.

**Core Principles:**
- Immediate visual feedback for all recording states
- Clear hierarchy prioritizing transcribed text and controls
- Minimal distractions to support focus on speech input
- Arabic text optimized for readability

---

## Typography System

**Font Family:** 
- Primary: 'Inter' for UI elements and English text
- Arabic Text Display: 'Noto Sans Arabic' for optimal Arabic character rendering

**Type Scale:**
- Hero/Display (microphone status): text-4xl, font-semibold
- Transcribed Text: text-2xl, font-normal, leading-relaxed (critical for Arabic readability)
- UI Labels: text-sm, font-medium
- Helper Text: text-xs, font-normal

**Arabic-Specific:** Increase line-height by 1.5x for Arabic text display, use text-right for proper RTL alignment

---

## Layout System

**Spacing Units:** Use Tailwind units of 2, 4, 6, 8, 12, 16, and 24
- Component padding: p-6 to p-8
- Section spacing: gap-6, gap-8
- Button spacing: px-6 py-3
- Container margins: m-4, m-6

**Container Structure:**
- Max-width: max-w-4xl mx-auto
- Viewport: min-h-screen with centered content
- Padding: px-4 sm:px-6 for responsive edge spacing

---

## Component Library

### Primary Controls Panel
**Microphone Button (Center Stage):**
- Large circular button (w-24 h-24 on mobile, w-32 h-32 on desktop)
- Use Material Icons for microphone icon (mic/mic_off states)
- Positioned centrally with generous surrounding space (my-12)
- Rounded-full with shadow-lg elevation
- Clear active/inactive states through icon changes

**Recording Status Indicator:**
- Positioned directly above microphone button (mb-4)
- Text-xl, font-semibold for status label ("Ready", "Listening...", "Processing...")
- Add subtle pulsing animation ONLY when actively recording
- Keep status changes instant and obvious

### Transcription Display Area
**Text Container:**
- Large, prominent textarea-style display (min-h-64)
- Rounded-lg with subtle border
- Padding: p-6
- Arabic text: text-right, font-arabic, text-2xl, leading-loose
- Empty state: centered placeholder text ("Start speaking to see transcription...")
- Auto-scroll to bottom as new text appears

### Action Controls
**Copy Button:**
- Positioned at top-right of transcription area
- Icon-only button with Material Icons 'content_copy'
- Size: w-10 h-10
- Success feedback: Brief icon change to 'check' on copy

**Clear/Reset Button:**
- Secondary action, smaller prominence
- Positioned adjacent to copy button
- Material Icons 'delete_outline'

### Permission & Status Messages
**Microphone Permission Banner:**
- Appears only when permission needed/denied
- Full-width alert banner at top (px-4 py-3)
- Material Icons 'info' or 'warning' based on context
- Dismissible or auto-hide on permission grant

**Browser Compatibility Notice:**
- Subtle footer message if Web Speech API unavailable
- Text-sm with link to supported browsers

---

## Layout Structure

**Single-Page Application Layout:**

1. **Header Section** (py-6):
   - App title: text-3xl, font-bold
   - Subtitle/description: text-base, mt-2
   - Language indicator badge: "Arabic Recognition Active"

2. **Main Control Area** (flex-1, centered vertically):
   - Status indicator
   - Microphone button
   - Quick instruction text below button (text-sm, mt-4)

3. **Transcription Section** (w-full, max-w-4xl):
   - Section header with action buttons row
   - Transcription display area
   - Character/word count below (text-xs, mt-2)

4. **Footer** (py-4):
   - Minimal: "Powered by Web Speech API" + Privacy note
   - Help/info icon linking to usage instructions

**Responsive Behavior:**
- Mobile: Stack vertically, full-width components
- Desktop: Maintain centered column, increase button sizes

---

## Interaction Patterns

**Recording Flow:**
1. Default state: Microphone button idle
2. Click → Request permission (if needed) → Begin recording
3. Active state: Status changes, button visual update, transcription appears live
4. Click again → Stop recording, finalize transcription

**Copy Interaction:**
- Single click copies entire transcription
- Visual confirmation (icon change for 2 seconds)
- No toast notifications (keep interface clean)

**Error States:**
- Permission denied: Clear message with retry option
- No speech detected: Helpful prompt to speak louder/closer
- API unavailable: Fallback message with browser recommendations

---

## Accessibility

- All interactive elements minimum 44x44px tap targets
- ARIA labels for icon-only buttons
- Keyboard navigation: Space/Enter to start/stop recording
- Screen reader announcements for status changes
- Focus indicators on all interactive elements
- Arabic text properly tagged with lang="ar" attribute

---

## Icons

**Library:** Material Icons via CDN

**Required Icons:**
- mic / mic_off (recording states)
- content_copy (copy function)
- delete_outline (clear text)
- info / warning (alerts)
- check (success confirmation)

No custom SVG generation - use library icons exclusively.