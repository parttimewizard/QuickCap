import * as FileSystem from 'expo-file-system';
const { StorageAccessFramework } = FileSystem;
import { SettingsService } from './SettingsService';

export const VaultService = {
  /**
   * Appends an entry to the daily note.
   */
  async appendEntry(entry: string, date: Date = new Date()): Promise<void> {
    const settings = await SettingsService.loadSettings();
    const fileName = this.getFileName(date, settings.dailyNoteFormat);
    const header = settings.headerName;

    if (!settings.vaultUri) {
      throw new Error('Vault URI not configured. Please select a folder in Settings.');
    }

    const vaultUri = settings.vaultUri;
    console.log('[VaultService] Target Vault:', vaultUri);

    // 1. List files in the vault to find today's note
    // SAF doesn't let us just guess the URI, we have to find it or create it.
    let targetFileUri: string | null = null;
    let content = '';

    try {
      const files = await StorageAccessFramework.readDirectoryAsync(vaultUri);
      // Determine the filename. The list returns full URIs. 
      // We need to decode them or just check if the URI contains the filename?
      // Actually, standard SAF URIs usually end with the filename or ID, but encoding varies.
      // Better approach: We iterate and check if the name matches.
      // BUT: readDirectoryAsync returns an array of URIs strings.
      // We can't easily "get name" from URI without another call? 
      // No, usually we rely on creation.
      
      // Let's try to find it. 
      // Assumption: The file URI for "foo.md" inside "tree/..." usually follows a pattern,
      // but decoding it is flaky.
      
      // Correct SAF flow:
      // Try to create the file. If it exists, it might throw or create a duplicate.
      // Ideally we want to READ it if it exists.
      
      // Let's loop through files and check names (slow but reliable-ish)?
      // No, FileSystem.getInfoAsync on the *potential* URI might work if we can guess it.
      // BUT we can't guess SAF URIs easily.
      
      // Optimized Approach:
      // Since we can't easily find the file by name without iterating, let's iterate.
      // (For a daily note folder, this might get slow if there are 1000s of files).
      // If the user picked the specific "Daily Notes" folder, it's fine.
      
      // Searching for the file...
      // decodeURIComponent might reveal the name.
      const searchName = fileName; 
      targetFileUri = files.find(uri => {
         const decoded = decodeURIComponent(uri);
         return decoded.endsWith(searchName);
      }) || null;

    } catch (e) {
      console.error('Failed to list files', e);
      throw new Error('Could not access Vault. Check permissions.');
    }

    if (!targetFileUri) {
      console.log('[VaultService] Creating new daily note from template...');
      try {
        targetFileUri = await StorageAccessFramework.createFileAsync(vaultUri, fileName, 'text/markdown');
        
        let template = settings.dailyNoteTemplate || '# {{date}}\n\n{{content}}';
        const dateStr = fileName.replace('.md', '');
        let rendered = template.replace('{{date}}', dateStr);
        
        if (rendered.includes(header)) {
          // 1. Template already has the header. Insert under it.
          const parts = rendered.split(header);
          content = parts[0] + header + '\n' + entry + parts.slice(1).join(header);
          // Remove the placeholder if it exists elsewhere
          content = content.replace('{{content}}', '').trim();
        } else if (rendered.includes('{{content}}')) {
          // 2. No header, but has placeholder. Put header + entry there.
          content = rendered.replace('{{content}}', `${header}\n${entry}`);
        } else {
          // 3. Neither. Append to bottom.
          content = rendered.trim() + `\n\n${header}\n${entry}\n`;
        }

        await StorageAccessFramework.writeAsStringAsync(targetFileUri, content);
        return;
      } catch (e) {
        console.error('Failed to create file', e);
        throw e;
      }
    }

    // 2. Read existing content
    console.log('[VaultService] Reading existing note:', targetFileUri);
    try {
      content = await StorageAccessFramework.readAsStringAsync(targetFileUri);
    } catch (e) {
      console.error('Failed to read file', e);
      throw e;
    }

    // 3. Append (Safe string replacement)
    if (content.includes(header)) {
      const parts = content.split(header);
      // Insert after the first occurrence of the header
      content = parts[0] + header + '\n' + entry + parts.slice(1).join(header);
    } else {
      content += `\n\n${header}\n${entry}\n`;
    }

    // 4. Write back
    await StorageAccessFramework.writeAsStringAsync(targetFileUri, content);
    console.log('[VaultService] Saved.');
  },

  getTodayFileName(format: string = 'YYYY-MM-DD.md'): string {
    return this.getFileName(new Date(), format);
  },

  getFileName(date: Date, format: string = 'YYYY-MM-DD.md'): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const getOrdinal = (n: number) => {
      const s = ['th', 'st', 'nd', 'rd'];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    const pad = (n: number) => n.toString().padStart(2, '0');

    const tokens: Record<string, string> = {
      'YYYY': date.getFullYear().toString(),
      'MMMM': months[date.getMonth()],
      'MM': pad(date.getMonth() + 1),
      'DD': pad(date.getDate()),
      'Do': getOrdinal(date.getDate()),
      'dddd': days[date.getDay()],
    };

    return format.replace(/YYYY|MMMM|MM|DD|Do|dddd/g, (match) => tokens[match]);
  }
};
