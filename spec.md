# Colour Sort Puzzle

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Colour sorting puzzle game where players sort coloured liquids/balls into containers until each container holds one colour
- Multiple difficulty levels (Easy, Medium, Hard, Expert) with increasing number of colours and containers
- Level selection screen showing unlocked/locked levels
- Game board with draggable/clickable containers (tubes/glasses)
- Win detection and level completion animation
- Score/move counter per level
- High score tracking per level stored on the backend
- Undo last move functionality
- Restart level button

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan

### Backend (Motoko)
- Store player's best scores (move counts) per level
- Track which levels are completed/unlocked
- Simple data model: levelId -> bestScore, completedLevels list
- Functions: saveScore, getScores, getLevelProgress

### Frontend (React + Canvas/DOM)
- Level select screen with grid of levels (Easy 1-5, Medium 1-5, Hard 1-5, Expert 1-5)
- Game screen with tube containers displayed as vertical columns
- Click-to-select then click-to-pour mechanic (click source tube, then destination tube)
- Colour blocks/segments rendered in each tube
- Smooth pour animation using CSS transitions or Canvas
- Win screen with move count and best score comparison
- Header with level name, move counter, undo, restart, and back buttons
- Generate level configurations procedurally based on difficulty
