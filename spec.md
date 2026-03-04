# Calculator with AI

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A fully functional calculator with standard arithmetic operations (addition, subtraction, multiplication, division)
- An AI assistant feature that can explain calculations, solve word problems, and answer math-related questions
- Calculator display showing current input and result
- History of recent calculations
- AI chat panel where users can type math questions in natural language

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend:
   - Store calculation history per user session
   - AI math assistant using a simple rule-based or text processing approach (no external LLM integration since not supported)
   - APIs: saveCalculation, getHistory, clearHistory, solveExpression

2. Frontend:
   - Calculator UI with number pad, operators, equals, clear buttons
   - Display showing current expression and result
   - AI chat panel alongside calculator for natural language math questions
   - Calculation history sidebar
   - Responsive layout
