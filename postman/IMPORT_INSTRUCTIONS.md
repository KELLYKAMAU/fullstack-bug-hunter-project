# How to Import Postman Collection into Postman

## Step-by-Step Instructions

### Method 1: Import via File

1. **Open Postman Application**
   - Launch Postman on your computer

2. **Click Import Button**
   - Click the **Import** button in the top-left corner of Postman
   - Or use shortcut: `Ctrl+O` (Windows/Linux) or `Cmd+O` (Mac)

3. **Select File**
   - Click the **File** tab
   - Click **Upload Files** or drag and drop
   - Navigate to: `postman/Bug_Tracker_Collection.json`
   - Select the file and click **Import**

4. **Collection Added**
   - You should see "Bug Tracker API" collection in your workspace
   - The collection will appear in the left sidebar under Collections

### Method 2: Import via Link (if uploaded)

1. Click **Import** button
2. Select **Link** tab
3. Paste the collection URL (if you upload it to a repository)

### Method 3: Copy JSON Content

1. Open `Bug_Tracker_Collection.json` in a text editor
2. Copy all the JSON content
3. In Postman, click **Import**
4. Select **Raw text** tab
5. Paste the JSON content
6. Click **Import**

## Verify Import

After importing, you should see:
- ✅ Collection named "Bug Tracker API"
- ✅ 5 folders: Authentication, Users, Projects, Bugs, Comments
- ✅ Multiple requests in each folder
- ✅ Collection variables set (baseUrl, authToken, etc.)

## Setting Up Your Environment

1. **Check Base URL**
   - The collection uses `http://localhost:8081` by default
   - If your server runs on a different port, update the `baseUrl` variable:
     - Click on the collection name
     - Go to **Variables** tab
     - Update `baseUrl` value

2. **Start Your Backend Server**
   ```bash
   pnpm run dev
   ```

3. **Run Tests**
   - Start with "Login User" or "Register User"
   - Token will be automatically saved after login
   - All subsequent requests will use the saved token

## Quick Start Workflow

1. **Import Collection** (follow steps above)
2. **Register a User**: Run "Register User" request
3. **Login**: Run "Login User" request (token auto-saved)
4. **Test Endpoints**: Run any other request - they'll use the saved token automatically

## Troubleshooting

- **Collection not showing**: Refresh Postman or check if import completed
- **Variables not working**: Ensure collection-level variables are set correctly
- **401 Errors**: Run "Login User" first to get a token
- **Connection errors**: Verify backend is running on the correct port

