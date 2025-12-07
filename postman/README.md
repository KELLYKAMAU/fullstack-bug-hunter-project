# Postman Collection - Bug Tracker API

## How to Import into Postman

1. Open Postman application
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose `Bug_Tracker_Collection.json` file
5. The collection will be imported as "Bug Tracker API"

## Collection Structure

The collection is organized into the following folders:

### 1. Authentication
- **Register User**: Creates a new user account
- **Login User**: Authenticates and saves token automatically

### 2. Users
- **Get All Users**: Retrieves list of all users
- **Get User By ID**: Retrieves specific user details
- **Update User**: Updates user information

### 3. Projects
- **Get All Projects**: Lists all projects
- **Get Project By ID**: Retrieves specific project
- **Create Project**: Creates new project (requires admin auth)
- **Update Project**: Updates project details (requires admin/developer auth)

### 4. Bugs
- **Get All Bugs**: Lists all bugs in the system
- **Get Bugs By Project**: Lists bugs for a specific project
- **Get Bug By ID**: Retrieves specific bug details
- **Create Bug**: Creates a new bug report
- **Update Bug**: Updates bug status/severity
- **Delete Bug**: Deletes a bug

### 5. Comments
- **Get All Comments**: Lists all comments
- **Get Comments By Bug ID**: Lists comments for a specific bug
- **Create Comment**: Adds a comment to a bug
- **Update Comment**: Updates comment content
- **Delete Comment**: Removes a comment

## Environment Variables

The collection uses the following variables (set automatically or manually):

- `baseUrl`: API base URL (default: `http://localhost:8081`)
- `authToken`: JWT token (auto-saved after login)
- `userId`: Current user ID (auto-saved after login)
- `projectId`: Current project ID (auto-saved from responses)
- `bugId`: Current bug ID (auto-saved from responses)
- `commentId`: Current comment ID (auto-saved from responses)

## Automated Tests

Each request includes automated tests that:
- Verify response status codes
- Validate response structure
- Check required fields
- Save dynamic values for subsequent requests

## Usage Flow

1. **Start**: Run "Register User" to create a test account
2. **Authenticate**: Run "Login User" - token is automatically saved
3. **Explore**: Run any other endpoint - authentication is handled automatically
4. **Create Data**: 
   - Create a project (if admin)
   - Create bugs for that project
   - Add comments to bugs

## Tips

- The collection is configured with Bearer token authentication at the collection level
- After logging in, the token is automatically saved and used for all subsequent requests
- All tests run automatically after each request
- Check the Test Results tab to see test outcomes

## Troubleshooting

- **401 Unauthorized**: Make sure you've run "Login User" first
- **404 Not Found**: Verify the baseUrl is correct (http://localhost:8081)
- **Variable Not Set**: Some requests depend on IDs from previous requests - run them in order

