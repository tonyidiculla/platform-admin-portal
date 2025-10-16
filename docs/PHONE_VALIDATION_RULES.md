# Phone Number Validation - International Format

## Overview

The platform uses the **E.164 international phone number standard** for storing and validating phone numbers across all user profiles.

## Format Standard

### E.164 Format
- **Format**: `+[country code][subscriber number]`
- **Example**: `+15551234567`
- **Display Format**: `+1 555-123-4567` (with spacing/formatting for readability)
- **Storage Format**: `+15551234567` (digits only with + prefix)

### Length Requirements

According to E.164 standard, phone numbers must have:
- **Minimum**: 7 digits (including country code)
- **Maximum**: 15 digits (including country code)

## Country-Specific Examples

### Common Country Codes and Digit Counts

| Country | Country Code | Local Digits | Total Digits | Example |
|---------|--------------|--------------|--------------|---------|
| USA/Canada | +1 | 10 | 11 | +1 555-123-4567 |
| United Kingdom | +44 | 10 | 12 | +44 20 7123 4567 |
| India | +91 | 10 | 12 | +91 98765 43210 |
| China | +86 | 11 | 13 | +86 138 0000 0000 |
| Germany | +49 | 10-11 | 12-13 | +49 30 12345678 |
| Australia | +61 | 9 | 11 | +61 2 1234 5678 |
| France | +44 | 9 | 11 | +33 1 23 45 67 89 |
| Brazil | +55 | 10-11 | 12-13 | +55 11 98765 4321 |
| Japan | +81 | 9-10 | 11-12 | +81 3 1234 5678 |
| South Africa | +27 | 9 | 11 | +27 21 123 4567 |

## Validation Rules

### Frontend Validation (TypeScript/JavaScript)

```typescript
function validatePhoneNumber(phone: string): boolean {
  if (!phone || !phone.trim()) return true // Optional field
  
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '')
  
  // Must start with +
  if (!cleaned.startsWith('+')) {
    const digitsOnly = cleaned.replace(/\D/g, '')
    return digitsOnly.length >= 7 && digitsOnly.length <= 15
  }
  
  // Count digits (excluding +)
  const digitsOnly = cleaned.replace(/\D/g, '')
  
  // E.164 standard: 7-15 digits
  return digitsOnly.length >= 7 && digitsOnly.length <= 15
}
```

### Backend Validation (PostgreSQL)

```sql
CREATE FUNCTION master_data.validate_phone_number(phone_number TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    cleaned_number TEXT;
    digit_count INTEGER;
BEGIN
    -- Allow null or empty
    IF phone_number IS NULL OR phone_number = '' THEN
        RETURN TRUE;
    END IF;
    
    -- Remove all non-digit characters except +
    cleaned_number := regexp_replace(phone_number, '[^0-9+]', '', 'g');
    
    -- Must start with +
    IF NOT (cleaned_number LIKE '+%') THEN
        RETURN FALSE;
    END IF;
    
    -- Count digits
    digit_count := length(regexp_replace(cleaned_number, '[^0-9]', '', 'g'));
    
    -- E.164 standard: 7-15 digits
    RETURN digit_count >= 7 AND digit_count <= 15;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

## Input Handling

### Auto-Formatting for US/Canada Numbers

When users enter a 10-digit number without a country code, the system automatically assumes US/Canada (+1):

- **Input**: `5551234567`
- **Stored**: `+15551234567`
- **Display**: `+1 555-123-4567`

### International Number Entry

For international numbers, users must include the country code:

- **Input**: `+44 20 7123 4567` or `+442071234567`
- **Stored**: `+442071234567`
- **Display**: `+44 20 7123 4567`

### Normalization Process

1. **User Input**: Can include spaces, dashes, parentheses
   - `+1 (555) 123-4567`
   - `+44 20 7123 4567`
   - `(555) 123-4567` (assumes +1)

2. **Normalization**: Removes all formatting except +
   - `+15551234567`
   - `+442071234567`
   - `+15551234567`

3. **Validation**: Checks digit count (7-15)

4. **Storage**: Saves normalized format

5. **Display**: Formats for readability
   - `+1 555-123-4567`
   - `+44 20 7123 4567`

## Database Schema

### Columns with Phone Validation

```sql
-- User profiles table
ALTER TABLE master_data.profiles 
ADD COLUMN phone TEXT
CONSTRAINT profiles_phone_format_check 
CHECK (master_data.validate_phone_number(phone));

ALTER TABLE master_data.profiles 
ADD COLUMN emergency_contact_phone TEXT
CONSTRAINT profiles_emergency_phone_format_check 
CHECK (master_data.validate_phone_number(emergency_contact_phone));
```

## Error Messages

### Invalid Format Examples

| Input | Error | Reason |
|-------|-------|--------|
| `555-1234` | ❌ Invalid | Only 7 digits (no country code) |
| `12345` | ❌ Invalid | Less than 7 digits |
| `+1234567890123456` | ❌ Invalid | More than 15 digits |
| `555-123-4567` | ⚠️ Warning | Missing country code (will auto-add +1) |
| `abc-def-ghij` | ❌ Invalid | No digits found |

### Valid Format Examples

| Input | Result | Display |
|-------|--------|---------|
| `+15551234567` | ✅ Valid | +1 555-123-4567 |
| `5551234567` | ✅ Valid (auto +1) | +1 555-123-4567 |
| `+442071234567` | ✅ Valid | +44 20 7123 4567 |
| `+919876543210` | ✅ Valid | +91 98765 43210 |

## UI/UX Guidelines

### Input Fields

- **Placeholder**: `+1 555-123-4567`
- **Helper Text**: "Include country code (e.g., +1 for US/Canada)"
- **Auto-Format**: Format as user types (for readability)
- **Validation**: Real-time validation with clear error messages

### Display

- **Format**: Always show with country code and spacing
- **Icon**: Phone icon (📞) for visual clarity
- **Link**: Make clickable (tel: link) for mobile devices

## Migration Script

To add phone validation to existing database:

```bash
# Run the migration script
psql -h your-host -U your-user -d your-db -f scripts/add-missing-profile-columns.sql
```

## Testing Checklist

- [ ] US/Canada 10-digit number (auto +1)
- [ ] US/Canada with +1 prefix
- [ ] UK number (+44)
- [ ] India number (+91)
- [ ] China number (+86)
- [ ] Number with formatting (spaces, dashes)
- [ ] Number without country code (< 7 digits) - should fail
- [ ] Number too long (> 15 digits) - should fail
- [ ] Invalid characters - should be stripped
- [ ] Empty/null - should be allowed (optional field)

## References

- [E.164 Standard](https://en.wikipedia.org/wiki/E.164)
- [International Dialing Codes](https://countrycode.org/)
- [Phone Number Formatting Best Practices](https://www.twilio.com/docs/glossary/what-e164)

---

**Last Updated**: October 11, 2025
**Version**: 1.0
