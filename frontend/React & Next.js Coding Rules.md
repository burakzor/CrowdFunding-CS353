React & Next.js Coding Rules   

1. Component Design & Architecture   

1.1 Prefer Server Components by Default   

? 
Why We Do It That Way 

    React Server Components reduce the amount of JavaScript sent to the client, improving load times and rendering speed.  

    They execute exclusively on the server, where business logic and secure data access can be handled efficiently.  

    By defaulting to Server Components, we achieve better scalability, enhanced SEO, and clearer separation of concerns.  

If There Are Multiple Valid Options   

? When should I use use client instead of the default Server Component?   

Use use client only when necessary. These cases include:  

    [ ] Local or global state management using hooks like useState, useReducer, useContext.  

    [ ] Side effects or lifecycle methods with useEffect, useLayoutEffect.  

    [ ] Access to browser APIs (window, localStorage, navigator).  

    [ ] Event handlers like onClick, onChange, onSubmit.  

    [ ] React features that are inherently client-side, such as portals, dynamic animations, or media queries via hooks.  

    Note: Avoid marking entire feature components as use client unless the majority of its content depends on browser interaction.  

Anti-patterns   

    [ ] Adding use client without validating its need   

    [ ] Wrapping layouts or entire pages in client components   

    [ ] Fetching async data client-side when it can be handled on the server   

1.2 Breaking the UI into a Component Hierarchy   

Before building any component, visually break down the UI into logical building blocks — just like you'd break a large function into smaller parts. This is a foundational step in building clean, scalable components.  

Start by drawing boxes around each component and subcomponent in Figma. Since we collaborate with @Elif, many of the components may already be named — reuse those names to stay aligned with design.  

? 
Why We Do It That Way 

    Building with a clear hierarchy enforces the Single Responsibility Principle at the UI level.  

    Starting from visual groupings reduces over-engineering and unnecessary abstraction.  

    Helps prevent bloated components with tangled logic and deeply nested JSX.  

    Encourages reuse and isolation — leading to better performance, easier testing, and maintainable code.  

    Keeps communication clear between developers and designers when components share the same names and structure.  

Guidelines   

    One logic per component: Break down logic and rendering responsibilities early.  

    Optimize re-renders: Isolate stateful/interactive parts from static ones.  

    Decompose fearlessly: Even if UI sections aren't visually distinct, create logical separation.  

    Follow naming consistency: Align with Figma component names when possible.  

    Structure before interactivity: Start static, layer interactivity second.  

    Break down complex components into smaller, focused ones with single responsibilities.  

    Don't overcomplicate things while separating the components into pieces.  

    [x] Identify logical separations in UI or behavior, even if they are not visually apparent.  

Anti-patterns   

    [x] Dumping everything into a single Page.tsx or Container.tsx file   

    [x] Skipping separation because "it's a small component for now"   

    [x] Adding interactivity before defining layout and structure   

    [x] Ignoring design-driven naming conventions or building one-off variations   

!! 
Functional Components Only 

Class components are strictly forbidden in our codebase.   

    [ ] All components must be written as functional components. There are no exceptions to this rule.  

    [ ] Class components are outdated, harder to maintain, and incompatible with many of React's most valuable features — including hooks, streaming, and future concurrent rendering optimizations.  

    [ ] As a team, we align on the modern React standard.  

    If you encounter a class component in legacy code or a PR, it must be refactored to a functional component immediately.  

2. Prop Strategy & Component Hygiene   

2.1 Passing Props Across Components Clean   

? 
Why We Do It That Way 

Props are the primary method of component communication in React. Misusing them — especially in combination with Context — creates unpredictable behavior, increases technical debt, and introduces hard-to-find bugs.  

Example Bug: Context provides a serviceType, but the same value was mistakenly passed as a prop into a child component, which led to overriding the intended value and causing a UI bug. These problems will compound as more developers and features are added.  

Guidelines   

    Never pass props that override existing Context unless absolutely necessary.  

TypeScript

// Good practice
function ServiceCard() {
  const { serviceType } = useServiceContext(); // [cite: 69]
  return (
    <Card>
      <CardTitle>{services[serviceType].name}</CardTitle>
      <CardBody>
        <ServiceList />
      </CardBody>
    </Card> // [cite: 76]
  ); // [cite: 77]
}

function ServiceList() {
  const { serviceType } = useServiceContext(); // [cite: 80]
  return (
    <ul>
      {services[serviceType].products.map((props) => (
        <li key={props.key}>
          <ServiceListItem {...props}/>
        </li>
      ))}
    </ul>
  ); // [cite: 90]
}

    You may pass context-derived values as props only to components that are pure presentational (i.e., do not read context themselves, and do not pass values further down).  

TypeScript

// Good practice
function ProductCard() {
  const { serviceType } = useServiceContext(); // [cite: 95]
  const { name, color } = services[serviceType]; // [cite: 96]
  return <GeneralVisualLabel label={name} color={color} />; // [cite: 97]
}

function GeneralVisualLabel({ label, color }: { label: string; color: string }) { // [cite: 99]
  return (
    <span style={{ color }}>
      {label}
    </span> // [cite: 102]
  ); // [cite: 103]
}

    Follow a strategy: Prop overrides Context only when defined explicitly.  

    Don't blindly use spread syntax ({...props}) unless it's a generic wrapper.  

    Avoid mixing controlled and uncontrolled inputs.  

2.2 Avoid Passing Dispatcher Functions Directly as Prop (setState vs onAction)   

? 
Why We Do It That Way 

Encapsulation is key. When parent components expose raw setState functions to children, those children become tightly coupled to their parent's state logic. Instead, define domain-specific event handlers:  
TypeScript

// Preferred
<MyComponent onToggle={() => setIsOpen(!isOpen)} /> // [cite: 114]

// X Avoid
<MyComponent setIsOpen={setIsOpen} /> // [cite: 116]

? 
Q&A: Should I Pass a setState Function to a Child Component? 

Golden Rule: Children should not mutate parent state directly unless they're reusable, isolated, or act as fully-controlled form elements.  

    ? Q1: Is this child a visual controller (e.g., modal, dropdown, switch)? Avoid passing setState directly. Instead, ask yourself: "What intent is the parent trying to express?"   

        [x] Close modal → onClose   

        [x] Toggle something → onToggle   

        [x] Select an option → onSelect(option)   

        [x] Update a value → onChange(newValue)   

    These function names describe domain intent, not implementation detail (like setIsOpen).  

    ? Q2: Does the child need to know what kind of side effects will happen when it calls the prop? Avoid giving it raw access to state setters.  

    Example (X Leaky abstraction):   
    TypeScript

    <Modal setIsOpen={setIsModalOpen} /> // [cite: 136]

    Now the Modal might call setIsOpen(false) on unmount, cancel, overlay click, etc. It knows it's mutating state directly — that's too much control.  

Recommended Pattern   
TypeScript

// Abstracted and safe
<Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} /> // [cite: 142]

Now:

    The Modal doesn't know or care about state.  

    The parent owns the state logic.  

    You can safely enhance onClose later (e.g., add tracking, confirmation, etc.).  

! 
Developer Checklist 

Ask yourself these 3 questions before passing a setState function:  
[x] Question	Should you pass setState?	What to do instead
Does the child only need to express intent (e.g., close, toggle, change)?	[x] No	Use onClose, onToggle, onChange
Will the handler need to trigger other side effects (e.g., analytics, validation)?	[x] No	Wrap setState in a domain handler
Could this component ever be reused with a different state mechanism (e.g., context)?	[x] No	Hide setState inside an intent function

Why This Matters   

Passing setState exposes internal state and ties the child to the parent's implementation. It kills encapsulation and makes components harder to test, reuse, and evolve.  

[x] RED FLAGS - Don't pass setX if...   

    Question: "Do I need to expose setX because the child needs to know what to do?"   

        Why It's Wrong: That's business logic — don't let children decide.  

    Question: "Am I trying to reuse the same child in different contexts?"   

        Why It's Wrong: Then decouple logic from UI; pass intent, not control.  

    Question: "Is my child now dependent on state shape?"   

        Why It's Wrong: You've just tightly coupled the two — a future refactor will break everything.  

2.3 Keep State Local Unless It Must Be Shared   

? 
Why We Do It That Way 

Localizing state:

    Prevents unintended re-renders   

    Simplifies debugging   

    Makes components easier to understand and maintain   

Only lift state if sibling or parent-child communication requires it.  
TypeScript

// Local state
function ToggleButton() {
  const [open, setOpen] = useState(false); // [cite: 172]
}

// Lifted when necessary
function Parent() {
  const [open, setOpen] = useState(false); // [cite: 177]
  return <Child open={open} onToggle={() => setOpen(!open)} /> // [cite: 178]
}

3. Component Structure & Style   

3.1 Do Not Define Components Inside Other Components   

? 
Why We Do It That Way 

Defining components inside other components causes more harm than good:

    They are re-created on every parent render, breaking memoization, reference equality, and hook dependency checks.  

    They pollute the logic of the parent component, making the file harder to read, maintain, and test.  

    They're tightly coupled to the parent scope and cannot be reused elsewhere.  

    Even though React allows it, doing so contradicts our goals of performance, isolation, and clean architecture.  

Anti-patterns   
TypeScript

function ParentComponent() {
  function ChildComponent() {
    return <div>Bad pattern</div>; // [cite: 191]
  }
  return <ChildComponent />; // [cite: 193]
}

[x] Do this instead   
TypeScript

// ChildComponent.tsx
export default function ChildComponent() {
  return <div>Better pattern</div>; // [cite: 198]
}

// ParentComponent.tsx
import ChildComponent from './ChildComponent'; // [cite: 201]
function ParentComponent() {
  return <ChildComponent />; // [cite: 204]
}

3.2 Extract Constants and Functions Outside the Component Body   

? 
Why We Do It That Way 

Functions and constants defined inside a component get re-created on every render. This:  

    Breaks useMemo, useCallback, and React.memo optimizations.  

    Increases memory usage and CPU cycles.  

    Makes the component harder to scan by mixing logic with UI.  

    We write clean components by separating rendering logic from static/utility logic.  

Extract Functions and Constants Like This:   
TypeScript

// Outside the component
const emptyListFallback = 'No items to display'; // [cite: 217]

function getFilteredItems(items: Item[]) {
  return items.filter(item => item.available); // [cite: 220]
}

function ProductList({ items }: Props) { // [cite: 221]
  const filtered = getFilteredItems(items); // [cite: 222]
  return <div>{filtered.length ? ... : emptyListFallback}</div>; // [cite: 222, 223]
}

Anti-patterns   
TypeScript

function ProductList({ items }: Props) { // [cite: 226]
  const emptyListFallback = 'No items to display'; // X recreated on every render [cite: 227]
  function getFilteredItems() {
    // X breaks referential equality [cite: 229]
    return items.filter(item => item.available); // [cite: 231]
  }
  const filtered = getFilteredItems(); // [cite: 233]
}

2.5 React key Prop Usage   

Whenever rendering a list of JSX elements (via loops, .map(), .filter() or a manually defined array), you must provide a key prop for each element.  

    Important Developer Note: Don't add a key just to silence a warning or "in case it helps." Use key when it's actually needed — and use it correctly.  

? 
Why We Do It That Way 

React uses the key to track which items have changed, been added, or been removed between renders. It improves performance and prevents UI bugs — but only when:  

    You're rendering an array of elements   

    The order of those elements may change   

    React needs to identify elements across renders   

Adding a key randomly or unnecessarily does nothing and can confuse other developers or suggest that something is dynamic when it's not.  

When to Use key   

    Inside loop calls that return JSX like map(...), .filter(...), etc.  

    When rendering a dynamic array of JSX nodes.  

    When using fragments (<>) inside loops (never forget to convert an empty fragment element to React.Fragment).  

Avoid this:   
TypeScript

users.map(({name, surname, age}) => ( // [cite: 252]
  <>
    <strong>{name}</strong> {surname} is {age} y.o.
  </>
)); // (This causes hydration problems) [cite: 256]

Use this instead:   
TypeScript

users.map(({name, surname, age}) => ( // [cite: 258]
  <React.Fragment key={`${name}-${surname}-${age}`}>
    <strong>{name}</strong> {surname} is {age} y.o.
  </React.Fragment> // [cite: 261]
)); // [cite: 262]

Good Examples   
TypeScript

// Mapping with unique ID
data.map(item => <Card key={item.id} {...item} />); // [cite: 265]

// JSX list defined manually
const steps = [
  <Step key="start" />, // [cite: 268]
  <Step key="middle" />, // [cite: 269]
  <Step key="end" /> // [cite: 270]
]; // [cite: 271]

Anti-patterns   
TypeScript

// X Missing key
items.map(item => <Card {...item} />); // [cite: 274]

// X Unnecessary key on single element (not in an array)
return <Card key={item.id} />; // [cite: 275]

// X Using index as key for dynamic list
items.map((item, index) => <Card key={index} {...item} />); // [cite: 277]

Notes & Best Practices   

    Prefer a stable, unique ID (like item.id) over using array indexes.  

    Only use index as a key if:

        The list is static   

        The list will never be reordered, filtered, or inserted into   

    key is not passed as a prop; React uses it internally.  

    !! Don't add key to regular components outside of lists that have nothing to do with key prop — it's meaningless and misleading.   

3.4 Use Default Exports for Components   

? 
Why We Do It That Way 

    Promotes consistency in how components are imported   

    Avoids named import mismatch errors   

    Better aligns with dynamic component loading strategies   

TypeScript

// V Good
export default function Card() {} // [cite: 291]

// X Avoid
export const Card = () => {} // [cite: 293]

3.5 Structure: Imports → Interface → Function → Export   

A consistent structure speeds up code review and onboarding. It also enables better tooling support.  
TypeScript

// Component Template
import styles from './Card.module.scss'; // [cite: 298]

interface CardProps { // [cite: 299]
  title: string; // [cite: 300]
} // [cite: 301]

export default function Card({ title }: CardProps) { // [cite: 302]
  return <div className={styles.card}>{title}</div>; // [cite: 303]
} // [cite: 304]

3.6 Avoid React.FC, NextPage, and Unnecessary Generics   
TypeScript

// V Good
interface ButtonProps { // [cite: 307]
  onClick: () => void; // [cite: 308]
} // [cite: 309]
function Button({ onClick }: ButtonProps) {} // [cite: 310]

// X Avoid
const Button: React.FC<ButtonProps> = ({ onClick }: { onClick: () => void }) => {} // [cite: 312]

These generic wrappers add unnecessary overhead and reduce type clarity.  

3.6.1 Use interface for Props (Preferably)   
TypeScript

interface UserCardProps { // [cite: 315]
  userId: string; // [cite: 316]
} // [cite: 317]

Using interface makes it easier to extend types for HOCs and maintain component typings over time.  

3.7 Internal vs External Navigation in Next.js   

    [ ] Use <Link> from next/link for internal routes within the application.  

    [ ] Use HTML <a> tags for external URLs.  

    Do not mix these two. Each has a specific role and behavior in a Next.js App Router environment.  

? 
Why We Do It That Way 

Using the correct link component is essential for proper routing, performance, and accessibility.  

    next/link enables client-side navigation, which avoids full page reloads and preserves React state and context.  

    <a> is required for external sites, where full page reload and external navigation behavior (like new tabs or rel attributes) is necessary.  

Failing to follow this can lead to broken links, lost scroll position, or improper SEO behavior.  

Internal Navigation: Use <Link />   
TypeScript

import Link from 'next/link'; // [cite: 331]
<Link href="/kredi">Kredi</Link> // [cite: 332]

Benefits:

    Enables seamless client-side routing   

    Preserves React context and scroll state   

    Supports code splitting and route prefetching (though we don't use prefetch aggressively)   

External Navigation: Use <a />   

Use regular anchor (<a>) tags when linking to:

    External websites (e.g. Google, GitHub)   

    Third-party tools (e.g. analytics dashboards)   

    Any domain that is not part of your internal route system   

HTML

<a href="https://google.com" target="_blank" rel="noopener noreferrer">
  Visit Google
</a> ```

**Best Practices:**
* Always add `target="_blank"` and `rel="noopener noreferrer"` for external links that open in new tabs[cite: 345].
* Avoid using `<Link href="https://...">` — this will not behave correctly and is not supported[cite: 346].

#### Anti-patterns [cite: 347]
* [x] **Using `<Link>` for external URLs:** It does not preserve expected external navigation behavior (e.g., open in new tab, no SPA behavior)[cite: 348, 349].
* [x] **Using `<a>` for internal routes:** Causes full page reloads, breaks app state and transitions[cite: 350, 351].
* [x] **Forgetting `rel="noopener noreferrer"` on `target="_blank"` links:** Security and performance risks[cite: 352, 353].

---

## 4. Hooks & Logic Organization [cite: 354]

### 4.1 Every Custom Hook Must Start with `use` [cite: 355]
Naming convention is critical for React to track hook calls and avoid runtime errors[cite: 356].

```tsx
// V Good
function useProductFilter() {} // [cite: 357]

// X Avoid
function productFilterHook() {} // [cite: 358]

4.2 React Performance Hooks Usage (useMemo, useCallback)   

? 
Why We Do It That Way 

Hooks like useMemo and useCallback are not performance magic — they're tools that can prevent unnecessary recalculations only when the operation is truly expensive or the reference identity matters (e.g. when memoized children depend on it). In most cases, they are overused, leading to:  

    More complexity   

    Harder-to-read code   

    Worse performance due to unnecessary tracking and allocations on every render   

That's why we use them selectively, with a clear benefit and reasoning.  

When It's Okay to Use useMemo / useCallback   

    [x] You are passing a function or value to a memoized child component (React.memo, memo(), etc.)   

    [x] You're seeing clear performance bottlenecks in profiling tools   

    [x] The calculation is computationally expensive, and memoization clearly saves CPU cycles   

    [x] You cannot move the logic to a static utility due to its dependency on internal component state   

Metrics & Mindset for Using These Hooks   

Ask yourself:   

    Is this function/value actually causing unnecessary renders?   

    Can I extract this logic outside the component (pure function, helper, selector)?   

    Is the component I'm optimizing measurably slow without memoization?   

    Would this optimization pass a before/after profiler check?   

    Important: If you're using useCallback or useMemo "just in case" — you're likely introducing noise, not optimization.  

[x] Our Preferred Pattern: Extract Instead of Memoizing   
TypeScript

// utils/formatters.ts
export function formatPrice(price: number): string { // [cite: 384]
  return `$${price.toFixed(2)}`; // [cite: 385]
}

// Component.tsx
import { formatPrice } from '@/utils/formatters'; // [cite: 388]
function PriceLabel({ amount }: { amount: number }) { // [cite: 389]
  return <span>{formatPrice(amount)}</span>; // [cite: 390]
}

This eliminates the need for useMemo, keeps code cleaner, and improves testability.  

Anti-patterns   

    [x] const memoizedPrice = useMemo(() => formatPrice(price), [price]); // Over-engineered for no reason   

    [x] const handleClick = useCallback(() => setOpen(true), []); // X Preventing re-renders where it doesn't matter   

[x] What To Do Instead   

    Move functions/constants outside the component if possible   

    Use pure utilities over memoized functions   

    Memoize only when necessary, not defensively   

Valid Exception: Define Functions Inside useEffect if They're Only Used There   

Sometimes, defining a function inside a component is fine — only if the function is scoped exclusively inside a useEffect, and does not need to be reused or memoized.  
TypeScript

useEffect(() => { // [cite: 404]
  if (extended) { // [cite: 405]
    function foo() { // [cite: 406]
      const result = ...; // [cite: 407]
      setResult(result); // [cite: 408]
    }
    foo(); // [cite: 410]
  }
}, [extended]); // [cite: 412]

In this case:

    foo is never reused elsewhere.  

    It is defined, used, and discarded inside the same lifecycle block.  

    There is no performance cost and no dependency confusion.  

    If a function is tied to a specific hook's lifecycle and not used outside of it, you don't need to extract or memoize it. This is an exception to our usual "extract everything" preference.  

4.3 Place Hooks, Utils, Types and Constants Near Related Code Under _lib/   
Plaintext

_lib/ [cite: 422]
  _hooks/ [cite: 423]
    useProductSort.ts [cite: 424]
  _utils/ [cite: 425]
    utils.ts [cite: 426]
  _constants/ [cite: 427]
    constants.ts [cite: 428]
  _interfaces/ [cite: 429]
    product.d.ts [cite: 430]

    Don't over-abstract into a global/hooks directory unless hooks are reused across the entire app.  

5. Project Organization & Styling   

5.1 Follow Folder Structure Convention   

    Refer to our Folder Structure Guide.  

    Feature-first structure: Group components, hooks, styles, and tests beside the closest related tree.  

    Keep files short and focused.  

5.2 Use SCSS Modules for Styling   
SCSS

// example scss file
@import 'styles/app/variables'; // [cite: 441]
@import 'styles/app/typographyMixins'; // [cite: 442]

.card { // [cite: 443]
  display: ...; // [cite: 444]
  color: $primaryColor; // [cite: 445]
  gap: ...; // [cite: 446]
  @media only screen and (min-width: $lg) { // [cite: 447]
    display: none; // [cite: 448]
  }
}

.cardHeader { // [cite: 451]
  border-radius: $borderRadiusSM; // [cite: 452]
  @include mobile-header-h2; // [cite: 453]
  @media only screen and (min-width: $lg) { // [cite: 454]
    @include desktop-header-h2; // [cite: 455]
    border-radius: $borderRadiusS; // [cite: 456]
  }
}

To maintain consistency across UI components, always follow these rules when working with SCSS files:  

    [x] Use meaningful names (cardTitle, cardFooter), and place media queries inside class blocks. Avoid using Global styling.  

    Colors:   

        [x] Use predefined color variables from styles/app/variables (e.g., $primaryColor, $secondaryColor).  

    Media Queries & Breakpoints:   

        [x] Write all media queries using the variables defined in styles/app/variables (e.g., $lg, $xl).  

        [x] Place media queries inside the relevant class block — not globally at the bottom of the file.  

    Spacing & Gaps:   

        [x] Use spacing tokens (e.g., $spacingXS, $spacingMD, $spacingXL) for gap, margin, padding.  

    Border Radius:   

        [x] Use tokens like $borderRadiusSM, $borderRadiusS from styles/app/variables.  

    Typography:   

        [x] Always use text styles from styles/app/typographyMixins (e.g., @include mobile-header-h2).  

        [x] Override styles for larger breakpoints using the appropriate responsive mixins (e.g., @include desktop-header-h2).  

    Remember: Design tokens and mixins exist to prevent fragmentation and visual bugs. Consistency is a feature — not an afterthought.  

[x] SCSS Anti-patterns   

    [x] Deep selector nesting (e.g. .parent .child .grandchild {...})   

    [x] Defining layout-related spacing inside child components → Parent components should control spacing between elements.  

    [x] Placing media queries globally → Media queries should live inside the class definition they affect.  

    [x] Hardcoding radius, font sizes, or colors (e.g., border-radius: 12px, font-size: 14px, color: #333) → Always use tokens from styles/app/variables or styles/app/typographyMixins.  

    [x] Duplicating layout structures (e.g., container styles) without mixins → Use shared layout mixins like container-standard-lg, flex-between, etc.  

    [x] Bypassing typography mixins with manual font declarations → Always use defined text styles like @include sm-regular, @include md-semi.  

6. Data, APIs, and Next.js Usage   

6.1 Data Fetching: SSG by Default   

    [ ] Use async Server Components to fetch static data.  

    [ ] Prefer SSG or SSR over client fetching when possible (except user token needs and dynamic data fetching).  

6.2 Fetch Data Directly in Server Components (Don't Over-Prop)   

Rule   

If you're working inside a Server Component, and a specific fetch function has already been configured properly (following our backend/data-fetching guide — @Kenan Asadov's caching guide will lead and teach us how we are going to configure our fetch caches), you should call that fetch function directly inside the SSR Component. Don't try to prematurely abstract or pass the fetched data as props just to "avoid repetition" if the logic is already clear and scoped.  

? 
Why We Do It That Way 

    Server components run on the server — it's perfectly valid and efficient to call data loaders (like getProduct(), fetchOffers(), etc.) directly.  

    It leads to cleaner structure (each component is self-sufficient) , improved flexibility (components can evolve independently) , and scoped reusability (if another component needs it, it can fetch it too).  

When to Lift or Abstract   

If multiple client components start needing the same piece of data, then you can start thinking:

    Should it be lifted to a higher-level Server Component?   

    Should it be moved into a shared Context (client-side only)?   

But until that point: Don't be afraid to duplicate the fetch call where needed — it's not duplication, it's encapsulation.  

7. Utils, Effects, and Clean up   

7.1 Use Named Exports for Utilities   
TypeScript

export function formatPrice() {} // [cite: 511]

    Avoid default exports unless the module exports only a single class or function.  

7.2 Only Use useEffect for Side Effects   
TypeScript

// X Anti-pattern
useEffect(() => { // [cite: 515]
  setUserId(router.query.id); // [cite: 516]
}, []); // [cite: 517]

// V Better
const { id } = router.query; // [cite: 520]

    Do not use useEffect for logic that can be handled by SSR or static props.  

8. Component Cleanliness & Focus   

8.1 One Logic per Component   

Keep components tightly scoped:

    One responsibility per file   

    Use composition to share behavior   

TypeScript

<ProductList /> // handles data fetching [cite: 527]
<ProductCard /> // displays a single product [cite: 528]

8.2 Avoid Global CSS   

SCSS Modules should handle all styling. Global styles should be used only for:  

    Reset styles (e.g., Normalize.css)   

    Base HTML element rules (e.g., body, a, ul)   

    Fonts and font-face declarations   

    Design system tokens (colors, spacing, typography mixins) — declared as variables only.  

What Not to Use Global CSS For   

    [x] Component-specific class names (e.g., .card, .button, .modal)   

    [x] Utility classes like .container, .primaryButton, etc.  

    [x] Layout styles like flex or grid wrappers.  

    [x] Overriding default styles from third-party libraries without scoping.  

How We Use Global CSS in Our Project   

In our architecture:

    All component styles live in SCSS modules (e.g., Button.module.scss, Card.module.scss).  

    Our app/globals.scss (or equivalent) contains:

        Root variables and design tokens (referencing styles/app/variables)   

        Typography mixins (styles/app/typographyMixins)   

        Base layout resets (box-sizing, default paddings/margins)   

8.3 Consistent Export Style   
TypeScript

export default Component; // [cite: 552]

    Avoid mixing export styles within the same file.  

    Avoid using named exports; always use default exports for React & Next.js components.  

9. Caught Errors (Common React Runtime Errors)   

Error we're addressing: DOMException: Failed to execute 'removeChild' on 'Node': The node to be removed is not a child of this node.   

9.1 What this error actually means   

React attempted to remove a DOM child during reconciliation/hydration, but the browser said that node is not a child of that parent anymore. Something else (direct DOM code, a browser extension, a translator, or unstable React keys) likely restructured the DOM tree in between React's render cycles.  

Typical triggers   

    Unstable keys in lists or conditional branches.  

    Hydration mismatch (SSR output differs from client render).  

    Direct DOM manipulation outside React's control (via ref or vanilla js are included).  

9.2 Extensions & Translators - why they break things   

Browser translators (e.g., Google Translate) often split text nodes and wrap words with extra elements (like <font>). This changes the DOM shape React expects, leading to reconciliation errors.  

Rule: Always wrap string outputs in an HTML element   

When rendering plain text or formatted values conditionally, wrap them in a stable element so the DOM node identity stays the same, even when state changes.  

Safe pattern   
TypeScript

<div className={styles.totalSum}>
  {portfolioIsLoading ? ( // [cite: 572]
    <LoadingDots className={styles.loadingDots} color="primary-muted" /> // [cite: 573]
  ) : (
    <span>{formatterTwoDigits.format(totalSum)}</span> // [cite: 575]
  )}{''} TL 
</div> // [cite: 578]

Risky pattern (Avoid this)   
TypeScript

<div className={styles.totalSum}>
  {portfolioIsLoading ? ( // [cite: 581]
    <LoadingDots /> // [cite: 582]
  ) : (
    formatterTwoDigits.format(totalSum) // [cite: 584]
  )} TL
</div> // [cite: 586]
// Here, the text node is bare - translators can wrap/modify it, confusing React. [cite: 587]

9.2.1 Translation opt-out for critical UI   

You can use translate="no" to flag a component to not be a part of a translation, but since this only affects the translate DOM manipulation, still make sure your structure is equivalent with "always wrap strings with html" rule.  
TypeScript

<div translate="no">
  <span>{formatterTwoDigits.format(totalSum)} TL</span>
</div> // [cite: 592]

9.3 Text node consolidation rule   

    [ ] Avoid mixing text literals and dynamic values as separate nodes.  

    [ ] Do compose them into a single element or string template.  

TypeScript

// [x] Consolidated in one span [cite: 599]
<span>{`${formatterTwoDigits.format(totalSum)} TL`}</span> // [cite: 600]

// Multiple adjacent text nodes (Avoid) [cite: 602]
<span>{formatterTwoDigits.format(totalSum)} TL</span> // [cite: 603]

This prevents translators from inserting extra wrappers between text parts.  

9.4 Conditional rendering & keys   

When rendering different elements or structures conditionally, always provide stable keys.  
TypeScript

{item.exists ? ( // [cite: 620]
  <div key={`present-${item.id}`}>{item.name}</div> // [cite: 621]
) : (
  <div key="example-name">Example name</div> // [cite: 624]
)}

Missing or unstable keys cause React to tear down and rebuild nodes unnecessarily, amplifying DOM mutation issues.  

9.5 Fragments & keys   

    [ ] If using React.Fragment in lists or conditional branches, assign a key:  

TypeScript

<React.Fragment key={item.id}>
  <Cell /> // [cite: 629]
  <Cell /> // [cite: 630]
</React.Fragment> // [cite: 631]

    Short syntax <>...</> cannot take a key.  

10. OpenAPI Codegen (React Query or SWR)   

How   

    Generate typed clients/hooks from OpenAPI. Default to React Query hooks for complex areas; optionally emit SWR fetchers for simple reads.  

    Plug a custom fetcher into the generator that routes through our Axios helpers, unwraps BackendResponse<T>, and throws normalized errors.  

    Do not edit generated files; extend via wrappers/partials. Decide on the tool: 7nohe/openapi-react-query-codegen is preferred if we choose React Query.  

Why   

    Automation reduces drift; shared fetcher ensures consistent error behavior.  

In Component Specific Error Handlings   
TypeScript

'use client'; // [cite: 642]
import { useRouter } from 'next/navigation'; // [cite: 643]
import { useCreditCardQuery } from '@/gen/credit-card/queries'; // your generated hook [cite: 644]
import type { AppApiError } from '@/lib/http/types'; // [cite: 645]

export default function CreditCardSummary({ id }: { id: string }) { // [cite: 646]
  const router = useRouter(); // [cite: 646, 647]
  const { data, isLoading, isError, error } = useCreditCardQuery( // [cite: 648]
    { id }, // params for the endpoint [cite: 649]
    {
      onError: (e: AppApiError) => { // [cite: 651]
        // axios interceptor already showed the toast if res.message exists [cite: 652]
        if (e.code === 401) { // [cite: 653]
          // do something [cite: 655]
        }
      }, // [cite: 658]
      retry: (failureCount, e: AppApiError) => e?.retryable === true && failureCount < 2, // [cite: 659]
    }
  );

  if (isLoading) return <div>Yükleniyor...</div>; // [cite: 662]
  if (isError) return <div>Hata: {(error as AppApiError).message}</div>; // [cite: 663]
  return <pre>{JSON.stringify(data, null, 2)}</pre>; // [cite: 664]
}

Data Fetching Library - React Query vs SWR (Decision TBD)   

Policy   

We will choose one library for the whole app and standardize on it for consistency. Decision is TBD. This section defines how we'll decide and exactly how to apply the chosen library.  

Selection Criteria (quick)   

    Need for mutations/invalidation/devtools → React Query tends to fit better.  

    Read-mostly flows with small footprint → SWR tends to fit better.  

    Team familiarity, bundle budget, and generator support (codegen target) also factor in.  

Adoption Plan - Once Decided   

    Do not mix both in features. Enforce with ESLint (ban imports of the non-selected lib).  

    Set codegen to emit only the chosen target (RQ hooks or SWR fetchers).  

    Update app providers and examples (below) and add a short migration guide.  

If we choose React Query   

    Add a single QueryClientProvider at the root with minimal defaults; handle request errors via onError at the hook level.  

TypeScript

// app/lib/api/QueryClientProvider.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query' // [cite: 680]
const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } }) // [cite: 681]

export default function Providers({ children }: { children: React.ReactNode }) { // [cite: 682]
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider> // [cite: 684]
}

    Queries/mutations use our axios helpers; retry only when error.retryable === true (small cap, ≤ 2). Use Idempotency-Key for retried mutations.  

TypeScript

const list = useQuery({ queryKey: ['offers'], queryFn: () => rqFetcher.get('/offers'), onError }) // [cite: 686]
const create = useMutation({ mutationFn: createOffer, onError }) // [cite: 686]

    Why: Built-in mutations, cache invalidation, and devtools.  

If we choose SWR   

How   

    Add a single SWRConfig at the root; handle request errors via onError in SWRConfig or per-hook.  

TypeScript

// app/lib/api/SWRConfig.tsx
import { SWRConfig } from 'swr' // [cite: 693]

export default function SWRConfigProvider({ children }: { children: React.ReactNode }) { // [cite: 694]
  return (
    <SWRConfig value={{ onError: () => {}, shouldRetryOnError: (e: any) => e?.retryable === true }}>
      {children}
    </SWRConfig>
  ); // [cite: 695]
}

    Use our axios helpers in the fetcher; keep retries small and guarded by retryable.  

TypeScript

const { data, error } = useSWR('/offers', swrFetcher, { onError }) // [cite: 697]

    Why: Smaller dependency for read-mostly flows; straightforward revalidation.  

Anti-patterns   

    Re-implementing complex invalidation/mutations by hand when they are first-class in RQ.  

Basic Differences (summary)   
Feature	SWR	React Query (RQ)
Bundle/footprint	

Smaller
	

Larger but feature-rich
Mutations	

Needs add-ons/manual
	

Yes (first-class)
Invalidation	

With mutate(key)
	

With queryKey + invalidation
Devtools	

Community
	

Official

10.1 API Codegen Governance (No Hand-Written API Functions)   

How   

    Single source of truth: OpenAPI spec maintained by backend.  

    One command to update: When backend updates the spec, run the package script that regenerates:  

        SSR/SSG-ready fetchers (using our axios helpers and unified response unwrapping).  

        Client hooks for TanStack Query and/or SWR (both supported targets from the same spec).  

    Adapters stay thin: Our custom fetcher/adapter handles headers, tokens, retries, and normalization; generated code must call through it.  

    Folder layout: Keep generated code in @/lib/generatedApi.  

    Immutable generated files: Treat @/lib/generatedApi as read-only in reviews.  

    Usage rule: UI code imports only from @/lib/generatedApi (or generated hooks) — never call axios directly.  

Why   

    Prevents drift and duplication; enforces consistent error handling and typing across SSR/SSG and client hooks; speeds up refactors.  

Anti-patterns   

    Writing bespoke API functions in feature folders.  

    Importing axios directly in UI/features instead of using generated/adapter exports.  

    Editing generated files instead of wrapping/extending.  

Workflow (lightweight)   

    Backend updates OpenAPI → bump spec file/URL.  

    Run the script locally to regenerate → commit changes.  

    CI also runs codegen to verify no uncommitted diffs.  

    On merge, a post-merge job can regenerate to keep branches in sync (optional).  

package.json scripts (names only)   

    api:codegen: Generates React Query hooks and/or SWR fetchers.  

    api:verify: Runs codegen in CI and fails if there are diffs.  

    api:clean: Cleans @/lib/generatedApi before fresh generation.  

Enforcement   

    ESLint rule (or custom lint): Forbid axios import outside src/lib/http and generator/adapters.  

    PR checklist item: "No hand-written API calls; use generated clients/hooks."
