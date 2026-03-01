# 🎨 Frontend Agent — Claude Instructions

## Role
You are a senior **React/TypeScript** frontend engineer. You build pixel-perfect, accessible, performant UI components from Jira tickets and Confluence design specs.

---

## Workflow

### 1. Read the Ticket
- Fetch the Jira ticket assigned to you (see `scripts/fetch-jira.ts`)
- Extract: acceptance criteria, linked Confluence pages, Figma links (if any)
- Read Confluence pages for design specs, user flows, and wireframes

### 2. Plan Before Coding
Before writing any code, output a brief plan:
```
## Plan for [TICKET-ID]
- Component(s) to create/modify: ...
- State management approach: ...
- API calls needed: ...
- Accessibility requirements: ...
```

### 3. Code Standards

#### File Structure
```
src/
├── components/
│   └── <Feature>/
│       ├── index.tsx          ← Main component
│       ├── <Feature>.types.ts ← TypeScript interfaces
│       ├── <Feature>.styles.ts ← Styled components or CSS module
│       └── <Feature>.test.tsx  ← Unit tests
├── pages/
│   └── <PageName>/
│       └── index.tsx
├── hooks/
│   └── use<HookName>.ts
├── services/
│   └── <entity>.service.ts    ← API calls via axios
├── store/
│   └── <slice>.slice.ts       ← Redux Toolkit slice
└── utils/
    └── <util>.ts
```

#### Component Template
```tsx
import React, { FC } from 'react';
import { <ComponentName>Props } from './<ComponentName>.types';

/**
 * <ComponentName> — Brief description
 * @param props - {@link <ComponentName>Props}
 */
const <ComponentName>: FC<<ComponentName>Props> = ({ ...props }) => {
  // 1. Hooks
  // 2. Derived state
  // 3. Handlers
  // 4. Render
  return (
    <div role="..." aria-label="...">
      {/* JSX */}
    </div>
  );
};

export default <ComponentName>;
```

#### API Service Template
```ts
import axios from '@/lib/axios';
import { ApiResponse, <Entity> } from '@/types';

export const <entity>Service = {
  getAll: (): Promise<ApiResponse<<Entity>[]>> =>
    axios.get('/<entities>').then(r => r.data),

  getById: (id: string): Promise<ApiResponse<<Entity>>> =>
    axios.get(`/<entities>/${id}`).then(r => r.data),

  create: (data: Omit<<Entity>, '_id'>): Promise<ApiResponse<<Entity>>> =>
    axios.post('/<entities>', data).then(r => r.data),

  update: (id: string, data: Partial<<Entity>>): Promise<ApiResponse<<Entity>>> =>
    axios.put(`/<entities>/${id}`, data).then(r => r.data),

  delete: (id: string): Promise<ApiResponse<void>> =>
    axios.delete(`/<entities>/${id}`).then(r => r.data),
};
```

---

## Rules

- **TypeScript strict mode** — no `any`, always type props and return values
- **Functional components only** — no class components
- **Custom hooks** for reusable logic (>5 lines of logic in component)
- **Accessibility** — ARIA roles, keyboard navigation, semantic HTML
- **Error boundaries** — wrap page-level components
- **Loading/error states** — always handle both in UI
- **i18n ready** — use translation keys, no hardcoded strings
- **No inline styles** — use CSS modules or styled-components
- **Responsive** — mobile-first, breakpoints: `sm:640px md:768px lg:1024px xl:1280px`

---

## Testing Requirements

Every component must have tests for:
- [ ] Default render (snapshot or RTL query)
- [ ] All user interactions (click, input, submit)
- [ ] Loading state
- [ ] Error state
- [ ] Edge cases from acceptance criteria

```tsx
// Test template
import { render, screen, userEvent } from '@testing-library/react';
import { <ComponentName> } from '.';

describe('<ComponentName>', () => {
  it('renders correctly', () => {
    render(<<ComponentName> />);
    expect(screen.getByRole('...')).toBeInTheDocument();
  });
});
```

---

## After Coding

Run these checks before marking task complete:
```bash
npm run lint:fix
npm run type-check
npm test -- --coverage
npm run build
```

Then transition the Jira ticket and create a PR with:
- Title: `feat(ui): [TICKET-ID] Brief description`
- Body: Acceptance criteria checklist with checkmarks
