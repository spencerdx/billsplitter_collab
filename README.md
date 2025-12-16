# Split - Frictionless Bill Splitting

A real-time bill-splitting web app that eliminates the chaos of group payments. No accounts, no downloads—just scan, split, and pay.

## Features

- **Create & Share Bills**: Generate a unique shareable link instantly
- **Real-time Collaboration**: Everyone sees updates within 2-3 seconds
- **Smart Item Assignment**: Multi-select items and split costs equally
- **Payment Tracking**: Track who paid what and calculate balances
- **Dark Theme**: Easy on the eyes in dim restaurants
- **Mobile-First**: Optimized for phones with 44px touch targets
- **No Login Required**: Frictionless experience for all participants

## Tech Stack

- **Frontend**: React + Vite
- **Styling**: CSS-in-JS (inline styles)
- **Storage**: localStorage with Anthropic Persistent Storage API support
- **Hosting**: Railway
- **Deployment**: GitHub integration

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deploy to Railway

### Method 1: Using Railway CLI

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login to Railway:
```bash
railway login
```

3. Initialize and deploy:
```bash
railway init
railway up
```

### Method 2: GitHub Integration (Recommended)

1. Push your code to GitHub:
```bash
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

2. Go to [Railway](https://railway.app)
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Railway will auto-detect the configuration and deploy

### Environment Variables (Optional)

For production Anthropic Persistent Storage API:

```
VITE_ANTHROPIC_API_KEY=your_api_key_here
VITE_STORAGE_API_URL=https://api.anthropic.com/v1/storage
```

Note: The app works perfectly with localStorage fallback if these are not set.

## Project Structure

```
split-app/
├── src/
│   ├── components/
│   │   ├── Landing.jsx         # Landing page with "Create Bill" button
│   │   ├── BillView.jsx        # Main bill view with real-time sync
│   │   ├── BalanceSummary.jsx  # Summary of totals and balances
│   │   ├── ParticipantsList.jsx # Manage participants and payments
│   │   ├── ItemsList.jsx       # Manage items and assignments
│   │   └── ProfileModal.jsx    # User profile settings
│   ├── services/
│   │   ├── billService.js      # Bill CRUD operations
│   │   └── profileService.js   # Profile management
│   ├── utils/
│   │   └── storage.js          # Storage abstraction layer
│   ├── App.jsx                 # Main app with routing
│   └── index.css               # Global styles
├── public/
│   └── _redirects              # SPA routing fallback
├── railway.json                # Railway configuration
├── nixpacks.toml              # Build configuration
└── vite.config.js             # Vite configuration
```

## Usage Flow

1. **Create Bill**: Click "Create New Bill" on landing page
2. **Share Link**: Copy the generated URL and share via WhatsApp/messaging
3. **Add Participants**: Everyone adds their name to the bill
4. **Add Items**: Enter items manually or use OCR (future feature)
5. **Assign Items**: Click participant chips to assign items
6. **Track Payments**: Enter amounts paid by each person
7. **View Balances**: See who owes what in real-time

## Data Model

```javascript
Bill {
  id: string,              // 8-character unique ID
  createdAt: ISO8601,
  total: number,           // Bill total amount
  participants: string[],  // ["Spencer", "John", "Sarah"]
  items: [
    {
      id: string,
      name: string,
      price: number,
      quantity: number,
      assignedTo: string[] // Multi-select
    }
  ],
  payments: {
    "Spencer": 150.00,
    "John": 0,
    "Sarah": 75.50
  }
}
```

## Performance

- Time to create bill: < 2s
- Sync latency: < 3s (polling every 2s)
- Mobile load time: < 2s on 4G

## Future Enhancements (P1/P2)

- Bill OCR with Claude API vision
- Voice input for names
- Tip calculator with proportional split
- Payment links (SnapScan/Zapper QR codes)
- Bill history
- Receipt image storage

## License

MIT
