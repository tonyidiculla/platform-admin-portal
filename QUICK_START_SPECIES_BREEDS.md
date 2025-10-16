# Quick Start Guide - Species & Breeds Management 🚀

## 1️⃣ Apply Database Policies (REQUIRED FIRST)

### Open Supabase Dashboard
1. Go to your Supabase project
2. Click **SQL Editor** in left sidebar
3. Click **New query**
4. Copy entire contents of `SPECIES_BREEDS_RLS_POLICIES.sql`
5. Paste and click **Run**
6. Verify output shows all policies created (green checkmarks)

**This grants permissions for**:
- ✅ Reading species and breeds (already working)
- ✅ Creating new species and breeds (NEW)
- ✅ Editing species and breeds (NEW)
- ✅ Deleting species and breeds (NEW)

---

## 2️⃣ Test Creating a Species

### Steps:
1. Navigate to http://localhost:4000/pets
2. Click **"Species & Breeds"** tab
3. Click **"Create Species"** button (purple)
4. Fill in form:
   - **Common Name**: `Hamster`
   - **Scientific Name**: `Cricetus cricetus`
   - **Category**: Select `Mammal`
   - **Size Category**: Select `Small`
   - **Lifespan Min**: `2`
   - **Lifespan Max**: `4`
   - **Domestic**: `Yes`
   - **Description**: `Small rodent kept as a pet`
5. Click **"Create Species"**
6. Page should refresh and show new species in tree

### Expected Result:
```
🐹 Hamster (Cricetus cricetus)
   ├─ 0 breeds
```

---

## 3️⃣ Test Creating a Breed

### Steps:
1. Click **"Create Breed"** button (green)
2. Fill in form:
   - **Species**: Select `Dog` (or your new species)
   - **Breed Name**: `Test Breed`
   - **Origin Country**: `USA`
   - **Size Category**: Select `Medium`
   - **Energy Level**: Select `High`
   - **Temperament**: `friendly, energetic, playful`
   - **Good with Children**: `Yes`
   - **Good with Other Pets**: `Yes`
   - **Description**: `Test breed for demonstration`
3. Click **"Create Breed"**
4. Page should refresh and show new breed under selected species

### Expected Result:
```
🐕 Dog (Canis lupus familiaris)
   ├─ Test Breed
      Origin: USA | Size: Medium | Energy: High
```

---

## 4️⃣ Test Editing a Breed

### Steps:
1. Find any breed in the tree table
2. Locate the **Actions** column (rightmost)
3. Click the **pencil icon** (Edit)
4. Modal opens with breed data
5. Change any field (e.g., description)
6. Click **"Update Breed"**
7. Page refreshes with changes visible

### Expected Result:
Updated breed shows your changes in the tree

---

## 5️⃣ Tree Navigation

### Collapse/Expand Individual Species:
- **Click species row** → Toggles that species
- **Chevron icon** shows state (▼ = open, ▶ = closed)

### Bulk Operations:
- **"Expand All"** → Opens all species sections
- **"Collapse All"** → Closes all species sections

---

## Common Issues & Solutions

### ❌ Error: "permission denied"
**Solution**: RLS policies not applied. Go back to Step 1.

### ❌ Error: "column does not exist"
**Solution**: Already fixed in code. Make sure you have latest version.

### ❌ Species/breeds not showing
**Solutions**:
1. Hard refresh browser (Cmd+Shift+R or Ctrl+Shift+F5)
2. Check browser console for errors
3. Verify RLS policies applied

### ❌ Modal won't open
**Solution**: Check browser console. May need to restart dev server.

### ❌ Changes don't appear after save
**Solution**: 
1. Check for error messages
2. Verify database by running:
   ```sql
   SELECT * FROM master_data.species ORDER BY created_at DESC LIMIT 5;
   SELECT * FROM master_data.breeds ORDER BY created_at DESC LIMIT 5;
   ```

---

## Feature Overview

### What You Can Do Now:

#### View
- ✅ See all species and breeds in tree structure
- ✅ Expand/collapse sections
- ✅ View breed details (name, origin, size, temperament, energy)
- ✅ See status badges and icons

#### Create
- ✅ **Create Species** - Add new animal species
- ✅ **Create Breed** - Add new breeds to existing species

#### Edit
- ✅ **Edit Breed** - Modify breed information
- ✅ **Edit Species** - (Form ready, button needs to be added)

#### Future
- ⏳ Delete species/breeds (policies ready, UI pending)
- ⏳ Bulk operations
- ⏳ Image uploads
- ⏳ Import from CSV

---

## Quick Reference

### Buttons
| Button | Color | Location | Action |
|--------|-------|----------|--------|
| **Create Species** | Purple | Header right | Opens species form |
| **Create Breed** | Green | Header right | Opens breed form |
| **Expand All** | Outline | Header left | Opens all species |
| **Collapse All** | Outline | Header left | Closes all species |
| **Edit** (pencil) | Ghost | Breed row | Opens edit form |

### Form Fields

#### Species Form
- **Required**: Common Name, Scientific Name, Category
- **Optional**: Size, Lifespan, Description
- **Defaults**: Domestic = Yes, Active = Yes

#### Breed Form  
- **Required**: Species, Breed Name
- **Optional**: Origin, Size, Energy, Temperament, Description
- **Defaults**: Good with children/pets = Yes, Active = Yes

---

## Testing Checklist

Before considering complete:
- [ ] RLS policies applied in Supabase
- [ ] Can create a new species
- [ ] New species appears in tree
- [ ] Can create a new breed
- [ ] New breed appears under correct species
- [ ] Can edit an existing breed
- [ ] Changes persist after edit
- [ ] Expand/collapse works
- [ ] No console errors
- [ ] Data visible in Supabase tables

---

## Support

### Documentation Files
- `SPECIES_BREEDS_COMPLETE_SUMMARY.md` - Full implementation details
- `SPECIES_BREEDS_CRUD.md` - CRUD operations guide
- `COLLAPSIBLE_TREE_FEATURE.md` - Tree functionality
- `SPECIES_BREEDS_RLS_POLICIES.sql` - Database policies

### Key Files
- Component: `app/pets/page.tsx`
- Hook: `lib/hooks/use-species-breeds.ts`
- Database: `master_data.species`, `master_data.breeds`

---

**🎯 Start with Step 1 - Apply RLS policies!**

Then test Steps 2-4 to verify everything works.
