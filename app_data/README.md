# App Data Management

This directory contains modules and components related to managing the application's core data. This includes functionalities for:

-   **Exporting Data**: Creating backups of user-generated content and application state.
-   **Importing Data**: Restoring data from backup files.
-   **Clearing Data**: Removing all application data from the user's browser storage.

The primary component here is `DataManagementSubMenu.tsx`, which provides the user interface for these operations.

Additionally, this folder contains `crudHooks.ts`, a utility file providing React hooks to simplify CRUD (Create, Read, Update, Delete) operations with the application's IndexedDB storage. These hooks help manage data fetching, loading states, and errors within components.
