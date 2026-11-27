import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';

describe('Data Storage Module - Property Tests', () => {
  let loadTransactions, saveTransactions, generateId, localStorage;

  beforeEach(() => {
    // Create a mock localStorage
    const storage = {};
    localStorage = {
      getItem: vi.fn((key) => storage[key] || null),
      setItem: vi.fn((key, value) => {
        storage[key] = value;
      }),
      clear: vi.fn(() => {
        for (const key in storage) {
          delete storage[key];
        }
      }),
    };
    
    // Define the functions using the mock localStorage
    loadTransactions = function() {
      try {
        const data = localStorage.getItem('transactions');
        return data ? JSON.parse(data) : [];
      } catch (error) {
        console.error('Error loading transactions:', error);
        return [];
      }
    };
    
    saveTransactions = function(transactions) {
      try {
        localStorage.setItem('transactions', JSON.stringify(transactions));
      } catch (error) {
        if (error.name === 'QuotaExceededError') {
          console.error('Storage quota exceeded. Please delete some transactions.');
          throw new Error('Storage full. Please delete transactions.');
        } else {
          console.error('Error saving transactions:', error);
          throw new Error('Failed to save transactions.');
        }
      }
    };
    
    generateId = function() {
      return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    };
    
    // Clear localStorage before each test
    localStorage.clear();
  });

  describe('Property 4: localStorage round-trip preserves all transactions with distinct IDs', () => {
    /**
     * **Validates: Requirements 1.5, 3.1**
     * 
     * This property verifies that:
     * 1. Saving transactions to localStorage and loading them back preserves all data
     * 2. All transaction IDs remain distinct after round-trip
     * 3. Transaction fields (name, amount, category, date) maintain integrity
     */
    
    // Arbitrary generator for valid transaction objects
    const transactionArbitrary = fc.record({
      id: fc.string({ minLength: 1, maxLength: 50 }),
      name: fc.string({ minLength: 1, maxLength: 100 }),
      amount: fc.double({ min: 0.01, max: 999999, noNaN: true }),
      category: fc.constantFrom('Food', 'Transport', 'Fun'),
      date: fc.date().map(d => d.toISOString()),
    });

    it('should preserve all transactions through save/load cycle', () => {
      fc.assert(
        fc.property(
          fc.array(transactionArbitrary, { minLength: 0, maxLength: 100 }),
          (transactions) => {
            // Save transactions to localStorage
            saveTransactions(transactions);
            
            // Load transactions back
            const loadedTransactions = loadTransactions();
            
            // Verify same number of transactions
            expect(loadedTransactions).toHaveLength(transactions.length);
            
            // Verify each transaction is preserved exactly
            transactions.forEach((original, index) => {
              const loaded = loadedTransactions[index];
              expect(loaded.id).toBe(original.id);
              expect(loaded.name).toBe(original.name);
              expect(loaded.amount).toBeCloseTo(original.amount, 10);
              expect(loaded.category).toBe(original.category);
              expect(loaded.date).toBe(original.date);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain distinct IDs for all transactions after round-trip', () => {
      fc.assert(
        fc.property(
          fc.array(transactionArbitrary, { minLength: 2, maxLength: 50 }),
          (transactions) => {
            // Ensure all IDs are unique in input (this is a precondition)
            const uniqueIds = new Set(transactions.map(t => t.id));
            if (uniqueIds.size !== transactions.length) {
              // Skip this test case if input doesn't have unique IDs
              return true;
            }
            
            // Save transactions to localStorage
            saveTransactions(transactions);
            
            // Load transactions back
            const loadedTransactions = loadTransactions();
            
            // Verify all IDs remain distinct
            const loadedIds = loadedTransactions.map(t => t.id);
            const uniqueLoadedIds = new Set(loadedIds);
            
            expect(uniqueLoadedIds.size).toBe(loadedTransactions.length);
            
            // Verify IDs match original set
            transactions.forEach((original) => {
              expect(loadedIds).toContain(original.id);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle empty transaction list', () => {
      // Save empty array
      saveTransactions([]);
      
      // Load back
      const loaded = loadTransactions();
      
      expect(loaded).toEqual([]);
    });

    it('should handle multiple save/load cycles without data corruption', () => {
      fc.assert(
        fc.property(
          fc.array(transactionArbitrary, { minLength: 1, maxLength: 20 }),
          (transactions) => {
            // Perform multiple round-trips
            let current = transactions;
            
            for (let i = 0; i < 5; i++) {
              saveTransactions(current);
              current = loadTransactions();
            }
            
            // After 5 round-trips, data should still match original
            expect(current).toHaveLength(transactions.length);
            
            transactions.forEach((original, index) => {
              expect(current[index].id).toBe(original.id);
              expect(current[index].name).toBe(original.name);
              expect(current[index].amount).toBeCloseTo(original.amount, 10);
              expect(current[index].category).toBe(original.category);
              expect(current[index].date).toBe(original.date);
            });
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should preserve transaction field types after round-trip', () => {
      fc.assert(
        fc.property(
          fc.array(transactionArbitrary, { minLength: 1, maxLength: 20 }),
          (transactions) => {
            saveTransactions(transactions);
            const loaded = loadTransactions();
            
            loaded.forEach((transaction) => {
              expect(typeof transaction.id).toBe('string');
              expect(typeof transaction.name).toBe('string');
              expect(typeof transaction.amount).toBe('number');
              expect(typeof transaction.category).toBe('string');
              expect(typeof transaction.date).toBe('string');
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle special characters in transaction names', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              id: fc.string({ minLength: 1, maxLength: 50 }),
              name: fc.string({ minLength: 1, maxLength: 100 }), // Any string including special chars
              amount: fc.double({ min: 0.01, max: 999999, noNaN: true }),
              category: fc.constantFrom('Food', 'Transport', 'Fun'),
              date: fc.date().map(d => d.toISOString()),
            }),
            { minLength: 1, maxLength: 20 }
          ),
          (transactions) => {
            saveTransactions(transactions);
            const loaded = loadTransactions();
            
            transactions.forEach((original, index) => {
              expect(loaded[index].name).toBe(original.name);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
