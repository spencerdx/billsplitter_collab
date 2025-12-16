import { useState } from 'react';

const ParticipantsList = ({
  participants,
  balances,
  onAdd,
  onRemove,
  onUpdatePayment,
  currentUser
}) => {
  const [newName, setNewName] = useState('');
  const [editingPayment, setEditingPayment] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  const handleAdd = () => {
    if (newName.trim()) {
      onAdd(newName.trim());
      setNewName('');
    }
  };

  const handleStartEditPayment = (name) => {
    setEditingPayment(name);
    setPaymentAmount((balances[name]?.paid || 0).toString());
  };

  const handleSavePayment = (name) => {
    onUpdatePayment(name, paymentAmount);
    setEditingPayment(null);
    setPaymentAmount('');
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Participants</h2>

      <div style={styles.addSection}>
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Add person..."
          style={styles.input}
        />
        <button onClick={handleAdd} style={styles.addButton}>
          + Add
        </button>
      </div>

      <div style={styles.list}>
        {participants.length === 0 ? (
          <p style={styles.empty}>No participants yet. Add someone above!</p>
        ) : (
          participants.map((name) => {
            const balance = balances[name] || { owes: 0, paid: 0, balance: 0 };
            const isOwing = balance.balance < -0.01;
            const isSettled = Math.abs(balance.balance) < 0.01;
            const isOverpaid = balance.balance > 0.01;

            return (
              <div key={name} style={styles.participant}>
                <div style={styles.participantInfo}>
                  <div style={styles.participantName}>
                    {name}
                    {currentUser === name && (
                      <span style={styles.youBadge}>You</span>
                    )}
                  </div>
                  <div style={styles.participantDetails}>
                    <span>Owes: R{balance.owes.toFixed(2)}</span>
                    <span style={styles.separator}>•</span>
                    {editingPayment === name ? (
                      <div style={styles.paymentEdit}>
                        <span>Paid: R</span>
                        <input
                          type="number"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          onBlur={() => handleSavePayment(name)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSavePayment(name);
                            }
                          }}
                          style={styles.paymentInput}
                          autoFocus
                          step="0.01"
                        />
                      </div>
                    ) : (
                      <span
                        onClick={() => handleStartEditPayment(name)}
                        style={styles.clickable}
                      >
                        Paid: R{balance.paid.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
                <div style={styles.participantBalance}>
                  <div style={{
                    ...styles.balanceAmount,
                    color: isOwing ? '#ff6b6b' : isOverpaid ? '#51cf66' : '#ffd43b'
                  }}>
                    {isOwing && '- '}
                    {isOverpaid && '+ '}
                    R{Math.abs(balance.balance).toFixed(2)}
                  </div>
                  <button
                    onClick={() => onRemove(name)}
                    style={styles.removeButton}
                  >
                    ✕
                  </button>
                </div>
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
  heading: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '16px',
    color: '#ffffff'
  },
  addSection: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px'
  },
  input: {
    flex: 1,
    backgroundColor: '#16213e',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '12px',
    color: '#ffffff',
    fontSize: '16px',
    outline: 'none'
  },
  addButton: {
    backgroundColor: '#667eea',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    padding: '12px 20px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  empty: {
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.5)',
    padding: '20px',
    fontSize: '14px'
  },
  participant: {
    backgroundColor: '#16213e',
    borderRadius: '8px',
    padding: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px'
  },
  participantInfo: {
    flex: 1,
    minWidth: 0
  },
  participantName: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  youBadge: {
    fontSize: '11px',
    backgroundColor: '#667eea',
    padding: '2px 8px',
    borderRadius: '4px',
    fontWeight: '500'
  },
  participantDetails: {
    fontSize: '13px',
    color: 'rgba(255, 255, 255, 0.7)',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap'
  },
  separator: {
    opacity: 0.5
  },
  clickable: {
    cursor: 'pointer',
    textDecoration: 'underline',
    textDecorationStyle: 'dotted'
  },
  paymentEdit: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  paymentInput: {
    width: '60px',
    backgroundColor: '#1a1a2e',
    border: '1px solid #667eea',
    borderRadius: '4px',
    padding: '2px 4px',
    color: '#ffffff',
    fontSize: '13px',
    outline: 'none'
  },
  participantBalance: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  balanceAmount: {
    fontSize: '16px',
    fontWeight: 'bold',
    whiteSpace: 'nowrap'
  },
  removeButton: {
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
  }
};

export default ParticipantsList;
