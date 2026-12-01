# Syllabus guide: where each concept lives and how to demo it

All paths are inside `frontend/src/` unless stated.

## Mapping table

| Syllabus concept | Where it is implemented |
|---|---|
| JSX, expressions in JSX | Every `.jsx` file. Good example: `components/occasions/OccasionCard.jsx` (`{occasion.title}`, `{formatDate(occasion.date)}`) |
| JSX compilation | `vite.config.js` (React plugin) and `index.html` loading `/src/main.jsx` |
| Component-based architecture | `components/ui`, `components/layout`, `components/occasions`, `components/calendar`, `pages/` |
| Declarative UI | Changing the `occasions` array in `context/OccasionProvider.jsx` re-renders every page. No manual DOM code. |
| One-way data flow | `OccasionProvider` → pages → `OccasionList` → `OccasionCard` (props down, callbacks up) |
| Virtual DOM / keys | `components/occasions/OccasionList.jsx` (`key={occasion._id}` while the list re-orders) |
| Conditional rendering | `components/ui/LoadState.jsx` (loading / error), `pages/OverviewPage.jsx` and `pages/BrowsePage.jsx` (empty), `OccasionCard.jsx` (location, completed styling), `ConfirmationModal.jsx` (open/closed) |
| Functional components | Everything except `ErrorBoundary` |
| Class component | `components/ui/ErrorBoundary.jsx` |
| bind() | Constructor of `ErrorBoundary.jsx` (`this.handleReset.bind(this)`) |
| Props | `OccasionCard` (`occasion`, `onDelete`), `StatCard` (`label`, `value`, `icon`), `PriorityBadge` (`priority`) |
| Props vs state | Props: `FilterPanel` values. State: `hooks/useOccasionFilters.js` owns them. |
| props.children | `layouts/ShellLayout.jsx` (receives each page), `components/ui/EmptyState.jsx` (action buttons) |
| React Fragments | `ShellLayout.jsx` (`<>…</>`), `OccasionList.jsx` and `Skeleton.jsx` (`Fragment` with `key`), `OverviewPage.jsx` |
| useState | `OccasionForm.jsx` (form, errors), `useOccasionFilters.js` (search, filters, sort), `OccasionProvider.jsx` (events, toasts, prefs), `ShellLayout.jsx` (sidebar), `BrowsePage.jsx` (modal), `CalendarView.jsx` (month) |
| useEffect | `OccasionProvider.jsx` (fetch on mount, theme sync), `ShellLayout.jsx` (close drawer on route change), `ConfirmationModal.jsx` and `SearchBar.jsx` (key listeners with cleanup) |
| useRef | `OverviewPage.jsx` (uncontrolled quick-add), `SearchBar.jsx` (focus), `OccasionForm.jsx` (focus first invalid field) |
| useMemo / custom hooks | `useOccasionFilters.js`, `useOccasions.js`, stats in `OverviewPage.jsx` |
| SyntheticEvent | `handleChange(e)` and `handleSubmit(e)` in `OccasionForm.jsx` (`e.target`, `e.preventDefault()`) |
| Arrow functions | All handlers, e.g. `handleChange`, `confirmDelete`, `toggleStatus` |
| Controlled components | `OccasionForm.jsx` (input, textarea, select), `SearchBar.jsx`, `FilterPanel.jsx` |
| Uncontrolled components | `OverviewPage.jsx` quick-add input (`ref` + `defaultValue`) |
| Form validation | `validate()` in `OccasionForm.jsx` plus backend schema in `backend/src/models/Occasion.model.js` |
| Lifting state up | `context/OccasionProvider.jsx` holds `occasions`; dashboard, list, calendar and priorities read it |
| BrowserRouter | `main.jsx` |
| Routes / Route | `App.jsx` (10 routes including `*`) |
| Link / NavLink | `Sidebar.jsx` (NavLink, active highlight), `OccasionCard.jsx` and `OverviewPage.jsx` (Link) |
| useNavigate | `CreatePage` (after add), `EditPage` (after update), `OccasionDetailPage` (after delete), `BrowsePage`, `NotFoundPage` |
| useParams | `OccasionDetailPage.jsx`, `EditPage.jsx` (`:id`) |
| useLocation | `Topbar.jsx` (page title), `Sidebar.jsx` (active state), `CreatePage.jsx` (reads `location.state`) |
| CSS Modules | `styles/*.module.css`, imported as `styles` in components |
| Inline styles | `utils/priority.js` + `PriorityBadge.jsx`, `OccasionCard.jsx` stripe, `PriorityChart.jsx` bar widths |
| CSS-in-JS | Concept only (see below). This project deliberately uses Modules. |
| Environment variables | `frontend/.env.example` (`VITE_API_URL`), `backend/.env.example` (`PORT`, `MONGO_URI`, `CLIENT_ORIGIN`) |
| Axios | `services/occasionApi.js` |
| Deployment | `frontend/netlify.toml`, `render.yaml`, README "Deployment" |
| MongoDB / Mongoose | `backend/src/models/Occasion.model.js`, `backend/src/db/connectMongo.js` |

## Short written explanations

**React vs Angular vs Vue.** React is a library for building UI. You choose routing and state tools yourself, and write UI in JSX (JavaScript with HTML-like syntax). Angular is a full framework with TypeScript, dependency injection and its own router and forms built in, so it has more rules and a steeper start. Vue sits between them: template-based single-file components, with an official router and store. React's strengths are its huge ecosystem and flexibility. The cost is that you make more architecture decisions.

**Functional vs class components.** A functional component is a function that takes props and returns JSX. Hooks (`useState`, `useEffect`) give it state and lifecycle behaviour. A class component extends `Component`, keeps state in `this.state` and uses lifecycle methods. Modern React favours functions because they are shorter and easier to reuse. Classes remain only for a few cases such as error boundaries, which is why `ErrorBoundary.jsx` is a class.

**Why bind()?** In a class, a method passed as a callback loses its `this`. `this.handleReset = this.handleReset.bind(this)` fixes `this` to the component instance. Arrow functions in functional components capture their scope automatically, so they need no binding.

**CSS Modules vs inline vs CSS-in-JS.** CSS Modules: normal CSS files whose class names are made unique per file at build time, so styles cannot clash. Inline styles: a `style` object on one element. Good for values computed at runtime (priority colour), but no hover states or media queries. CSS-in-JS (styled-components, Emotion): styles written in JavaScript next to the component, with props-driven styling, at the cost of an extra library and some runtime work. This project uses Modules for structure and inline styles for dynamic values.

## Faculty demo script (about 10 minutes)

1. **Architecture (Unit I).** Show the folder tree. Open `main.jsx`, then `vite.config.js`. Explain that Vite compiles JSX to JavaScript.
2. **Conditional rendering.** Stop the backend and refresh: error state with "Try again". Start it again and click Try again. Skeletons show briefly while loading. Delete all events to show the empty state.
3. **Props and children (Unit II).** Open `OccasionCard.jsx` and `OccasionList.jsx`, then `ShellLayout.jsx` to show `children` and the fragment.
4. **Controlled form (Unit III).** Open Add event. Submit empty to see validation. Set end time before start time to see the rule. Open React DevTools > Components, select `OccasionForm`, and watch `values` change as you type.
5. **Uncontrolled input.** On the dashboard, type into Quick add without any state, press Add. The title arrives pre-filled on the form, read from a `ref`.
6. **Lifting state up.** Complete an event from All events, then show the Dashboard counters and Completed page already updated. One array in `OccasionProvider` feeds all of them.
7. **Routing (Unit IV).** Click through the sidebar and show the URL changing without a page reload (Network tab shows no document request). Open an event: `useParams`. Edit then save: `useNavigate` redirect. Visit `/nonsense` for the 404. Point out `NavLink` highlighting.
8. **Automatic priority sorting.** Add events in mixed order, then change one on Priorities and watch the order change. Show `backend/src/utils/sortOccasions.js` and run `npm test` in `backend`.
9. **Hooks and persistence (Unit V).** Show the `useEffect` fetch in `OccasionProvider`. Refresh, restart the backend, then show the same records in MongoDB Compass.
10. **Styling, env and deployment.** Show a `*.module.css` file, then `PriorityBadge.jsx` for inline styles. Show both `.env.example` files, `netlify.toml` and `render.yaml`.
