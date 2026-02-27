import { nanoid } from 'nanoid';
import { ref, get, set } from 'firebase/database';
import { db } from '../firebase';

function normalizeBill(data) {
  if (!data) return null;
  return {
    ...data,
    participants: data.participants || [],
    items: (data.items || []).map(item => ({
      ...item,
      assignedTo: item.assignedTo || [],
    })),
    payments: data.payments || {},
  };
}

async function readBill(billId) {
  const snapshot = await get(ref(db, `bills/${billId}`));
  return normalizeBill(snapshot.val());
}

async function writeBill(billId, bill) {
  await set(ref(db, `bills/${billId}`), bill);
  return bill;
}

export const createBill = async () => {
  const billId = nanoid(8);
  const bill = {
    id: billId,
    createdAt: new Date().toISOString(),
    total: 0,
    participants: [],
    items: [],
    payments: {}
  };

  await writeBill(billId, bill);
  return bill;
};

export const getBill = async (billId) => {
  return await readBill(billId);
};

export const updateBill = async (billId, updates) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  const updatedBill = { ...bill, ...updates };
  return await writeBill(billId, updatedBill);
};

export const addParticipant = async (billId, name) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  if (!bill.participants.includes(name)) {
    bill.participants.push(name);
    bill.payments[name] = 0;
    await writeBill(billId, bill);
  }

  return bill;
};

export const removeParticipant = async (billId, name) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  bill.participants = bill.participants.filter(p => p !== name);
  delete bill.payments[name];
  bill.items = bill.items.map(item => ({
    ...item,
    assignedTo: item.assignedTo.filter(p => p !== name)
  }));

  return await writeBill(billId, bill);
};

export const addItem = async (billId, itemData) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  const item = {
    id: nanoid(8),
    name: itemData.name,
    price: parseFloat(itemData.price),
    quantity: itemData.quantity || 1,
    assignedTo: []
  };

  bill.items.push(item);
  return await writeBill(billId, bill);
};

export const bulkAddItems = async (billId, itemsData, total) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  for (const itemData of itemsData) {
    bill.items.push({
      id: nanoid(8),
      name: itemData.name,
      price: parseFloat(itemData.price),
      quantity: itemData.quantity || 1,
      assignedTo: [],
    });
  }

  if (total && (!bill.total || bill.total === 0)) {
    bill.total = total;
  }

  return await writeBill(billId, bill);
};

export const updateItem = async (billId, itemId, updates) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  bill.items = bill.items.map(item =>
    item.id === itemId ? { ...item, ...updates } : item
  );

  return await writeBill(billId, bill);
};

export const deleteItem = async (billId, itemId) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  bill.items = bill.items.filter(item => item.id !== itemId);
  return await writeBill(billId, bill);
};

export const assignItemToPerson = async (billId, itemId, personName) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  bill.items = bill.items.map(item => {
    if (item.id === itemId) {
      const assignedTo = item.assignedTo.includes(personName)
        ? item.assignedTo.filter(p => p !== personName)
        : [...item.assignedTo, personName];
      return { ...item, assignedTo };
    }
    return item;
  });

  return await writeBill(billId, bill);
};

export const updatePayment = async (billId, personName, amount) => {
  const bill = await readBill(billId);
  if (!bill) throw new Error('Bill not found');

  bill.payments[personName] = parseFloat(amount) || 0;
  return await writeBill(billId, bill);
};

export const calculateBalances = (bill) => {
  const balances = {};

  bill.participants.forEach(person => {
    balances[person] = {
      owes: 0,
      paid: bill.payments[person] || 0,
      balance: 0
    };
  });

  bill.items.forEach(item => {
    if (item.assignedTo.length > 0) {
      const sharePerPerson = (item.price * item.quantity) / item.assignedTo.length;
      item.assignedTo.forEach(person => {
        if (balances[person]) {
          balances[person].owes += sharePerPerson;
        }
      });
    }
  });

  Object.keys(balances).forEach(person => {
    balances[person].balance = balances[person].paid - balances[person].owes;
  });

  const totalOwed = Object.values(balances).reduce((sum, b) => sum + b.owes, 0);
  const totalPaid = Object.values(balances).reduce((sum, b) => sum + b.paid, 0);
  const remaining = (bill.total || 0) - totalPaid;

  return {
    balances,
    totalOwed,
    totalPaid,
    remaining
  };
};
