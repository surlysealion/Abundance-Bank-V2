# Abundance Banking App - Design Guidelines

## Brand Identity

**Purpose**: A gamified abundance mindset training tool that simulates premium banking to help students practice positive money behaviors and cultivate wealth consciousness.

**Aesthetic Direction**: Luxurious/refined with playful touches
- Premium banking aesthetic - think private wealth management
- Sophisticated but approachable
- Serious enough to feel "real," playful enough to celebrate wins
- Memorable element: Generous confetti celebrations that make every transaction feel rewarding

## Navigation Architecture

**Root Navigation**: Stack-only (single home screen with modal transaction flows)

**Screens**:
1. **Home** (main dashboard) - View accounts, access all transaction types
2. **Purchase** (modal) - Create purchase transaction
3. **All Purchases** (modal) - View purchase history
4. **Send Money** (modal) - Send money transaction
5. **Pay Bills** (modal) - Pay bills transaction
6. **Deposit Money** (modal) - Deposit/recurring deposit setup
7. **Settings** (modal) - Edit logo, username, preferences

## Screen Specifications

### Home Screen
- **Purpose**: Central dashboard showing accounts and quick actions
- **Header**: 
  - Transparent background
  - Right button: Settings gear icon
  - No title
- **Layout**:
  - Scrollable root view
  - Top safe area: insets.top + Spacing.xl
  - Bottom safe area: insets.bottom + Spacing.xl
- **Content Structure** (top to bottom):
  1. Logo image (tappable to edit, aspect ratio 3:2, max width 180px)
  2. "The Bank" heading (large, semibold)
  3. "Welcome, [username]" subheading (tappable to edit)
  4. Current date (small, muted)
  5. "Your Accounts" section with 2 account cards (Chequing, Savings) showing balance in large type
  6. Quick Actions 2x2 grid: Purchase, Send Money, Pay Bills, Deposit Money (icon + label buttons)

### Transaction Modal Screens (Purchase, Send Money, Pay Bills, Deposit Money)
- **Header**: 
  - Default navigation with back button
  - Title: screen name
  - Background: surface color
- **Layout**:
  - Scrollable form
  - Top safe area: Spacing.xl
  - Bottom safe area: insets.bottom + Spacing.xl
- **Forms**:
  - Submit button below form (large, primary colored, full-width minus padding)
  - Input fields with labels above
  - Dropdowns with chevron-down icons
  - Optional image picker for Purchase (shows thumbnail when selected)
  - Deposit Money has toggle for "Recurring" which reveals frequency dropdown
- **Completion**: Show confetti animation (fullscreen overlay), then auto-dismiss to Home after 1.5s

### All Purchases Screen
- **Purpose**: View purchase history
- **Header**: Default with back button, title "Purchases"
- **Layout**: 
  - FlatList of purchase cards showing image (if exists), description, amount, account, date
  - Empty state: "No purchases yet" with empty-purchases.png illustration

### Settings Screen
- **Purpose**: Edit logo, username, app preferences
- **Header**: Default with back button, title "Settings"
- **Layout**: Form with sections
  - User Profile: Avatar, username field
  - Bank Customization: Logo upload
  - Preferences: Theme toggle (light/dark)

## Color Palette

**Primary**: `#1B5E3F` (deep forest green - wealth, growth)
**Accent**: `#D4AF37` (gold - luxury, reward)
**Background**: `#F8F9FA` (light), `#1C1C1E` (dark)
**Surface**: `#FFFFFF` (light), `#2C2C2E` (dark)
**Text Primary**: `#1C1C1E` (light), `#F8F9FA` (dark)
**Text Secondary**: `#6C757D`
**Success**: `#2A9D4E`
**Error**: `#DC3545`
**Border**: `#E9ECEF` (light), `#3A3A3C` (dark)

## Typography

**Font**: Montserrat (Google Font) for headings, SF Pro (system) for body
- **Display**: Montserrat Semibold, 32px, line height 40px
- **Heading 1**: Montserrat Semibold, 24px, line height 32px
- **Heading 2**: Montserrat Medium, 20px, line height 28px
- **Body Large**: SF Pro Regular, 17px, line height 24px
- **Body**: SF Pro Regular, 15px, line height 22px
- **Caption**: SF Pro Regular, 13px, line height 18px
- **Balance**: Montserrat Semibold, 36px (for account balances)

## Visual Design

- **Account Cards**: Surface color, rounded 16px, subtle shadow (offset 0,2 opacity 0.08 radius 8)
- **Action Buttons (2x2 grid)**: Surface color, rounded 12px, icon top, label below, press feedback with scale 0.97
- **Primary Button**: Primary color background, white text, rounded 12px, height 56px
- **Input Fields**: Border color, rounded 8px, height 48px, padding 12px
- **Confetti**: Use react-native-confetti-cannon, gold + green colors matching palette
- **Icons**: Feather icon set
  - Purchase: shopping-bag
  - Send Money: send
  - Pay Bills: file-text
  - Deposit: trending-up
  - Settings: settings

## Assets to Generate

1. **icon.png** - App icon: Stylized bank building with gold coin, deep green background
2. **splash-icon.png** - Same as app icon
3. **default-logo.png** - Default "The Bank" logo image (elegant serif text with gold underline accent, 3:2 ratio)
4. **empty-purchases.png** - Empty state: Minimal illustration of receipt with checkmark, muted colors
5. **avatar-default.png** - Default user avatar: Neutral silhouette on green circular background

**WHERE USED**:
- icon.png: Device home screen
- splash-icon.png: App launch screen
- default-logo.png: Home screen top section (editable)
- empty-purchases.png: All Purchases screen when no purchases exist
- avatar-default.png: Settings screen user profile section