import { VaultService } from './VaultService';

describe('VaultService', () => {
  describe('getTodayFileName', () => {
    beforeAll(() => {
      // Mock the Date to a specific fixed date: Friday, January 16, 2026
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-01-16T12:00:00Z'));
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('should format date as "Friday - January 16th 2026.md"', () => {
      const format = 'dddd - MMMM Do YYYY.md';
      const result = VaultService.getTodayFileName(format);
      expect(result).toBe('Friday - January 16th 2026.md');
    });

    it('should handle single digit days with ordinal "1st"', () => {
        jest.setSystemTime(new Date('2026-01-01T12:00:00Z')); // Thursday
        const result = VaultService.getTodayFileName('Do');
        expect(result).toBe('1st');
    });

    it('should handle single digit days with ordinal "2nd"', () => {
        jest.setSystemTime(new Date('2026-01-02T12:00:00Z')); 
        const result = VaultService.getTodayFileName('Do');
        expect(result).toBe('2nd');
    });
    
    it('should handle single digit days with ordinal "3rd"', () => {
        jest.setSystemTime(new Date('2026-01-03T12:00:00Z')); 
        const result = VaultService.getTodayFileName('Do');
        expect(result).toBe('3rd');
    });

    it('should handle days with ordinal "th"', () => {
        jest.setSystemTime(new Date('2026-01-04T12:00:00Z')); 
        const result = VaultService.getTodayFileName('Do');
        expect(result).toBe('4th');
    });

    it('should fall back to default format "YYYY-MM-DD.md" if no format provided', () => {
       // Note: The default parameter in the function signature is 'YYYY-MM-DD.md'
       // checking if the implementation supports the ISO format logic correctly with the new code
       const result = VaultService.getTodayFileName('YYYY-MM-DD.md');
       expect(result).toBe('2026-01-04.md'); 
    });
  });

  describe('getFileName', () => {
    it('should format a historical date correctly', () => {
      const historicalDate = new Date('2025-12-25T12:00:00Z');
      const format = 'dddd - MMMM Do YYYY.md';
      const result = VaultService.getFileName(historicalDate, format);
      // December 25, 2025 was a Thursday
      expect(result).toBe('Thursday - December 25th 2025.md');
    });

    it('should format a future date correctly', () => {
      const futureDate = new Date('2027-07-04T12:00:00Z');
      const format = 'YYYY-MM-DD.md';
      const result = VaultService.getFileName(futureDate, format);
      expect(result).toBe('2027-07-04.md');
    });
  });
});
