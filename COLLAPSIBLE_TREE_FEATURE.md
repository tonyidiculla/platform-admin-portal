# Collapsible Tree Feature - Species & Breeds 🌳

## Overview
The Breeds Catalog now displays as a **collapsible tree table** where each species can be expanded or collapsed to show/hide its breeds.

## Features Implemented

### 1. Tree Structure
- **Species rows**: Purple-highlighted parent rows with species information
- **Breed rows**: Indented child rows with tree branch indicators (`├─`)
- Visual hierarchy using colors and indentation

### 2. Expand/Collapse Controls

#### Individual Species Toggle
- Click anywhere on a species row to expand/collapse
- Icon indicators:
  - `▼` (ChevronDown) - Species is expanded, breeds are visible
  - `▶` (ChevronRight) - Species is collapsed, breeds are hidden
- Hover effect on species rows for better UX

#### Bulk Controls
Two new buttons in the header:
- **Expand All** - Opens all species to show all breeds
- **Collapse All** - Closes all species to hide breeds

### 3. State Management
```typescript
const [expandedSpecies, setExpandedSpecies] = useState<Set<string>>(new Set())
```
- Uses a `Set` to track which species IDs are expanded
- Efficient lookup and toggle operations
- All species start expanded by default when data loads

### 4. Visual Design

#### Species Header Row
- Gradient background: purple-100 to indigo-100
- Hover effect: darker gradient
- Contains:
  - Toggle button with chevron icon
  - Species emoji icon (🐕, 🐈, 🦜, 🐰, etc.)
  - Species name (bold)
  - Scientific name (italic)
  - Breed count badge

#### Breed Rows
- Tree branch indicator: `├─` in purple-400
- Indented 2rem (8 spacing units) from left
- Columns display:
  - Breed name
  - Origin country
  - Size category badge
  - Temperament traits (first 2 + counter)
  - Energy level badge (color-coded)
  - Active/Inactive status
  - View and Edit action buttons

### 5. User Interactions

#### Click Behavior
```typescript
onClick={() => toggleSpecies(species.id)}
```
- Clicking species row toggles that species
- Button click also triggers toggle (event doesn't propagate)

#### Bulk Actions
```typescript
expandAll()   // Sets all species IDs to expanded
collapseAll() // Clears all species IDs (all collapsed)
```

## Implementation Details

### State Initialization
```typescript
React.useEffect(() => {
  if (dbSpecies.length > 0 && expandedSpecies.size === 0) {
    setExpandedSpecies(new Set(dbSpecies.map(s => s.id)))
  }
}, [dbSpecies])
```
- Automatically expands all species when data first loads
- Only runs once when species data becomes available

### Toggle Logic
```typescript
const toggleSpecies = (speciesId: string) => {
  setExpandedSpecies(prev => {
    const newSet = new Set(prev)
    if (newSet.has(speciesId)) {
      newSet.delete(speciesId)  // Collapse
    } else {
      newSet.add(speciesId)     // Expand
    }
    return newSet
  })
}
```

### Conditional Rendering
```typescript
{isExpanded && speciesBreeds.map((breed, idx) => (
  // Breed row JSX
))}
```
- Breeds only render when `expandedSpecies.has(species.id)` is true
- Efficient - doesn't create DOM elements for hidden breeds

## UI Components Used

### Icons
- `ChevronDown` - Expanded state
- `ChevronRight` - Collapsed state
- `ChevronsDown` - Expand All button
- `ChevronsUp` - Collapse All button
- `Eye` - View breed details
- `Edit2` - Edit breed

### Badges
- Species breed count
- Breed size category
- Temperament traits
- Energy level (color-coded)
- Active/Inactive status

## Color Coding

### Energy Levels
- **High**: Orange border/text (`border-orange-300 text-orange-700`)
- **Medium**: Blue border/text (`border-blue-300 text-blue-700`)
- **Low**: Green border/text (`border-green-300 text-green-700`)

### Species Rows
- Background: `bg-gradient-to-r from-purple-100/50 to-indigo-100/50`
- Hover: `hover:from-purple-200/50 hover:to-indigo-200/50`
- Border: `border-t-2 border-purple-200`

### Breed Rows
- Hover: `hover:bg-purple-50/30`
- Border: `border-b border-gray-100`
- Last breed: `border-b-2 border-purple-100` (thicker bottom border)

## Benefits

### User Experience
1. **Better Navigation**: Can focus on specific species
2. **Reduced Clutter**: Collapse unused sections
3. **Quick Overview**: See all species at a glance when collapsed
4. **Bulk Operations**: Expand/collapse all with one click

### Performance
1. **Conditional Rendering**: Hidden breeds don't render DOM elements
2. **Efficient State**: Set-based state for O(1) lookups
3. **Minimal Re-renders**: Only affected species re-render on toggle

### Accessibility
1. **Clear Visual Indicators**: Icons show expand/collapse state
2. **Hover Effects**: Clear indication of clickable areas
3. **Keyboard-Friendly**: Button elements work with keyboard navigation

## Future Enhancements

### Potential Additions
1. **Remember State**: Store expanded/collapsed state in localStorage
2. **Search Filter**: Auto-expand species matching search terms
3. **Keyboard Shortcuts**: `Space` or `Enter` to toggle species
4. **Animation**: Smooth expand/collapse transitions
5. **Nested Filtering**: Show only species with filtered breeds
6. **Count Indicators**: Show filtered vs total breed counts

### Advanced Features
1. **Drag & Drop**: Reorder breeds within species
2. **Multi-select**: Bulk breed operations
3. **Export**: Export tree structure to CSV/JSON
4. **Print View**: Optimized print layout

## Testing Checklist

- [x] ✅ Click species row to toggle
- [x] ✅ Chevron icon changes based on state
- [x] ✅ Expand All button works
- [x] ✅ Collapse All button works
- [x] ✅ All species expanded by default on load
- [x] ✅ Breeds only show when species is expanded
- [x] ✅ Hover effects work correctly
- [x] ✅ Tree branch indicators display properly
- [x] ✅ Multiple species can be expanded simultaneously
- [ ] ⏳ Apply RLS policies and test with real data

## Related Files

- **Component**: `app/pets/page.tsx`
- **Hook**: `lib/hooks/use-species-breeds.ts`
- **SQL**: `SPECIES_BREEDS_RLS_POLICIES.sql`
- **Docs**: `SPECIES_BREEDS_INTEGRATION.md`

---

**Status**: ✅ Feature complete and ready for testing!
**Next Step**: Apply RLS policies to enable data access
