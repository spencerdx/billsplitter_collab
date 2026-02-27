# Firebase Realtime Database Integration

## Overview

The BillSplitter app uses Firebase Realtime Database for real-time collaboration. When multiple guests open the same bill link, all changes sync instantly (~100-300ms) via WebSocket push — no polling required.

## Architecture

```
Browser A ──write──▶ Firebase RTDB ──push──▶ Browser B
Browser B ──write──▶ Firebase RTDB ──push──▶ Browser A
```

### Previous approach
- localStorage + in-memory Express server
- 2-second polling interval
- Changes could be missed or delayed

### Current approach
- Firebase Realtime Database (client-side SDK)
- `onValue` listener pushes updates instantly
- Single source of truth at `bills/{billId}`

## Key Files

| File | Purpose |
|------|---------|
| `src/firebase.js` | Initializes Firebase app from env vars, exports `db` instance |
| `src/hooks/useBill.js` | React hook that subscribes to a bill in real-time |
| `src/services/billService.js` | All read/write operations against Firebase |

## How It Works

### Real-time Subscription (`useBill` hook)

`useBill(billId)` creates a Firebase `onValue` listener on `bills/{billId}`. Every time any client writes to that path, Firebase pushes the new data to all connected clients. The hook returns `{ bill, loading, error }` and automatically unsubscribes when the component unmounts or `billId` changes.

```js
const { bill, loading, error } = useBill(billId);
```

### Write Operations (`billService`)

Every mutation follows the same pattern:
1. Read the current bill from Firebase (`get`)
2. Modify the data in memory
3. Write the full bill back (`set`)

The calling component does **not** update local state after a write. Instead, the `onValue` listener in `useBill` fires automatically with the new data, keeping all connected clients in sync.

### Data Normalization

Firebase Realtime Database drops keys with empty arrays or null values. The `normalizeBill()` helper (used in both `useBill` and `billService`) defensively restores these:

```js
{
  participants: data.participants || [],
  items: (data.items || []).map(item => ({
    ...item,
    assignedTo: item.assignedTo || [],
  })),
  payments: data.payments || {},
}
```

### Bulk Operations

The receipt scanner uses `bulkAddItems()` to add multiple items in a single Firebase write, avoiding N sequential writes that would trigger N listener updates.

## Data Structure

Bills are stored at `bills/{billId}` with this shape:

```json
{
  "id": "abc12345",
  "createdAt": "2026-02-27T00:00:00.000Z",
  "total": 250.00,
  "participants": ["Alice", "Bob"],
  "items": [
    {
      "id": "item1234",
      "name": "Pizza",
      "price": 40.00,
      "quantity": 1,
      "assignedTo": ["Alice", "Bob"]
    }
  ],
  "payments": {
    "Alice": 50,
    "Bob": 30
  }
}
```

## Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Realtime Database (start in test mode for development)
3. Copy your config values into `split-app/.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
VITE_FIREBASE_APP_ID=1:000000000000:web:abcdef123456
```

4. Run `npm run dev` — the app connects to Firebase automatically.

## Testing

Tests mock `firebase/database` with an in-memory `Map`, so no Firebase project is needed to run them:

```bash
npm run test:run
```

All 51 tests pass without any network calls.
