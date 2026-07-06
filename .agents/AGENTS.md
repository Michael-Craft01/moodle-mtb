# Moodle Customization Rules

These rules must be followed by any AI agent working on this codebase to ensure the custom LMS is buildable, maintainable, and upgradeable.

## Rule 1: No Direct Core Modifications
*   **Do not** edit files in Moodle's core directories (e.g., `lib/`, `course/`, `admin/`, `user/`, `grade/`) to add custom features.
*   All custom business logic must be isolated inside custom plugins (e.g., `local/mycustomplugin/`, `mod/myactivity/`).

## Rule 2: Theme Rebranding
*   Any changes to UI layout, colors, logos, or styles must be implemented in a dedicated theme plugin (e.g., `theme/mycustomtheme/`) that inherits from `theme/boost`.
*   **Do not** edit `theme/boost` directly.

## Rule 3: Use Moodle Database API (DML/DDL)
*   **Never** write raw SQL queries or execute manual SQL schema migrations.
*   Use Moodle's `$DB` global object (DML) for all CRUD operations:
    *   Use `$DB->get_record()`, `$DB->insert_record()`, `$DB->update_record()`, etc.
*   Define database tables in XML format inside `db/install.xml` and run migrations via `db/upgrade.php`.

## Rule 4: Secure Data Handling
*   Clean all user inputs using Moodle's parameter cleaning functions:
    *   `required_param('id', PARAM_INT)`
    *   `optional_param('name', '', PARAM_TEXT)`
*   Always enforce capabilities and permissions before rendering data:
    *   `require_login()`
    *   `require_capability('moodle/site:config', $context)`
