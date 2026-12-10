
const expressionInput = document.getElementById("expression");
const checkBtn = document.getElementById("checkBtn");
const result = document.getElementById("result");
const stepsTable = document.getElementById("stepsTable");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const autoBtn = document.getElementById("autoBtn");
const resetBtn = document.getElementById("resetBtn");
const stepCounter = document.getElementById("stepCounter");

const stackVisualization = document.getElementById("stackVisualization");
const stackStatus = document.getElementById("stackStatus");

const matchingBrackets = {
    ")": "(",
    "}": "{",
    "]": "["
};

const openingBrackets = ["(", "{", "["];
const closingBrackets = [")", "}", "]"];

let simulationSteps = [];
let currentStep = -1;
let autoplayTimer = null;
let validationError = false;
let validationMessage = "";

// Stop autoplay
function stopAutoplay() {
    if (autoplayTimer !== null) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
    }

    autoBtn.textContent = "▶ Autoplay";
}

// Prepare simulation
function prepareSimulation() {
    stopAutoplay();

    const expression = expressionInput.value;

    if (expression.trim() === "") {
        result.textContent = "Please enter an expression!";
        result.style.background = "#fff0cc";
        result.style.color = "#805500";

        simulationSteps = [];
        currentStep = -1;
        displaySteps();
        return;
    }

    let stack = [];
    let error = false;
    let errorMessage = "";

    simulationSteps = [];

    for (let i = 0; i < expression.length; i++) {
        const character = expression[i];
        let operation = "";

        if (openingBrackets.includes(character)) {
            stack.push(character);
            operation = "PUSH " + character;
        }
        else if (closingBrackets.includes(character)) {
            if (
                stack.length > 0 &&
                stack[stack.length - 1] === matchingBrackets[character]
            ) {
                const removed = stack.pop();
                operation = "POP " + removed;
            }
            else {
                operation = "MISMATCH";
                error = true;

                errorMessage = stack.length === 0
                    ? "Closing bracket without opening bracket: " + character
                    : "Mismatched bracket: " + character;
            }
        }
        else {
            operation = "IGNORE";
        }

        simulationSteps.push({
            step: i + 1,
            character: character,
            stack: [...stack],
            operation: operation,
            error: error
        });

        if (error) break;
    }

    if (!error && stack.length > 0) {
        error = true;
        errorMessage = "Some opening brackets are not closed!";
    }

    validationError = error;

    validationMessage = error
        ? "REJECTED ❌ - " + errorMessage
        : "ACCEPTED ✅ - Expression is Balanced!";

    simulationSteps.push({
        step: simulationSteps.length + 1,
        character: "END",
        stack: [...stack],
        operation: "END OF INPUT",
        error: error,
        final: true
    });

    result.textContent = "Simulation ready. Click Next or Autoplay to begin.";
    result.style.background = "#f0e9ff";
    result.style.color = "#6842a6";

    // Wait for the user to start simulation
    currentStep = -1;
    displaySteps();
}

// Display validation result
function displayValidation() {
    result.textContent = validationMessage;

    if (validationError) {
        result.style.background = "#ffe5e5";
        result.style.color = "#c62828";
    }
    else {
        result.style.background = "#e2f7e9";
        result.style.color = "#237a3b";
    }
}

// Display stack visualization
function displayStack() {
    stackVisualization.innerHTML = "";

    const currentStack = currentStep === -1
        ? []
        : simulationSteps[currentStep].stack;

    if (currentStack.length === 0) {
        const emptyMessage = document.createElement("span");
        emptyMessage.className = "empty-stack";
        emptyMessage.textContent = "Stack is empty";
        stackVisualization.appendChild(emptyMessage);
    }
    else {
        currentStack.forEach(character => {
            const block = document.createElement("div");
            block.className = "stack-block";
            block.textContent = character;
            if (openingBrackets.includes(character)) {
    block.classList.add("bracket-color");
}
else if (closingBrackets.includes(character)) {
    block.classList.add("closing-color");
}
            stackVisualization.appendChild(block);
        });
    }

    if (currentStep === -1) {
    stackStatus.textContent = "Ready to start.";

    stackStatus.classList.remove("ignore-highlight");
}
    else {
        const item = simulationSteps[currentStep];

     stackStatus.textContent =
    "Character: " + item.character +
    " | Operation: " + item.operation;
    stackVisualization.classList.remove("pop-highlight");

// Clear previous operation colours
stackStatus.classList.remove(
    "push-highlight",
    "pop-highlight",
    "ignore-highlight",
    "mismatch-highlight"
);

// Apply colour based on current operation
if (item.operation.startsWith("PUSH")) {
    stackStatus.classList.add("push-highlight");
}
else if (item.operation.startsWith("POP")) {
    stackStatus.classList.add("pop-highlight");

    // Show the popped bracket blinking blue
    const poppedBlock = document.createElement("div");

    poppedBlock.className = "stack-block pop-blink";
    poppedBlock.textContent = matchingBrackets[item.character];

    stackVisualization.appendChild(poppedBlock);

    setTimeout(() => {
        poppedBlock.remove();
    }, 1000);
}
else if (item.operation === "IGNORE") {
    stackStatus.classList.add("ignore-highlight");
}
else if (item.operation === "MISMATCH") {
    stackStatus.classList.add("mismatch-highlight");
}
    }
}

// Display step-by-step table
function displaySteps() {
    stepsTable.innerHTML = "";

    for (let index = 0; index <= currentStep; index++) {
        const item = simulationSteps[index];
        const row = document.createElement("tr");

        const values = [
            item.step,
            item.character,
            item.stack.length > 0 ? item.stack.join(" ") : "EMPTY",
            item.operation
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        if (item.error) {
            row.style.backgroundColor = "#ffe5e5";
        }

        if (index === currentStep) {
            row.style.backgroundColor = "#e5d7ff";
            row.style.outline = "2px solid #7650b5";
        }

        stepsTable.appendChild(row);
    }

    displayStack();

    // Show the final result only after END OF INPUT
    if (
        currentStep >= 0 &&
        simulationSteps[currentStep].final === true
    ) {
        displayValidation();
    }

    updateControls();
}

// Update controls
function updateControls() {
    prevBtn.disabled =
        simulationSteps.length === 0 || currentStep <= -1;

    nextBtn.disabled =
        simulationSteps.length === 0 ||
        currentStep >= simulationSteps.length - 1;

    stepCounter.textContent =
        "Step " + Math.max(0, currentStep + 1) +
        " / " + simulationSteps.length;
}

// Previous button
prevBtn.addEventListener("click", () => {
    stopAutoplay();

    if (currentStep > -1) {
        currentStep--;
        displaySteps();
    }
});

// Next button
nextBtn.addEventListener("click", () => {
    stopAutoplay();

    if (currentStep < simulationSteps.length - 1) {
        currentStep++;
        displaySteps();
    }
});

// Autoplay button
autoBtn.addEventListener("click", () => {
    if (autoplayTimer !== null) {
        stopAutoplay();
        return;
    }

    if (simulationSteps.length === 0) {
        prepareSimulation();
    }

    if (simulationSteps.length === 0) return;

    if (currentStep >= simulationSteps.length - 1) {
        currentStep = -1;
        displaySteps();
    }

    autoBtn.textContent = "⏸ Pause";

    autoplayTimer = setInterval(() => {
        if (currentStep < simulationSteps.length - 1) {
            currentStep++;
            displaySteps();
        }
        else {
            stopAutoplay();
        }
    }, 1000);
});

// Reset button
resetBtn.addEventListener("click", () => {
    stopAutoplay();

    simulationSteps = [];
    currentStep = -1;

    stepsTable.innerHTML = "";

    result.textContent = "Enter an expression to begin.";
    result.style.background = "#f0e9ff";
    result.style.color = "#6842a6";

    displayStack();
    updateControls();
});

// Check expression button
checkBtn.addEventListener("click", prepareSimulation);

