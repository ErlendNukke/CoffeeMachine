const input = require('sync-input');

// I/O Optimized: Pre-compiled messages and input validation
const MESSAGES = Object.freeze({
    MENU: 'Write action (buy, fill, take, remaining, exit):',
    COFFEE_MENU: '\nWhat do you want to buy? 1 - espresso, 2 - latte, 3 - cappuccino, back - to main menu:',
    WATER_PROMPT: '\nWrite how many ml of water you want to add:',
    MILK_PROMPT: 'Write how many ml of milk you want to add:',
    BEANS_PROMPT: 'Write how many grams of coffee beans you want to add:',
    CUPS_PROMPT: 'Write how many disposable cups you want to add:',
    SUCCESS_COFFEE: 'I have enough resources, making you a coffee!\n',
    ERRORS: {
        WATER: 'Sorry, not enough water!\n',
        MILK: 'Sorry, not enough milk!\n',
        BEANS: 'Sorry, not enough coffee beans!\n',
        CUPS: 'Sorry, not enough cups!\n'
    }
});

const COFFEE_RECIPES = Object.freeze([
    Object.freeze({ water: 250, milk: 0, beans: 16, cost: 4 }),
    Object.freeze({ water: 350, milk: 75, beans: 20, cost: 7 }),
    Object.freeze({ water: 200, milk: 100, beans: 12, cost: 6 })
]);

// I/O Optimized: Input validation and sanitization
class InputValidator {
    static validateNumber(input, min = 0, max = Number.MAX_SAFE_INTEGER) {
        const num = parseInt(input);
        return !isNaN(num) && num >= min && num <= max ? num : null;
    }
    
    static validateAction(input) {
        const validActions = ['buy', 'fill', 'take', 'remaining', 'exit'];
        return validActions.includes(input.toLowerCase()) ? input.toLowerCase() : null;
    }
    
    static validateCoffeeChoice(input) {
        if (input === 'back') return 'back';
        const choice = this.validateNumber(input, 1, 3);
        return choice !== null ? choice - 1 : null;
    }
}

// I/O Optimized: Output buffering for better performance
class OutputBuffer {
    constructor() {
        this.buffer = [];
        this.flushThreshold = 5; // Flush after 5 messages
    }
    
    add(message) {
        this.buffer.push(message);
        if (this.buffer.length >= this.flushThreshold) {
            this.flush();
        }
    }
    
    flush() {
        if (this.buffer.length > 0) {
            console.log(this.buffer.join(''));
            this.buffer = [];
        }
    }
    
    immediate(message) {
        this.flush();
        console.log(message);
    }
}

const outputBuffer = new OutputBuffer();

const machine = {
    water: 400,
    milk: 540,
    beans: 120,
    cups: 9,
    money: 550,
    
    _statusCache: null,
    _cacheValid: false,
    
    invalidateCache() {
        this._cacheValid = false;
    },
    
    getStatus() {
        if (!this._cacheValid) {
            this._statusCache = `\nThe coffee machine has:\n${this.water} ml of water\n${this.milk} ml of milk\n${this.beans} g of coffee beans\n${this.cups} disposable cups\n$${this.money} of money\n`;
            this._cacheValid = true;
        }
        return this._statusCache;
    },
    
    updateResources(waterDelta = 0, milkDelta = 0, beansDelta = 0, cupsDelta = 0, moneyDelta = 0) {
        this.water += waterDelta;
        this.milk += milkDelta;
        this.beans += beansDelta;
        this.cups += cupsDelta;
        this.money += moneyDelta;
        this.invalidateCache();
    },
    
    // I/O Optimized: Batch resource checking
    hasResources(recipe) {
        return this.cups >= 1 && 
               this.water >= recipe.water && 
               this.beans >= recipe.beans && 
               this.milk >= recipe.milk;
    },
    
    getFirstMissingResource(recipe) {
        if (this.cups < 1) return 'CUPS';
        if (this.water < recipe.water) return 'WATER';
        if (this.beans < recipe.beans) return 'BEANS';
        if (this.milk < recipe.milk) return 'MILK';
        return null;
    }
};

// I/O Optimized: Efficient input collection with validation
function collectFillInputs() {
    const inputs = {};
    
    outputBuffer.immediate(MESSAGES.WATER_PROMPT);
    let waterInput = input();
    inputs.water = InputValidator.validateNumber(waterInput, 0, 10000);
    if (inputs.water === null) inputs.water = 0;
    
    outputBuffer.immediate(MESSAGES.MILK_PROMPT);
    let milkInput = input();
    inputs.milk = InputValidator.validateNumber(milkInput, 0, 10000);
    if (inputs.milk === null) inputs.milk = 0;
    
    outputBuffer.immediate(MESSAGES.BEANS_PROMPT);
    let beansInput = input();
    inputs.beans = InputValidator.validateNumber(beansInput, 0, 10000);
    if (inputs.beans === null) inputs.beans = 0;
    
    outputBuffer.immediate(MESSAGES.CUPS_PROMPT);
    let cupsInput = input();
    inputs.cups = InputValidator.validateNumber(cupsInput, 0, 1000);
    if (inputs.cups === null) inputs.cups = 0;
    
    return inputs;
}

const ACTION_HANDLERS = Object.freeze({
    buy: () => {
        outputBuffer.immediate(MESSAGES.COFFEE_MENU);
        const coffeeChoice = input();
        const validatedChoice = InputValidator.validateCoffeeChoice(coffeeChoice);
        
        if (validatedChoice !== null && validatedChoice !== 'back') {
            makeCoffee(validatedChoice);
        }
        return true;
    },
    
    fill: () => {
        const inputs = collectFillInputs();
        outputBuffer.immediate(' ');
        machine.updateResources(inputs.water, inputs.milk, inputs.beans, inputs.cups, 0);
        return true;
    },
    
    take: () => {
        outputBuffer.immediate(`I gave you $${machine.money}`);
        machine.updateResources(0, 0, 0, 0, -machine.money);
        return true;
    },
    
    remaining: () => {
        outputBuffer.immediate(machine.getStatus());
        return true;
    },
    
    exit: () => false
});

// I/O Optimized: Fast resource checking and error reporting
function makeCoffee(recipeIndex) {
    const recipe = COFFEE_RECIPES[recipeIndex];
    if (!recipe) return;
    
    if (machine.hasResources(recipe)) {
        outputBuffer.immediate(MESSAGES.SUCCESS_COFFEE);
        machine.updateResources(-recipe.water, -recipe.milk, -recipe.beans, -1, recipe.cost);
    } else {
        const missingResource = machine.getFirstMissingResource(recipe);
        outputBuffer.immediate(MESSAGES.ERRORS[missingResource]);
    }
}

// I/O Optimized: Main loop with input validation and error handling
function chooseAction() {
    let continueRunning = true;
    
    while (continueRunning) {
        outputBuffer.flush(); // Ensure any buffered output is displayed
        
        const action = input(`${MESSAGES.MENU}\n`);
        const validatedAction = InputValidator.validateAction(action);
        
        if (validatedAction) {
            const handler = ACTION_HANDLERS[validatedAction];
            if (handler) {
                continueRunning = handler();
            }
        }
        // Invalid actions are silently ignored for better UX
    }
    
    outputBuffer.flush(); // Final flush on exit
}

chooseAction();