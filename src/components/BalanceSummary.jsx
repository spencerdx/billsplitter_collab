const BalanceSummary = ({ balances, total }) => {
  const { totalOwed, totalPaid, remaining } = balances;

  return (
    <div style={styles.container}>
      <div style={styles.grid}>
        <div style={styles.stat}>
          <div style={styles.label}>Total Owed</div>
          <div style={styles.value}>R {totalOwed.toFixed(2)}</div>
        </div>
        <div style={styles.stat}>
          <div style={styles.label}>Total Paid</div>
          <div style={styles.value}>R {totalPaid.toFixed(2)}</div>
        </div>
        <div style={styles.stat}>
          <div style={styles.label}>Remaining</div>
          <div style={{
            ...styles.value,
            color: remaining > 0.01 ? '#ff6b6b' : '#51cf66'
          }}>
            R {remaining.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#16213e',
    padding: '20px',
    margin: '0 20px 20px 20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px'
  },
  stat: {
    textAlign: 'center'
  },
  label: {
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '4px'
  },
  value: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#ffffff'
  }
};

export default BalanceSummary;
