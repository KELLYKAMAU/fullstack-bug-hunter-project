# Entity Relationship Diagram (ERD)

## Bug Tracking System Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    Users ||--o{ Projects : creates
    Users ||--o{ Bugs : reports
    Users ||--o{ Bugs : assigned_to
    Users ||--o{ Comments : writes
    Users ||--o{ UserProject : member
    Projects ||--o{ Bugs : contains
    Projects ||--o{ UserProject : has
    Bugs ||--o{ Comments : has

    Users {
        int userid PK
        string first_name
        string last_name
        string email UK
        string role_user "admin|developer|tester"
        string password_hash
        bit is_active
        datetime created_at
        datetime updated_at
    }

    Projects {
        int projectid PK
        string title
        text description
        string status "active|on-hold|completed|archived"
        int created_by FK
        datetime created_at
        datetime updated_at
    }

    Bugs {
        int bugid PK
        int project_id FK
        int reported_by FK
        int assigned_to FK "nullable"
        string title
        text description
        string severity "low|medium|high|critical"
        string status "open|in_progress|resolved|closed"
        datetime created_at
        datetime updated_at
    }

    Comments {
        int commentid PK
        int bugid FK
        int userid FK
        text content
        datetime timestamp
    }

    UserProject {
        int id PK
        int projectid FK
        int userid FK
        string role_in_project "lead|developer|tester"
        datetime assigned_at
    }
```

## Relationships

### 1. Users → Projects (One-to-Many)
- **Relationship**: A user can create multiple projects
- **Foreign Key**: `Projects.created_by` → `Users.userid`
- **Cardinality**: One user can have many projects

### 2. Users → Bugs (One-to-Many)
- **Relationship**: A user can report multiple bugs
- **Foreign Key**: `Bugs.reported_by` → `Users.userid`
- **Cardinality**: One user can report many bugs

### 3. Users → Bugs (One-to-Many) - Assignment
- **Relationship**: A user can be assigned to multiple bugs
- **Foreign Key**: `Bugs.assigned_to` → `Users.userid`
- **Cardinality**: One user can be assigned to many bugs (nullable)

### 4. Users → Comments (One-to-Many)
- **Relationship**: A user can write multiple comments
- **Foreign Key**: `Comments.userid` → `Users.userid`
- **Cardinality**: One user can write many comments

### 5. Projects → Bugs (One-to-Many)
- **Relationship**: A project can have multiple bugs
- **Foreign Key**: `Bugs.project_id` → `Projects.projectid`
- **Cardinality**: One project can have many bugs

### 6. Bugs → Comments (One-to-Many)
- **Relationship**: A bug can have multiple comments
- **Foreign Key**: `Comments.bugid` → `Bugs.bugid`
- **Cardinality**: One bug can have many comments

### 7. Users ↔ Projects (Many-to-Many)
- **Relationship**: Users can be members of multiple projects
- **Junction Table**: `UserProject`
- **Foreign Keys**: 
  - `UserProject.projectid` → `Projects.projectid`
  - `UserProject.userid` → `Users.userid`
- **Cardinality**: Many users can belong to many projects

## Constraints

### Check Constraints
- **Users.role_user**: Must be one of: 'admin', 'developer', 'tester'
- **Projects.status**: Must be one of: 'active', 'on-hold', 'completed', 'archived'
- **Bugs.severity**: Must be one of: 'low', 'medium', 'high', 'critical'
- **Bugs.status**: Must be one of: 'open', 'in_progress', 'resolved', 'closed'
- **UserProject.role_in_project**: Must be one of: 'lead', 'developer', 'tester'

### Unique Constraints
- **Users.email**: Must be unique
- **UserProject(projectid, userid)**: Unique constraint - a user can only be assigned once per project

### Default Values
- **Users.role_user**: Defaults to 'developer'
- **Users.is_active**: Defaults to 1 (true)
- **Projects.status**: Defaults to 'active'
- **created_at/updated_at**: Auto-set to current timestamp

## Indexes (Recommended)

```sql
-- Primary Keys (automatically indexed)
PRIMARY KEY (userid)
PRIMARY KEY (projectid)
PRIMARY KEY (bugid)
PRIMARY KEY (commentid)
PRIMARY KEY (id) -- UserProject

-- Foreign Keys (should be indexed for performance)
CREATE INDEX IX_Bugs_ProjectId ON Bugs(project_id);
CREATE INDEX IX_Bugs_ReportedBy ON Bugs(reported_by);
CREATE INDEX IX_Bugs_AssignedTo ON Bugs(assigned_to);
CREATE INDEX IX_Bugs_Status ON Bugs(status);
CREATE INDEX IX_Comments_BugId ON Comments(bugid);
CREATE INDEX IX_Comments_UserId ON Comments(userid);
CREATE INDEX IX_UserProject_ProjectId ON UserProject(projectid);
CREATE INDEX IX_UserProject_UserId ON UserProject(userid);
```

## Data Flow Diagram

```
┌─────────┐
│  Users  │
└────┬────┘
     │
     ├──────────────┐
     │              │
     ▼              ▼
┌──────────┐   ┌──────────┐
│ Projects │   │   Bugs   │
└────┬─────┘   └────┬─────┘
     │              │
     │              ▼
     │         ┌──────────┐
     │         │ Comments │
     │         └──────────┘
     │
     ▼
┌──────────────┐
│ UserProject  │
└──────────────┘
```

## Notes

1. **Cascade Rules**: 
   - Deleting a project should cascade delete related bugs and comments (consider soft deletes)
   - Deleting a user should handle foreign key constraints carefully (consider soft deletes)

2. **Audit Trail**:
   - `created_at` and `updated_at` timestamps are maintained for most entities
   - `Users.is_active` flag allows soft deletes

3. **Normalization**:
   - Database is in 3NF (Third Normal Form)
   - No redundant data stored
   - Foreign keys maintain referential integrity

