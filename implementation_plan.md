# Implementation Plan: Date Capture & Selector Feature

This plan outlines the design considerations and implementation steps to allow capturing transactions on historical or future dates (other than the present day) in QuickCap.

## Design Considerations & Requirements
1. **Obsidian Vault I/O Context**:
   - Currently, `VaultService` appends to `getTodayFileName()`.
   - Obsidian daily notes follow a custom user format (e.g., `YYYY-MM-DD.md` or `dddd - MMMM Do YYYY.md`).
   - We must compute the daily note filename for *any* selected date using the configured template.
2. **Interface Requirements**:
   - **Date Selector**: A prominent, easy-to-use controller.
   - **Quick Today Reset**: A fast shortcut to jump back to the present day.
   - **Default State**: Opens on the present day.
3. **UX & Aesthetic Goals**:
   - Inline date picker/strip with `-1` / `+1` day selectors for rapid micro-adjustments.
   - An elegant custom calendar modal for selecting dates further in the past/future, matching the premium dark mode aesthetic of the app.
   - Clear visual indicators of whether the active date is "Today" or a historical day (e.g., showing a warning or helper text "Adding to [Date]").

---

## Proposed Architecture & File Changes

```mermaid
graph TD
    A[app/index.tsx] -->|render| B[components/DateSelector.tsx]
    A -->|calls| C[services/VaultService.ts]
    B -->|opens| D[components/CalendarModal.tsx]
    C -->|loads| E[services/SettingsService.ts]
```

### 1. Services Layer (`/services/VaultService.ts`)
- Modify `appendEntry` to accept an optional `date` parameter:
  ```typescript
  async appendEntry(entry: string, date: Date = new Date()): Promise<void>
  ```
- Generalize date formatting logic:
  - Add `getFileName(date: Date, format: string): string` which accepts any date.
  - Refactor `getTodayFileName(format: string)` to call `getFileName(new Date(), format)` to maintain full backward compatibility with the widget and unit tests.

### 2. Custom Components
#### A. Calendar Modal (`/components/CalendarModal.tsx`)
- A beautiful, zero-dependency calendar picker modal.
- Provides interactive month navigation (`<` and `>`), a full grid of days, highlighting the selected date and the current real-world date.
- Stays styled in dark glassmorphism themes matching the application.

#### B. Date Selector Bar (`/components/DateSelector.tsx`)
- Sits below the header on the main capture screen.
- Layout:
  - `[<] Arrow` to decrement selected date by 1 day.
  - `[Date Text]` displaying the human-readable selected date (e.g. `"Friday, Jan 16, 2026"` or `"Today"`). Tapping this opens the `CalendarModal`.
  - `[>] Arrow` to increment selected date by 1 day.
  - `[Today Button / Reset Icon]` appears or becomes active when the selected date is NOT today.

### 3. Main Screen Screen (`/app/index.tsx`)
- Introduce a state variable `selectedDate` (defaulting to `new Date()`).
- Add the `DateSelector` at the top of the ScrollView.
- Pass `selectedDate` to `VaultService.appendEntry`.
- Keep the date selection active after a transaction is saved (allowing consecutive entries on the same historical date) but provide a subtle confirmation toast or notice, and let them easily tap "Today" to return.

---

## Step-by-Step Execution Plan

### Step 1: Services Updates
1. Modify `VaultService.ts` and verify unit tests in `VaultService.test.ts`.
2. Introduce custom tests for historical date formatting in `VaultService.test.ts`.
3. Verify test runs succeed.

### Step 2: Component Creation
1. Create `components/CalendarModal.tsx` containing the custom calendar UI.
2. Create `components/DateSelector.tsx` wrapping the inline selector control and referencing `CalendarModal`.

### Step 3: View Integration
1. Integrate `DateSelector` in `/app/index.tsx`.
2. Update capture handler in `/app/index.tsx` to pass the selected date.

### Step 4: Verification
1. Run lint and type check.
2. Ensure everything compiles and builds successfully.
