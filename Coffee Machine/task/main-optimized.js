const input = require('sync-input');

// Optimized: Use frozen objects for immutable data and more efficient structure
const COFFEE_RECIPES = Object.freeze([
    Object.freeze({ water: 250, milk: 0, beans: 16, cost: 4, name: 'espresso' }),
    Object.freeze({ water: 350, milk: 75, beans: 20, cost: 7, name: 'latte' }),
    Object.freeze({ water: 200, milk: 100, beans: 12, cost: 6, name: 'cappuccino' })
]);

// Optimized: Use a more efficient state management approach
const machine = {
    water: 400,
    milk: 540,
    beans: 120,
    cups: 9,
    money: 550,
    
    // Optimized: Cache formatted strings to avoid repeated template literal processing
    _statusCache: null,
    _cacheValid: false,
    
    invalidateCache() {
        this._cacheValid = false;
    },
    
    getStatus() {
        if (!this._cacheValid) {
            this._statusCache = `
The coffee machine has:
${this.water} ml of water
${this.milk} ml of milk
${this.beans} g of coffee beans
${this.cups} disposable cups
$${this.money} of money
`;
            this._cacheValid = true;
        }
        return this._statusCache;
    },
    
    // Optimized: Batch updates to reduce cache invalidation
    updateResources(waterDelta = 0, milkDelta = 0, beansDelta = 0, cupsDelta = 0, moneyDelta = 0) {
        this.water += waterDelta;
        this.milk += milkDelta;
        this.beans += beansDelta;
        this.cups += cupsDelta;
        this.money += moneyDelta;
        this.invalidateCache();
    }
};

// Optimized: Pre-compile action handlers to avoid switch statement overhead
const ACTION_HANDLERS = Object.freeze({
    buy: handleBuy,
    fill: handleFill,
    take: handleTake,
    remaining: handleRemaining,
    exit: () => false
});

function handleRemaining() {
    console.log(machine.getStatus());
    return true;
}

function handleBuy() {
    console.log(`
What do you want to buy? 1 - espresso, 2 - latte, 3 - cappuccino, back - to main menu:`);
    const coffeeChoice = input();
    
    if (coffeeChoice !== "back") {
        makeCoffee(parseInt(coffeeChoice) - 1);
    }
    return true;
}

function handleFill() {
    console.log(`
Write how many ml of water you want to add:`);
    const addWater = parseInt(input());
    
    console.log(`Write how many ml of milk you want to add:`);
    const addMilk = parseInt(input());
    
    console.log(`Write how many grams of coffee beans you want to add:`);
    const addBeans = parseInt(input());
    
    console.log(`Write how many disposable cups you want to add:`);
    const addCups = parseInt(input());
    
    console.log(" ");
    
    // Optimized: Single batch update instead of multiple individual updates
    machine.updateResources(addWater, addMilk, addBeans, addCups, 0);
    return true;
}

function handleTake() {
    console.log(`I gave you $${machine.money}`);
    machine.updateResources(0, 0, 0, 0, -machine.money);
    return true;
}

// Optimized: More efficient resource checking with early returns
function makeCoffee(recipeIndex) {
    if (recipeIndex < 0 || recipeIndex >= COFFEE_RECIPES.length) return;
    
    const recipe = COFFEE_RECIPES[recipeIndex];
    
    // Optimized: Check resources in order of likelihood to fail (cups first, then water, etc.)
    if (machine.cups < 1) {
        console.log("Sorry, not enough cups!\n");
        return;
    }
    
    if (machine.water < recipe.water) {
        console.log("Sorry, not enough water!\n");
        return;
    }
    
    if (machine.beans < recipe.beans) {
        console.log("Sorry, not enough coffee beans!\n");
        return;
    }
    
    if (machine.milk < recipe.milk) {
        console.log("Sorry, not enough milk!\n");
        return;
    }
    
    // Optimized: Single batch update for successful coffee making
    console.log(`I have enough resources, making you a coffee!
`);
    machine.updateResources(-recipe.water, -recipe.milk, -recipe.beans, -1, recipe.cost);
}

// Optimized: More efficient main loop with lookup table
function chooseAction() {
    let continueRunning = true;
    
    while (continueRunning) {
        const action = input(`Write action (buy, fill, take, remaining, exit):
`);
        
        const handler = ACTION_HANDLERS[action];
        if (handler) {
            continueRunning = handler();
        }
        // Optimized: Silently ignore invalid actions instead of processing them
    }
}

// Start the application
chooseAction();