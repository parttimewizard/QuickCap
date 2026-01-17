# AGENTS.md - Project Constitution

This document defines the operational rules, coding standards, and architectural guidelines for this repository. All coding agents (human or AI) must adhere strictly to these guidelines.

## 1. Project Overview & Stack
- **Type:** Mobile Application (Android/iOS)
- **Framework:** React Native (via **Expo SDK** with Prebuild)
- **Language:** TypeScript
- **Navigation:** Expo Router
- **State Management:** React Context + Hooks (or Zustand if complexity grows)
- **Storage:** `expo-file-system` (Vault access), `AsyncStorage` (App Settings)
- **Widgets:** Native Modules (via Expo Config Plugins/expo-widgets)

**Core Purpose:**
A quick-capture tool for Obsidian. It appends transactions to a local markdown file (Daily Note) using a specific syntax.
Format: `- <item_name> $<amount> #<category>`

## 2. Operational Commands

### Build & Run
Since this app relies on Native Widgets and File System permissions, **Expo Go** may not suffice. Use Prebuild/Development Builds.

```bash
# Install dependencies
npm install

# Run on Android Emulator (Generates native directories if needed)
npx expo run:android

# Run on iOS Simulator (Mac only)
npx expo run:ios

# Start Metro Bundler (if native app is already installed)
npx expo start --dev-client
```

### Testing (Jest)
We use Jest for unit and integration testing.

```bash
# Run all tests
npm test

# Run a SINGLE test file (Important for agents)
npm test -- path/to/file.test.ts

# Run a specific test case by name
npm test -- -t "should append to existing file"
```

### Quality Assurance
```bash
# Linting
npm run lint

# Type Checking
npm run type-check
```

## 3. Architecture & File Structure

### Directory Structure
```
/app              # Expo Router pages
/components       # Reusable UI components
/services         # Business logic & I/O (Critical)
  - VaultService.ts   # Handles reading/writing to Obsidian files
  - SettingsService.ts # Manages vault path, templates
/hooks            # Custom React hooks
/constants        # Theme, Colors, Config
/assets           # Images/Fonts
/modules          # Native widget modules (if custom)
```

### key Architectural Rules
1.  **Service Layer Isolation:** NEVER access `expo-file-system` directly in a UI Component. All file operations must go through `VaultService`.
2.  **Graceful I/O:** The file system is volatile. All I/O operations must be wrapped in `try/catch` blocks and return typed Results or throw handled errors.
3.  **Settings Driven:** Paths, Templates, and Folder names are dynamic. Retrieve them from `SettingsService` before any file operation. Do not hardcode paths like `/sdcard/Obsidian`.

## 4. Coding Standards

### TypeScript
- **Strict Mode:** Enabled. No `any` types.
- **Interfaces:** Define interfaces for all Props and Data Models.
  ```typescript
  interface ExpenseEntry {
    item: string;
    amount: number;
    category: string;
    rawString: string; // The full "- Item $10 #food" string
  }
  ```
- **Exports:** Use Named Exports (`export const MyComponent...`) over Default Exports.

### Component Style
- **Functional Components:** Use `React.FC` or inferred types.
- **Hooks:** Extract complex logic into custom hooks (e.g., `useDailyNote`).
- **Styling:** Use `StyleSheet.create`. Avoid inline styles for complex objects.
  ```typescript
  const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
  });
  ```

### Imports Ordering
1.  React / React Native / Expo
2.  Third-party libraries
3.  Internal Services / Contexts
4.  Internal Components
5.  Types / Interfaces
6.  Styles / Assets

### Naming Conventions
- **Files:** `PascalCase.tsx` for components, `camelCase.ts` for logic.
- **Variables:** `camelCase`.
- **Constants:** `UPPER_SNAKE_CASE` (e.g., `DEFAULT_NOTE_TEMPLATE`).

## 5. Domain Specific Logic (Obsidian)

### Parsing & Appending
When adding an entry to a Daily Note, the Agent MUST follow this logic:
1.  **Check Existence:** Does the file `YYYY-MM-DD.md` exist in the configured directory?
2.  **Create if Missing:** If no, create it using the User's Template.
3.  **Locate Section:** Read the file content. Look for `## Expenses`.
4.  **Append:**
    - If `## Expenses` exists: Insert the new line immediately after the header (or at the end of the list under it).
    - If `## Expenses` does not exist: Append `\n\n## Expenses\n` followed by the item to the end of the file.
5.  **Format:** `- ${item} $${amount} #${category}`

### Widgets
- Widget data must be synced. When the main app updates settings or shortcuts, it must serialize this configuration to a shared location (e.g., Shared Preferences / App Groups) that the Native Widget can read.

## 6. Error Handling Strategy

- **UI Feedback:** If a write fails (e.g., permission denied), the UI must show a Toast/Snackbar. Do not fail silently.
- **Fallbacks:** If the "Daily Note" folder is missing, default to the Vault Root and warn the user.

## 7. Example Test Pattern
When writing tests for the `VaultService`:
```typescript
it('should append expense to existing section', async () => {
  // Mock FileSystem.readAsStringAsync
  // Mock FileSystem.writeAsStringAsync
  const initialContent = "# Day\n## Expenses\n- Old $5 #food";
  const newEntry = "- New $10 #test";
  
  // Act
  const result = await VaultService.appendExpense(mockPath, newEntry);
  
  // Assert
  expect(saveSpy).toHaveBeenCalledWith(
    mockPath, 
    expect.stringContaining("- Old $5 #food\n- New $10 #test")
  );
});
```

---
*End of Instructions*
