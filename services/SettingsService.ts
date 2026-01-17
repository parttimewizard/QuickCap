import * as FileSystem from 'expo-file-system';

export interface AppSettings {
  vaultUri: string | null;
  dailyNoteFormat: string;
  headerName: string;
  dailyNoteTemplate: string;
  quickTags: string[];
  quickAmounts: string[];
  quickItems: string[];
}

const SETTINGS_FILE = FileSystem.documentDirectory + 'settings.json';
const DRAFT_FILE = FileSystem.documentDirectory + 'widget_draft.json';

export interface WidgetDraft {
  item: string | null;
  amount: string | null;
  category: string | null;
  pricePage: number; // 0 = Low, 1 = Medium, 2 = High
  itemPage: number;
  categoryPage: number;
}

const DEFAULT_SETTINGS: AppSettings = {
  vaultUri: null,
  dailyNoteFormat: 'dddd - MMMM Do YYYY.md',
  headerName: '## Expenses',
  dailyNoteTemplate: '# Daily Note: {{date}}\n\n{{content}}',
  quickTags: ['food', 'transport', 'coffee', 'bills', 'health', 'other'],
  quickAmounts: ['5', '10', '20', '50', '100'],
  quickItems: ['Coffee', 'Lunch', 'Bus', 'Gas', 'Groceries'],
};


export const SettingsService = {
  async loadSettings(): Promise<AppSettings> {
    try {
      const info = await FileSystem.getInfoAsync(SETTINGS_FILE);
      if (!info.exists) {
        return DEFAULT_SETTINGS;
      }
      const content = await FileSystem.readAsStringAsync(SETTINGS_FILE);
      return { ...DEFAULT_SETTINGS, ...JSON.parse(content) };
    } catch (e) {
      console.error('Failed to load settings', e);
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await FileSystem.writeAsStringAsync(SETTINGS_FILE, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
      throw e;
    }
  },
  
  getDefaults() {
    return DEFAULT_SETTINGS;
  },

  async loadDraft(): Promise<WidgetDraft> {
    try {
      const info = await FileSystem.getInfoAsync(DRAFT_FILE);
      if (!info.exists) {
        return { item: null, amount: null, category: null, pricePage: 0, itemPage: 0, categoryPage: 0 };
      }
      const content = await FileSystem.readAsStringAsync(DRAFT_FILE);
      const data = JSON.parse(content);
      return { pricePage: 0, itemPage: 0, categoryPage: 0, ...data }; // Ensure default
    } catch (e) {
      return { item: null, amount: null, category: null, pricePage: 0, itemPage: 0, categoryPage: 0 };
    }
  },


  async saveDraft(draft: WidgetDraft): Promise<void> {
    try {
      await FileSystem.writeAsStringAsync(DRAFT_FILE, JSON.stringify(draft));
    } catch (e) {
      console.error('Failed to save draft', e);
    }
  }
};
