# File Locations - All Created Files

## 📍 Where Your Files Are Located

All files have been created in your repository at: `C:\Users\kamau\Bug_Tracking_Sys\`

### ✅ Postman Collection Files
**Location:** `postman/` folder (root directory)

1. **`postman/Bug_Tracker_Collection.json`**
   - Complete Postman collection with all API endpoints
   - Import this into Postman

2. **`postman/README.md`**
   - Documentation for the Postman collection

3. **`postman/IMPORT_INSTRUCTIONS.md`**
   - Step-by-step guide to import into Postman

### ✅ ERD Documentation Files
**Location:** `docs/` folder (root directory)

1. **`docs/ERD.md`**
   - Mermaid diagram format (interactive)
   - View in GitHub or any Markdown viewer with Mermaid support

2. **`docs/ERD_Diagram.txt`**
   - ASCII text diagram
   - View in any text editor

3. **`docs/SETUP_GUIDE.md`**
   - Complete setup guide for all resources

### ✅ QA Test Scripts
**Location:** `qa/` folder (root directory)

1. **`qa/qa-test-scripts.js`**
   - Automated QA test scripts
   - Run with: `node qa/qa-test-scripts.js` or `pnpm run test:qa`

2. **`qa/README.md`**
   - Documentation for QA scripts

## 🔍 How to Verify Files Exist

### In Windows File Explorer:
1. Navigate to: `C:\Users\kamau\Bug_Tracking_Sys\`
2. You should see folders:
   - `postman/`
   - `docs/`
   - `qa/`

### In VS Code or Your IDE:
1. The files should appear in the file explorer sidebar
2. If not visible, click the refresh button or press `F5`
3. Check if folders are collapsed - expand them

### Using Terminal:
```powershell
# List all files
dir postman
dir docs
dir qa

# Or use tree view
tree postman docs qa /F
```

### Check Git Status:
```bash
git status
```
All new files should show as untracked files.

## 📂 Complete File Structure

```
Bug_Tracking_Sys/
├── postman/
│   ├── Bug_Tracker_Collection.json    ← Import this to Postman
│   ├── README.md
│   └── IMPORT_INSTRUCTIONS.md
│
├── docs/
│   ├── ERD.md                          ← ERD diagram (Mermaid)
│   ├── ERD_Diagram.txt                 ← ERD diagram (ASCII)
│   └── SETUP_GUIDE.md
│
├── qa/
│   ├── qa-test-scripts.js              ← Run with: pnpm run test:qa
│   └── README.md
│
└── (all your other existing files...)
```

## 🚀 Quick Actions

### To See Files in Git:
```bash
git status
git add postman/ docs/ qa/
git status  # Should show files as staged
```

### To Import Postman Collection:
1. Open Postman app
2. Click **Import** button
3. Select: `postman/Bug_Tracker_Collection.json`

### To View ERD:
- Open: `docs/ERD.md` in VS Code or GitHub
- Or view: `docs/ERD_Diagram.txt` in any text editor

### To Run QA Tests:
```bash
pnpm run test:qa
```

## ⚠️ If Files Don't Appear

1. **Refresh your IDE/File Explorer** - Press F5 or click refresh
2. **Check if folders are hidden** - Make sure "Show hidden files" is enabled
3. **Verify you're in the right directory**:
   ```powershell
   pwd  # Should show: C:\Users\kamau\Bug_Tracking_Sys
   ```
4. **Check Git ignore** - Make sure `.gitignore` isn't excluding these folders

