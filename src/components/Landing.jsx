import { useState } from 'react';
import { createBill } from '../services/billService';

const Landing = ({ onBillCreated }) => {
  const [loading, setLoading] = useState(false);

  const handleCreateBill = async () => {
    setLoading(true);
    try {
      const bill = await createBill();
      onBillCreated(bill.id);
    } catch (error) {
      console.error('Failed to create bill:', error);
      alert('Failed to create bill. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.logo}>💸</div>
        <h1 style={styles.title}>Split</h1>
        <p style={styles.tagline}>
          Frictionless bill splitting.
          <br />
          No accounts. No downloads.
        </p>
        <button
          onClick={handleCreateBill}
          disabled={loading}
          style={{
            ...styles.button,
            ...(loading ? styles.buttonDisabled : {})
          }}
        >
          {loading ? 'Creating...' : 'Create New Bill'}
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px'
  },
  content: {
    textAlign: 'center',
    maxWidth: '400px',
    width: '100%'
  },
  logo: {
    fontSize: '80px',
    marginBottom: '20px',
    animation: 'float 3s ease-in-out infinite'
  },
  title: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: '16px',
    letterSpacing: '-1px'
  },
  tagline: {
    fontSize: '18px',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: '40px',
    lineHeight: '1.6'
  },
  button: {
    backgroundColor: '#ffffff',
    color: '#667eea',
    border: 'none',
    padding: '16px 32px',
    fontSize: '18px',
    fontWeight: '600',
    borderRadius: '12px',
    cursor: 'pointer',
    width: '100%',
    maxWidth: '300px',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    ':hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.2)'
    }
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed'
  }
};

export default Landing;
