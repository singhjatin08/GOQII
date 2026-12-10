# Task 3 — Database Design & Query Optimization

## Database Design

The database design is based on the Laravel models, migrations, and controller queries developed in Task 2, along with the existing task fields from Task 1. The database used for testing is MariaDB 10.11.19.

The application stores user roles directly in the `users` table using the `role` column. It supports two roles: `user` and `admin`. A separate roles table is not required because the application currently has only two fixed roles. This keeps the database structure simple. If role permissions or additional role information are needed in the future, a separate roles table can be introduced.

The main relationship in the database is between users and tasks. One user can create multiple tasks, while each task belongs to a single user. The `tasks.user_id` column references `users.id`. When a user is deleted, their associated tasks are also deleted.

The complete database structure is provided in `schema.sql`. It includes the original `priority` and `due_date` fields from Task 1, along with the user relationship and task status values required in Task 2.

### Relationship Structure

```text
users (1) ────────────< tasks (many)

tasks.user_id references users.id

Deleting a user also deletes their tasks.

users.role = user or admin
```

### Source Files

The database design is based on the following Task 2 files:

- `TaskController.php`
- `Admin/UserController.php`
- `Task.php`
- `User.php`
- `2026_12_10_000001_add_role_to_users_table.php`
- `2026_12_10_000002_create_or_update_tasks_table.php`

## Queries Used in the Application

### 1. Displaying Tasks for the Logged-in User

The `TaskController::index` method retrieves tasks belonging to the currently logged-in user. If a valid status filter is provided, the query also filters tasks by status. The results are displayed with the newest tasks first.

```sql
SELECT *
FROM tasks
WHERE user_id = ?
  AND status = ?
ORDER BY id DESC;
```

If the user does not select a status filter, the status condition is not included.

The application also uses Eloquent eager loading to retrieve the owner information separately:

```sql
SELECT id, name, email
FROM users
WHERE id IN (...);
```

This avoids running an additional owner query for every individual task.

### 2. Admin Task List

Administrators can view all tasks along with their associated owner information. The application uses Eloquent's `with()` method to load the owners efficiently.

The queries generated are:

```sql
SELECT *
FROM tasks
ORDER BY id DESC;
```

```sql
SELECT id, name, email
FROM users
WHERE id IN (?, ...);
```

Administrators can also filter tasks by a particular user by adding a `user_id` condition to the task query.

Using eager loading helps avoid the N+1 query problem and keeps the task and user information organized.

### 3. Admin User List with Task Counts

The `Admin\UserController::index` method uses Laravel's `withCount('tasks')` method to display the number of tasks assigned to each user.

The equivalent SQL query is:

```sql
SELECT users.*,
       (
           SELECT COUNT(*)
           FROM tasks
           WHERE tasks.user_id = users.id
       ) AS tasks_count
FROM users
ORDER BY users.id ASC;
```

This allows the application to display each user's task count without manually running a separate count query for every user.

## Indexing Strategy

Indexes are used to improve query performance, especially when the number of users and tasks increases.

The following indexes are included in the database design:

- **Unique index on `users.email`:** Each user must have a unique email address. This also makes login lookups faster because the application searches for users using their email addresses.

- **Composite index on `tasks (user_id, status, id)`:** This index helps retrieve a user's tasks by filtering on both `user_id` and `status`, while also supporting the newest-first ordering by task ID. It can also be used for queries that search only by `user_id`.

- **Index on `tasks (status, id)`:** This supports administrator queries that filter tasks by status and display them in descending ID order.

- **Index on `tasks (created_at)`:** This supports the original Task 1 query that displays all tasks in descending creation-date order.

A separate index on `tasks.user_id` is not necessary in the canonical schema because the composite index already starts with that column.

No index is added to `users.role` because the application checks user roles in PHP rather than frequently searching the database using the role column.

The foreign key between `tasks.user_id` and `users.id` also maintains data consistency by preventing tasks from referencing users who do not exist.

Indexes improve data retrieval, but they also require storage and can add overhead when records are inserted or updated. Therefore, only indexes that support the application's actual queries have been included.

## EXPLAIN Results and Query Optimization

The queries were tested using MariaDB 10.11.19. At the time of testing, the `task_manager` database contained only one task and two users.

The following table shows the EXPLAIN results obtained from the existing database:

| Statement | select_type | table | type | possible_keys | key | key_len | ref | rows | Extra |
|---|---|---|---|---|---|---:|---|---:|---|
| User tasks filtered by user_id and status | SIMPLE | tasks | ref | idx_user_id, idx_status | idx_user_id | 4 | const | 1 | Using where |
| Admin task list ordered by ID | SIMPLE | tasks | index | NULL | PRIMARY | 4 | NULL | 1 | — |
| Eager-loaded owner lookup by ID | SIMPLE | users | const | PRIMARY | PRIMARY | 8 | const | 1 | — |
| User task count outer query | PRIMARY | users | index | NULL | PRIMARY | 8 | NULL | 2 | — |
| User task count subquery | DEPENDENT SUBQUERY | tasks | ref | idx_user_id | idx_user_id | 4 | task_manager.u.id | 1 | Using where; Using index |

### Analysis of the Results

The user task query currently uses the `idx_user_id` index to find tasks belonging to a particular user. The status condition is then checked separately. The composite index `(user_id, status, id)` in the proposed schema is intended to improve this query by supporting both filtering conditions and the requested ordering.

The admin task list uses the primary key index to retrieve tasks in ID order. This is suitable for the current query because the results are ordered by the task ID.

The eager-loaded owner query uses the primary key of the users table to retrieve user information efficiently.

The task count query also uses the `idx_user_id` index. Since the query only needs to count matching task records, MariaDB can use the index without retrieving all task columns.

Overall, the existing Laravel queries are already structured reasonably well. Eager loading avoids unnecessary repeated queries, and `withCount()` handles task counting directly in the database. Therefore, no major changes to the query logic were necessary.

The proposed indexes are intended to support better query performance as the database grows. Since the test database currently contains very few records, the EXPLAIN results should not be treated as proof of a measurable performance improvement.

## Existing Database Compatibility

During testing, a difference was found between the existing Task 1 database structure and the Laravel migrations used in Task 2.

The existing `tasks` table has the following characteristics:

- Task and owner IDs use `INT UNSIGNED`.
- The `user_id` column does not have a foreign key referencing the users table.
- The status column uses `ENUM('todo', 'in-progress', 'done')`.

However, Task 2 uses `BIGINT UNSIGNED` IDs and the status value `in_progress`.

The fresh-install Laravel migration does not automatically convert an existing `user_id` column or update the legacy status values. Because of this, the existing database cannot safely be treated as identical to the new schema.

Before applying the canonical `schema.sql`, these differences need to be handled through a reviewed data migration. This should include checking the existing IDs, updating the column types, converting legacy status values such as `in-progress` to `in_progress`, and adding the required foreign key.

This ensures that the existing Task 1 data remains intact and that the database works correctly with the Task 2 Laravel application.