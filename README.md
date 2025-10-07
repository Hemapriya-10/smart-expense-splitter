# Smart Expense Splitter

A complete React application for splitting expenses with friends and tracking shared debts. Built with React, TypeScript, Tailwind CSS, Firebase, and Cloudinary.

## Features

- **Authentication**: Email/password signup and login with Firebase Auth
- **Groups**: Create and manage expense groups with multiple members
- **Add Expenses**: Split expenses equally, by percentage, or custom amounts
- **Smart Settlements**: Automatically calculates optimal debt settlements
- **Voice Input**: Use Web Speech API to add expenses by voice
- **AI Categorization**: Optional OpenAI integration for automatic expense categorization
- **Profile Management**: Upload profile pictures via Cloudinary
- **Payment Reminders**: Send meme-based reminders to friends
- **Mock UPI Payments**: Simulated payment interface with QR codes
- **Gamification**: Earn karma points for timely payments
- **Dark Mode**: Toggle between light and dark themes with persistence

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Authentication**: Firebase Authentication
- **Database**: Firestore
- **Image Storage**: Cloudinary
- **AI**: OpenAI (optional)
- **Build Tool**: Vite

## Prerequisites

- Node.js 16+ and npm
- Firebase account and project
- Cloudinary account
- OpenAI API key (optional)

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable **Authentication** with Email/Password provider:
   - Go to Authentication > Sign-in method
   - Enable Email/Password
4. Create a **Firestore Database**:
   - Go to Firestore Database > Create database
   - Choose production mode
5. Get your Firebase config:
   - Go to Project Settings > General
   - Scroll to "Your apps" and click the web icon
   - Copy the config object

### 3. Cloudinary Setup

1. Go to [Cloudinary](https://cloudinary.com/)
2. Sign up or log in
3. Go to Dashboard to find your Cloud Name
4. Create an upload preset:
   - Go to Settings > Upload
   - Scroll to "Upload presets"
   - Click "Add upload preset"
   - Set "Signing Mode" to "Unsigned"
   - Save and copy the preset name

### 4. Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Update `.env` with your values:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

VITE_OPENAI_API_KEY=your_openai_key_optional
```

### 5. Firestore Security Rules

Set up Firestore security rules in Firebase Console > Firestore Database > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    match /groups/{groupId} {
      allow read: if request.auth != null &&
        request.auth.uid in resource.data.members;
      allow create: if request.auth != null;
      allow update: if request.auth != null &&
        request.auth.uid in resource.data.members;
    }

    match /expenses/{expenseId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }

    match /reminders/{reminderId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
  }
}
```

## Running Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Building for Production

```bash
npm run build
```

The build output will be in the `dist` directory.

## Deployment

### Deploy to Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. Set environment variables in Vercel dashboard:
   - Go to your project settings
   - Add all environment variables from `.env`

### Deploy to Netlify

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Login to Netlify:
```bash
netlify login
```

3. Deploy:
```bash
npm run build
netlify deploy --prod --dir=dist
```

4. Set environment variables in Netlify dashboard

## Project Structure

```
src/
├── components/          # React components
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── Dashboard.tsx
│   ├── AddExpense.tsx
│   ├── Groups.tsx
│   ├── GroupDetail.tsx
│   ├── Summary.tsx
│   ├── Profile.tsx
│   ├── UPIPayment.tsx
│   └── MemeReminder.tsx
├── contexts/           # React contexts
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
├── services/           # Service layer
│   ├── authService.ts
│   ├── firestoreService.ts
│   ├── cloudinaryService.ts
│   └── openaiService.ts
├── config/            # Configuration
│   └── firebase.ts
├── App.tsx           # Main app component
└── main.tsx         # Entry point
```

## Features Explained

### Voice Input
Click the microphone icon on the Add Expense page and say something like:
"Add 500 rupees for dinner"

### AI Categorization
If you add an OpenAI API key, expenses will be automatically categorized into:
Food, Travel, Rent, Utilities, Entertainment, Shopping, Healthcare, Education, or Other

### Karma Points
Earn 10 karma points each time you simulate a payment. Points are displayed on your profile and dashboard.

### Payment Reminders
Send friendly (and funny) payment reminders with memes to friends who owe you money.

### Debt Simplification
The app uses a greedy algorithm to minimize the number of transactions needed to settle all debts in a group.

## Troubleshooting

### Firebase Authentication Issues
- Ensure Email/Password is enabled in Firebase Console
- Check that your Firebase config is correct in `.env`

### Cloudinary Upload Fails
- Verify your upload preset is set to "Unsigned"
- Check that the cloud name and preset name are correct

### Dark Mode Not Working
- Clear browser localStorage and reload
- Ensure Tailwind's `darkMode: 'class'` is configured

## License

MIT

## Support

For issues or questions, please create an issue in the repository.


## Patches applied (by ChatGPT)

I analyzed the project and applied a set of fixes and UI improvements:

- Removed `postcss.config.js` to avoid PostCSS configuration conflicts on environments that prefer CommonJS.
- Updated `tailwind.config.js` to expose a small branded color palette (`primary`, `accent`, `danger`, `neutral`) so you can use `bg-primary-500`, `text-accent-600`, etc.
- Replaced all `red-` class usages in source with `danger-` to make the danger color part of the new palette.
- Reworked `src/index.css` to declare CSS variables for a flat color palette (no gradients), improve base typography, and add a few helper utility classes (`.btn-primary`, `.btn-accent`, `.btn-danger`, `.card`) for a cleaner look.
- Kept all functionality and code structure intact; no major architectural changes were made.
- NOTE: I could not run `npm run dev` in this environment (Node is not available here). The project should run locally with Node.js installed.

### How to run locally

1. Ensure Node.js >= 18 is installed.
2. In project root run:
   ```
   npm install
   npm run dev
   ```
3. Open the browser at the address shown by Vite (usually http://localhost:5173).

If you want, I can also:
- Convert all color usages to the new `primary`/`accent` palette.
- Replace more Tailwind utility combinations with design-system components.
- Add responsive refinements and accessibility checks.

