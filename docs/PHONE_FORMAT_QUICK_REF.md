# Phone Number Format Quick Reference

## At a Glance

### ✅ Valid Formats
```
+15551234567          → US/Canada (11 digits)
+442071234567         → UK (12 digits)
+919876543210         → India (12 digits)
+8613800000000        → China (13 digits)
+4930123456789        → Germany (13 digits)
5551234567            → Auto-adds +1 (US/Canada assumed)
```

### ❌ Invalid Formats
```
12345                 → Too short (< 7 digits)
555-1234              → Too short (< 7 digits, no country code)
+12345678901234567    → Too long (> 15 digits)
abc-def-ghij          → No digits
```

## Country Code Reference

| Code | Country | Typical Length | Example |
|------|---------|----------------|---------|
| +1 | USA/Canada | 11 digits | +1 555-123-4567 |
| +44 | United Kingdom | 12 digits | +44 20 7123 4567 |
| +91 | India | 12 digits | +91 98765 43210 |
| +86 | China | 13 digits | +86 138 0000 0000 |
| +49 | Germany | 12-13 digits | +49 30 12345678 |
| +61 | Australia | 11 digits | +61 2 1234 5678 |
| +33 | France | 11 digits | +33 1 23 45 67 89 |
| +55 | Brazil | 12-13 digits | +55 11 98765 4321 |
| +81 | Japan | 11-12 digits | +81 3 1234 5678 |
| +27 | South Africa | 11 digits | +27 21 123 4567 |

## E.164 Standard

**Format**: `+[country code][subscriber number]`

**Rules**:
- Must start with `+`
- Total digits: 7-15 (including country code)
- No spaces or special characters in storage
- Display format can include spaces/dashes for readability

## Validation Logic

```typescript
// Minimum: 7 digits
// Maximum: 15 digits
// Must include + prefix (or system adds +1 for 10-digit US numbers)

digitsOnly.length >= 7 && digitsOnly.length <= 15
```

## Common User Inputs

| User Types | System Interprets | Stored As |
|------------|-------------------|-----------|
| 555-123-4567 | +1 555-123-4567 | +15551234567 |
| (555) 123-4567 | +1 555-123-4567 | +15551234567 |
| +1 (555) 123-4567 | +1 555-123-4567 | +15551234567 |
| +44 20 7123 4567 | +44 20 7123 4567 | +442071234567 |
| +91 98765 43210 | +91 98765 43210 | +919876543210 |

---

📄 For detailed documentation, see: `/docs/PHONE_VALIDATION_RULES.md`
