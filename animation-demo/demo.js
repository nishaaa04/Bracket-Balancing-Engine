
const expressionInput = document.getElementById("expression");
const startBtn = document.getElementById("startBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const autoBtn = document.getElementById("autoBtn");
const resetBtn = document.getElementById("resetBtn");

const stackArea = document.getElementById("stackArea");
const currentChar = document.getElementById("currentChar");
const ignoreIndicator = document.getElementById("ignoreIndicator");
const operation = document.getElementById("operation");
const counter = document.getElementById("counter");

const matchingBrackets = {
    ")": "(",
    "}": "{",
    "]": "["
};

const openingBrackets = ["(", "{", "["];
const closingBrackets = [")", "}", "]"];

let steps = [];
let currentStep = -1;
let autoplayTimer = null;

function prepareSteps() {
    const expression = expressionInput.value;
    const stack = [];

    steps = [];
    currentStep = -1;
    stopAutoplay();

    if (expression.trim() === "") {
        operation.textContent = "Please enter an expression.";
        return false;
    }

    for (const character of expression) {
        let action = "IGNORE";

        if (openingBrackets.includes(character)) {
            stack.push(character);
            action = "PUSH";
        }
        else if (closingBrackets.includes(character)) {
            if (
                stack.length > 0 &&
                stack[stack.length - 1] === matchingBrackets[character]
            ) {
                stack.pop();
                action = "POP";
            }
            else {
                action = "MISMATCH";
            }
        }

        steps.push({
            character: character,
            action: action,
            stack: [...stack]
        });

        if (action === "MISMATCH") break;
    }

    if (
        steps.length === expression.length &&
        stack.length > 0
    ) {
        steps.push({
            character: "END",
            action: "UNCLOSED",
            stack: [...stack]
        });
    }
    else if (
        steps.length === expression.length &&
        stack.length === 0
    ) {
        steps.push({
            character: "END",
            action: "ACCEPTED",
            stack: []
        });
    }

    renderStep();
    updateControls();

    operation.textContent = "Simulation ready. Click Next to begin.";
    operation.style.color = "#d8b4fe";

    return true;
}

function renderStep() {
    stackArea.innerHTML = "";

    const visibleStack = currentStep < 0
        ? []
        : steps[currentStep].stack;

    if (visibleStack.length === 0) {
        const empty = document.createElement("span");
        empty.className = "empty";
        empty.textContent = "Stack is empty";
        stackArea.appendChild(empty);
    }

    visibleStack.forEach(character => {
        const light = document.createElement("div");
        light.className = "stack-light";
        light.textContent = character;
        stackArea.appendChild(light);
    });

    if (currentStep < 0) {
        currentChar.textContent = "—";
        currentChar.classList.remove("ignore-character");
        ignoreIndicator.textContent = "";
        operation.textContent = "Simulation ready. Click Next to begin.";
        operation.style.color = "#d8b4fe";
        counter.textContent = "Step 0 / " + steps.length;
        return;
    }

    const item = steps[currentStep];

    currentChar.textContent = item.character;
    currentChar.classList.toggle(
    "ignore-character",
    item.action === "IGNORE"
);

    ignoreIndicator.textContent =
        item.action === "IGNORE" ? " · IGNORE" : "";

    ignoreIndicator.style.color =
        item.action === "IGNORE" ? "#b98aff" : "";

    operation.textContent = getOperationText(item.action);

    if (item.action === "MISMATCH") {
        operation.style.color = "#ff5555";
    }
    else if (item.action === "ACCEPTED") {
        operation.style.color = "#ffe19a";
    }
    else if (item.action === "UNCLOSED") {
        operation.style.color = "#ffb347";
    }
    else {
        operation.style.color = "#d8b4fe";
    }

    counter.textContent =
        "Step " + (currentStep + 1) + " / " + steps.length;
}

function getOperationText(action) {
    const messages = {
        PUSH: "✨ PUSH — Opening bracket added to stack",
        POP: "💫 POP — Matching bracket removed from stack",
        IGNORE: "· IGNORE — Ordinary character",
        MISMATCH: "❌ MISMATCH — Incorrect closing bracket",
        ACCEPTED: "✅ ACCEPTED — Expression is balanced",
        UNCLOSED: "⚠️ REJECTED — Opening brackets remain in stack"
    };

    return messages[action] || "";
}

function animateCurrentStep() {
    if (currentStep < 0) return;

    const item = steps[currentStep];

    if (item.action === "PUSH") {
        const lights = stackArea.querySelectorAll(".stack-light");
        const newLight = lights[lights.length - 1];

        if (newLight) {
            newLight.classList.add("push-animation");
        }
    }

    else if (item.action === "POP") {
        const flash = document.createElement("div");
        flash.className = "stack-light pop-animation";
        flash.textContent = matchingBrackets[item.character];

        stackArea.appendChild(flash);
        setTimeout(() => flash.remove(), 500);
    }

    else if (item.action === "MISMATCH") {
        stackArea.style.boxShadow = "0 0 25px #ff334f";
        setTimeout(() => stackArea.style.boxShadow = "", 600);
    }

    else if (item.action === "ACCEPTED") {
        stackArea.style.boxShadow = "0 0 25px #d69a20";
        setTimeout(() => stackArea.style.boxShadow = "", 1000);
    }
}

function goToStep(step) {
    if (step < -1 || step >= steps.length) return;

    currentStep = step;

    renderStep();
    animateCurrentStep();
    updateControls();
}

function updateControls() {
    prevBtn.disabled =
        steps.length === 0 || currentStep <= -1;

    nextBtn.disabled =
        steps.length === 0 || currentStep >= steps.length - 1;

    autoBtn.disabled = steps.length === 0;
}

function stopAutoplay() {
    if (autoplayTimer !== null) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
    }

    autoBtn.textContent = "▶ Autoplay";
}

startBtn.addEventListener("click", () => {
    if (prepareSteps()) {
        operation.textContent = "Simulation ready. Click Next to begin.";
    }
});

nextBtn.addEventListener("click", () => {
    stopAutoplay();

    if (currentStep < steps.length - 1) {
        goToStep(currentStep + 1);
    }
});

prevBtn.addEventListener("click", () => {
    stopAutoplay();

    if (currentStep > -1) {
        goToStep(currentStep - 1);
    }
});

autoBtn.addEventListener("click", () => {
    if (autoplayTimer !== null) {
        stopAutoplay();
        return;
    }

    if (steps.length === 0) return;

    if (currentStep >= steps.length - 1) {
        goToStep(-1);
    }

    autoBtn.textContent = "⏸ Pause";

    autoplayTimer = setInterval(() => {
        if (currentStep < steps.length - 1) {
            goToStep(currentStep + 1);
        }
        else {
            stopAutoplay();
        }
    }, 1000);
});

resetBtn.addEventListener("click", () => {
    stopAutoplay();

    steps = [];
    currentStep = -1;

    stackArea.innerHTML =
        '<span class="empty">Stack is empty</span>';

    currentChar.textContent = "—";
    ignoreIndicator.textContent = "";
    operation.textContent = "Waiting to start...";
    operation.style.color = "#d8b4fe";
    counter.textContent = "Step 0";

    stackArea.style.boxShadow = "";

    updateControls();
});

expressionInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        startBtn.click();
    }
});
