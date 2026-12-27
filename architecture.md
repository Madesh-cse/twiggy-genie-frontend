# 🍃 Twiggy Genie — Frontend Architecture Blueprint

> **Document Type:** Frontend System Architecture  
> **Project:** Twiggy Genie — AI-Powered Food Ordering Platform  
> **Application:** Next.js Web Application  
> **Architecture Style:** Component-Based, Layered, Service-Oriented Frontend  
> **Purpose:** Explain the complete frontend architecture, from visual design to user interaction, application state, API communication, AI integration, and order completion.

---

# 1. 🌍 What Is Twiggy Genie?

Twiggy Genie is an AI-powered food ordering platform that allows users to order food in two ways:

1. **Traditional Ordering:** Browse restaurants, explore menus, add dishes to the cart, and place orders.
2. **AI-Powered Ordering:** Talk to Genie AI using natural language and let the AI help discover restaurants, select food, manage the cart, and initiate order placement.

### The complete user experience

```mermaid
flowchart TD
    U(["👤 USER"])
    
    U --> A["🍔 Traditional Food Ordering"]
    U --> B["🤖 Genie AI Food Ordering"]

    A --> C["Discover Restaurants"]
    C --> D["Explore Menus"]
    D --> E["Add Food to Cart"]
    E --> F["Review Order"]
    F --> G["Confirm Order"]

    B --> H["Talk to Genie"]
    H --> I["AI Understands Request"]
    I --> J["Find Suitable Restaurants"]
    J --> K["Recommend Food"]
    K --> L["Manage Cart Using AI Tools"]
    L --> M["Preview Order"]
    M --> N["User Approval"]
    N --> O["Place Order"]

    G --> P(["📦 Order Management"])
    O --> P
```

**Business goal:** Make food ordering easier by combining a familiar food-commerce experience with an intelligent conversational assistant.

---

# 2. 🏗️ Frontend Architecture — Complete System View

The frontend is organized into independent layers. Each layer has a specific responsibility.

```mermaid
flowchart TB
    USER(["👤 USER"])

    subgraph PRESENTATION["LAYER 1 — PRESENTATION LAYER"]
        direction LR
        HOME["🏠 Home"]
        AUTH["🔐 Authentication"]
        REST["🍽️ Restaurants"]
        MENU["📋 Menu"]
        CART["🛒 Cart"]
        ORDERS["📦 Orders"]
        CHAT["🤖 Genie Chat"]
    end

    subgraph COMPONENTS["LAYER 2 — COMPONENT LAYER"]
        direction LR
        COMMON["Shared Components"]
        DOMAIN["Business Components"]
        INTERACTIVE["Interactive Components"]
    end

    subgraph STATE["LAYER 3 — APPLICATION STATE"]
        direction LR
        USERSTATE["User State"]
        CARTSTATE["Cart State"]
        CHATSTATE["Chat State"]
        ORDERSTATE["Order State"]
    end

    subgraph SERVICES["LAYER 4 — SERVICE LAYER"]
        direction LR
        AUTHS["Auth Service"]
        RESTS["Restaurant Service"]
        CARTS["Cart Service"]
        ORDERSERVICE["Order Service"]
        GENIES["Genie Service"]
    end

    subgraph NETWORK["LAYER 5 — NETWORK LAYER"]
        direction LR
        HTTP["HTTP Client"]
        STREAM["Streaming Connection"]
        ERROR["Error Handling"]
    end

    BACKEND["🌐 Backend Services"]

    USER --> PRESENTATION
    PRESENTATION --> COMPONENTS
    COMPONENTS --> STATE
    STATE --> SERVICES
    SERVICES --> NETWORK
    NETWORK --> BACKEND

    COMMON -.-> HOME
    DOMAIN -.-> REST
    INTERACTIVE -.-> CHAT
```

### What each layer does

| Layer | Responsibility | Simple explanation |
|---|---|---|
| Presentation | Pages and screens | What users see |
| Components | Reusable UI elements | Building blocks |
| State | Application data | What the application remembers |
| Services | Business API communication | How the frontend requests work |
| Network | HTTP and streaming | How data travels to the backend |

---

# 3. 🧰 Technology Stack Architecture

```mermaid
flowchart TB
    NEXT["⚡ Next.js"]
    REACT["⚛️ React"]
    TS["🔷 TypeScript"]
    TAILWIND["🎨 Tailwind CSS"]
    MOTION["✨ Motion Animations"]

    NEXT --> REACT
    REACT --> TS
    REACT --> TAILWIND
    REACT --> MOTION

    subgraph APP["TWIGGY GENIE FRONTEND"]
        PAGES["Application Pages"]
        COMPONENTS["Reusable Components"]
        HOOKS["Custom Hooks"]
        SERVICES["API Services"]
    end

    NEXT --> APP
    APP --> BACKEND["Backend API Integration"]
```

| Technology | Purpose |
|---|---|
| Next.js | Application framework and routing |
| React | Component-based UI |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive design |
| Motion | Interactive animations |
| Axios / HTTP client | Backend communication |
| Streaming client | Real-time AI response consumption |

---

# 4. 📂 Frontend Folder Architecture

```text
frontend/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── assets/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── (main)/
│   │   │   ├── page.tsx
│   │   │   ├── restaurants/
│   │   │   ├── cart/
│   │   │   ├── orders/
│   │   │   └── profile/
│   │   │
│   │   ├── genie/
│   │   │   └── page.tsx
│   │   │
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── auth/
│   │   ├── home/
│   │   ├── restaurants/
│   │   ├── menu/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   ├── genie/
│   │   └── shared/
│   │
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   ├── use-cart.ts
│   │   └── use-genie-chat.ts
│   │
│   ├── services/
│   │   ├── api-client.ts
│   │   ├── auth.service.ts
│   │   ├── restaurant.service.ts
│   │   ├── menu.service.ts
│   │   ├── cart.service.ts
│   │   ├── order.service.ts
│   │   └── genie.service.ts
│   │
│   ├── store/
│   │   ├── auth-store.ts
│   │   ├── cart-store.ts
│   │   └── chat-store.ts
│   │
│   ├── types/
│   │   ├── user.types.ts
│   │   ├── restaurant.types.ts
│   │   ├── dish.types.ts
│   │   ├── cart.types.ts
│   │   └── order.types.ts
│   │
│   ├── lib/
│   │   ├── utils.ts
│   │   └── constants.ts
│   │
│   └── middleware.ts
│
├── .env.local
├── package.json
├── tsconfig.json
└── architecture.md
```

> This is the recommended logical organization. It is an architectural blueprint, not a claim that every listed file or module has already been implemented.

---

# 5. 🖥️ Application Page Architecture

The frontend is divided into public pages and authenticated pages.

```mermaid
flowchart TD
    ROOT(["Twiggy Genie Application"])

    ROOT --> PUBLIC["🌐 Public Routes"]
    ROOT --> PRIVATE["🔒 Protected Routes"]

    PUBLIC --> LOGIN["Login"]
    PUBLIC --> REGISTER["Register"]
    PUBLIC --> HOME["Home / Discovery"]

    PRIVATE --> DASH["User Dashboard"]
    PRIVATE --> REST["Restaurant Listing"]
    PRIVATE --> MENU["Restaurant Menu"]
    PRIVATE --> CART["Shopping Cart"]
    PRIVATE --> CHECKOUT["Checkout"]
    PRIVATE --> ORDER["My Orders"]
    PRIVATE --> PROFILE["User Profile"]
    PRIVATE --> GENIE["Genie AI Chat"]

    LOGIN --> AUTH["Authentication"]
    REGISTER --> AUTH
    AUTH --> DASH
```

## 5.1 Main navigation

```text
┌─────────────────────────────────────────────────────┐
│  🍃 TWIGGY       📍 Location       🔍 Search          │
│                                                     │
│  Discover | Restaurants | Genie AI | Orders | Cart  │
│                                                     │
│                                      👤 Profile     │
└─────────────────────────────────────────────────────┘
```

Navigation provides access to the main food-ordering features without making the user navigate through unnecessary screens.

---

# 6. 🎨 UI Component Architecture

The interface is built using reusable components.

```mermaid
flowchart TB
    APP["Application Layout"]

    APP --> NAV["Navbar"]
    APP --> FOOT["Footer"]
    APP --> CONTENT["Page Content"]

    CONTENT --> HOME["Home Page"]
    CONTENT --> REST["Restaurant Page"]
    CONTENT --> CART["Cart Page"]
    CONTENT --> GENIE["Genie Chat Page"]

    HOME --> HERO["Hero Section"]
    HOME --> CUISINE["Cuisine Cards"]
    HOME --> FEATURED["Featured Restaurants"]
    HOME --> TRENDING["Trending Dishes"]

    REST --> SEARCH["Search & Filters"]
    REST --> RESTCARD["Restaurant Cards"]

    CART --> ITEMS["Cart Items"]
    CART --> BILL["Bill Summary"]

    GENIE --> MESSAGES["Chat Messages"]
    GENIE --> INPUT["Chat Input"]
    GENIE --> TOOL["Tool Activity"]
    GENIE --> LIVE["Live Cart Panel"]
```

### Component responsibilities

| Component | Responsibility |
|---|---|
| Navbar | Navigation and user access |
| Hero Section | Main discovery experience |
| Restaurant Card | Restaurant information |
| Dish Card | Dish details and add-to-cart action |
| Cart Item | Quantity and item management |
| Bill Summary | Subtotal, tax, delivery and total |
| Chat Message | Display AI and user messages |
| Tool Activity | Display AI tool execution |
| Live Cart Panel | Reflect cart changes |
| Notification | Success and failure feedback |

---

# 7. 🔄 Traditional Food Ordering — End-to-End Flow

This diagram explains how a user orders food without Genie AI.

```mermaid
flowchart TD
    USER(["👤 User"])
    HOME["Open Home Page"]
    SEARCH["Search Restaurants"]
    RESULTS["View Restaurant Results"]
    SELECT["Select Restaurant"]
    MENU["Explore Menu"]
    DISH["Select Dish"]
    ADD["Add to Cart"]
    CART["View Cart"]
    UPDATE["Update Quantity / Remove Item"]
    CHECK{"Ready to Checkout?"}
    PREVIEW["Preview Order"]
    APPROVE["Confirm Order"]
    API["Commerce API"]
    RESULT{"API Result"}
    SUCCESS["Order Confirmation"]
    ERROR["Show Error / Retry"]

    USER --> HOME
    HOME --> SEARCH
    SEARCH --> RESULTS
    RESULTS --> SELECT
    SELECT --> MENU
    MENU --> DISH
    DISH --> ADD
    ADD --> CART
    CART --> UPDATE
    UPDATE --> CHECK
    CHECK -- No --> MENU
    CHECK -- Yes --> PREVIEW
    PREVIEW --> APPROVE
    APPROVE --> API
    API --> RESULT
    RESULT -- Success --> SUCCESS
    RESULT -- Failure --> ERROR
```

### Important business rules

- A cart belongs to its authenticated user.
- The cart follows the backend's single-restaurant constraint.
- Prices and totals must be verified by the backend.
- The frontend must not independently authorize an order.
- The user must explicitly confirm the order.

---

# 8. 🤖 Genie AI — Frontend Architecture

Genie AI is a conversational interface that connects the user to the backend AI agent.

It is not a separate food-ordering system. It uses the same underlying commerce capabilities as traditional ordering.

```mermaid
flowchart TB
    USER(["👤 User"])

    subgraph CHATUI["GENIE AI INTERFACE"]
        INPUT["Message Input"]
        HISTORY["Conversation History"]
        STREAM["Streaming Response"]
        ACTIVITY["Tool Execution Display"]
        CART["Live Cart Panel"]
    end

    subgraph FRONTEND["FRONTEND LOGIC"]
        CHATSTATE["Conversation State"]
        REQUEST["Genie API Client"]
        EVENTS["Stream Event Handler"]
        UIUPDATE["UI State Updates"]
    end

    API["Genie AI Backend"]

    USER --> INPUT
    INPUT --> REQUEST
    REQUEST --> API

    API --> STREAM
    STREAM --> EVENTS
    EVENTS --> HISTORY
    EVENTS --> ACTIVITY
    EVENTS --> UIUPDATE

    UIUPDATE --> CHATSTATE
    UIUPDATE --> CART
    CHATSTATE --> HISTORY
```

## 8.1 Conversational example

A user says:

> "Order something spicy under ₹300, no peanuts. I am vegetarian."

The frontend sends the user's message to Genie AI.

```mermaid
sequenceDiagram
    actor User
    participant UI as Genie Chat UI
    participant Service as Genie Service
    participant API as Genie AI Backend

    User->>UI: Enter food request
    UI->>Service: Submit message
    Service->>API: Send conversation request
    API-->>Service: Streaming response events
    Service-->>UI: Stream events
    UI-->>User: Display recommendations
    User->>UI: Select dish
    UI->>Service: Send selection
    Service->>API: Continue conversation
    API-->>UI: Tool results and final response
    UI-->>User: Display updated cart
```

---

# 9. 🔧 AI Tool Activity Visualization

The user should understand what Genie is doing behind the scenes.

```mermaid
flowchart TD
    USER["User asks Genie"]
    AI["Genie AI processes request"]

    AI --> SEARCH["search_restaurants"]
    SEARCH --> MENU["get_menu"]
    MENU --> ADD["add_to_cart"]
    ADD --> VIEW["view_cart"]
    VIEW --> PREVIEW["preview_order"]
    PREVIEW --> APPROVAL["User Approval"]
    APPROVAL --> PLACE["place_order"]

    SEARCH --> RESULTS["Tool Results"]
    MENU --> RESULTS
    ADD --> RESULTS
    VIEW --> RESULTS
    PREVIEW --> RESULTS
    PLACE --> RESULTS

    RESULTS --> RESPONSE["Genie generates response"]
    RESPONSE --> UI["Frontend displays response"]
    UI --> USER
```

The actual tools executed depend on the user's request and the agent's decisions. This diagram represents a possible complete ordering journey, not a mandatory tool sequence.

### Tool activity UI example

```text
┌────────────────────────────────────────────┐
│ 🤖 Genie is finding suitable food...       │
│                                            │
│  ✓ Searching restaurants                   │
│  ✓ Checking available dishes               │
│  ✓ Applying dietary preferences            │
│  ● Preparing recommendations               │
│                                            │
└────────────────────────────────────────────┘
```

---

# 10. 🛒 Shared Cart Architecture

One important frontend design principle:

**Traditional ordering and AI ordering must reflect the same authoritative cart.**

```mermaid
flowchart TB
    TRAD["Traditional Ordering"]
    AI["Genie AI Ordering"]

    TRAD --> SERVICE["Cart Service"]
    AI --> MCP["MCP Tool Integration"]

    MCP --> BACKEND["Commerce API"]
    SERVICE --> BACKEND

    BACKEND --> DB[("MongoDB Cart")]

    DB --> RESPONSE["Authoritative Cart Data"]

    RESPONSE --> TRADUI["Traditional Cart UI"]
    RESPONSE --> GENIEUI["Genie Live Cart Panel"]
```

### Example

A user adds Kadai Paneer through Genie.

The user opens the traditional cart page.

The same cart should be displayed, subject to the backend's cart and authentication rules.

This avoids two independent cart systems.

---

# 11. 🧠 Frontend State Management Architecture

State represents information that the application needs to remember while the user interacts with it.

```mermaid
flowchart TB
    APP["Frontend Application State"]

    APP --> AUTH["Authentication State"]
    APP --> PROFILE["User Profile State"]
    APP --> REST["Restaurant State"]
    APP --> MENU["Menu State"]
    APP --> CART["Cart State"]
    APP --> CHAT["Conversation State"]
    APP --> ORDER["Order State"]

    AUTH --> TOKEN["Authentication Information"]
    PROFILE --> PREF["Dietary Preferences"]
    REST --> FILTER["Search & Filters"]
    MENU --> DISH["Selected Dishes"]
    CART --> TOTAL["Cart Items & Totals"]
    CHAT --> MESSAGES["Messages & Tool Events"]
    ORDER --> STATUS["Order & Tracking Status"]
```

### State ownership

| State | Source of truth |
|---|---|
| Authentication | Backend session/token validation |
| User profile | Backend user profile |
| Restaurant data | Commerce API |
| Menu data | Commerce API |
| Cart data | Commerce API / database |
| Conversation | Genie conversation backend |
| Order status | Commerce API |

Frontend state is used for rendering and interaction. It must not replace backend validation.

---

# 12. 🌐 API Integration Architecture

All backend communication should happen through dedicated service modules.

```mermaid
flowchart TB
    UI["React Components"]

    UI --> HOOKS["Custom Hooks"]
    HOOKS --> SERVICES["Service Layer"]

    SERVICES --> AUTH["Auth Service"]
    SERVICES --> REST["Restaurant Service"]
    SERVICES --> MENU["Menu Service"]
    SERVICES --> CART["Cart Service"]
    SERVICES --> ORDER["Order Service"]
    SERVICES --> GENIE["Genie Service"]

    AUTH --> CLIENT["HTTP Client"]
    REST --> CLIENT
    MENU --> CLIENT
    CART --> CLIENT
    ORDER --> CLIENT

    GENIE --> STREAM["Streaming Client"]

    CLIENT --> COMMERCE["Commerce API"]
    STREAM --> AI["Genie AI API"]
```

### API communication responsibilities

- Centralize API base URLs.
- Attach authentication credentials securely.
- Validate incoming response shapes.
- Handle API errors consistently.
- Avoid duplicate API logic in UI components.
- Support streaming responses for Genie.

---

# 13. ⚡ Genie Streaming Architecture

Genie should display responses progressively instead of waiting for the entire response.

```mermaid
sequenceDiagram
    actor User
    participant UI as Chat Interface
    participant Client as Streaming Client
    participant Agent as Genie AI Backend

    User->>UI: Send message
    UI->>Client: Submit message
    Client->>Agent: Open streaming request

    Agent-->>Client: Response event
    Client-->>UI: Update conversation

    Agent-->>Client: Tool execution event
    Client-->>UI: Display tool activity

    Agent-->>Client: Tool result event
    Client-->>UI: Update tool result

    Agent-->>Client: Final response event
    Client-->>UI: Render final response

    UI-->>User: Display completed answer
```

### Frontend must handle

1. Streaming connection initialization.
2. Incoming event parsing.
3. Partial text rendering.
4. Tool-call activity.
5. Final response handling.
6. Stream interruption.
7. Network failure.
8. Retry or reconnect where supported.

The frontend must follow the actual streaming protocol implemented by the backend.

---

# 14. 🔐 Authentication and Security Architecture

```mermaid
flowchart TD
    USER(["User"])
    LOGIN["Login / Register"]
    REQUEST["Authentication Request"]
    BACKEND["Authentication Backend"]
    VALIDATE{"Credentials Valid?"}

    USER --> LOGIN
    LOGIN --> REQUEST
    REQUEST --> BACKEND
    BACKEND --> VALIDATE

    VALIDATE -- No --> ERROR["Display Authentication Error"]
    VALIDATE -- Yes --> SESSION["Establish Authenticated Session"]
    SESSION --> PROTECTED["Access Protected Routes"]

    PROTECTED --> API["Authenticated API Requests"]
    API --> BACKEND
```

### Security responsibilities

- Never expose secret API keys in client-side code.
- Use secure token/session handling.
- Validate permissions on the backend.
- Protect user-specific cart and order data.
- Never trust client-provided prices.
- Do not treat UI confirmation as backend authorization.
- Handle expired sessions and unauthorized API responses.

---

# 15. 🎨 UI/UX Design Architecture

The design system should create a consistent visual experience across the application.

```mermaid
flowchart TB
    DESIGN["Twiggy Genie Design System"]

    DESIGN --> COLORS["Brand Colors"]
    DESIGN --> TYPE["Typography"]
    DESIGN --> SPACING["Spacing System"]
    DESIGN --> BUTTONS["Buttons"]
    DESIGN --> CARDS["Cards"]
    DESIGN --> FORMS["Form Controls"]
    DESIGN --> FEEDBACK["Notifications & Dialogs"]
    DESIGN --> MOTION["Motion & Transitions"]

    COLORS --> COMPONENTS["Reusable Components"]
    TYPE --> COMPONENTS
    SPACING --> COMPONENTS
    BUTTONS --> COMPONENTS
    CARDS --> COMPONENTS
    FORMS --> COMPONENTS
    FEEDBACK --> COMPONENTS
    MOTION --> COMPONENTS
```

### Visual experience principles

| Principle | Expected experience |
|---|---|
| Consistency | Shared styles across all pages |
| Responsiveness | Desktop, tablet, and mobile |
| Feedback | Clear success and failure notifications |
| Accessibility | Readable content and keyboard support |
| Performance | Optimized assets and rendering |
| Animation | Smooth, purposeful transitions |

---

# 16. ⚠️ Error Handling Architecture

Errors should be handled centrally and presented in a user-friendly way.

```mermaid
flowchart TD
    ACTION["User Action"]
    REQUEST["API Request"]
    RESULT{"Request Successful?"}

    ACTION --> REQUEST
    REQUEST --> RESULT

    RESULT -- Yes --> SUCCESS["Update UI"]
    RESULT -- No --> ERROR["Error Handler"]

    ERROR --> TYPE{"Error Type"}

    TYPE --> AUTH["Authentication Error"]
    TYPE --> VALIDATION["Validation Error"]
    TYPE --> NETWORK["Network Error"]
    TYPE --> SERVER["Server Error"]

    AUTH --> MESSAGE["User-Friendly Notification"]
    VALIDATION --> MESSAGE
    NETWORK --> MESSAGE
    SERVER --> MESSAGE

    MESSAGE --> USER["User Understands What Happened"]
```

Examples:

- "Your session has expired. Please log in again."
- "Unable to add this dish. Please try again."
- "Your order has not been placed. Please retry."
- "Connection lost. Reconnecting..."

Never show raw stack traces or internal backend errors to users.

---

# 17. 📱 Responsive Architecture

```mermaid
flowchart TB
    APP["Twiggy Genie UI"]

    APP --> DESKTOP["🖥️ Desktop"]
    APP --> TABLET["📱 Tablet"]
    APP --> MOBILE["📲 Mobile"]

    DESKTOP --> D1["Full Navigation"]
    DESKTOP --> D2["Multi-Column Layout"]
    DESKTOP --> D3["Expanded Cart Panel"]

    TABLET --> T1["Adaptive Navigation"]
    TABLET --> T2["Flexible Grid"]
    TABLET --> T3["Responsive Cart"]

    MOBILE --> M1["Compact Navigation"]
    MOBILE --> M2["Single Column"]
    MOBILE --> M3["Mobile-Friendly Genie Chat"]
```

The same core business workflows should remain available across supported screen sizes.

---

# 18. ⚡ Frontend Performance Architecture

```mermaid
flowchart TB
    APP["Frontend Performance"]

    APP --> CODE["Code Splitting"]
    APP --> IMAGE["Image Optimization"]
    APP --> CACHE["Caching Strategy"]
    APP --> RENDER["Rendering Optimization"]
    APP --> NETWORK["Network Optimization"]
    APP --> MONITOR["Performance Monitoring"]

    CODE --> FAST["Faster Page Loading"]
    IMAGE --> FAST
    CACHE --> FAST
    RENDER --> FAST
    NETWORK --> FAST
    MONITOR --> QUALITY["Performance Improvements"]
```

Recommended practices:

- Use Next.js image optimization.
- Lazy-load non-critical components.
- Avoid unnecessary React re-renders.
- Keep API requests efficient.
- Use appropriate caching and invalidation.
- Monitor frontend performance and errors.

---

# 19. 🔁 Complete Frontend-to-Backend Communication

This is the complete view of how the frontend communicates with the different backend capabilities.

```mermaid
flowchart TB
    USER(["👤 USER"])

    subgraph FRONTEND["🍃 TWIGGY GENIE FRONTEND"]
        direction TB
        UI["Next.js / React UI"]
        STATE["Application State"]
        SERVICES["Frontend Service Layer"]
        NETWORK["HTTP / Streaming"]
        
        UI <--> STATE
        STATE <--> SERVICES
        SERVICES <--> NETWORK
    end

    subgraph BACKEND["⚙️ BACKEND PLATFORM"]
        direction TB
        COMMERCE["Commerce API"]
        GENIE["Genie AI Service"]
        MCP["MCP Server"]
        DATABASE[("MongoDB")]
    end

    USER <--> UI
    NETWORK <--> COMMERCE
    NETWORK <--> GENIE
    GENIE <--> MCP
    MCP <--> COMMERCE
    COMMERCE <--> DATABASE

    COMMERCE --> NETWORK
    GENIE --> NETWORK
```

### Communication responsibilities

| Communication | Purpose |
|---|---|
| Frontend ↔ Commerce API | Authentication, restaurants, menus, cart and orders |
| Frontend ↔ Genie AI | Conversational requests and streaming responses |
| Genie AI ↔ MCP Server | AI tool discovery and execution |
| MCP Server ↔ Commerce API | Execute commerce operations |
| Commerce API ↔ MongoDB | Persist and retrieve business data |

---

# 20. 🗺️ Complete User Journey — From Discovery to Delivery

```mermaid
flowchart TD
    START(["👤 User Opens Twiggy Genie"])

    START --> CHOICE{"Choose Ordering Method"}

    CHOICE --> TRAD["Traditional Ordering"]
    CHOICE --> AI["Genie AI Ordering"]

    TRAD --> R1["Browse Restaurants"]
    R1 --> M1["Select Dish"]
    M1 --> C1["Add to Cart"]

    AI --> A1["Describe Food Preference"]
    A1 --> A2["AI Recommends Dishes"]
    A2 --> A3["Select Recommended Dish"]
    A3 --> C2["AI Adds to Cart"]

    C1 --> CART["Review Cart"]
    C2 --> CART

    CART --> PREVIEW["Preview Order"]
    PREVIEW --> APPROVAL["Explicit User Approval"]
    APPROVAL --> PLACE["Place Order API"]
    PLACE --> RESULT{"Order Created?"}

    RESULT -- Yes --> SUCCESS["Order Confirmation"]
    RESULT -- No --> FAILURE["Display Failure & Recovery"]

    SUCCESS --> TRACK["Track Order"]
    TRACK --> DELIVERY(["🍽️ Food Delivered"])
```

---

# 21. 🧪 Testing Architecture

```mermaid
flowchart TB
    TEST["Frontend Testing"]

    TEST --> UNIT["Unit Testing"]
    TEST --> COMPONENT["Component Testing"]
    TEST --> INTEGRATION["Integration Testing"]
    TEST --> E2E["End-to-End Testing"]

    UNIT --> LOGIC["Hooks & Utilities"]
    COMPONENT --> UI["UI Components"]
    INTEGRATION --> API["API Integration"]
    E2E --> JOURNEY["Complete User Journey"]

    LOGIC --> QUALITY["Quality Assurance"]
    UI --> QUALITY
    API --> QUALITY
    JOURNEY --> QUALITY
```

### Important test scenarios

- Register and login.
- Browse restaurants.
- Search and filter dishes.
- Add and remove cart items.
- Update quantities.
- Calculate and display totals.
- Send Genie messages.
- Display streaming responses.
- Display tool activity.
- Synchronize cart data.
- Handle approval and rejection.
- Handle failed order placement.
- Test mobile responsiveness.

---

# 22. 🚀 Deployment Architecture

```mermaid
flowchart TB
    USER(["User Browser"])

    USER --> DNS["Domain / DNS"]
    DNS --> HOST["Frontend Hosting Platform"]
    HOST --> NEXT["Next.js Application"]

    NEXT --> ENV["Environment Configuration"]
    NEXT --> API["Backend API"]
    NEXT --> AI["Genie AI API"]

    API --> DB[("MongoDB")]
    AI --> MCP["MCP Server"]
    MCP --> API
```

### Deployment responsibilities

- Build and deploy the Next.js application.
- Configure production API URLs.
- Configure environment variables.
- Enable HTTPS.
- Configure backend CORS.
- Configure secure authentication.
- Monitor deployment and runtime errors.

---

# 23. 📊 Frontend Feature Inventory

| Module | Feature | Responsibility |
|---|---|---|
| Authentication | Register and Login | User access |
| Home | Hero and discovery | Food discovery |
| Restaurants | Search and filtering | Restaurant selection |
| Menu | Dish details | Food selection |
| Cart | Cart management | Item management |
| Checkout | Order preview | Billing and approval |
| Orders | Order history and tracking | Order lifecycle |
| Genie | AI conversation | Conversational ordering |
| Genie | Tool activity | Execution visibility |
| Genie | Live cart | AI cart visibility |
| UI | Responsive design | Multi-device experience |
| UI | Notifications | User feedback |

**Implementation status:** Features should be marked as Implemented, In Progress, Planned, or Not Started based on the actual codebase. This document describes the target architecture and known product capabilities, not a verified code audit.

---

# 24. 🏁 Final Architecture Summary

Twiggy Genie frontend is a layered Next.js application that connects two ordering experiences through shared backend services.

```mermaid
flowchart TB
    USER(["👤 CUSTOMER"])

    subgraph EXPERIENCE["USER EXPERIENCE"]
        TRAD["Traditional Ordering"]
        GENIE["AI-Powered Ordering"]
    end

    subgraph FRONTEND["FRONTEND PLATFORM"]
        UI["Responsive User Interface"]
        COMP["Reusable Components"]
        STATE["Application State"]
        SERVICE["Service Layer"]
    end

    subgraph BACKEND["BACKEND PLATFORM"]
        API["Commerce API"]
        AI["Genie AI"]
        MCP["MCP Integration"]
        DB[("MongoDB")]
    end

    USER --> EXPERIENCE
    TRAD --> UI
    GENIE --> UI
    UI --> COMP
    COMP --> STATE
    STATE --> SERVICE
    SERVICE <--> API
    SERVICE <--> AI
    AI <--> MCP
    MCP <--> API
    API <--> DB
```

### Core architectural principles

1. **Reusable:** Build reusable components rather than duplicating UI.
2. **Modular:** Keep each business feature in its own module.
3. **Scalable:** Separate presentation, state, and API communication.
4. **Consistent:** Use one authoritative backend cart.
5. **Secure:** Backend authorization is the source of truth.
6. **Interactive:** Make AI tool execution understandable to users.
7. **Reliable:** Handle failures and interrupted requests gracefully.
8. **Maintainable:** Keep technical documentation aligned with actual implementation.

**Twiggy Genie Frontend — One platform, two ordering experiences, one connected food-commerce ecosystem.**