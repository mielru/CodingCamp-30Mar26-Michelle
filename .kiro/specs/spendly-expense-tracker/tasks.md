# Implementation Plan: Spendly Expense Tracker

## Overview

This plan implements a client-side expense tracking application using vanilla JavaScript, HTML, and CSS. The implementation follows a component-based architecture with LocalStorage persistence, Chart.js visualization, and responsive design. Tasks are organized to build incrementally from core data structures through UI components to final integration.

## Tasks

- [x] 1. Set up project structure and core files
  - Create index.html with semantic HTML structure and meta tags
  - Create css/style.css with CSS custom properties for theming
  - Create js/app.js with module structure
  - Include Chart.js CDN link in HTML
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ] 2. Implement data layer and storage
  - [x] 2.1 Create TransactionStore class with LocalStorage integration
    - Implement constructor with _load() initialization
    - Implement addTransaction() with id generation
    - Implement getAllTransactions() retrieval
    - Implement getTransactionsByMonth() filtering
    - Implement deleteTransaction() removal
    - Implement clearAll() for reset functionality
    - Implement _persist() for LocalStorage writes
    - Implement _load() for LocalStorage reads with error handling
    - Implement _generateId() for unique id creation
    - _Requirements: 1.5, 1.6, 2.1, 2.2, 2.3, 12.1, 12.2, 12.4, 12.5_

  - [ ]* 2.2 Write property test for Transaction ID Uniqueness
    - **Property 1: Transaction ID Uniqueness**
    - **Validates: Requirements 1.5, 12.1, 12.2**

  - [ ]* 2.3 Write property test for Transaction Storage Round-Trip
    - **Property 2: Transaction Storage Round-Trip**
    - **Validates: Requirements 1.6, 2.1, 2.2, 2.3, 2.4**

  - [ ]* 2.4 Write property test for Deletion Removes from Storage
    - **Property 5: Deletion Removes from Storage**
    - **Validates: Requirements 4.2, 4.3**

  - [ ]* 2.5 Write unit tests for TransactionStore edge cases
    - Test empty store initialization
    - Test corrupted LocalStorage data handling
    - Test LocalStorage quota exceeded scenario
    - _Requirements: 12.4_

- [ ] 3. Implement validation service
  - [x] 3.1 Create validation functions for transaction inputs
    - Implement validateName() to reject empty/whitespace strings
    - Implement validateAmount() to reject non-numeric, zero, or negative values
    - Implement validateCategory() to check against predefined list
    - Implement validateDate() to verify valid ISO 8601 format
    - Implement validateTransaction() to validate complete transaction object
    - Return error messages array for failed validations
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 12.5, 13.4_

  - [ ]* 3.2 Write property test for Name Validation Rejects Empty Input
    - **Property 12: Name Validation Rejects Empty Input**
    - **Validates: Requirements 9.1**

  - [ ]* 3.3 Write property test for Amount Validation Rejects Invalid Input
    - **Property 13: Amount Validation Rejects Invalid Input**
    - **Validates: Requirements 9.2, 9.3**

  - [ ]* 3.4 Write property test for Valid Inputs Pass Validation
    - **Property 14: Valid Inputs Pass Validation**
    - **Validates: Requirements 9.5**

  - [ ]* 3.5 Write property test for Structure Validation
    - **Property 16: Structure Validation**
    - **Validates: Requirements 12.5**

  - [ ]* 3.6 Write property test for Validation Errors Provide Messages
    - **Property 17: Validation Errors Provide Messages**
    - **Validates: Requirements 13.4**

- [ ] 4. Implement TransactionForm component
  - [x] 4.1 Create TransactionForm class with form rendering and event handling
    - Implement constructor with container element and callback
    - Implement render() to generate form HTML with inputs for name, amount, category, date
    - Implement getFormData() to extract form values
    - Implement validate() using validation service
    - Implement showErrors() to display validation messages
    - Implement clearErrors() to remove error displays
    - Implement reset() to clear form inputs
    - Implement _handleSubmit() with validation and callback invocation
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 9.1, 9.2, 9.3, 9.4, 9.5, 13.4_

  - [ ]* 4.2 Write unit tests for TransactionForm
    - Test form rendering with all required fields
    - Test validation error display
    - Test form reset functionality
    - Test submit prevention on invalid input
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 13.4_

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement calculation and formatting utilities
  - [x] 6.1 Create utility functions for calculations and formatting
    - Implement calculateTotal() to sum transaction amounts
    - Implement formatCurrency() with thousands separators and two decimal places
    - Implement filterByMonth() to extract transactions for specific month/year
    - Implement aggregateByCategory() to group and sum by category
    - Implement calculateCategoryPercentages() for chart data
    - _Requirements: 5.1, 5.2, 5.4, 6.1, 6.2_

  - [ ]* 6.2 Write property test for Monthly Total Calculation
    - **Property 6: Monthly Total Calculation**
    - **Validates: Requirements 5.1**

  - [ ]* 6.3 Write property test for Monthly Filtering Accuracy
    - **Property 7: Monthly Filtering Accuracy**
    - **Validates: Requirements 5.4**

  - [ ]* 6.4 Write property test for Currency Formatting
    - **Property 8: Currency Formatting**
    - **Validates: Requirements 5.2**

  - [ ]* 6.5 Write property test for Category Aggregation Accuracy
    - **Property 9: Category Aggregation Accuracy**
    - **Validates: Requirements 6.1, 6.2**

  - [ ]* 6.6 Write property test for Total Calculation Integrity
    - **Property 15: Total Calculation Integrity**
    - **Validates: Requirements 12.3**

  - [ ]* 6.7 Write unit tests for calculation utilities
    - Test calculateTotal() with empty array
    - Test formatCurrency() with specific amounts
    - Test filterByMonth() on month boundaries
    - _Requirements: 5.1, 5.2, 5.4_

- [ ] 7. Implement TotalCard component
  - [x] 7.1 Create TotalCard class for monthly spending display
    - Implement constructor with container element
    - Implement render() to calculate and display current month total
    - Implement _calculateTotal() using utility function
    - Implement _formatCurrency() using utility function
    - Implement _filterCurrentMonth() to get current month transactions
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 7.2 Write unit tests for TotalCard
    - Test rendering with known transaction set
    - Test empty state display
    - Test current month filtering
    - _Requirements: 5.1, 5.2, 5.4_

- [ ] 8. Implement TransactionList component
  - [x] 8.1 Create TransactionList class with sorting and deletion
    - Implement constructor with container element and delete callback
    - Implement render() to display all transactions with category badges
    - Implement sortBy() for date, amount, and category sorting
    - Implement _handleDelete() to trigger deletion callback
    - Implement _renderEmptyState() for no transactions scenario
    - Implement _formatTransaction() to create transaction HTML with delete button
    - Apply category colors to badges
    - _Requirements: 3.1, 3.2, 3.4, 3.5, 4.1, 11.4_

  - [ ]* 8.2 Write property test for Transaction Display Completeness
    - **Property 3: Transaction Display Completeness**
    - **Validates: Requirements 3.1**

  - [ ]* 8.3 Write property test for Sorting Preserves Transaction Set
    - **Property 4: Sorting Preserves Transaction Set**
    - **Validates: Requirements 3.4**

  - [ ]* 8.4 Write unit tests for TransactionList
    - Test rendering with specific transactions
    - Test empty state display
    - Test sorting by each field
    - Test delete button functionality
    - _Requirements: 3.1, 3.2, 3.4, 3.5, 4.1_

- [ ] 9. Implement ChartVisualizer component
  - [x] 9.1 Create ChartVisualizer class with Chart.js integration
    - Implement constructor with canvas element
    - Implement render() to create/update pie chart with transaction data
    - Implement _aggregateByCategory() using utility function
    - Implement destroy() to clean up chart instance
    - Implement _renderEmptyState() for no data scenario
    - Configure Chart.js with category colors and percentages
    - Add error handling for Chart.js initialization failures
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 11.3_

  - [ ]* 9.2 Write property test for Chart Includes All Active Categories
    - **Property 10: Chart Includes All Active Categories**
    - **Validates: Requirements 11.3**

  - [ ]* 9.3 Write unit tests for ChartVisualizer
    - Test chart rendering with known data
    - Test empty state handling
    - Test Chart.js error handling
    - Test chart update on data change
    - _Requirements: 6.3, 6.4, 6.5_

- [ ] 10. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Implement ThemeManager component
  - [x] 11.1 Create ThemeManager class for light/dark mode
    - Implement constructor
    - Implement init() to load saved theme or detect system preference
    - Implement toggle() to switch between light and dark themes
    - Implement applyTheme() to update CSS custom properties
    - Implement getCurrentTheme() to return active theme
    - Implement _persist() to save theme to LocalStorage
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [ ]* 11.2 Write property test for Theme Persistence Round-Trip
    - **Property 11: Theme Persistence Round-Trip**
    - **Validates: Requirements 8.4, 8.5**

  - [ ]* 11.3 Write unit tests for ThemeManager
    - Test theme initialization from LocalStorage
    - Test theme toggle functionality
    - Test system preference detection
    - _Requirements: 8.1, 8.4, 8.5_

- [ ] 12. Implement responsive layout styles
  - [x] 12.1 Create CSS for desktop and mobile layouts
    - Define CSS custom properties for colors (light and dark themes)
    - Implement mobile-first base styles (single-column layout)
    - Implement desktop styles with media query @media (min-width: 768px)
    - Create multi-column grid layout for desktop
    - Style form inputs, buttons, cards, and transaction list
    - Apply category badge colors for both themes
    - Add transitions for theme switching
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 8.2, 8.3, 8.6, 11.1, 11.2, 11.4_

  - [ ]* 12.2 Write unit tests for responsive behavior
    - Test layout switching at 768px breakpoint
    - Test theme color application
    - _Requirements: 7.1, 7.2, 7.5_

- [ ] 13. Implement main App controller
  - [x] 13.1 Create App class to coordinate all components
    - Implement constructor to initialize all component instances
    - Implement init() to load data and render initial UI
    - Implement handleAddTransaction() to create transaction and refresh UI
    - Implement handleDeleteTransaction() to remove transaction and refresh UI
    - Implement refreshUI() to update all display components
    - Implement _handleResize() for responsive layout adjustments
    - Wire up all component callbacks
    - Add visual confirmation for user actions
    - _Requirements: 1.5, 1.6, 1.7, 4.2, 4.3, 4.4, 5.3, 6.4, 7.5, 13.1, 13.2, 13.3, 13.5_

  - [ ]* 13.2 Write integration tests for App controller
    - Test complete transaction creation flow
    - Test complete transaction deletion flow
    - Test UI refresh on data changes
    - Test component coordination
    - _Requirements: 1.7, 4.4, 13.5_

- [ ] 14. Implement HTML structure
  - [x] 14.1 Complete index.html with all component containers
    - Add header with app title and theme toggle button
    - Add main section with form container
    - Add section for total card display
    - Add section for transaction list
    - Add section with canvas element for chart
    - Include Chart.js CDN script tag
    - Include app.js script tag
    - Add semantic HTML5 elements and ARIA attributes
    - _Requirements: 10.1, 10.4, 10.5_

- [ ] 15. Wire all components together and test end-to-end
  - [x] 15.1 Initialize app and verify all functionality
    - Instantiate App controller in app.js
    - Call app.init() on DOMContentLoaded
    - Test transaction creation flow end-to-end
    - Test transaction deletion flow end-to-end
    - Test theme switching across all components
    - Test responsive layout on different viewport sizes
    - Test LocalStorage persistence across page reloads
    - Verify all validation rules work correctly
    - Verify chart updates with transaction changes
    - Verify monthly total updates correctly
    - _Requirements: 1.7, 2.3, 4.4, 5.3, 6.4, 7.5, 8.3, 13.1, 13.2, 13.3, 13.5_

  - [ ]* 15.2 Write end-to-end integration tests
    - Test complete user workflow from form submission to display
    - Test data persistence across simulated page reloads
    - Test error handling for all error scenarios
    - _Requirements: 2.3, 12.4, 13.5_

- [ ] 16. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property tests validate universal correctness properties with 100+ iterations
- Unit tests validate specific examples, edge cases, and error conditions
- The implementation uses vanilla JavaScript with no frameworks except Chart.js
- All data persists to browser LocalStorage with no backend required
- The app is fully responsive with mobile-first design
