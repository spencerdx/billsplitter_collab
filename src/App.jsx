import { useState, useEffect } from 'react';
import Landing from './components/Landing';
import BillView from './components/BillView';

function App() {
  const [billId, setBillId] = useState(null);

  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/\/bill\/([a-zA-Z0-9_-]+)/);
    if (match) {
      setBillId(match[1]);
    }
  }, []);

  const handleBillCreated = (newBillId) => {
    setBillId(newBillId);
    window.history.pushState({}, '', `/bill/${newBillId}`);
  };

  return billId ? (
    <BillView billId={billId} />
  ) : (
    <Landing onBillCreated={handleBillCreated} />
  );
}

export default App;
