# Bracket Balancing Engine – Pure PDA Simulation

A web-based **Bracket Balancing Engine** that demonstrates how a Pushdown Automaton (PDA) checks whether brackets and parentheses are balanced.

## Features

- Checks balanced and unbalanced expressions.
- Supports `()`, `{}`, and `[]`.
- Simulates PUSH, POP, IGNORE and MISMATCH operations.
- Live PDA stack visualization.
- Step-by-step simulation table.
- Previous and Next navigation.
- Autoplay and Reset controls.
- Animated PUSH and POP operations.
- Colour-coded operation highlights.

## Technologies Used

- HTML5
- CSS3
- JavaScript

## Project Structure

```text
Bracket-Balancing-Engine/
│
├── index.html
├── style.css
├── script.js
│
├── animation-demo/
│   ├── demo.html
│   ├── demo.css
│   └── demo.js
│
└── README.md
```

## How to Run

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` using Live Server.
4. Enter a bracket expression.
5. Click Check Expression.
6. Use Next, Previous, Autoplay and Reset to explore the PDA simulation.

## Example Expression

```text
{[a+b]*(c-d)}
```

## Project Purpose

To understand the working of a Pushdown Automaton through an interactive visualization of stack operations and bracket balancing.