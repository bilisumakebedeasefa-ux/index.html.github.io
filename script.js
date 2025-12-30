// Main class that contains all calculator logic
class ScientificCalculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.memoryIndicator = document.getElementById('memory-indicator');
        this.angleIndicator = document.getElementById('angle-indicator');
        
        // Initialize calculator state
        this.clear();
        this.memory = 0; 
        this.isRadians = true; 
        this.hasMemory = false; 
        
        // STATISTICS DATA
        this.statistics = {
            data: [], 
            sum: 0, 
            sumSquares: 0, 
            count: 0 
        };
        
        // HISTORY FOR UNDO/REDO
        this.history = []; 
        this.historyPointer = -1; 
        
        this.updateAngleIndicator();
    }
    
    // CLEAR CALCULATOR
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined; 
        this.isNewCalculation = true; 
        this.waitingForSecondOperand = false; 
    }
    
    // STATISTICS FUNCTIONS 
    clearStatistics() {
        this.statistics = {
            data: [],
            sum: 0,
            sumSquares: 0,
            count: 0
        };
    }
    

    addToStatistics(value) {
        if (isNaN(value)) return; 
        
        this.statistics.data.push(value);
        this.statistics.sum += value;
        this.statistics.sumSquares += value * value;
        this.statistics.count++;
    }
    

    calculateMean() {
        if (this.statistics.count === 0) return 0;
        return this.statistics.sum / this.statistics.count;
    }
    

    calculateVariance() {
        if (this.statistics.count < 2) return 0;
        const mean = this.calculateMean();
        return (this.statistics.sumSquares / this.statistics.count) - (mean * mean);
    }
    
    calculateStdDev() {
        return Math.sqrt(this.calculateVariance());
    }
    
    //PERMUTATIONS AND COMBINATIONS 
    permutations(n, r) {
        if (n < 0 || r < 0 || r > n) return 0;
        let result = 1;
        for (let i = 0; i < r; i++) {
            result *= (n - i);
        }
        return result;
    }
    
    combinations(n, r) {
        if (n < 0 || r < 0 || r > n) return 0;
        if (r > n - r) r = n - r; 
        let result = 1;
        for (let i = 1; i <= r; i++) {
            result = result * (n - r + i) / i;
        }
        return result;
    }
    
    //HISTORY MANAGEMENT 
    saveToHistory() {
        const state = {
            currentOperand: this.currentOperand,
            previousOperand: this.previousOperand,
            operation: this.operation,
            memory: this.memory,
            hasMemory: this.hasMemory
        };
        
        
        this.history = this.history.slice(0, this.historyPointer + 1);
        this.history.push(state);
        this.historyPointer++;
        
        
        if (this.history.length > 50) {
            this.history.shift();
            this.historyPointer--;
        }
    }
    

    undo() {
        if (this.historyPointer > 0) {
            this.historyPointer--;
            const state = this.history[this.historyPointer];
            this.currentOperand = state.currentOperand;
            this.previousOperand = state.previousOperand;
            this.operation = state.operation;
            this.memory = state.memory;
            this.hasMemory = state.hasMemory;
            this.updateMemoryIndicator();
            return true; 
        }
        return false; 
    }
    
    redo() {
        if (this.historyPointer < this.history.length - 1) {
            this.historyPointer++;
            const state = this.history[this.historyPointer];
            this.currentOperand = state.currentOperand;
            this.previousOperand = state.previousOperand;
            this.operation = state.operation;
            this.memory = state.memory;
            this.hasMemory = state.hasMemory;
            this.updateMemoryIndicator();
            return true; 
        }
        return false; 
    }
    
    // MEMORY FUNCTIONS 
    updateMemoryIndicator() {
        if (this.hasMemory) {
            this.memoryIndicator.classList.remove('hidden');
        } else {
            this.memoryIndicator.classList.add('hidden');
        }
    }
    
    // Delete last character (like backspace)
    delete() {
        this.saveToHistory();
        if (this.currentOperand === '0' || this.currentOperand.length === 1) {
            this.currentOperand = '0';
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }
    
    //  NUMBER INPUT 
    appendNumber(number) {
        this.saveToHistory();
        
        if (this.isNewCalculation || this.waitingForSecondOperand) {
            this.currentOperand = '';
            this.isNewCalculation = false;
            this.waitingForSecondOperand = false;
        }
        
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }
    
    // OPERATION SELECTION 
    chooseOperation(operation) {
        this.saveToHistory();
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '' && !this.waitingForSecondOperand) {
            this.compute();
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.waitingForSecondOperand = true; 
    }
    
    // BASIC CALCULATION
    compute() {
        this.saveToHistory();
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    computation = 'Error: Division by zero';
                } else {
                    computation = prev / current;
                }
                break;
            case '%':
                computation = prev % current;
                break;
            case 'mod':
                computation = prev % current; 
                break;
            case 'power':
                computation = Math.pow(prev, current);
                break;
            default:
                return; 
        }
        
        if (typeof computation === 'string' && computation.includes('Error')) {
            this.currentOperand = computation;
        } else {
            this.currentOperand = this.formatResult(computation);
        }
        
        this.operation = undefined;
        this.previousOperand = '';
        this.waitingForSecondOperand = false;
        this.isNewCalculation = true;
    }
    
    // SCIENTIFIC FUNCTIONS
    scientificFunction(func) {
        this.saveToHistory();
        let current;
        
        try {
            current = parseFloat(this.currentOperand);

            if (isNaN(current) && !['pi', 'e', 'phi', 'rand'].includes(func)) {
                throw new Error('Invalid input');
            }
        } catch (e) {
            this.currentOperand = 'Error';
            return;
        }
        
        let result;
        
        try {
            switch (func) {
                //BASIC MATH FUNCTIONS 
                case 'sqrt':
                    if (current < 0) throw new Error('Invalid input');
                    result = Math.sqrt(current);
                    break;
                case 'cbrt': 
                    result = Math.cbrt(current);
                    break;
                case 'square': 
                    result = Math.pow(current, 2);
                    break;
                case 'cube':
                    result = Math.pow(current, 3);
                    break;
                case 'reciprocal': 
                    if (current === 0) throw new Error('Division by zero');
                    result = 1 / current;
                    break;
                case 'plus-minus': 
                    result = -current;
                    break;
                    
                // CONSTANTS 
                case 'pi':
                    result = Math.PI;
                    break;
                case 'e':
                    result = Math.E;
                    break;
                case 'phi':
                    result = (1 + Math.sqrt(5)) / 2;
                    break;
                    
                // TRIGONOMETRIC FUNCTIONS 
                case 'sin': 
                    const angleSin = this.isRadians ? current : current * Math.PI / 180;
                    result = Math.sin(angleSin);
                    break;
                case 'cos': 
                    const angleCos = this.isRadians ? current : current * Math.PI / 180;
                    result = Math.cos(angleCos);
                    break;
                case 'tan': 
                    const angleTan = this.isRadians ? current : current * Math.PI / 180;
                    if (Math.abs(Math.cos(angleTan)) < 1e-10) throw new Error('Undefined');
                    result = Math.tan(angleTan);
                    break;
                    
                // HYPERBOLIC FUNCTIONS 
                case 'sinh': 
                    result = Math.sinh(current);
                    break;
                case 'cosh': 
                    result = Math.cosh(current);
                    break;
                case 'tanh': 
                    result = Math.tanh(current);
                    break;
                    
                // INVERSE TRIGONOMETRIC
                case 'asin': 
                    if (current < -1 || current > 1) throw new Error('Domain error');
                    result = Math.asin(current);
                    if (!this.isRadians) result = result * 180 / Math.PI;
                    break;
                case 'acos': 
                    if (current < -1 || current > 1) throw new Error('Domain error');
                    result = Math.acos(current);
                    if (!this.isRadians) result = result * 180 / Math.PI;
                    break;
                case 'atan': 
                    result = Math.atan(current);
                    if (!this.isRadians) result = result * 180 / Math.PI;
                    break;
                    
                //  INVERSE HYPERBOLIC
                case 'asinh':
                    result = Math.asinh(current);
                    break;
                case 'acosh': 
                    if (current < 1) throw new Error('Domain error');
                    result = Math.acosh(current);
                    break;
                case 'atanh': 
                    if (current <= -1 || current >= 1) throw new Error('Domain error');
                    result = Math.atanh(current);
                    break;
                    
                // LOGARITHMIC FUNCTIONS
                case 'log': 
                    if (current <= 0) throw new Error('Domain error');
                    result = Math.log10(current);
                    break;
                case 'ln': 
                    if (current <= 0) throw new Error('Domain error');
                    result = Math.log(current);
                    break;
                case 'log2': 
                    if (current <= 0) throw new Error('Domain error');
                    result = Math.log2(current);
                    break;
                case 'exp': 
                    result = Math.exp(current);
                    break;
                case 'pow10': 
                    result = Math.pow(10, current);
                    break;
                case 'pow2':
                    result = Math.pow(2, current);
                    break;
                    
                //OTHER FUNCTIONS
                case 'factorial': 
                    if (!Number.isInteger(current) || current < 0 || current > 170) throw new Error('Invalid input');
                    result = this.factorial(current);
                    break;
                case 'abs': 
                    result = Math.abs(current);
                    break;
                case 'mod': 
                    this.chooseOperation('mod');
                    return;
                case 'rand': 
                    result = Math.random();
                    break;
                case 'ee': 
                    this.currentOperand = current.toString() + 'e';
                    return;
                case 'npr': 
                    if (!Number.isInteger(this.previousOperand) || !Number.isInteger(current) || 
                        current < 0 || this.previousOperand < current) {
                        throw new Error('Invalid input');
                    }
                    result = this.permutations(this.previousOperand, current);
                    break;
                case 'ncr': 
                    if (!Number.isInteger(this.previousOperand) || !Number.isInteger(current) || 
                        current < 0 || this.previousOperand < current) {
                        throw new Error('Invalid input');
                    }
                    result = this.combinations(this.previousOperand, current);
                    break;
                    
                //STATISTICAL FUNCTIONS
                case 'mean': 
                    this.addToStatistics(current);
                    result = this.calculateMean();
                    break;
                case 'stddev': 
                    this.addToStatistics(current);
                    result = this.calculateStdDev();
                    break;
                case 'sum': 
                    this.addToStatistics(current);
                    result = this.statistics.sum;
                    break;
                case 'variance': 
                    this.addToStatistics(current);
                    result = this.calculateVariance();
                    break;
                    
                //  POWER FUNCTION 
                case 'power':
                    this.chooseOperation('power');
                    return;
                default:
                    return;
            }
            this.currentOperand = this.formatResult(result);
            this.isNewCalculation = true;
        } catch (error) {
            this.currentOperand = 'Error: ' + error.message;
        }
    }
    
    // FACTORIAL CALCULATION 
    factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }
    
    // MEMORY OPERATIONS 
    memoryFunction(action) {
        this.saveToHistory();
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        
        switch (action) {
            case 'mc':
                this.memory = 0;
                this.hasMemory = false;
                this.updateMemoryIndicator();
                break;
            case 'mr':
                this.currentOperand = this.formatResult(this.memory);
                this.isNewCalculation = true;
                break;
            case 'm-plus':
                this.memory += current;
                this.hasMemory = true;
                this.updateMemoryIndicator();
                break;
            case 'm-minus':
                this.memory -= current;
                this.hasMemory = true;
                this.updateMemoryIndicator();
                break;
            case 'ms': 
                this.memory = current;
                this.hasMemory = true;
                this.updateMemoryIndicator();
                break;
        }
    }
    
    // ANGLE MODE TOGGLE
    toggleAngleMode() {
        this.saveToHistory();
        this.isRadians = !this.isRadians;
        this.updateAngleIndicator();
    }
    updateAngleIndicator() {
        this.angleIndicator.textContent = this.isRadians ? 'RAD' : 'DEG';
    }
    
    // NUMBER FORMATTING 
    formatResult(num) {
        if (typeof num === 'string') return num; 
        
        if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-12 && num !== 0)) {
            return num.toExponential(8);
        }
        
        const numStr = num.toString();
        if (numStr.includes('e')) return numStr;

        const rounded = Math.round(num * 1e12) / 1e12;
        return rounded.toString();
    }
    
    getDisplayNumber(number) {
        if (typeof number === 'string') return number;
        
        const stringNumber = number.toString();
        if (stringNumber.includes('e')) return stringNumber;
        
        const [integer, decimal] = stringNumber.split('.');
        let integerDisplay;
        
        if (integer === '') {
            integerDisplay = '0';
        } else {
            integerDisplay = parseFloat(integer).toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }
        
        if (decimal != null) {
            const limitedDecimal = decimal.length > 8 ? decimal.substring(0, 8) : decimal;
            return `${integerDisplay}.${limitedDecimal}`;
        } else {
            return integerDisplay;
        }
    }
    
    // UPDATE DISPLAY 
    updateDisplay() {
        this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation) {
            let operationSymbol = this.operation;
            switch (this.operation) {
                case '*': operationSymbol = '×'; break;
                case '÷': operationSymbol = '÷'; break;
                case 'power': operationSymbol = '^'; break;
                case 'mod': operationSymbol = 'mod'; break;
            }
            this.previousOperandElement.textContent = 
                `${this.getDisplayNumber(this.previousOperand)} ${operationSymbol}`;
        } else {
            this.previousOperandElement.textContent = '';
        }
    }
}

// DOM INITIALIZATION
const calculator = new ScientificCalculator(
    document.getElementById('previous-operand'),
    document.getElementById('current-operand')
);

const calculatorElement = document.getElementById('calculator');
const advancedFunctions = document.querySelector('.advanced-functions');
const basicModeBtn = document.getElementById('basic-mode');
const scientificModeBtn = document.getElementById('scientific-mode');
const advancedModeBtn = document.getElementById('advanced-mode');

let currentMode = 'basic';

// EVENT LISTENERS FOR BUTTONS
document.querySelectorAll('[data-number]').forEach(button => {
    button.addEventListener('click', () => {
        if (calculator.currentOperand.includes('Error')) {
            calculator.clear();
        }
        calculator.appendNumber(button.textContent);
        calculator.updateDisplay();
    });
});
document.querySelectorAll('[data-operation]').forEach(button => {
    button.addEventListener('click', () => {
        if (calculator.currentOperand.includes('Error')) {
            calculator.clear();
        }
        
        const operation = button.dataset.operation;
        
        if (operation === '=') {
            calculator.compute(); 
        } else if (['+', '-', '*', '÷', '%', 'mod', 'power'].includes(operation)) {
            calculator.chooseOperation(operation); 
        } else {
            calculator.scientificFunction(operation); 
        }
        
        calculator.updateDisplay();
    });
});

document.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        
        if (calculator.currentOperand.includes('Error')) {
            calculator.clear();
        }
        
        if (action === 'clear') {
            calculator.clear(); 
        } else if (action === 'delete') {
            calculator.delete(); 
        } else if (action === 'angle-toggle') {
            calculator.toggleAngleMode(); 
        } else if (action === 'clear-stats') {
            calculator.clearStatistics(); 
        } else if (['mc', 'mr', 'm-plus', 'm-minus', 'ms'].includes(action)) {
            calculator.memoryFunction(action); 
        }
        
        calculator.updateDisplay();
    });
});

// MODE TOGGLE FUNCTION 
function setMode(mode) {
    currentMode = mode;
    
    basicModeBtn.classList.remove('active');
    scientificModeBtn.classList.remove('active');
    advancedModeBtn.classList.remove('active');
    
    switch(mode) {
        case 'basic':
            advancedFunctions.classList.add('hidden'); 
            basicModeBtn.classList.add('active');
            break;
        case 'scientific':
            advancedFunctions.classList.add('hidden');
            scientificModeBtn.classList.add('active');
            break;
        case 'advanced':
            advancedFunctions.classList.remove('hidden');
            advancedModeBtn.classList.add('active');
            break;
    }
}

basicModeBtn.addEventListener('click', () => setMode('basic'));
scientificModeBtn.addEventListener('click', () => setMode('scientific'));
advancedModeBtn.addEventListener('click', () => setMode('advanced'));

// KEYBOARD SUPPORT 
document.addEventListener('keydown', (event) => {
    if ('0123456789.+-*/%=^'.includes(event.key)) {
        event.preventDefault();
    }
    
    // Number keys
    if (event.key >= '0' && event.key <= '9' || event.key === '.') {
        calculator.appendNumber(event.key);
        calculator.updateDisplay();
    }
    
    // Operation keys
    if (event.key === '+') {
        calculator.chooseOperation('+');
        calculator.updateDisplay();
    }
    if (event.key === '-') {
        calculator.chooseOperation('-');
        calculator.updateDisplay();
    }
    if (event.key === '*') {
        calculator.chooseOperation('*');
        calculator.updateDisplay();
    }
    if (event.key === '/') {
        calculator.chooseOperation('÷');
        calculator.updateDisplay();
    }
    if (event.key === '%') {
        calculator.chooseOperation('%');
        calculator.updateDisplay();
    }
    if (event.key === '^') {
        calculator.chooseOperation('power');
        calculator.updateDisplay();
    }
    
    // Equals and Enter
    if (event.key === 'Enter' || event.key === '=') {
        calculator.compute();
        calculator.updateDisplay();
    }
    
    // Clear (Escape)
    if (event.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
    
    // Delete (Backspace or Delete)
    if (event.key === 'Backspace' || event.key === 'Delete') {
        calculator.delete();
        calculator.updateDisplay();
    }
    
    // KEYBOARD SHORTCUTS
    if (event.key === 'z' && event.ctrlKey) {
        if (calculator.undo()) {
            calculator.updateDisplay();
        }
    }
    // Redo (Ctrl+Y)
    if (event.key === 'y' && event.ctrlKey) {
        if (calculator.redo()) {
            calculator.updateDisplay();
        }
    }
    
    // Special shortcuts
    if (event.key === 'p' && event.ctrlKey) {
        calculator.scientificFunction('pi');
        calculator.updateDisplay();
    }
    if (event.key === 'r' && event.ctrlKey) {
        calculator.toggleAngleMode();
        calculator.updateDisplay();
    }
});

// INITIALIZATION 
calculator.updateDisplay();