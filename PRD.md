# Planning Guide

A dynamic, visually exciting random selector application that mimics TV game show excitement, allowing users to input a list of items and randomly select one at a time without repetition until all items are drawn.

**Experience Qualities**:
1. **Exhilarating** - The selection process should feel dramatic and suspenseful, like waiting for a prize announcement on TV
2. **Playful** - Bold colors, animated transitions, and dynamic typography create a fun, game-show atmosphere
3. **Clear** - Despite the excitement, users always understand what's happening and what actions are available

**Complexity Level**: Light Application (multiple features with basic state)
This is a single-purpose tool with state management for items, selection history, and round tracking, but doesn't require multiple views or complex data relationships.

## Essential Features

### Item List Management
- **Functionality**: Users can input multiple items (words, names, numbers, symbols) in a textarea, one per line
- **Purpose**: Provides the pool of items to randomly select from
- **Trigger**: User types or pastes items into the input field
- **Progression**: Focus input → Type/paste items (one per line) → Items are parsed and validated → Count displays → Ready to run
- **Success criteria**: All non-empty lines are captured as unique items, duplicate handling is clear, minimum 2 items required to run

### Random Selection Animation
- **Functionality**: Rapidly cycles through items visually before landing on the final random selection
- **Purpose**: Creates suspense and excitement, making the selection feel dramatic and fair
- **Trigger**: User clicks "RUN" button
- **Progression**: Click RUN → Button disabled → Display rapidly cycles through random items (slot machine effect) → Speed gradually decreases → Final item revealed with emphasis → Item marked as used → Round counter increments
- **Success criteria**: Animation feels smooth and exciting, final selection is truly random, previously selected items are excluded

### Round Tracking & Reset
- **Functionality**: Tracks which items have been selected and prevents repetition until all items are used
- **Purpose**: Ensures fairness by guaranteeing each item is selected exactly once per cycle
- **Trigger**: Automatic tracking on each selection; manual reset when all items used
- **Progression**: Selection made → Item removed from available pool → Round counter updates (e.g., "Round 3 of 10") → When all items used → RUN button replaced with RESET → Click reset → All items return to pool → Counter resets
- **Success criteria**: No item selected twice in same cycle, clear visual indication of progress, smooth transition to reset state

### Selection History
- **Functionality**: Displays all previously selected items in order
- **Purpose**: Provides transparency and allows users to track results
- **Trigger**: Automatic update after each selection
- **Progression**: Item selected → Item appears in history list with animation → New items appear at top or highlighted → History persists until reset
- **Success criteria**: History is clearly visible, easy to read, and visually separated from current selection

## Edge Case Handling

- **Empty Input**: Disable RUN button and show helpful prompt to add items
- **Single Item**: Require minimum of 2 items with clear messaging
- **Duplicate Items**: Accept duplicates as separate entries (user may want "John" to appear twice)
- **Whitespace/Empty Lines**: Automatically filter out empty lines when parsing input
- **Mid-Cycle Input Changes**: Lock input field during active cycle to prevent confusion
- **Rapid Clicking**: Disable RUN button during animation to prevent double-triggers

## Design Direction

The design should evoke the electric energy of a TV game show - think bright stage lights, bold typography, dramatic reveals, and celebratory moments. Users should feel anticipation building during the selection animation and satisfaction when the result is revealed. The interface should be theatrical yet intuitive, with clear hierarchy that guides attention to the most important element at any moment.

## Color Selection

A vibrant, high-energy palette inspired by game show stages and neon lights, with strong contrast and eye-catching accents.

- **Primary Color**: Deep electric purple (oklch(0.45 0.22 295)) - Creates a dramatic, theatrical foundation reminiscent of stage curtains and spotlights
- **Secondary Colors**: 
  - Rich magenta (oklch(0.35 0.18 330)) - For secondary buttons and supporting elements
  - Dark navy (oklch(0.15 0.05 270)) - For backgrounds and containers
- **Accent Color**: Vivid cyan/electric blue (oklch(0.75 0.15 230)) - High-energy highlight for CTAs, animations, and the selection display
- **Foreground/Background Pairings**:
  - Primary Purple bg (oklch(0.45 0.22 295)): White text (oklch(1 0 0)) - Ratio 7.2:1 ✓
  - Accent Cyan bg (oklch(0.75 0.15 230)): Dark navy text (oklch(0.15 0.05 270)) - Ratio 12.1:1 ✓
  - Dark Navy bg (oklch(0.15 0.05 270)): White text (oklch(1 0 0)) - Ratio 16.8:1 ✓
  - Magenta bg (oklch(0.35 0.18 330)): White text (oklch(1 0 0)) - Ratio 9.5:1 ✓

## Font Selection

Typography should be bold, impactful, and highly readable at various sizes, evoking the confidence and energy of TV broadcast graphics.

**Primary Font**: Space Grotesk (Bold weights) - Modern, geometric, and commanding presence perfect for the dramatic selection display and headings

**Secondary Font**: Inter (Regular/Medium) - Clean and highly legible for input fields, labels, and body text

- **Typographic Hierarchy**:
  - Display (Selected Item): Space Grotesk Bold/72px/tight letter spacing (-0.02em) - Maximum impact
  - H1 (App Title): Space Grotesk Bold/36px/tight letter spacing
  - H2 (Section Headers): Space Grotesk Bold/24px/normal letter spacing
  - Body (Input/Labels): Inter Medium/16px/relaxed line height (1.6)
  - Small (Round Counter): Inter Regular/14px/normal

## Animations

Animations are central to the experience, transforming a simple random selection into an exciting event. The key animation is the slot-machine-style selection spin that cycles through items with decreasing speed before revealing the winner. Additional micro-interactions include: button press feedback with scale and glow effects, smooth item appearance in history with slide-in animations, pulsing glow on the selection display during animation, and celebratory bounce when the final item is revealed. Every animation should feel responsive and polished without causing delays.

## Component Selection

- **Components**:
  - `Textarea` - For multi-line item input with custom styling for the game show aesthetic
  - `Button` - For RUN and RESET actions, customized with gradient backgrounds, glow effects, and prominent sizing
  - `Card` - For the main selection display area and input container, with custom borders and shadows
  - `Badge` - For displaying round counter with accent colors
  - `ScrollArea` - For selection history list when many items have been selected
  
- **Customizations**:
  - Custom selection display component with animated background (gradient mesh or radiating lines)
  - Custom input container with neon-style border glow
  - Custom history item component with slide-in animation and alternating subtle background colors
  - Large animated RUN button with gradient background, box shadow glow, and scale transforms
  
- **States**:
  - RUN Button: Default (gradient with glow) → Hover (scale up, intensified glow) → Active (scale down) → Disabled (grayscale, no glow)
  - Input: Default (subtle border) → Focus (glowing cyan border) → Locked (reduced opacity, disabled)
  - Selection Display: Idle (subtle pulse) → Animating (rapid cycling, intense glow) → Revealed (bounce, celebration effect)
  
- **Icon Selection**:
  - `Play` icon for RUN button
  - `ArrowsClockwise` icon for RESET button
  - `ListBullets` icon for input section header
  - `Sparkle` or `Star` icon for winner/selection display
  
- **Spacing**:
  - Container padding: `p-8` on desktop, `p-6` on mobile
  - Section gaps: `gap-8` between major sections
  - Component gaps: `gap-4` within forms and lists
  - Button padding: `px-12 py-6` for main RUN button
  
- **Mobile**:
  - Stack layout vertically on mobile with input section on top
  - Reduce display text size from 72px to 48px on small screens
  - Make RUN button full-width on mobile
  - Adjust container padding to `p-4` on smallest screens
  - History scrolls independently with max height constraint
