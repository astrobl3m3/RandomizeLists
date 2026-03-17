# Planning Guide

A dynamic, visually exciting random selector application that mimics TV game show excitement, allowing users to input a list of items and randomly select one at a time without repetition until all items are drawn.

**Experience Qualities**:
1. **Exhilarating** - The selection process should feel dramatic and suspenseful, like waiting for a prize announcement on TV
2. **Playful** - Bold colors, animated transitions, and dynamic typography create a fun, game-show atmosphere
3. **Clear** - Despite the excitement, users always understand what's happening and what actions are available

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This application now includes preset management, match making between multiple lists, collapsible panels, enhanced animations, and sophisticated state coordination requiring multiple interaction patterns and view modes.

## Essential Features

### Preset Management
- **Functionality**: Users can create, save, load, and delete multiple named presets that store different lists of items
- **Purpose**: Allows quick switching between different use cases (e.g., "Team A", "Class Names", "Raffle Tickets") without losing data
- **Trigger**: User clicks preset management controls in the header or input section
- **Progression**: Click "Save Preset" → Enter name → Preset saved with current items → Click preset dropdown → Select preset → Items loaded → Preset can be deleted or renamed
- **Success criteria**: Presets persist across sessions, switching presets is instant, preset names are unique and descriptive, active preset is clearly indicated

### Match Making Between Lists
- **Functionality**: Create multiple lists (e.g., "Players" and "Tasks") and randomly pair items from different lists together
- **Purpose**: Enables use cases like team pairing, task assignment, or tournament brackets
- **Trigger**: User switches to "Match Making" mode and creates 2+ lists
- **Progression**: Enable match making → Create List 1 with items → Create List 2 with items → Click RUN → System pairs one item from each list → Results shown together → Both items marked as used → Continue until all matched
- **Success criteria**: Lists can have different lengths (shortest list determines rounds), clear visual distinction between lists, matched pairs displayed together, history shows full match context

### Item List Management
- **Functionality**: Users can input multiple items (words, names, numbers, symbols) in a textarea, one per line; can upload/download input data as .txt files; manage multiple lists in match making mode
- **Purpose**: Provides the pool of items to randomly select from with persistent storage capability
- **Trigger**: User types or pastes items into the input field, or clicks Upload to load from file
- **Progression**: Focus input → Type/paste items (one per line) → Items are parsed and validated → Count displays → Ready to run; alternatively: Click Upload → Select .txt file → Items loaded
- **Success criteria**: All non-empty lines are captured as unique items, duplicate handling is clear, minimum 2 items required to run (or 1 item per list in match making mode), upload/download functions work smoothly

### Enhanced Random Selection Animation with Spotlight
- **Functionality**: Dramatic spotlight effect with rotating beams of light that converge on the final selection, combined with confetti burst and sound effects
- **Purpose**: Creates maximum suspense and excitement with theatrical lighting effects mimicking a game show stage
- **Trigger**: User clicks "RUN" button
- **Progression**: Click RUN → Button disabled → Spotlights begin rotating across dark background → Rapid cycling sound effects play → Display rapidly cycles through random items → Spotlights accelerate rotation → Speed gradually decreases → Spotlights converge and focus on center → Final item revealed with reveal sound → Confetti burst from focused spotlight → Item marked as used → Round counter increments
- **Success criteria**: Animation feels smooth and cinematic, spotlights create dramatic atmosphere, sound effects enhance tension, confetti creates celebration moment, final selection is truly random, previously selected items are excluded

### Flexible Round Reset
- **Functionality**: Reset button available at any time to clear selection history and restart the current round
- **Purpose**: Provides flexibility to restart mid-cycle without having to complete all selections
- **Trigger**: User clicks RESET button (always available)
- **Progression**: Click RESET at any time → Confirmation (optional) → All history cleared → All items return to available pool → Counter resets to 0 → Ready to run again
- **Success criteria**: Reset is always accessible, immediate feedback, no data loss on presets or input items, clear visual state change

### Collapsible Interface Panels
- **Functionality**: Items/Tables screen and History screen can be hidden/shown independently, while Spotlight screen remains always visible
- **Purpose**: Focuses attention on the main action, reduces visual clutter, allows users to customize their view based on needs
- **Trigger**: User clicks toggle buttons or icons to show/hide panels
- **Progression**: Click toggle for Items panel → Panel collapses with animation → Only toggle button remains → Click again → Panel expands; Same for History panel → Spotlight always remains visible and prominent
- **Success criteria**: Smooth collapse/expand animations, panels remember state, spotlight screen automatically adjusts to fill available space, mobile-friendly toggle controls

### Selection History
- **Functionality**: Displays all previously selected items in order with ability to download history as JSON; in match making mode, shows matched pairs
- **Purpose**: Provides transparency, allows users to track results, and enables saving/sharing selection order
- **Trigger**: Automatic update after each selection; manual download via Download button
- **Progression**: Item selected → Item appears in history list with animation → New items appear at top or highlighted → History persists until reset → Click Download → JSON file with timestamp, selection order, and metadata is saved; alternatively: Click Upload → Select .json history file → History restored
- **Success criteria**: History is clearly visible, easy to read, visually separated from current selection, match pairs are clearly grouped, download/upload functions work reliably with proper data format

### Data Import/Export
- **Functionality**: Upload and download both input data (.txt) and selection history (.json) for persistence and sharing; presets automatically persist
- **Purpose**: Allows users to save their work, reuse lists across sessions, and share results
- **Trigger**: User clicks Upload or Download buttons in respective sections
- **Progression**: Download Input → .txt file with line-separated items saved; Download History → .json file with selection order and metadata saved; Upload → Select file → Data parsed and loaded with success toast notification
- **Success criteria**: Files are properly formatted, upload validates file types, error handling shows helpful messages, successful operations show confirmation toasts

## Edge Case Handling

- **Empty Input**: Disable RUN button and show helpful prompt to add items
- **Single Item in Standard Mode**: Require minimum of 2 items with clear messaging
- **Single Item in Match Making Mode**: Allow single items per list as long as all lists have at least 1 item
- **Uneven List Lengths**: In match making, continue until shortest list is exhausted, then prompt for reset or offer to continue with remaining items
- **Duplicate Items**: Accept duplicates as separate entries (user may want "John" to appear twice)
- **Whitespace/Empty Lines**: Automatically filter out empty lines when parsing input
- **Mid-Cycle Input Changes**: Lock input fields during active selection animation to prevent confusion
- **Rapid Clicking**: Disable RUN button during animation to prevent double-triggers
- **Preset Name Conflicts**: Validate unique preset names before saving
- **Panel Visibility on Mobile**: Ensure spotlight remains usable when panels are collapsed on small screens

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

Animations are central to the experience, transforming a simple random selection into a cinematic event. The signature animation is a dramatic spotlight sequence: multiple beams of light rotate across a darkened stage-like background, accelerating as items cycle rapidly through the display. As the selection nears completion, the spotlights slow their rotation and converge toward the center, creating a focused pool of light on the final winner. This is accompanied by a confetti burst that appears to explode from the spotlight itself. Sound effects accompany the animation: quick synthesized tones during rapid cycling create tension, and a triumphant reveal tone celebrates the selection. Additional micro-interactions include: button press feedback with scale and glow effects, smooth panel collapse/expand animations, item appearance in history with slide-in animations, pulsing glow on the selection display during animation, and celebratory bounce when the final item is revealed. In match making mode, spotlight beams can be color-coded to correspond with different lists before merging on the final matched pair. Every animation should feel responsive and polished without causing delays.

## Component Selection

- **Components**:
  - `Textarea` - For multi-line item input with custom styling for the game show aesthetic; multiple instances in match making mode
  - `Button` - For RUN and RESET actions, customized with gradient backgrounds, glow effects, and prominent sizing
  - `Card` - For the main selection display area and input container, with custom borders and shadows
  - `Badge` - For displaying round counter and list labels with accent colors
  - `ScrollArea` - For selection history list when many items have been selected
  - `Select` - For preset dropdown selection
  - `Dialog` - For preset creation/management modal
  - `Tabs` - For switching between Standard and Match Making modes
  - `Collapsible` - For hiding/showing Items and History panels
  - `Separator` - For visual division between lists in match making mode
  
- **Customizations**:
  - Custom spotlight component with CSS/Canvas animated rotating beams that converge on reveal
  - Custom selection display component with dramatic stage-like background
  - Custom input container with neon-style border glow
  - Custom history item component with slide-in animation and alternating subtle background colors; match pairs displayed as grouped units
  - Large animated RUN button with gradient background, box shadow glow, and scale transforms
  - Custom preset selector with quick-access dropdown
  - Collapsible panel headers with toggle icons and smooth transitions
  
- **States**:
  - RUN Button: Default (gradient with glow) → Hover (scale up, intensified glow) → Active (scale down) → Disabled (grayscale, no glow)
  - Input: Default (subtle border) → Focus (glowing cyan border) → Locked (reduced opacity, disabled)
  - Selection Display: Idle (subtle pulse) → Animating (rapid cycling, intense glow) → Revealed (bounce, celebration effect)
  
- **Icon Selection**:
  - `Play` icon for RUN button
  - `ArrowsClockwise` icon for RESET button (always available)
  - `ListBullets` icon for input section header
  - `Sparkle` icon for winner/selection display
  - `UploadSimple` icon for file upload buttons
  - `DownloadSimple` icon for file download buttons
  - `FloppyDisk` icon for save preset
  - `FolderOpen` icon for preset management
  - `CaretDown`/`CaretUp` icons for collapsible panel toggles
  - `Lightning` icon for match making mode
  - `Target` icon for spotlight focus indicator
  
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
