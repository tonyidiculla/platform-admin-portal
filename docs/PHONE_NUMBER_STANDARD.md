# Phone Number Standard Format

## Overview
The platform uses a standardized international phone number format to ensure consistency across all users.

## Standard Format

### Format Structure
```
+[Country Code] [Area Code]-[Exchange]-[Number]
```

### Examples
- **US/Canada**: `+1 555-123-4567`
- **UK**: `+44 20-1234-5678`
- **India**: `+91 98765-43210`
- **Australia**: `+61 2-1234-5678`

## Implementation Details

### Storage Format
Phone numbers are stored in the database with the following format:
```
+[Country Code][Number]
```
Example: `+15551234567`

### Display Format
When displayed in the UI, phone numbers are formatted for readability:
```
+[Country Code] [Area]-[Exchange]-[Number]
```
Example: `+1 555-123-4567`

## Validation Rules

1. **Must start with `+`** - Country code prefix is required
2. **Minimum 10 digits** - At least country code (1-3 digits) + number (min 10 digits)
3. **Maximum 15 digits** - International standard maximum
4. **Auto-formatting** - Applied when user leaves the input field (onBlur)
5. **Visual feedback** - Red border and error message if invalid

## User Experience

### Input Behavior
1. User enters phone number (any format)
2. On blur (leaving the field), the system:
   - Validates the format
   - Shows error if invalid
   - Auto-formats if valid
3. On save, the system normalizes to storage format

### Examples of Accepted Inputs

#### Will be accepted and formatted:
- `+1 555-123-4567` → `+15551234567` (stored) → `+1 555-123-4567` (displayed)
- `15551234567` → `+15551234567` (stored) → `+1 555-123-4567` (displayed)
- `555-123-4567` → `+15551234567` (stored) → `+1 555-123-4567` (displayed)
- `+44 20 1234 5678` → `+442012345678` (stored) → `+44 20-1234-5678` (displayed)

#### Will be rejected:
- `555-1234` (too short)
- `123456789012345678` (too long, >15 digits)
- `5551234567` (no country code indicator)

## Default Behavior

If a user enters a 10-digit number without a country code:
- System assumes **+1** (US/Canada)
- Example: `5551234567` → `+15551234567`

## Form Fields Affected

This standard applies to:
1. **User Phone Number** - Primary contact number
2. **Emergency Contact Phone** - Emergency contact's phone number

## Database Schema

### Profiles Table
```sql
phone: text (nullable)
emergency_contact_phone: text (nullable)
```

Both fields store phone numbers in normalized format: `+[Country Code][Number]`

## Code Implementation

### Functions Available

```typescript
// Format for display (add dashes, spaces)
formatPhoneNumber(phone: string): string

// Validate format
validatePhoneNumber(phone: string): boolean

// Normalize for storage (remove formatting, ensure +)
normalizePhoneNumber(phone: string): string
```

### Usage in Forms

```tsx
<Input
  value={phone}
  onChange={(e) => setPhone(e.target.value)}
  onBlur={(e) => {
    const phone = e.target.value.trim()
    if (phone && validatePhoneNumber(phone)) {
      setPhone(formatPhoneNumber(phone))
    }
  }}
  placeholder="+1 555-123-4567"
/>
```

## Benefits

1. **Consistency** - All phone numbers follow the same format
2. **International Support** - Works for any country
3. **Validation** - Prevents invalid phone numbers
4. **User-Friendly** - Auto-formats for better readability
5. **Database Efficiency** - Normalized storage format
6. **Search Friendly** - Consistent format makes searching easier

## Future Enhancements

- Country code dropdown selector
- Phone number masking based on country
- SMS verification
- WhatsApp integration detection
- Auto-detection of country based on IP/locale
