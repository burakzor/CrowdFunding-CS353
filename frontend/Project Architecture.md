Project Architecture: A Layered, Domain-Centric Guide   

1. Core Philosophy   

Our project follows a Domain-Centric architecture. This means the codebase is primarily organized by business domains (e.g., "Credit Cards," "Wallet"), not by file types. This approach leverages the full power of the Next.js App Router to create a highly organized, scalable, and maintainable application.  

The Three Architectural Layers   

The structure is built on a clear hierarchy of three distinct layers. A developer should always try to place files at the most specific level possible, starting with the Domain Layer.  

    Global Layer (@/): Truly universal code used across the entire application. This is the outermost layer.  

    Layout Layer (/app/(...layout)/...): A special type of Route Group that provides a shared UI layout and state for multiple, related domains.  

    Domain Layer (/app/.../domain-name/...): All the code that belongs to a single business domain. This is the innermost and most specific layer.  

Architectural Diagram   

This diagram illustrates the full architectural hierarchy, showing the distinction between Layout Layers and Organizational Route Groups.  

Global Layer   

Universal code for the entire app (Consumed By All Layers Below)   

    @/components (ui, features, animations)   

    @/lib (seo, validators, utils)   

    @/services (sentry, analytics)   

    @/hooks, @/context, @/constants   

↓

The /app Directory   

The heart of routing and domain-specific code   

A. Layout Layer   

Creates a shared UI frame for multiple domains   

    /app/(listing-layout) (Parentheses hide the folder from the URL path)   

        layout.tsx <--- CRITICAL: This file defines the shared UI.  

        loading.tsx, error.tsx   

        @faq/ <--- @ sign creates a Parallel Route for independent content.  

        Domain Layer (Inside Layout)   

            /kredi-karti   

                page.tsx, [slug]/page.tsx   

                _components/, _lib/ <--- Underscore _ makes folders private.  

B. Organizational Group   

Only for organizing folders, does not create UI   

    /app/(sticky)/(wallet)   

        (No layout.tsx file) <--- CRITICAL: The absence of this file is key.  

        Domain Layer   

            /hesabim/cuzdan   

                page.tsx   

                _components/, _lib/ <--- Code is private to this domain.  

Consumption Rules   

    ALLOWED: A specific layer (like a Domain) can consume from a general layer (like Global).  

    FORBIDDEN: A general layer (Global) can NEVER consume code from a specific layer (Domain).  

    FORBIDDEN: One Domain can NEVER consume code from another Domain's private _components or _lib folder.  

Examples of "Consuming" Code

Example 1: A Domain consuming a Global Component   

A page inside the "Credit Card" domain needs a button. It consumes the universal Button component from the Global Layer.  

    File Location: /app/kredi-karti/page.tsx   

TypeScript

import { Button } from '@/components/ui/Button'; // [cite: 61]

export default function CreditCardPage() { // [cite: 62]
  return ( // [cite: 64]
    <div> // [cite: 66]
      <h1>All Credit Cards</h1> // [cite: 67]
      {/* Here, the consumed component is being used */} // [cite: 68]
      <Button>Apply Now</Button> // [cite: 69]
    </div> // [cite: 70]
  ); // [cite: 65]
} // [cite: 63]

Example 2: A Domain consuming a Global Utility   

A component inside the "Wallet" domain needs to validate an email address. It consumes the isValidEmail function from the Global Layer.  

    File Location: /app/(sticky)/(wallet)/hesabim/cuzdan/_components/AddEmailForm.tsx   

TypeScript

import { isValidEmail } from '@/lib/validators'; // [cite: 75]

function handleSubmit(email: string) { // [cite: 76]
  if (isValidEmail(email)) { // Here, the consumed function is being used [cite: 78]
    // submit the form [cite: 80]
  } // [cite: 79]
} // [cite: 77]

Note on Parallel Routes   

Our use of parallel routes is currently limited to the @content and @faq slots. This is a strategic decision to decouple supplementary, page-specific content from the primary application logic. This separation allows the main content and the supplementary content to have their own independent loading and error states, improving performance and making maintenance easier. The full rationale for this pattern is detailed in ADR-xxx.  

2. The Global Layer: Root Directories   

These directories live at the root of the project and contain code that is reused across multiple, unrelated domains.  
Folder	Purpose & Content
/app	

The heart of the application. Contains all routes, Layout Layers, and Domain Layers. The /app/api directory is for creating server-side API endpoints.
/components	

Globally Shared React Components (animations, ui, features/OfferCard).
/constants	

Application-wide, unchanging values (e.g., header Constants).
/context	

Global React Context providers (e.g., AuthenticationContext.tsx).
/hooks	

Globally reusable React hooks (e.g., useAuth.ts, useWindowSize.ts).
/lib	

Global Utility Functions & Mini-Libraries. For non-React, framework-agnostic code (seo, validators, utils.ts).
/public	

Static assets served from the root (images, fonts, robots.txt).
/services	

Global, Cross-Cutting Services. This folder is for the configuration of shared services like logging (Sentry) or analytics.
/styles	

Global CSS files, variables, and theme configuration (globals.scss).

Detailed Component Organization (/components)   

Globally shared React components are organized into three distinct categories:  

1. @/components/ui   

Reserved exclusively for primitive and universal building blocks of our design system. Think of these as individual LEGO bricks: Button.tsx, Input.tsx, Card.tsx, and Tooltip.tsx. They should be simple and applicable anywhere in the application.  

    The Litmus Test: "Could any other, completely unrelated component (not from any shared layout/domain) also need this piece of UI?" If the answer is Yes, then it's a primitive element and belongs in @/components/ui/.  

    Strict Rule: The @/components/ui Directory Must Be Flat Do not create nested folders inside this directory. If you want to create a sub-folder, it is a strong signal that the component is too complex and belongs in features or a domain-specific folder.  

    Composition Over Nesting: A common point of confusion is when one UI element is used inside another (e.g., a loading spinner inside a card). This does not mean it should be nested. Like basic HTML where a <span> is used inside a <p>, they remain independent primitive elements.  

        Correct: @/components/ui/loading/LoadingSpinner.tsx   

        Incorrect: @/components/ui/card/components/LoadingSpinner.tsx   

2. @/components/features   

For complex, globally shared components that have business logic or are composed of multiple UI elements (e.g., a site-wide OfferCard, a NewsletterSignup Form). These can be organized in their own sub-folders.  

3. @/components/animation   

For reusable animation components or wrappers whose primary purpose is to control animations (e.g., FadeIn, SlideUp).  

3. Inside /app: Route Groups and Domain Structure   

The app folder is the heart of routing and domain-specific development. It contains Layout Layers, organizational Route Groups, and Domain Layers.  

Layout Layers vs. Organizational Route Groups   
Type	Purpose	Folder Convention	Required/Allowed Files

Layout Layers
	

To apply a shared UI layout and state to multiple domains.
	

Folder name must end with layout (e.g., (listing-layout)).
	

Must contain: layout.tsx

Can contain: loading.tsx, error.tsx, Parallel Routes (@faq).

Organizational Groups
	

Used purely for organizing URL paths, allowing for nested routes without affecting the URL structure.
	

Folder name does not end with layout (e.g., (wallet)).
	

Must NOT contain: layout.tsx.

The Domain Layer & Private Folders   

A Domain Layer (e.g., /kredi-karti) contains everything needed for a single business domain.  

    _components/: For all React components used exclusively within this domain.  

    _lib/: For all non-UI logic used exclusively within this domain.  

Structure of a Domain's _lib Folder   

To maintain consistency, the lib folder is organized with designated files for specific types of logic:  
File	Purpose & Content
api.ts	

Data Fetching Functions. Contains all functions that fetch data for this domain.
constant.ts	

Domain-Specific Constants. Contains constant values used only within this domain.
d.ts	

Supporting Types & Interfaces. Contains all interface and type definitions needed by the domain's components and logic.
util.ts	

Domain-Specific Utilities. Contains helper functions used only within this domain.

4. The Golden Rule: Step-by-Step Guide to Placing New Code   

Every new file must be placed according to the following hierarchy. Always start at the most specific level (Step 1) and move up only when necessary.  

[Step 1: Domain-Specific?] ─── YES ───> Place in domain's private _components or _lib
          │
         NO
          ▼
[Step 2: Layout-Specific?] ─── YES ───> Place in Layout Layer's private folder (e.g., (listing-layout)/_components/)
          │
         NO
          ▼
[Step 3: Universal / Global?] ── YES ──> Place in the correct root folder (see below)
          │
         NO
          ▼
[Refactor / Re-evaluate Code]

Root Global Folder Decision Tree (Step 3)   

    Is it a React Component? → @/components/   

    Is it a React Hook? → @/hooks/   

    Is it a Context Provider? → @/context/   

    Is it a non-React utility function? → @/lib/   

    Is it a global, unchanging value? → @/constants/   

    Is it a global service configuration (like Sentry)? → @/services/   

5. Testing Strategy   

Our testing strategy is based on colocation. Test files should live in the same directory as the source code they are testing. This makes tests easy to find, run, and maintain.  

    Convention: Test files must use the stories.ts (for logic) or stories.tsx (for components) naming convention.  

    Global Component Example: A test for @/components/ui/Button.tsx would be located right beside it at @/components/ui/Button.stories.tsx.  

    E2E Tests Example: A test for profil/page.tsx would be located right beside the page.tsx named profil/profil.cy.ts.  

6. Naming Conventions   
Convention Type	Example	Where to Use & Rules
PascalCase	WalletHistory.tsx	

Only for React Components and Classes.
kebab-case	api.ts, interfaces.ts, constant.ts, prebuild-scripts/generate-routes-manifest.js	

The default for all standard non-component files, including utilities, configs, and scripts.
Domain / Page Folders	kredi-karti, ihtiyac-kredisi	

Standard route folders that define a domain. Must be kebab-case.
Component Grouping Folders	wallet-history/	

Folders inside components used to group a complex component and its parts. Must be kebab-case.
Route Groups	(listing-layout), (wallet)	

Folders wrapped in () to prevent affecting the URL. The name inside must be kebab-case.
Parallel Routes	@faq, @content	

Folders prefixed with @ to create a named slot. The slot name must be kebab-case.
Private Folders	_lib, _components	

Folders prefixed with _ to mark them as internal. Single-word names are preferred, but multi-word names must use kebab-case.
