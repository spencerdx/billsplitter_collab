import { useState } from 'react';

const ItemsList = ({ items, participants, onAdd, onDelete, onAssign }) => {
  const [newItem, setNewItem] = useState({ name: '', price: '' });
  const [showForm, setShowForm] = useState(false);

  const handleAdd = () => {
    if (newItem.name.trim() && newItem.price) {
      onAdd({
        name: newItem.name.trim(),
        price: parseFloat(newItem.price),
        quantity: 1
      });
      setNewItem({ name: '', price: '' });
      setShowForm(false);
    }
  };

  const toggleAssignment = (itemId, personName) => {
    onAssign(itemId, personName);
  };

  const calculateItemShare = (item) => {
    if (item.assignedTo.length === 0) return 0;
    return (item.price * item.quantity) / item.assignedTo.length;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.heading}>Items</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} style={styles.addButton}>
            + Add Item
          </button>
        )}
      </div>

      {showForm && (
        <div style={styles.form}>
          <input
            type="text"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Item name"
            style={styles.input}
            autoFocus
          />
          <div style={styles.priceRow}>
            <div style={styles.priceInput}>
              <span style={styles.currency}>R</span>
              <input
                type="number"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
                placeholder="0.00"
                style={styles.priceField}
                step="0.01"
              />
            </div>
            <button onClick={handleAdd} style={styles.saveButton}>
              Save
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setNewItem({ name: '', price: '' });
              }}
              style={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={styles.list}>
        {items.length === 0 ? (
          <p style={styles.empty}>No items yet. Add items to start splitting!</p>
        ) : (
          items.map((item) => {
            const sharePerPerson = calculateItemShare(item);
            return (
              <div key={item.id} style={styles.item}>
                <div style={styles.itemHeader}>
                  <div style={styles.itemInfo}>
                    <div style={styles.itemName}>{item.name}</div>
                    <div style={styles.itemPrice}>
                      R{(item.price * item.quantity).toFixed(2)}
                      {item.assignedTo.length > 0 && (
                        <span style={styles.shareInfo}>
                          {' '}(R{sharePerPerson.toFixed(2)} each)
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onDelete(item.id)}
                    style={styles.deleteButton}
                  >
                    ✕
                  </button>
                </div>

                {participants.length > 0 && (
                  <div style={styles.assignmentSection}>
                    <div style={styles.assignmentLabel}>Assigned to:</div>
                    <div style={styles.chips}>
                      {participants.map((person) => {
                        const isAssigned = item.assignedTo.includes(person);
                        return (
                          <button
                            key={person}
                            onClick={() => toggleAssignment(item.id, person)}
                            style={{
                              ...styles.chip,
                              ...(isAssigned ? styles.chipActive : styles.chipInactive)
                            }}
                          >
                            {isAssigned && '✓ '}
                            {person}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: '32px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px'
  },
  heading: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#ffffff',
    margin: 0
  },
  addButton: {
    backgroundColor: '#667eea',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  form: {
    backgroundColor: '#16213e',
    borderRadius: '8px',
    padding: '12px',
    marginBottom: '16px'
  },
  input: {
    width: '100%',
    backgroundColor: '#1a1a2e',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '12px',
    color: '#ffffff',
    fontSize: '16px',
    marginBottom: '8px',
    outline: 'none',
    boxSizing: 'border-box'
  },
  priceRow: {
    display: 'flex',
    gap: '8px'
  },
  priceInput: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '12px'
  },
  currency: {
    fontSize: '16px',
    fontWeight: 'bold',
    marginRight: '8px',
    color: '#ffffff'
  },
  priceField: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    color: '#ffffff',
    fontSize: '16px',
    outline: 'none'
  },
  saveButton: {
    backgroundColor: '#51cf66',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  cancelButton: {
    backgroundColor: 'transparent',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '8px',
    color: 'rgba(255, 255, 255, 0.7)',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  empty: {
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.5)',
    padding: '20px',
    fontSize: '14px'
  },
  item: {
    backgroundColor: '#16213e',
    borderRadius: '8px',
    padding: '12px'
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px'
  },
  itemInfo: {
    flex: 1
  },
  itemName: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '4px',
    color: '#ffffff'
  },
  itemPrice: {
    fontSize: '14px',
    color: '#667eea',
    fontWeight: '600'
  },
  shareInfo: {
    fontSize: '13px',
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '400'
  },
  deleteButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '18px',
    cursor: 'pointer',
    padding: '4px',
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px'
  },
  assignmentSection: {
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    paddingTop: '12px'
  },
  assignmentLabel: {
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  chips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px'
  },
  chip: {
    border: 'none',
    borderRadius: '16px',
    padding: '6px 12px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  chipActive: {
    backgroundColor: '#667eea',
    color: '#ffffff'
  },
  chipInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: 'rgba(255, 255, 255, 0.7)'
  }
};

export default ItemsList;
