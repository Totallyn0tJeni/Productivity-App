# Focus Planner

A mindful productivity app that combines flexible task planning with focused execution. Built with React Native (Expo) and Express.js.

## Overview

Focus Planner is a scheduling and planning app inspired by Notion and Flocus. It helps users organize their tasks, plan their week, and stay focused with Pomodoro-style focus sessions.

## Features

- **Today View**: See today's tasks with progress tracking and quick actions
- **Weekly Planning**: Navigate between weeks and view tasks by day
- **Focus Timer**: Pomodoro-style focus sessions with customizable durations
- **Profile Settings**: Customize focus/break durations and preferences
- **Local Storage**: All data persisted locally using AsyncStorage

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Express.js (minimal, for future API expansion)
- **Navigation**: React Navigation 7+ with bottom tabs
- **State**: AsyncStorage for local persistence
- **Styling**: Custom theme with Lora (serif) and Inter (sans) fonts

## Project Structure

```
client/
├── App.tsx                    # Root component with font loading
├── components/
│   ├── DaySelector.tsx        # Week day picker component
│   ├── EmptyState.tsx         # Empty state illustrations
│   ├── FloatingActionButton.tsx
│   ├── GreetingCard.tsx       # Welcome card with progress
│   ├── HeaderTitle.tsx        # Custom header with icon
│   ├── OptionPicker.tsx       # Modal picker for options
│   ├── ProgressRing.tsx       # Circular progress indicator
│   ├── SettingsItem.tsx       # Profile settings row
│   ├── TaskCard.tsx           # Task list item
│   ├── ThemedText.tsx         # Typography component
│   ├── ThemedView.tsx         # Themed container
│   └── TimerDisplay.tsx       # Focus timer display
├── constants/
│   └── theme.ts               # Colors, spacing, typography
├── hooks/
│   ├── useScreenOptions.ts    # Navigation screen options
│   └── useTheme.ts            # Theme hook
├── lib/
│   ├── query-client.ts        # React Query setup
│   └── storage.ts             # AsyncStorage utilities
├── navigation/
│   ├── MainTabNavigator.tsx   # Bottom tab navigator
│   └── RootStackNavigator.tsx # Root stack with modals
├── screens/
│   ├── AddTaskScreen.tsx      # Add/edit task modal
│   ├── FocusScreen.tsx        # Focus timer screen
│   ├── PlanScreen.tsx         # Weekly planning view
│   ├── ProfileScreen.tsx      # User settings
│   └── TodayScreen.tsx        # Today's tasks
└── types/
    └── task.ts                # TypeScript interfaces
```

## Design Guidelines

- **Aesthetic**: Organic/Calm with muted earth tones (sage, clay, cream)
- **Typography**: Lora (serif) for headings, Inter (sans) for body
- **Colors**: Primary #6B8E7F (Sage), Secondary #C9A88A (Clay)
- **Corner Radius**: 8px for cards, 12px for buttons

## Development

### Running the App

1. Start the backend: `npm run server:dev`
2. Start the frontend: `npm run expo:dev`
3. Scan QR code with Expo Go to test on device

### Key Patterns

- Use `useFocusEffect` for data loading on screen focus
- All tasks stored locally with AsyncStorage
- Haptic feedback on key interactions
- Pull-to-refresh on list screens

## Recent Changes

- Initial MVP implementation with all 4 main screens
- Custom focus timer with Pomodoro-style sessions
- Weekly calendar view with day selection
- Task CRUD operations with local persistence
- Generated custom app icons and illustrations
