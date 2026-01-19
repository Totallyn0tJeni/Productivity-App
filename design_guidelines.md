# Design Guidelines: Focus Planner

## Brand Identity

**Purpose**: A mindful productivity app that combines flexible task planning with focused execution. For people who want both the big picture (week/month view) and present-moment focus.

**Aesthetic Direction**: **Organic/Calm with Editorial Refinement**
- Soft, breathing layouts with generous whitespace
- Muted earth tones (sage, clay, cream) for reduced anxiety
- Typographic hierarchy that feels curated, not cluttered
- Subtle rounded corners (8px) for approachability without being toy-like

**Memorable Element**: The "Focus Mode" transition - when a user starts a focus session, the entire app dims except the current task, creating a visual cocoon. Gentle haptic pulse when session completes.

## Navigation Architecture

**Root Navigation**: Tab Bar (4 tabs)
- **Today** (Home icon) - Daily task list and quick actions
- **Plan** (Calendar icon) - Week/month calendar view
- **Focus** (Target icon) - Active focus timer with current task
- **Profile** (User icon) - Settings and preferences

**No Authentication** - Local-only app with profile customization

## Screen-by-Screen Specifications

### Today Screen (Tab 1)
- **Purpose**: See today's tasks, quickly add new items, start focus sessions
- **Header**: Custom transparent header with date ("Monday, Jan 15") centered, settings gear icon (right)
- **Layout**: Scrollable root view
  - Top insets: headerHeight + Spacing.xl
  - Bottom insets: tabBarHeight + Spacing.xl
- **Components**:
  - Greeting card ("Good morning, [Name]") with progress ring (tasks completed/total)
  - "Today's Tasks" section with task cards (checkbox, title, time estimate)
  - Floating action button (bottom right, above tab bar) - add new task
  - Empty state: "empty-today.png" illustration with "Nothing planned yet"

### Plan Screen (Tab 2)
- **Purpose**: View weekly/monthly schedule, reschedule tasks
- **Header**: Default navigation header with week selector (< Week of Jan 15 >)
- **Layout**: Scrollable list
  - Top insets: Spacing.xl (has opaque header)
  - Bottom insets: tabBarHeight + Spacing.xl
- **Components**:
  - Segmented control (Week / Month view toggle)
  - Week view: 7-day horizontal scrollable calendar strip
  - Task blocks under each day with drag-to-reschedule
  - Empty state: "empty-plan.png" for days with no tasks

### Focus Screen (Tab 3)
- **Purpose**: Run focus timer (Pomodoro-style), track active task
- **Header**: None (full-screen immersive)
- **Layout**: Non-scrollable centered content
  - Top insets: insets.top + Spacing.xl
  - Bottom insets: tabBarHeight + Spacing.xl
- **Components**:
  - Circular progress timer (large, centered)
  - Current task title below timer
  - Start/Pause button (primary color, rounded pill)
  - "Skip Task" text button (subtle)
  - Empty state: "no-focus-task.png" when no task selected

### Profile Screen (Tab 4)
- **Purpose**: Customize profile, adjust app settings
- **Header**: Default navigation header ("Profile")
- **Layout**: Scrollable form
  - Top insets: Spacing.xl
  - Bottom insets: tabBarHeight + Spacing.xl
- **Components**:
  - Avatar (circular, 80px, tap to change) with preset generated avatar
  - Display name text field
  - Preferences sections:
    - Focus duration (25/45/60 min)
    - Break duration (5/10/15 min)
    - Notifications toggle
    - Theme (Light/Dark/Auto)
    - Default task duration

### Add/Edit Task Modal
- **Type**: Native modal (slides up from bottom)
- **Header**: Custom with "Cancel" (left), "Add Task" title, "Save" (right, primary color)
- **Layout**: Scrollable form
- **Components**:
  - Task title text field (large)
  - Date picker (calendar icon)
  - Time estimate picker (15/30/45/60 min)
  - Notes text area (multi-line)

## Color Palette

**Primary**: #6B8E7F (Muted Sage) - main actions, selected states
**Secondary**: #C9A88A (Warm Clay) - accents, focus mode highlights
**Background**: #FAF9F6 (Warm Cream) - main background
**Surface**: #FFFFFF (White) - cards, modals
**Surface Secondary**: #F0EDE6 (Light Sand) - subtle containers

**Text Primary**: #2C3534 (Deep Charcoal)
**Text Secondary**: #697572 (Soft Gray)
**Text Tertiary**: #9CA9A6 (Light Gray)

**Semantic**:
- Success: #5F9E7C (Muted Green)
- Warning: #D4A574 (Soft Amber)
- Error: #C07B6B (Muted Terracotta)

## Typography

**Primary Font**: Lora (serif) - for titles and emphasis
**Secondary Font**: Inter (sans-serif) - for body and UI text

**Type Scale**:
- Display: Lora Bold, 32px - screen titles
- Heading: Lora SemiBold, 24px - section headers
- Subheading: Inter SemiBold, 18px - card titles
- Body: Inter Regular, 16px - default text
- Caption: Inter Regular, 14px - metadata, timestamps
- Small: Inter Regular, 12px - helper text

## Visual Design

**Icons**: Feather icons from @expo/vector-icons
**Corner Radius**: 8px (cards), 12px (buttons), 40px (floating action button)
**Spacing Scale**: xs(4), sm(8), md(12), lg(16), xl(24), 2xl(32)

**Floating Action Button Shadow**:
- shadowOffset: {width: 0, height: 2}
- shadowOpacity: 0.10
- shadowRadius: 2

**Touch Feedback**: All interactive elements scale down to 0.96 when pressed

## Assets to Generate

1. **icon.png** - App icon with abstract focus/planner symbol (circular timer merged with calendar grid, sage/clay colors)
2. **splash-icon.png** - Simplified version of app icon for launch screen
3. **empty-today.png** - Illustration of empty checklist on desk with coffee cup, warm muted tones (USED: Today screen empty state)
4. **empty-plan.png** - Minimalist calendar with single plant illustration (USED: Plan screen empty days)
5. **no-focus-task.png** - Meditation pose silhouette or zen circle (USED: Focus screen when no task active)
6. **avatar-default.png** - Neutral geometric avatar (circles/triangles in sage/clay palette) (USED: Profile screen default)