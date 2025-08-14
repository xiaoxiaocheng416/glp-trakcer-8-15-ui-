# GLP-1 Tracker

A React Native + Expo app for tracking GLP-1 medication (Ozempic/Mounjaro) treatment progress.

## Features

✅ **Core Features Implemented:**
- 📊 Medication concentration tracking with visual ring chart
- 💉 Injection logging and history
- 📈 Concentration trend charts (7/14/30 days)
- ⚖️ Weight tracking with progress visualization
- 😊 Daily mood recording
- ⏰ Next injection reminders
- 💾 Local data persistence with AsyncStorage
- 🔄 Automatic injection site rotation suggestions

## 📚 Project Documentation

- [**Architecture Overview**](docs/ARCHITECTURE.md) - System design and technical decisions
- [**Development Guide**](docs/DEVELOPMENT.md) - Development principles and best practices
- [**Architecture Decision Records**](docs/ADR/) - Important technical decisions and their rationale
  - [ADR-001: Photo Storage](docs/ADR/ADR-001-photo-storage.md) - Why My Journey uses separate storage
  - [ADR-002: Concentration Algorithm](docs/ADR/ADR-002-concentration-algorithm.md) - Bateman model upgrade

## 🏗️ Technical Philosophy

This project follows the **"Worse is Better"** principle:
- **Practical over Elegant** - Working code beats perfect architecture
- **Simple over Complex** - 5-minute patches beat 3-hour refactors
- **Real Problems First** - User pain points over technical debt
- **Never Break Working Code** - Stability over cleanliness

> "The best code is no code at all. The second best is simple, working code."

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Expo Go app on your phone (iOS/Android)

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm start
```

### Running the app

1. After running `npm start`, you'll see a QR code in the terminal
2. **iOS**: Open Camera app and scan the QR code
3. **Android**: Open Expo Go app and scan the QR code
4. The app will load on your device

Alternative commands:
```bash
npm run ios     # Run on iOS simulator
npm run android # Run on Android emulator
npm run web     # Run in web browser
```

## Project Structure

```
glp1-tracker/
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.tsx      # Home screen
│   │   ├── injection.tsx  # Injection management
│   │   ├── progress.tsx   # Progress tracking
│   │   └── profile.tsx    # Settings
│   └── _layout.tsx        # Root layout
├── components/            # Reusable components
│   ├── ConcentrationRing.tsx
│   ├── ConcentrationChart.tsx
│   └── InjectionModal.tsx
├── stores/               # Zustand state management
│   └── useStore.ts      
├── constants/            # Theme and constants
│   └── theme.ts
└── utils/               # Utility functions
```

## Tech Stack

- **React Native** + **TypeScript**
- **Expo SDK 53** - Development platform
- **Expo Router** - File-based routing
- **Zustand** - State management
- **AsyncStorage** - Data persistence
- **React Native SVG** - Charts and graphics
- **Lucide Icons** - Icon library
- **date-fns** - Date utilities

## Core Screens

### 1. Home Screen
- Greeting with user name
- Concentration ring visualization (0-100%)
- Journey days counter
- Weight loss summary
- Next injection countdown
- Daily mood tracker

### 2. Injection Management
- 7/14/30 day concentration trend chart
- Next injection reminder with suggested site
- "Record Injection" button
- Injection history list
- Smart site rotation algorithm

### 3. Progress Tracking
- Journey statistics (days, weight lost)
- Progress photo placeholders
- Weight trend chart
- Weight record history
- Quick weight entry

### 4. Profile/Settings
- User information editing
- Medication settings (type, dose, interval)
- Weight information
- Notification preferences
- App information

## Data Model

```typescript
interface Injection {
  id: string
  date: Date
  medication: 'Ozempic' | 'Mounjaro'
  dose: number
  site: InjectionSite
}

interface User {
  name: string
  startDate: Date
  startWeight: number
  currentWeight: number
  medication: 'Ozempic' | 'Mounjaro'
  currentDose: number
  injectionInterval: number // days
}
```

## Pharmacokinetics Algorithm

**✨ Updated**: Now using the **Bateman pharmacokinetic model** for medical-grade accuracy:

```javascript
// Bateman function for drug concentration
C(t) = (Ka/(Ka-Ke)) × (e^{-Ke×t} - e^{-Ka×t}) × Dose

// Where:
// Ka = Absorption rate constant (calculated from Tmax)
// Ke = Elimination rate constant (calculated from half-life)
```

**Supported medications with accurate parameters:**
- **Ozempic/Wegovy** (semaglutide): 168h half-life, 36h Tmax
- **Mounjaro/Zepbound** (tirzepatide): 132h half-life, 30h Tmax *(corrected from 168h)*
- **Trulicity** (dulaglutide): 108h half-life, 48h Tmax
- **Saxenda/Victoza** (liraglutide): 13h half-life, 10-12h Tmax

The algorithm now:
- ✅ Accounts for drug absorption phase (not instant)
- ✅ Uses correct half-life for each medication
- ✅ Accumulates multiple injections properly
- ✅ Provides 5-phase effectiveness classification

See [ADR-002](docs/ADR/ADR-002-concentration-algorithm.md) for technical details.

## Next Steps for Production

- [ ] Add user authentication
- [ ] Implement cloud sync
- [ ] Add push notifications
- [ ] Implement camera for progress photos
- [ ] Add data export functionality
- [ ] Create onboarding flow
- [ ] Add more detailed analytics
- [ ] Implement reminder notifications
- [ ] Add medication interaction warnings
- [ ] Support for multiple medications

## Development Notes

This is a prototype built for rapid development (3-day sprint). The focus was on:
- Core functionality over perfection
- Local data persistence
- Clean, intuitive UI
- Essential features only

## License

MIT