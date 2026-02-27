import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createBill,
  getBill,
  updateBill,
  addParticipant,
  removeParticipant,
  addItem,
  updateItem,
  deleteItem,
  assignItemToPerson,
  updatePayment,
  calculateBalances,
} from './billService';

// In-memory store to simulate Firebase
const firebaseStore = new Map();

// Mock firebase/database
vi.mock('firebase/database', () => ({
  ref: vi.fn((_db, path) => ({ path })),
  get: vi.fn(async (refObj) => ({
    val: () => {
      const data = firebaseStore.get(refObj.path);
      return data ? JSON.parse(JSON.stringify(data)) : null;
    },
  })),
  set: vi.fn(async (refObj, value) => {
    firebaseStore.set(refObj.path, JSON.parse(JSON.stringify(value)));
  }),
}));

// Mock the firebase app module
vi.mock('../firebase', () => ({
  db: {},
}));

// Mock nanoid for predictable IDs in tests
vi.mock('nanoid', () => ({
  nanoid: vi.fn(() => 'test1234'),
}));

describe('billService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    firebaseStore.clear();
  });

  describe('createBill', () => {
    it('should create a new bill with default values', async () => {
      const bill = await createBill();

      expect(bill).toMatchObject({
        id: 'test1234',
        total: 0,
        participants: [],
        items: [],
        payments: {},
      });
      expect(bill.createdAt).toBeDefined();
    });
  });

  describe('getBill', () => {
    it('should return a bill by ID', async () => {
      const mockBill = { id: 'abc123', total: 100, participants: [], items: [], payments: {} };
      firebaseStore.set('bills/abc123', mockBill);

      const result = await getBill('abc123');

      expect(result).toMatchObject({ id: 'abc123', total: 100 });
    });

    it('should return null for non-existent bill', async () => {
      const result = await getBill('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('updateBill', () => {
    it('should update bill properties', async () => {
      const existingBill = {
        id: 'abc123',
        total: 0,
        participants: [],
        items: [],
        payments: {},
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await updateBill('abc123', { total: 250 });

      expect(result.total).toBe(250);
    });

    it('should throw error if bill not found', async () => {
      await expect(updateBill('nonexistent', { total: 100 })).rejects.toThrow(
        'Bill not found'
      );
    });
  });

  describe('addParticipant', () => {
    it('should add a new participant', async () => {
      const existingBill = {
        id: 'abc123',
        participants: ['Alice'],
        payments: { Alice: 0 },
        items: [],
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await addParticipant('abc123', 'Bob');

      expect(result.participants).toContain('Bob');
      expect(result.payments.Bob).toBe(0);
    });

    it('should not add duplicate participants', async () => {
      const existingBill = {
        id: 'abc123',
        participants: ['Alice'],
        payments: { Alice: 50 },
        items: [],
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await addParticipant('abc123', 'Alice');

      expect(result.participants).toHaveLength(1);
    });
  });

  describe('removeParticipant', () => {
    it('should remove a participant and clean up assignments', async () => {
      const existingBill = {
        id: 'abc123',
        participants: ['Alice', 'Bob'],
        payments: { Alice: 50, Bob: 30 },
        items: [
          { id: 'item1', name: 'Pizza', price: 20, assignedTo: ['Alice', 'Bob'] },
        ],
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await removeParticipant('abc123', 'Bob');

      expect(result.participants).not.toContain('Bob');
      expect(result.payments.Bob).toBeUndefined();
      expect(result.items[0].assignedTo).not.toContain('Bob');
    });
  });

  describe('addItem', () => {
    it('should add a new item', async () => {
      const existingBill = {
        id: 'abc123',
        participants: [],
        items: [],
        payments: {},
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await addItem('abc123', {
        name: 'Burger',
        price: '15.99',
      });

      expect(result.items).toHaveLength(1);
      expect(result.items[0]).toMatchObject({
        name: 'Burger',
        price: 15.99,
        quantity: 1,
        assignedTo: [],
      });
    });
  });

  describe('updateItem', () => {
    it('should update item properties', async () => {
      const existingBill = {
        id: 'abc123',
        items: [{ id: 'item1', name: 'Burger', price: 15, assignedTo: [] }],
        participants: [],
        payments: {},
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await updateItem('abc123', 'item1', { name: 'Deluxe Burger' });

      expect(result.items[0].name).toBe('Deluxe Burger');
    });
  });

  describe('deleteItem', () => {
    it('should delete an item', async () => {
      const existingBill = {
        id: 'abc123',
        items: [
          { id: 'item1', name: 'Burger', price: 15, assignedTo: [] },
          { id: 'item2', name: 'Fries', price: 5, assignedTo: [] },
        ],
        participants: [],
        payments: {},
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await deleteItem('abc123', 'item1');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].name).toBe('Fries');
    });
  });

  describe('assignItemToPerson', () => {
    it('should toggle assignment on', async () => {
      const existingBill = {
        id: 'abc123',
        items: [{ id: 'item1', name: 'Pizza', price: 20, assignedTo: [] }],
        participants: ['Alice'],
        payments: {},
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await assignItemToPerson('abc123', 'item1', 'Alice');

      expect(result.items[0].assignedTo).toContain('Alice');
    });

    it('should toggle assignment off', async () => {
      const existingBill = {
        id: 'abc123',
        items: [{ id: 'item1', name: 'Pizza', price: 20, assignedTo: ['Alice'] }],
        participants: ['Alice'],
        payments: {},
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await assignItemToPerson('abc123', 'item1', 'Alice');

      expect(result.items[0].assignedTo).not.toContain('Alice');
    });
  });

  describe('updatePayment', () => {
    it('should update payment amount', async () => {
      const existingBill = {
        id: 'abc123',
        participants: ['Alice'],
        payments: { Alice: 0 },
        items: [],
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await updatePayment('abc123', 'Alice', '75.50');

      expect(result.payments.Alice).toBe(75.5);
    });

    it('should handle invalid payment amounts', async () => {
      const existingBill = {
        id: 'abc123',
        participants: ['Alice'],
        payments: { Alice: 50 },
        items: [],
      };
      firebaseStore.set('bills/abc123', existingBill);

      const result = await updatePayment('abc123', 'Alice', '');

      expect(result.payments.Alice).toBe(0);
    });
  });
});

describe('calculateBalances', () => {
  it('should calculate correct balances for a simple bill', () => {
    const bill = {
      total: 100,
      participants: ['Alice', 'Bob'],
      items: [
        { id: 'item1', name: 'Pizza', price: 40, quantity: 1, assignedTo: ['Alice', 'Bob'] },
        { id: 'item2', name: 'Salad', price: 20, quantity: 1, assignedTo: ['Alice'] },
      ],
      payments: { Alice: 50, Bob: 30 },
    };

    const result = calculateBalances(bill);

    // Alice: owes 20 (half pizza) + 20 (salad) = 40, paid 50, balance +10
    expect(result.balances.Alice.owes).toBe(40);
    expect(result.balances.Alice.paid).toBe(50);
    expect(result.balances.Alice.balance).toBe(10);

    // Bob: owes 20 (half pizza), paid 30, balance +10
    expect(result.balances.Bob.owes).toBe(20);
    expect(result.balances.Bob.paid).toBe(30);
    expect(result.balances.Bob.balance).toBe(10);

    expect(result.totalOwed).toBe(60);
    expect(result.totalPaid).toBe(80);
    expect(result.remaining).toBe(20); // 100 - 80
  });

  it('should handle items with no assignments', () => {
    const bill = {
      total: 50,
      participants: ['Alice'],
      items: [
        { id: 'item1', name: 'Unassigned', price: 30, quantity: 1, assignedTo: [] },
      ],
      payments: { Alice: 0 },
    };

    const result = calculateBalances(bill);

    expect(result.balances.Alice.owes).toBe(0);
    expect(result.totalOwed).toBe(0);
  });

  it('should handle quantity multipliers', () => {
    const bill = {
      total: 100,
      participants: ['Alice', 'Bob'],
      items: [
        { id: 'item1', name: 'Beer', price: 10, quantity: 4, assignedTo: ['Alice', 'Bob'] },
      ],
      payments: { Alice: 20, Bob: 20 },
    };

    const result = calculateBalances(bill);

    // Each person owes half of 10 * 4 = 20 each
    expect(result.balances.Alice.owes).toBe(20);
    expect(result.balances.Bob.owes).toBe(20);
    expect(result.totalOwed).toBe(40);
  });

  it('should handle empty bill', () => {
    const bill = {
      total: 0,
      participants: [],
      items: [],
      payments: {},
    };

    const result = calculateBalances(bill);

    expect(result.totalOwed).toBe(0);
    expect(result.totalPaid).toBe(0);
    expect(result.remaining).toBe(0);
  });

  it('should calculate negative balance when person owes more than paid', () => {
    const bill = {
      total: 100,
      participants: ['Alice'],
      items: [
        { id: 'item1', name: 'Steak', price: 80, quantity: 1, assignedTo: ['Alice'] },
      ],
      payments: { Alice: 50 },
    };

    const result = calculateBalances(bill);

    expect(result.balances.Alice.owes).toBe(80);
    expect(result.balances.Alice.paid).toBe(50);
    expect(result.balances.Alice.balance).toBe(-30); // owes 30 more
  });

  it('should split items equally among multiple people', () => {
    const bill = {
      total: 90,
      participants: ['Alice', 'Bob', 'Charlie'],
      items: [
        { id: 'item1', name: 'Shared Platter', price: 90, quantity: 1, assignedTo: ['Alice', 'Bob', 'Charlie'] },
      ],
      payments: { Alice: 30, Bob: 30, Charlie: 30 },
    };

    const result = calculateBalances(bill);

    expect(result.balances.Alice.owes).toBe(30);
    expect(result.balances.Bob.owes).toBe(30);
    expect(result.balances.Charlie.owes).toBe(30);
    expect(result.remaining).toBe(0);
  });
});
