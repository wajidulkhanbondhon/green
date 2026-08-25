# 🌱 Green Earth — Tree Planting Website

A responsive Green Earth tree-planting website built with **HTML, CSS, and Vanilla JavaScript**. Plant data and categories are loaded dynamically from the Programming Hero Open API.

## Run the project

1. Open the project folder in VS Code.
2. Run `index.html` with **Live Server** (recommended).
3. Make sure your browser has internet access so the API requests can load.

## API Endpoints

- All Plants: `https://openapi.programming-hero.com/api/plants`
- All Categories: `https://openapi.programming-hero.com/api/categories`
- Plants by Category: `https://openapi.programming-hero.com/api/category/${id}`
- Plant Details: `https://openapi.programming-hero.com/api/plant/${id}`

## Features

- Responsive navbar, hero banner, campaign information, impact cards and footer.
- Categories load dynamically on the left.
- Clicking a category loads that category's plants.
- Plants appear in a responsive card grid.
- Clicking a plant name opens a details modal and fetches the plant details endpoint.
- Add to Cart, quantity grouping, total calculation and remove functionality.
- Loading spinner while API data is being fetched.
- Active category button state.
- Plant-a-tree form with basic validation and success toast.
- Mobile navigation.

## Assignment Questions

### 1. What is the difference between `var`, `let`, and `const`?

`var`, `let`, and `const` are used to declare variables in JavaScript.

- **var:** Function-scoped and can be redeclared and reassigned. It is the older variable declaration style and can sometimes create unexpected scope behavior.
- **let:** Block-scoped and can be reassigned, but cannot be redeclared in the same scope.
- **const:** Block-scoped and cannot be reassigned after initialization. For objects and arrays, the variable binding cannot change, although their internal properties/elements can still be changed.

For modern JavaScript, prefer `const` by default and use `let` when reassignment is necessary.

### 2. What is the difference between `map()`, `forEach()`, and `filter()`?

- **map():** Creates and returns a **new array** by transforming every item.
- **forEach():** Runs a function for every item, mainly for side effects. It does **not** create a useful new array from the callback's return values.
- **filter():** Creates and returns a **new array containing only the items** that pass a condition.

Example:

```js
const prices = [10, 20, 30];
const doubled = prices.map(price => price * 2);       // [20, 40, 60]
prices.forEach(price => console.log(price));          // prints each price
const expensive = prices.filter(price => price > 15); // [20, 30]
```

### 3. What are arrow functions in ES6?

Arrow functions are a shorter syntax for writing functions, introduced in ES6.

```js
const add = (a, b) => a + b;
```

They are especially useful for callbacks such as `map()`, `filter()`, and event handlers. Arrow functions also do not create their own `this`; they use `this` from the surrounding lexical scope.

### 4. How does destructuring assignment work in ES6?

Destructuring lets us extract values from arrays or properties from objects into separate variables.

```js
const plant = { name: 'Neem', price: 120 };
const { name, price } = plant;

const colors = ['green', 'white'];
const [primary, secondary] = colors;
```

This makes code shorter and easier to read when working with API responses and objects.

### 5. Explain template literals in ES6. How are they different from string concatenation?

Template literals use backticks (`` ` ``) and allow variables or expressions to be inserted using `${...}`.

```js
const name = 'Neem';
const price = 120;
const message = `${name} costs ৳${price}`;
```

With traditional string concatenation, the same result would be written as:

```js
const message = name + ' costs ৳' + price;
```

Template literals are generally easier to read, especially when a string contains several variables or multiple lines.
