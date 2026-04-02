# Design Document: Spendly Expense Tracker

## Overview

Spendly is a client-side single-page application (SPA) for personal expense tracking. The application follows a component-based architecture using vanilla JavaScript with a clear separation between data management, business logic, and presentation layers.

The system operates entirely in the browser with no backend dependencies. All data persistence uses the browser's LocalStorage API, making the application instantly available offline and requiring no server infrastructure.

Key design principles:
- **Simplicity**: Vanilla JavaScript with no framework overhead
- **Modularity**: Clear component boundaries with single responsibilities
- **Persistence**: Automatic LocalStorage synchronization
- **Responsiveness**: Mobile-first design with desktop enhancements
- **Accessibility**: Semantic HTML and ARIA attributes where needed

## Architecture

The application follows a layered architecture with unidirectional data flow:

```mermaid
graph TD
    A[User Interface Layer] --> B[Application Controller]
    B --> C[Data Store Layer]
    C --> D[LocalStorage API]
    B --> E[Chart.js Library]
    
    subgraph "UI Components"
        A1[Transaction Form]
        A2[Transaction List]
        A3[Total Card]
        A4[Chart Visualizer]
        A5[Theme Toggle]
    end
    
    subgraph "Business Logic"
        B1[Transaction Manager]
        B2[Validation Service]
        B3[Theme Manager]
        B4[Date Utilities]
    end
    
    subgraph "Data Layer"
        C1[Transaction Store]
        C2[Storage Service]
    end
```

### Architectural Layers

**1. User Interface Layer**
- Renders components and handles user interactions
- Delegates business logic to the Application Controller
- Updates in response to state changes
- No direct access to data storage

**2. Application Controller**
- Coordinates between UI components and data layer
- Implements business logic (calculations, filtering, validation)
- Manages application state
- Triggers UI updates when data changes

**3. Data Store Layer**
- Abstracts LocalStorage operations
- Provides CRUD operations for transactions
- Handles serialization/deserialization
- Manages data integrity and validation

### Data Flow

1. User interacts with UI component
2. UI component calls Application Controller method
3. Controller validates input and updates Data Store
4. Data Store persists to LocalStorage
5. Controller notifies all affected UI components
6. UI components re-render with updated data

## Components and Interfaces

### Core Components

#### 1. TransactionStore

**Responsibility**: Manage transaction persistence and retrieval

**Interface**:
```javascript
class TransactionStore {
  // Initialize store and load from LocalStorage
  constructor()
  
  // Create a new transaction
  // Returns: Transaction object with generated id
  addTransaction(name, amount, category, date)
  
  // Retrieve all transactions
  // Returns: Array of Transaction objects
  getAllTransactions()
  
  // Retrieve transactions for a specific month/year
  // Returns: Array of Transaction objects
  getTransactionsByMonth(month, year)
  
  // Remove a transaction by id
  // Returns: boolean indicating success
  deleteTransaction(id)
  
  // Clear all transactions (for testing/reset)
  clearAll()
  
  // Private: Save current state to LocalStorage
  _persist()
  
  // Private: Load state from LocalStorage
  _load()
  
  // Private: Generate unique transaction id
  _generateId()
}
```

#### 2. TransactionForm

**Responsibility**: Handle transaction input and validation

**Interface**:
```javascript
class TransactionForm {
  constructor(containerElement, onSubmitCallback)
  
  // Render the form HTML
  render()
  
  // Validate all form inputs
  // Returns: { valid: boolean, errors: string[] }
  validate()
  
  // Get form values
  // Returns: { name, amount, category, date }
  getFormData()
  
  // Clear form inputs
  reset()
  
  // Display validation errors
  showErrors(errors)
  
  // Clear validation errors
  clearErrors()
  
  // Handle form submission
  _handleSubmit(event)
}
```

#### 3. TransactionList

**Responsibility**: Display transactions with sorting and deletion

**Interface**:
```javascript
class TransactionList {
  constructor(containerElement, onDeleteCallback)
  
  // Render transaction list
  render(transactions)
  
  // Sort transactions by field
  // field: 'date' | 'amount' | 'category'
  // order: 'asc' | 'desc'
  sortBy(field, order)
  
  // Handle delete button click
  _handleDelete(transactionId)
  
  // Render empty state
  _renderEmptyState()
  
  // Format transaction for display
  _formatTransaction(transaction)
}
```

#### 4. TotalCard

**Responsibility**: Display monthly spending total

**Interface**:
```javascript
class TotalCard {
  constructor(containerElement)
  
  // Calculate and display total for current month
  render(transactions)
  
  // Calculate sum of amounts
  // Returns: number
  _calculateTotal(transactions)
  
  // Format amount as currency
  // Returns: string (e.g., "$1,234.56")
  _formatCurrency(amount)
  
  // Filter transactions for current month
  // Returns: Array of Transaction objects
  _filterCurrentMonth(transactions)
}
```

#### 5. ChartVisualizer

**Responsibility**: Render pie chart of spending by category

**Interface**:
```javascript
class ChartVisualizer {
  constructor(canvasElement)
  
  // Render or update chart with transaction data
  render(transactions)
  
  // Calculate spending by category
  // Returns: { category: amount }
  _aggregateByCategory(transactions)
  
  // Destroy existing chart instance
  destroy()
  
  // Render empty state when no data
  _renderEmptyState()
}
```

#### 6. ThemeManager

**Responsibility**: Manage light/dark theme switching and persistence

**Interface**:
```javascript
class ThemeManager {
  constructor()
  
  // Initialize theme from LocalStorage or system preference
  init()
  
  // Toggle between light and dark themes
  toggle()
  
  // Apply theme to document
  // theme: 'light' | 'dark'
  applyTheme(theme)
  
  // Get current theme
  // Returns: 'light' | 'dark'
  getCurrentTheme()
  
  // Save theme preference to LocalStorage
  _persist(theme)
}
```

#### 7. App (Main Controller)

**Responsibility**: Coordinate all components and manage application lifecycle

**Interface**:
```javascript
class App {
  constructor()
  
  // Initialize all components and load data
  init()
  
  // Handle transaction creation
  handleAddTransaction(transactionData)
  
  // Handle transaction deletion
  handleDeleteTransaction(transactionId)
  
  // Refresh all display components
  refreshUI()
  
  // Handle window resize for responsive layout
  _handleResize()
}
```

### Component Interaction Patterns

**Transaction Creation Flow**:
1. User fills TransactionForm and submits
2. TransactionForm validates input
3. TransactionForm calls App.handleAddTransaction()
4. App calls TransactionStore.addTransaction()
5. TransactionStore persists to LocalStorage
6. App calls refreshUI()
7. All display components re-render with new data

**Transaction Deletion Flow**:
1. User clicks delete button in TransactionList
2. TransactionList calls App.handleDeleteTransaction()
3. App calls TransactionStore.deleteTransaction()
4. TransactionStore updates LocalStorage
5. App calls refreshUI()
6. All display components re-render with updated data

## Data Models

### Transaction

The core data entity representing a single expense.

```javascript
{
  id: string,           // Unique identifier (UUID or timestamp-based)
  name: string,         // Transaction description (non-empty)
  amount: number,       // Expense amount (positive number)
  category: string,     // One of: Food, Transport, Entertainment, Shopping, Bills, Other
  date: string          // ISO 8601 date string (YYYY-MM-DD)
}
```

**Validation Rules**:
- `id`: Must be unique across all transactions
- `name`: Required, non-empty string, trimmed of whitespace
- `amount`: Required, positive number (> 0)
- `category`: Required, must be one of the six predefined categories
- `date`: Required, valid ISO 8601 date string

**Example**:
```javascript
{
  id: "1704067200000-abc123",
  name: "Grocery shopping",
  amount: 45.67,
  category: "Food",
  date: "2024-01-01"
}
```

### Category

Predefined classification for transactions.

```javascript
const CATEGORIES = [
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other'
];
```

**Category Colors** (for badges and chart):
```javascript
const CATEGORY_COLORS = {
  'Food': '#FF6384',
  'Transport': '#36A2EB',
  'Entertainment': '#FFCE56',
  'Shopping': '#4BC0C0',
  'Bills': '#9966FF',
  'Other': '#FF9F40'
};
```

### LocalStorage Schema

**Key: `spendly_transactions`**
```javascript
{
  version: "1.0",
  transactions: [
    // Array of Transaction objects
  ]
}
```

**Key: `spendly_theme`**
```javascript
{
  theme: "light" | "dark"
}
```

### State Management

The application maintains state through the TransactionStore, which serves as the single source of truth. All components read from this store and trigger updates through the App controller.

**State Structure**:
```javascript
{
  transactions: Transaction[],  // All transactions
  currentTheme: string,          // Current theme ('light' | 'dark')
  sortField: string,             // Current sort field
  sortOrder: string              // Current sort order ('asc' | 'desc')
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Transaction ID Uniqueness

*For any* set of transactions created through the system, all transaction IDs must be unique with no duplicates.

**Validates: Requirements 1.5, 12.1, 12.2**

### Property 2: Transaction Storage Round-Trip

*For any* valid transaction object, storing it to LocalStorage and then retrieving it should produce an equivalent transaction object with all fields preserved.

**Validates: Requirements 1.6, 2.1, 2.2, 2.3, 2.4**

### Property 3: Transaction Display Completeness

*For any* transaction, when rendered in the transaction list, the output must contain the transaction's name, amount, category, and date.

**Validates: Requirements 3.1**

### Property 4: Sorting Preserves Transaction Set

*For any* list of transactions and any sort field (date, amount, or category), sorting the list should preserve all transactions without adding, removing, or duplicating any entries.

**Validates: Requirements 3.4**

### Property 5: Deletion Removes from Storage

*For any* transaction that exists in the store, deleting it should result in that transaction no longer being present in LocalStorage or in subsequent retrievals.

**Validates: Requirements 4.2, 4.3**

### Property 6: Monthly Total Calculation

*For any* set of transactions within a given month, the calculated total should equal the sum of all transaction amounts for that month.

**Validates: Requirements 5.1**

### Property 7: Monthly Filtering Accuracy

*For any* set of transactions spanning multiple months, filtering by a specific month should return only transactions whose date falls within that calendar month.

**Validates: Requirements 5.4**

### Property 8: Currency Formatting

*For any* positive number, formatting it as currency should produce a string containing a currency symbol, proper thousands separators, and exactly two decimal places.

**Validates: Requirements 5.2**

### Property 9: Category Aggregation Accuracy

*For any* set of transactions, aggregating by category should produce totals where the sum of all category totals equals the sum of all transaction amounts, and each category's percentage of the total is correctly calculated.

**Validates: Requirements 6.1, 6.2**

### Property 10: Chart Includes All Active Categories

*For any* set of transactions, the chart data should include entries for all categories that have at least one associated transaction, and exclude categories with no transactions.

**Validates: Requirements 11.3**

### Property 11: Theme Persistence Round-Trip

*For any* theme setting ('light' or 'dark'), saving the theme preference and then loading it should return the same theme value.

**Validates: Requirements 8.4, 8.5**

### Property 12: Name Validation Rejects Empty Input

*For any* string that is empty or contains only whitespace characters, the validation function should reject it as an invalid transaction name.

**Validates: Requirements 9.1**

### Property 13: Amount Validation Rejects Invalid Input

*For any* value that is non-numeric, zero, or negative, the validation function should reject it as an invalid transaction amount.

**Validates: Requirements 9.2, 9.3**

### Property 14: Valid Inputs Pass Validation

*For any* transaction data where name is non-empty, amount is positive, category is from the predefined list, and date is valid, the validation function should accept it as valid.

**Validates: Requirements 9.5**

### Property 15: Total Calculation Integrity

*For any* set of transactions, calculating the total by summing individual amounts should equal calculating the total by any other method, ensuring each transaction is counted exactly once.

**Validates: Requirements 12.3**

### Property 16: Structure Validation

*For any* object, the validation function should accept it as a valid transaction only if it contains all required fields (id, name, amount, category, date) with correct types.

**Validates: Requirements 12.5**

### Property 17: Validation Errors Provide Messages

*For any* invalid transaction input, the validation function should return a non-empty array of specific error messages indicating which fields failed validation.

**Validates: Requirements 13.4**

## Error Handling

### LocalStorage Errors

**Quota Exceeded**:
- Detect when LocalStorage quota is exceeded during save operations
- Display user-friendly error message suggesting data cleanup
- Prevent data loss by maintaining in-memory state
- Provide option to export data before clearing old transactions

**Corrupted Data**:
- Wrap LocalStorage read operations in try-catch blocks
- Validate JSON structure after parsing
- If data is corrupted, log error to console and initialize with empty state
- Notify user that previous data could not be loaded

**Browser Compatibility**:
- Check for LocalStorage availability on app initialization
- If LocalStorage is unavailable (private browsing, disabled), display warning
- Gracefully degrade to in-memory storage with session-only persistence

### Validation Errors

**Form Validation**:
- Display inline error messages next to invalid fields
- Use red text and border styling to highlight errors
- Prevent form submission until all errors are resolved
- Clear error messages when user corrects input

**Data Integrity**:
- Validate transaction structure before adding to store
- Reject transactions with missing or invalid fields
- Log validation failures to console for debugging
- Maintain store consistency by rejecting invalid operations

### Chart Rendering Errors

**Chart.js Failures**:
- Wrap chart initialization in try-catch blocks
- If chart fails to render, display fallback text summary of spending by category
- Log chart errors to console for debugging
- Ensure app remains functional even if visualization fails

**Empty Data**:
- Handle empty transaction arrays gracefully
- Display appropriate empty state messages
- Prevent chart rendering with no data (avoid Chart.js errors)

### Date Handling Errors

**Invalid Dates**:
- Validate date strings before creating transactions
- Reject dates that cannot be parsed
- Default to current date if date input is invalid
- Use ISO 8601 format (YYYY-MM-DD) consistently

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests**: Verify specific examples, edge cases, and error conditions
- Focus on concrete scenarios and integration points
- Test specific examples that demonstrate correct behavior
- Validate edge cases (empty lists, corrupted data, boundary values)
- Verify error handling paths

**Property-Based Tests**: Verify universal properties across all inputs
- Test properties that should hold for any valid input
- Use randomized input generation to explore the input space
- Minimum 100 iterations per property test
- Each test references its corresponding design property

Both approaches are complementary and necessary for comprehensive coverage. Unit tests catch concrete bugs and validate specific scenarios, while property tests verify general correctness across the entire input domain.

### Property-Based Testing Configuration

**Library**: fast-check (JavaScript property-based testing library)

**Test Configuration**:
- Minimum 100 iterations per property test
- Each property test must include a comment tag referencing the design property
- Tag format: `// Feature: spendly-expense-tracker, Property {number}: {property_text}`

**Example Property Test Structure**:
```javascript
import fc from 'fast-check';

// Feature: spendly-expense-tracker, Property 1: Transaction ID Uniqueness
test('all transaction IDs are unique', () => {
  fc.assert(
    fc.property(
      fc.array(arbitraryTransactionData()),
      (transactionDataArray) => {
        const store = new TransactionStore();
        const transactions = transactionDataArray.map(data => 
          store.addTransaction(data.name, data.amount, data.category, data.date)
        );
        const ids = transactions.map(t => t.id);
        const uniqueIds = new Set(ids);
        return ids.length === uniqueIds.size;
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing Focus Areas

**Specific Examples**:
- Creating a transaction with known values
- Deleting a specific transaction
- Calculating total for a known set of transactions
- Formatting specific currency amounts

**Edge Cases**:
- Empty transaction list (Requirements 3.5, 6.5)
- Missing category selection (Requirements 9.4)
- Corrupted LocalStorage data (Requirements 12.4)
- Single transaction in list
- Transactions on month boundaries

**Error Conditions**:
- LocalStorage quota exceeded
- Invalid JSON in LocalStorage
- Chart.js initialization failure
- Invalid date formats

**Integration Points**:
- Form submission triggering store update
- Store update triggering UI refresh
- Theme toggle affecting all components
- Responsive layout switching at breakpoint

### Test Coverage Goals

- All validation rules tested with both valid and invalid inputs
- All CRUD operations tested with property-based tests
- All calculations tested for correctness and consistency
- All error handling paths tested with unit tests
- All edge cases explicitly tested

### Testing Tools

- **Test Runner**: Jest or Vitest
- **Property Testing**: fast-check
- **DOM Testing**: jsdom or happy-dom for component testing
- **Coverage**: Aim for >90% code coverage, 100% of correctness properties tested

