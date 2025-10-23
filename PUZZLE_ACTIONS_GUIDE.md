# 🎬 Puzzle Actions - Quick Guide

## 🎯 **3 Simple Actions**

```
┌─────────────────────────────────────────────────┐
│  Puzzle Card                                    │
│  ┌──────────────────────────────────────────┐  │
│  │ ACE VENTURA: PET DETECTIVE      [live]   │  │
│  │ Solution: ACE VENTURA...                 │  │
│  │ 🎞️ Movie  ⚡ 100 pts  💡 3 hints         │  │
│  │                                           │  │
│  │                        [👁️] [✏️] [🗑️]    │  │
│  └──────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

---

## 1️⃣ **View Action** 👁️

### **Button**: Blue eye icon
### **Action**: Opens detail page
### **Route**: `/admin/puzzles/[id]`

### **What You See**:
```
┌─────────────────────────────────────────────────┐
│  Puzzle Details [live]    [Edit] [Back]         │
├─────────────────────────────────────────────────┤
│                                                  │
│  📋 Basic Information        ⚙️ Game Settings   │
│  • Title                     • Starting Points  │
│  • Solution                  • Hint Allowance   │
│  • Type / Difficulty         • Status           │
│                                                  │
│  💡 Hints (3)                📅 Publishing      │
│  • Hint 1: 5 pts             • Publish Date     │
│  • Hint 2: 10 pts            • Created          │
│  • Hint 3: 15 pts            • Last Updated     │
│                                                  │
│                              🔢 Puzzle ID: #2533│
└─────────────────────────────────────────────────┘
```

### **Features**:
- ✅ Read-only view
- ✅ All puzzle information
- ✅ Organized sections
- ✅ Quick edit button
- ✅ Back to list button

---

## 2️⃣ **Edit Action** ✏️

### **Button**: Green pencil icon
### **Action**: Opens edit form
### **Route**: `/admin/puzzles/[id]/edit`

### **What You See**:
```
┌─────────────────────────────────────────────────┐
│  Edit Puzzle                                    │
├─────────────────────────────────────────────────┤
│                                                  │
│  Title:        [ACE VENTURA: PET DETECTIVE]     │
│  Solution:     [ACE VENTURA: PET DETECTIVE]     │
│  Type:         [Movie ▼]                        │
│  Difficulty:   [Standard ▼]                     │
│  Points:       [100]                            │
│  Hint Allow:   [3]                              │
│  Status:       [live ▼]                         │
│  Publish:      [2025-10-23 00:00]              │
│                                                  │
│  Hints:                                         │
│  • Hint 1:     [Mark Margolis]     Cost: [5]   │
│  • Hint 2:     [Courteney Cox]     Cost: [10]  │
│  • Hint 3:     [Jim Carrey]        Cost: [15]  │
│                                                  │
│  [Cancel]  [Save Changes]                       │
└─────────────────────────────────────────────────┘
```

### **Features**:
- ✅ Edit all fields
- ✅ Update hints
- ✅ Change status
- ✅ Set publish date
- ✅ Save button

---

## 3️⃣ **Delete Action** 🗑️

### **Button**: Red trash icon
### **Action**: Opens confirmation modal
### **Modal**: Overlay with confirmation

### **What You See**:
```
        ┌───────────────────────────────┐
        │                               │
        │           ⚠️                  │
        │                               │
        │      Delete Puzzle?           │
        │                               │
        │  Are you sure you want to     │
        │  delete "ACE VENTURA: PET     │
        │  DETECTIVE"? This will        │
        │  permanently remove the       │
        │  puzzle and all its hints.    │
        │                               │
        │  [Cancel]  [Yes, Delete 🗑️]  │
        │                               │
        │  ⚠️ This action cannot be     │
        │     undone                    │
        └───────────────────────────────┘
```

### **Features**:
- ✅ Warning icon
- ✅ Shows puzzle title
- ✅ Clear message
- ✅ Two buttons
- ✅ Loading state
- ✅ Escape to cancel
- ✅ Click outside to cancel

---

## 🎨 **Color Guide**

| Action | Icon | Color | Meaning |
|--------|------|-------|---------|
| **View** | 👁️ | Blue | Information |
| **Edit** | ✏️ | Green | Modification |
| **Delete** | 🗑️ | Red | Danger |

---

## 🔄 **Complete Workflow**

### **Scenario 1: Review a Puzzle**
```
1. Click 👁️ View
2. Read all details
3. Click "Back to List"
```

### **Scenario 2: Update a Puzzle**
```
1. Click 👁️ View (optional)
2. Click ✏️ Edit
3. Modify fields
4. Click "Save Changes"
```

### **Scenario 3: Remove a Puzzle**
```
1. Click 🗑️ Delete
2. Read confirmation
3. Click "Yes, Delete"
4. Puzzle removed
```

---

## ⌨️ **Keyboard Shortcuts**

| Key | Action |
|-----|--------|
| `Tab` | Navigate buttons |
| `Enter` | Activate button |
| `Esc` | Close delete modal |
| `Click outside` | Close modal |

---

## 🎯 **Quick Tips**

### **View Page**:
- 💡 Use to quickly check puzzle details
- 💡 No risk of accidental changes
- 💡 Fast "Edit" button if changes needed

### **Edit Page**:
- 💡 All fields in one place
- 💡 Hints editable inline
- 💡 Status dropdown for workflow

### **Delete Modal**:
- 💡 Two-step confirmation prevents accidents
- 💡 Shows what will be deleted
- 💡 Multiple ways to cancel
- 💡 Loading state prevents double-delete

---

## 📊 **What Gets Deleted**

When you delete a puzzle:
```
Puzzle #2533
    ├── puzzle_hints (3 hints) ❌ Auto-deleted
    ├── game_sessions (any plays) ❌ Auto-deleted
    └── puzzle record ❌ Deleted
```

**Database handles cleanup automatically!** ✅

---

## ✅ **Action Checklist**

### **Before Deleting**:
- [ ] Checked if puzzle is needed
- [ ] Verified it's not currently live
- [ ] Confirmed puzzle ID
- [ ] Ready to confirm

### **After Deleting**:
- [x] Puzzle removed from list
- [x] Hints automatically deleted
- [x] Game sessions cleaned up
- [x] No orphaned data

---

## 🎉 **Summary**

| Action | Icon | Page | Confirmation |
|--------|------|------|--------------|
| **View** | 👁️ | Separate | None |
| **Edit** | ✏️ | Separate | Save button |
| **Delete** | 🗑️ | Modal | Yes/No |

**Simple, clear, and safe!** 🚀✨

