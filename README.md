# 🍃 Twiggy Genie — Frontend

**AI-Powered Conversational Food Ordering Platform**

Twiggy Genie is a modern AI-powered food ordering application that allows users to discover restaurants, explore menus, manage their carts, place orders, and track deliveries through natural-language conversations with an intelligent AI assistant.

The frontend provides a premium, responsive conversational experience integrated with the Genie AI service and Commerce API.

## Live Application

**Live Demo:** [Twiggy Genie](https://twiggy-genie-frontend-alpha.vercel.app/register)

### Production Services

| Service | Live URL |
|---|---|
| Frontend | [Vercel Application](https://twiggy-genie-frontend-alpha.vercel.app/register) |
| Commerce API | [Commerce API](https://twiggy-commerce-api-eb9q.onrender.com) |
| MCP Server | [MCP Server](https://twiggy-mcp-server-xqxu.onrender.com) |
| MCP Endpoint | [Streamable HTTP](https://twiggy-mcp-server-xqxu.onrender.com/mcp) |
| Genie AI | [Genie AI Service](https://twiggy-genie-ai-wtbi.onrender.com) |
| Evaluation API | [Generate Evaluation Token](https://twiggy-commerce-api-eb9q.onrender.com/api/eval/token) |

---
Example Request
```bash
{
  "diet": "veg",
  "allergens": ["peanut"],
  "city": "Bengaluru",
  "budget": 300
}
```
---

## 📌 Table of Contents

1. Project Overview
2. Technology Stack
3. Frontend Architecture
4. Project Structure
5. Core Features
6. Component Architecture
7. Chat Workflow
8. Streaming Architecture
9. MCP Tool Activity Visualization
10. Conversation Management
11. Live Cart Integration
12. Order Tracking
13. Voice Input Architecture
14. API Integration
15. State Management
16. Error Handling
17. Installation and Setup
18. Environment Configuration
19. Development Commands
20. Engineering Challenges Solved
21. Future Improvements

---

## 1. Project Overview

Twiggy Genie solves the traditional food-ordering experience by introducing an AI-powered conversational interface.

Instead of navigating multiple pages, manually filtering restaurants, checking menus, and adding products individually, users can simply communicate with Genie.

**Example user request:**

> Order something spicy under ₹300 that arrives in 30 minutes, no peanuts, I am vegetarian.

The frontend sends the user's request to the Genie AI backend, receives streaming responses, displays tool execution activities, and keeps the cart and order information accessible.

### Frontend responsibilities

- Provide an intuitive conversational interface.
- Stream AI responses in real time.
- Display MCP tool execution activities.
- Manage conversation history.
- Display live cart information.
- Show order tracking information.
- Support voice-based input.
- Handle loading, success and error states.
- Provide a responsive experience across screen sizes.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React.js | Component-based UI |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling and responsive design |
| Lucide React | UI icons |
| Server-Sent Events (SSE) | Streaming AI responses |
| Fetch / Axios | Backend communication |
| Browser SpeechRecognition API | Voice input |
| REST API | Commerce and user operations |

---

## 3. Frontend Architecture

The frontend follows a component-based architecture with separate service modules for backend communication.

### High-Level Architecture

```mermaid
flowchart TB
    USER[User]

    subgraph FRONTEND["Twiggy Genie Frontend"]
        PAGE[Main Application]
        CHAT[Genie Chat]
        INPUT[Chat Input]
        MSG[Chat Messages]
        SIDEBAR[Conversation Sidebar]
        CART[Live Cart Panel]
        ACTIVITY[Tool Activity Timeline]
        VOICE[Voice Input]
        
        SERVICES[Frontend Service Layer]
    end

    AI[Genie AI Service]
    API[Commerce API]
    EVENTS[Order Events]

    USER --> PAGE
    PAGE --> CHAT

    CHAT --> INPUT
    CHAT --> MSG
    CHAT --> SIDEBAR
    CHAT --> CART
    CHAT --> ACTIVITY

    INPUT --> VOICE

    CHAT --> SERVICES

    SERVICES -->|Authenticated SSE| AI
    SERVICES -->|REST API| API

    CART --> API
    EVENTS --> CART
    API --> EVENTS
```

### Architecture Explanation

1. The user interacts with the Genie chat interface.
2. The chat component manages messages and conversation state.
3. The service layer sends authenticated requests to the backend.
4. Genie AI processes requests and communicates with MCP tools.
5. Responses are streamed back to the frontend.
6. Tool activities are displayed in the conversation.
7. Cart and order information are refreshed from the Commerce API.

---

## 4. Project Structure

```text
twiggy-genie-frontend/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   │
│   │   ├── login/
│   │   ├── register/
│   │   └── ...
│   │
│   ├── components/
│   │   ├── genie/
│   │   │   ├── GenieChat.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ConversationSidebar.tsx
│   │   │   ├── LiveCartPanel.tsx
│   │   │   └── ToolActivity.tsx
│   │   │
│   │   └── ...
│   │
│   ├── services/
│   │   ├── genie.service.ts
│   │   ├── conversation.service.ts
│   │   └── order-events.service.ts
│   │
│   ├── hooks/
│   │
│   ├── types/
│   │
│   └── ...
│
├── package.json
├── tsconfig.json
└── README.md
```

*The structure above represents the documented application organization. Keep filenames synchronized with the actual repository.*

---

## 5. Core Features Developed

### 5.1 Authentication Interface

- User registration page.
- User login page.
- Form validation.
- Password visibility control.
- Loading and error states.
- Authenticated backend integration.

### 5.2 AI Conversational Interface

- Natural-language food requests.
- Real-time AI responses.
- Multi-turn conversations.
- Conversation continuity.
- Starter prompts.
- Quick request suggestions.
- Message loading states.

### 5.3 Streaming Responses

Instead of waiting for the complete AI response, the frontend progressively displays incoming response chunks.

### 5.4 MCP Tool Activity

Users can see which operations the AI is performing.

Examples:

- Searching restaurants.
- Exploring restaurant menus.
- Adding items to the cart.
- Viewing cart information.
- Preparing order previews.
- Tracking orders.

Each operation has a visible execution state:

- Running
- Completed
- Failed

### 5.5 Conversation Management

- Display previous conversations.
- Open existing conversations.
- Start a new conversation.
- Maintain conversation identifiers.
- Load previous messages.
- Continue multi-turn interactions.

### 5.6 Live Cart Panel

- Display current cart items.
- Show quantities and prices.
- Display subtotal and available pricing information.
- Refresh cart data after relevant operations.
- Keep cart information accessible while chatting.

### 5.7 Order Tracking

- Subscribe to order events.
- Receive updated order snapshots.
- Display order status changes.
- Stop tracking when the order reaches a terminal state.

Recorded terminal statuses include:

- `DELIVERED`
- `CANCELLED`

### 5.8 Voice Input

- Browser-based speech recognition.
- English (India) language support.
- Hindi (India) language support.
- Microphone interaction.
- Interim transcription.
- Final transcription.

Browser support and automatic silence-based submission should be verified before describing voice input as production-ready.

### 5.9 Responsive UI

- Responsive chat layout.
- Conversation sidebar.
- Main conversation panel.
- Live cart panel.
- Adaptive layout for different screen sizes.

### 5.10 Error and Loading States

- In-app error notifications.
- Loading indicators.
- Tool execution failure states.
- Empty states.
- Disabled controls during ongoing requests.

---

## 6. Component Architecture

```mermaid
flowchart TD
    ROOT[GenieChat]

    ROOT --> INPUT[ChatInput]
    ROOT --> MESSAGE[ChatMessage]
    ROOT --> SIDEBAR[ConversationSidebar]
    ROOT --> CART[LiveCartPanel]
    ROOT --> ACTIVITY[ToolActivity]

    INPUT --> TEXT[Text Composer]
    INPUT --> QUICK[Quick Prompts]
    INPUT --> MIC[Voice Input]

    MESSAGE --> USER[User Message]
    MESSAGE --> ASSISTANT[Assistant Message]

    SIDEBAR --> HISTORY[Conversation History]
    SIDEBAR --> NEW[New Conversation]

    CART --> ITEMS[Cart Items]
    CART --> TOTAL[Cart Summary]

    ACTIVITY --> RUNNING[Running]
    ACTIVITY --> SUCCESS[Completed]
    ACTIVITY --> ERROR[Failed]
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| `GenieChat` | Main chat orchestration and UI state |
| `ChatInput` | Message input and voice interaction |
| `ChatMessage` | User and assistant message rendering |
| `ConversationSidebar` | Conversation history and navigation |
| `LiveCartPanel` | Current cart display |
| `ToolActivity` | MCP tool execution visualization |

---

## 7. Chat Workflow

### End-to-End User Interaction

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant AI as Genie AI
    participant MCP as MCP Server
    participant API as Commerce API

    U->>FE: Enter food request

    FE->>FE: Validate input

    FE->>AI: Send authenticated message

    AI->>AI: Analyze request

    AI->>MCP: Invoke required tools

    MCP->>API: Execute commerce operation

    API-->>MCP: Return structured result

    MCP-->>AI: Tool response

    AI-->>FE: Stream assistant response

    FE-->>U: Display recommendations
```

### Frontend Workflow

1. User enters a message.
2. Frontend validates the input.
3. A user message is appended to the conversation.
4. An assistant placeholder is created.
5. The frontend sends the request to Genie AI.
6. The backend processes the request.
7. Streaming events update the assistant message.
8. Tool activity is rendered as events arrive.
9. The final response is displayed.
10. Conversation history and cart information are refreshed when appropriate.

---

## 8. Streaming Architecture

Twiggy Genie uses Server-Sent Events (SSE) to display AI responses progressively.

### Streaming Workflow

```mermaid
flowchart TD
    USER[User Message]
    REQUEST[Create Chat Request]
    BACKEND[Genie AI Backend]
    STREAM[SSE Connection]

    USER --> REQUEST
    REQUEST --> BACKEND
    BACKEND --> STREAM

    STREAM --> TEXT[Text Delta]
    STREAM --> TOOLSTART[Tool Start]
    STREAM --> TOOLCOMPLETE[Tool Complete]
    STREAM --> TOOLERROR[Tool Error]
    STREAM --> ORDER[Order Placed]
    STREAM --> COMPLETE[Message Complete]

    TEXT --> UPDATE[Update Assistant Message]
    TOOLSTART --> ACTIVITY[Update Tool Timeline]
    TOOLCOMPLETE --> ACTIVITY
    TOOLERROR --> ACTIVITY
    ORDER --> CART[Refresh Cart / Order State]
    COMPLETE --> FINISH[Complete Conversation]
```

### Documented Streaming Events

| Event | Frontend behavior |
|---|---|
| `text_delta` | Append incoming assistant text |
| `tool_start` | Display running tool activity |
| `tool_complete` | Mark tool as completed |
| `tool_error` | Display tool failure |
| `order_placed` | Refresh relevant order/cart state |
| `message_complete` | Finalize assistant response |

The backend event contract is authoritative. Keep the frontend event types synchronized with the actual Genie AI implementation.

---

## 9. MCP Tool Activity Visualization

The frontend makes agent execution more transparent by showing the operations being performed.

### Tool Activity Workflow

```mermaid
flowchart TD
    REQUEST[User Request]
    AI[Genie AI Agent]
    SEARCH[search_restaurants]
    MENU[get_menu]
    ADD[add_to_cart]
    VIEW[view_cart]
    PREVIEW[preview_order]
    PLACE[place_order]
    TRACK[track_order]
    CANCEL[cancel_order]

    REQUEST --> AI

    AI --> SEARCH
    AI --> MENU
    AI --> ADD
    AI --> VIEW
    AI --> PREVIEW
    AI --> PLACE
    AI --> TRACK
    AI --> CANCEL

    SEARCH --> UI[Frontend Tool Timeline]
    MENU --> UI
    ADD --> UI
    VIEW --> UI
    PREVIEW --> UI
    PLACE --> UI
    TRACK --> UI
    CANCEL --> UI
```

The frontend displays tool activity based on events received from Genie AI. It does not independently decide which tool should execute.

---

## 10. Conversation Management

### Conversation Architecture

```mermaid
flowchart TD
    USER[User]
    SIDEBAR[Conversation Sidebar]

    USER --> SIDEBAR

    SIDEBAR --> NEW[Create New Conversation]
    SIDEBAR --> EXISTING[Select Existing Conversation]

    NEW --> RESET[Reset Active Chat State]
    EXISTING --> FETCH[Fetch Conversation Details]

    FETCH --> MESSAGES[Load Conversation Messages]
    MESSAGES --> CHAT[Render Chat]

    RESET --> CHAT
```

### Responsibilities

- Maintain the active conversation ID.
- Retrieve existing conversations.
- Load previous messages.
- Start new conversations.
- Prevent accidental conversation switching while busy.
- Preserve multi-turn context through the backend conversation mechanism.

---

## 11. Live Cart Integration

The live cart panel provides access to the user's actual cart while interacting with Genie.

### Cart Architecture

```mermaid
flowchart TD
    AI[Genie AI]
    MCP[MCP Server]
    API[Commerce API]
    DB[(MongoDB)]
    FE[Frontend Cart Panel]

    AI --> MCP
    MCP --> API
    API --> DB

    DB --> API
    API --> MCP
    MCP --> AI

    AI --> FE
    FE -->|Refresh cart| API
    API --> FE
```

### Cart Responsibilities

- Fetch actual cart data.
- Display selected items.
- Show quantity and price.
- Refresh after relevant cart mutations.
- Refresh after successful order placement.

The frontend must never assume an item was added just because the assistant said it was added. The backend response is the source of truth.

---

## 12. Order Tracking

The frontend receives order updates through the order-events integration.

### Tracking Workflow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant EVENTS as Order Events Service
    participant API as Commerce API
    participant DB as MongoDB

    FE->>EVENTS: Subscribe to active order

    EVENTS->>API: Request order updates

    API->>DB: Read current order state

    DB-->>API: Order status

    API-->>EVENTS: Order snapshot

    EVENTS-->>FE: Updated order event

    FE->>FE: Update tracking UI
```

The frontend updates the visible order state when new events arrive and stops processing updates when the order reaches a terminal status.

---

## 13. Voice Input Architecture

Twiggy Genie supports browser-based voice input.

### Voice Workflow

```mermaid
flowchart TD
    USER[User clicks microphone]
    PERMISSION[Request microphone permission]
    START[Start Speech Recognition]
    SPEECH[Capture speech]
    INTERIM[Display interim transcript]
    FINAL[Receive final transcript]
    SEND[Send message to Genie]
    RESPONSE[Display AI response]

    USER --> PERMISSION
    PERMISSION --> START
    START --> SPEECH
    SPEECH --> INTERIM
    INTERIM --> FINAL
    FINAL --> SEND
    SEND --> RESPONSE
```

### Supported language configurations

| Language | Recognition code |
|---|---|
| English (India) | `en-IN` |
| Hindi (India) | `hi-IN` |

Voice recognition depends on browser support and microphone permission. Test silence detection, final transcript handling and automatic submission separately.

---

## 14. API Integration

The frontend communicates with multiple backend capabilities through service modules.

| Service | Responsibility |
|---|---|
| `genie.service.ts` | Authenticated chat and SSE streaming |
| `conversation.service.ts` | Retrieve conversation details |
| `order-events.service.ts` | Receive order status updates |
| Commerce API integration | Cart and other commerce data |

### Communication Architecture

```mermaid
flowchart LR
    UI[Frontend Components]

    subgraph SERVICES["Service Layer"]
        GENIE[Genie Service]
        CONV[Conversation Service]
        ORDER[Order Events Service]
        COMMERCE[Commerce API Client]
    end

    AI[Genie AI]
    API[Commerce API]

    UI --> GENIE
    UI --> CONV
    UI --> ORDER
    UI --> COMMERCE

    GENIE --> AI
    CONV --> AI
    ORDER --> API
    COMMERCE --> API
```

---

## 15. State Management

The chat interface manages state related to:

- Messages.
- Current input.
- Loading status.
- Active conversation ID.
- Conversation history.
- Tool execution activities.
- Cart snapshots.
- Order snapshots.
- Voice recognition status.
- Error and success feedback.

Keep UI state separate from authoritative commerce state. Cart and order information must be refreshed from backend responses.

---

## 16. Error Handling

The frontend uses application-level error presentation rather than relying on browser alerts.

### Error Handling Flow

```mermaid
flowchart TD
    REQUEST[API / Streaming Request]
    RESULT{Request successful?}

    REQUEST --> RESULT

    RESULT -->|Yes| SUCCESS[Update UI]
    RESULT -->|No| ERROR[Capture Error]

    ERROR --> TYPE[Identify Error Type]
    TYPE --> AUTH[Authentication Error]
    TYPE --> NETWORK[Network Error]
    TYPE --> STREAM[Streaming Error]
    TYPE --> BUSINESS[Business Validation Error]

    AUTH --> NOTIFY[In-App Notification]
    NETWORK --> NOTIFY
    STREAM --> NOTIFY
    BUSINESS --> NOTIFY
```

Important principles:

- Do not expose internal stack traces.
- Do not display false success messages.
- Preserve user input when a request fails where practical.
- Distinguish network failures from business validation failures.
- Do not automatically retry state-changing operations without safe retry semantics.

---

## 17. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Running Twiggy Commerce API
- Running Genie AI service

### Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

### Navigate to frontend

```bash
cd twiggy-genie-frontend
```

### Install dependencies

```bash
npm install
```

### Start development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 18. Environment Configuration

Create a local `.env.local` using the environment variables expected by the frontend service configuration.

Example configuration categories:

```env
NEXT_PUBLIC_GENIE_API_URL=
NEXT_PUBLIC_COMMERCE_API_URL=
```

Use the exact variable names from the actual service configuration. Never place API keys, JWT signing secrets or other private credentials in `NEXT_PUBLIC_` variables.

---

## 19. Development Commands

Check `package.json` for the scripts available in the current project.

Common Next.js commands include:

```bash
npm run dev
npm run build
npm run start
npm run lint
```

Run only scripts that are actually defined in the package manifest.

---

## 20. Engineering Challenges Solved

| Challenge | Solution |
|---|---|
| Traditional food ordering requires many manual steps | Conversational AI interface |
| Users wait for long AI responses | SSE streaming |
| AI tool execution is invisible | Visible tool activity timeline |
| Users lose context between requests | Conversation ID and history |
| Cart information is separated from chat | Live cart panel |
| Order status changes after checkout | Order events integration |
| Users may prefer speaking | Browser voice input |
| Different screen sizes require different layouts | Responsive component architecture |
| Network errors interrupt chat | Application-level error handling |
| AI response may not reflect actual cart state | Refresh actual Commerce API data |

---

## 21. Future Improvements

- More robust voice activity and silence detection.
- Improved accessibility and keyboard navigation.
- Better cart quantity controls.
- Rich restaurant and dish cards with real backend images.
- Real-time order tracking with production event transport.
- Automated frontend component and integration tests.
- Improved reconnect and recovery behavior for interrupted streams.
- Enhanced conversation search and management.
- Performance monitoring and frontend analytics.

---

## Project Status

The frontend implementation includes authentication screens, conversational chat, streaming integration, conversation management, tool activity visualization, cart integration, order-event handling and voice input.

Before a public hackathon release, verify the final build, browser voice behavior, all backend service URLs, SSE reconnection behavior and complete order-placement flow.

---

**Twiggy Genie — Food ordering, reimagined through AI.** 🍃
