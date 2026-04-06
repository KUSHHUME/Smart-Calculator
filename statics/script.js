// frontend/script.js

let currentOperand = '0';
let previousOperand = '';
let operation = undefined;
let isCalculating = false;

const currentOperandTextElement = document.querySelector('[data-current-operand]');
const previousOperandTextElement = document.querySelector('[data-previous-operand]');

function appClear() {
    currentOperand = '0';
    previousOperand = '';
    operation = undefined;
    updateDisplay();
}

function appDelete() {
    if (currentOperand === 'Error' || currentOperand === '0') return;
    if (currentOperand.length === 1) {
        currentOperand = '0';
    } else {
        currentOperand = currentOperand.toString().slice(0, -1);
    }
    updateDisplay();
}

function appAppendNumber(number) {
    if (currentOperand === '0' && number !== '.') {
        currentOperand = number.toString();
        // Clear previous state if starting fresh after equals without op
        if(operation === undefined && previousOperand === '') {
            currentOperand = number.toString();
        }
        updateDisplay();
        return;
    }
    
    // Prevent multiple decimals
    if (number === '.' && currentOperand.includes('.')) return;
    
    if (currentOperand === 'Error') {
        currentOperand = number.toString();
    } else {
        currentOperand = currentOperand.toString() + number.toString();
    }
    updateDisplay();
}

function appChooseOperation(op) {
    if (currentOperand === 'Error') return;
    if (currentOperand === '' && op === '-') {
        // Handle negative numbers (optional)
        return;
    }
    if (currentOperand === '') return;
    
    if (previousOperand !== '') {
        appCompute(op);
        return; 
    }
    
    // Support modulo % as an immediate operation
    if (op === '%') {
        const val = parseFloat(currentOperand);
        if(!isNaN(val)) {
            currentOperand = (val / 100).toString();
            updateDisplay();
        }
        return;
    }

    operation = op;
    previousOperand = currentOperand;
    currentOperand = '';
    updateDisplay();
}

async function appCompute(pendingOperation = null) {
    if (operation == null || currentOperand === '' || previousOperand === '') return;
    
    let num1Val = parseFloat(previousOperand);
    let num2Val = parseFloat(currentOperand);
    if (isNaN(num1Val) || isNaN(num2Val)) return;
    
    // Define the operator we send to backend
    let mappedOperation = operation;
    if (mappedOperation === '×') mappedOperation = '*';
    if (mappedOperation === '÷') mappedOperation = '/';
    if (mappedOperation === '−') mappedOperation = '-';
    // '+' is '+'
    
    // Wait for API mapping
    isCalculating = true;
    currentOperandTextElement.classList.add('loading');
    
    try {
        const response = await fetch("/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                num1: num1Val,
                num2: num2Val,
                operation: mappedOperation
            })
        });

        const data = await response.json();
        isCalculating = false;
        currentOperandTextElement.classList.remove('loading');
        
        if (response.ok) {
            currentOperand = data.result.toString();
            operation = pendingOperation; // Set the next operation if chained
            previousOperand = operation ? currentOperand : '';
            if(operation) currentOperand = '';
        } else {
            currentOperand = "Error";
            previousOperand = '';
            operation = undefined;
        }
    } catch (error) {
        isCalculating = false;
        currentOperandTextElement.classList.remove('loading');
        currentOperand = "Error";
        previousOperand = '';
        operation = undefined;
    }
    
    updateDisplay();
}

function getDisplayNumber(number) {
    if (number === 'Error' || number === 'Calculating...') return number;
    const stringNumber = number.toString();
    const integerDigits = parseFloat(stringNumber.split('.')[0]);
    const decimalDigits = stringNumber.split('.')[1];
    let integerDisplay;
    
    if (isNaN(integerDigits)) {
        integerDisplay = '';
    } else {
        integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
    }
    
    if (decimalDigits != null) {
        return `${integerDisplay}.${decimalDigits}`;
    } else {
        // if just empty it might be '0' handled by appClear
        return integerDisplay === '' ? '0' : integerDisplay;
    }
}

function updateDisplay() {
    if (currentOperand === '' && operation !== undefined) {
        // user just pressed an operator
        currentOperandTextElement.innerText = getDisplayNumber(previousOperand);
        currentOperandTextElement.style.opacity = '0.5';
    } else {
        currentOperandTextElement.innerText = getDisplayNumber(currentOperand);
        currentOperandTextElement.style.opacity = '1';
    }

    if (operation != null) {
        // Display nice operators
        let displayOp = operation;
        if(displayOp === '*') displayOp = '×';
        if(displayOp === '/') displayOp = '÷';
        if(displayOp === '-') displayOp = '−';
        
        previousOperandTextElement.innerText = `${getDisplayNumber(previousOperand)} ${displayOp}`;
    } else {
        previousOperandTextElement.innerText = '';
    }
}

// Map keyboard events
document.addEventListener('keydown', (e) => {
    if(e.key >= '0' && e.key <= '9') appAppendNumber(e.key);
    if(e.key === '.') appAppendNumber('.');
    if(e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        appCompute();
    }
    if(e.key === 'Backspace') appDelete();
    if(e.key === 'Escape') appClear();
    if(e.key === '+' || e.key === '-') appChooseOperation(e.key);
    if(e.key === '*') appChooseOperation('*');
    if(e.key === '/') appChooseOperation('/');
});