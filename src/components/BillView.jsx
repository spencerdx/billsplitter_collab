import { useState, useEffect } from 'react';
import {
  updateBill,
  addParticipant,
  removeParticipant,
  addItem,
  bulkAddItems,
  deleteItem,
  assignItemToPerson,
  updatePayment,
  calculateBalances
} from '../services/billService';
import { useBill } from '../hooks/useBill';
import { getProfile, saveProfile } from '../services/profileService';
import ParticipantsList from './ParticipantsList';
import ItemsList from './ItemsList';
import BalanceSummary from './BalanceSummary';
import ProfileModal from './ProfileModal';
import BillScanner from './BillScanner';

const BillView = ({ billId }) => {
  const { bill, loading, error } = useBill(billId);
  const [balances, setBalances] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showShareCopied, setShowShareCopied] = useState(false);

  useEffect(() => {
    const profile = getProfile();
    setCurrentUser(profile);
  }, []);

  useEffect(() => {
    if (bill) {
      const calc = calculateBalances(bill);
      setBalances(calc);
    }
  }, [bill]);

  const handleUpdateTotal = async (total) => {
    try {
      await updateBill(billId, { total: parseFloat(total) || 0 });
    } catch (error) {
      console.error('Failed to update total:', error);
    }
  };

  const handleAddParticipant = async (name) => {
    if (!name.trim()) return;
    try {
      await addParticipant(billId, name.trim());
    } catch (error) {
      console.error('Failed to add participant:', error);
    }
  };

  const handleRemoveParticipant = async (name) => {
    try {
      await removeParticipant(billId, name);
    } catch (error) {
      console.error('Failed to remove participant:', error);
    }
  };

  const handleAddItem = async (itemData) => {
    try {
      await addItem(billId, itemData);
    } catch (error) {
      console.error('Failed to add item:', error);
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      await deleteItem(billId, itemId);
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  const handleAssignItem = async (itemId, personName) => {
    try {
      await assignItemToPerson(billId, itemId, personName);
    } catch (error) {
      console.error('Failed to assign item:', error);
    }
  };

  const handleUpdatePayment = async (personName, amount) => {
    try {
      await updatePayment(billId, personName, amount);
    } catch (error) {
      console.error('Failed to update payment:', error);
    }
  };

  const handleSaveProfile = (name) => {
    const profile = saveProfile(name);
    setCurrentUser(profile);
    setShowProfile(false);

    if (bill && !bill.participants.includes(name)) {
      handleAddParticipant(name);
    }
  };

  const handleShareLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setShowShareCopied(true);
      setTimeout(() => setShowShareCopied(false), 2000);
    });
  };

  const handleItemsExtracted = async ({ items, total }) => {
    setShowScanner(false);

    try {
      await bulkAddItems(billId, items, total);
    } catch (error) {
      console.error('Failed to add extracted items:', error);
      alert('Some items may not have been added. Please try again.');
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}></div>
        <p>Loading bill...</p>
      </div>
    );
  }

  if (!bill) {
    return (
      <div style={styles.error}>
        <h2>Bill not found</h2>
        <p>This bill may have been deleted or the link is incorrect.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <h1 style={styles.title}>Split</h1>
          <button
            onClick={() => setShowProfile(true)}
            style={styles.profileButton}
          >
            {currentUser ? currentUser.name.charAt(0).toUpperCase() : '👤'}
          </button>
        </div>

        <div style={styles.totalSection}>
          <label style={styles.label}>Bill Total</label>
          <div style={styles.totalInput}>
            <span style={styles.currency}>R</span>
            <input
              type="number"
              value={bill.total || ''}
              onChange={(e) => handleUpdateTotal(e.target.value)}
              placeholder="0.00"
              style={styles.input}
              step="0.01"
            />
          </div>
        </div>

        <div style={styles.actionButtons}>
          <button onClick={() => setShowScanner(true)} style={styles.scanButton}>
            📷 Scan Receipt
          </button>
          <button onClick={handleShareLink} style={styles.shareButton}>
            {showShareCopied ? '✓ Link Copied!' : '📤 Share Link'}
          </button>
        </div>
      </div>

      {balances && (
        <BalanceSummary
          balances={balances}
          total={bill.total}
        />
      )}

      <div style={styles.content}>
        <ParticipantsList
          participants={bill.participants}
          balances={balances?.balances || {}}
          onAdd={handleAddParticipant}
          onRemove={handleRemoveParticipant}
          onUpdatePayment={handleUpdatePayment}
          currentUser={currentUser?.name}
        />

        <ItemsList
          items={bill.items}
          participants={bill.participants}
          onAdd={handleAddItem}
          onDelete={handleDeleteItem}
          onAssign={handleAssignItem}
        />
      </div>

      {showProfile && (
        <ProfileModal
          currentName={currentUser?.name || ''}
          onSave={handleSaveProfile}
          onClose={() => setShowProfile(false)}
        />
      )}

      {showScanner && (
        <BillScanner
          onItemsExtracted={handleItemsExtracted}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#1a1a2e',
    color: '#ffffff',
    paddingBottom: '40px'
  },
  loading: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2e',
    color: '#ffffff'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(255, 255, 255, 0.1)',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '16px'
  },
  error: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2e',
    color: '#ffffff',
    padding: '20px',
    textAlign: 'center'
  },
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
  },
  headerTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: 0
  },
  profileButton: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    border: '2px solid rgba(255, 255, 255, 0.5)',
    color: '#ffffff',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  totalSection: {
    marginBottom: '16px'
  },
  label: {
    display: 'block',
    fontSize: '12px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '8px',
    opacity: 0.9
  },
  totalInput: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '8px',
    padding: '12px 16px'
  },
  currency: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginRight: '8px'
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    color: '#ffffff',
    fontSize: '24px',
    fontWeight: 'bold',
    outline: 'none'
  },
  actionButtons: {
    display: 'flex',
    gap: '12px',
  },
  scanButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    border: 'none',
    color: '#667eea',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
  shareButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    color: '#ffffff',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  content: {
    padding: '20px'
  }
};

export default BillView;
