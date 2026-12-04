# Noctilux UX Philosophy

## Status and scope

This document defines the normative UX philosophy for Noctilux. Its interaction foundation is a task-oriented experience state machine connected to the Noctilux presentation model.

Noctilux has one UX philosophy and one UI identity. The state machine is not an optional interaction mode, a standalone state-machine library or a generic workflow engine. It is the foundation Noctilux uses to describe how a user's interaction situation progresses and how that situation is presented.

The normative structure is defined by the Experience Artifact v0.2.0 and its [Experience Model](EXPERIENCE_MODEL.md).

## The organizing unit is the user's task

An experience starts with what a person is trying to accomplish, the decisions they need to make and the actions available to them. It does not start with a screen category, component name or framework primitive.

Each flow represents a goal-oriented task and owns an experience state machine. Different products and tasks may have different journeys; they share the same Noctilux interaction principles rather than being forced into identical sequences.

A composition is successful when it supports the task beyond its initial appearance. Relevant loading, empty, error, success and interaction conditions are part of the experience, not optional decoration.

## Experience states and presentation states are distinct

Noctilux models two related but different concepts:

- **Experience state:** the user's interaction situation within a task, such as loading products, browsing, reviewing, submitting, completed or failed.
- **Presentation state:** the condition in which a particular surface is rendered, such as loading, empty, ready, error, success, disabled or selected.

An experience state maps to one or more surface/presentation-state pairs. This connects interaction behavior with visual presentation without collapsing the two concepts into one.

An experience state is not the application's domain state, database state or server state. The consuming application remains the owner of those concerns.

## Make context and structure understandable

A person should be able to understand the context they are in, the information presented and the actions available there.

Noctilux expresses this through semantic surfaces, regions and elements. These describe presentation meaning without prescribing routes, framework components or pixel geometry.

The experience may use different surfaces—such as a page, workspace, dialog, panel or overlay—when they serve the task. A surface is a presentation context, not a navigation implementation.

## Make actions intentional and outcomes legible

An action represents user intent and communicates a broad outcome. An action trigger may advance the experience state machine when the current state declares a matching transition.

A signal trigger represents an application-reported outcome or occurrence relevant to the experience. Signals are declared by a flow. They are not buttons, executable commands or a second source of business events.

For a given source state and trigger, there is at most one transition. No guards, inferred fallbacks or implicit transitions are part of Experience Artifact v0.2.0. If no transition matches, the resolver returns an explicit unhandled result and leaves state management to the caller.

The Core resolves the declared transition; it does not execute actions, emit signals, mutate application state or orchestrate business workflows. The consuming application remains responsible for business rules, authorization, data changes, persistence, integrations and operation execution.

The experience must communicate relevant feedback: what is happening, whether an action is unavailable or in progress, and whether the visible result is success, empty or error. Feedback must not depend on color alone.

## Preserve continuity without prescribing navigation mechanics

Experience flows connect interaction situations through identified actions and application signals. Their goals should express the user's journey, not merely a sequence of screens.

Experience states may present multiple surfaces together. This lets the experience preserve context while the task progresses without making a surface equivalent to a route or prescribing a navigation stack.

This principle does not establish a universal history stack, back-button policy, route model or persistence mechanism. Those are implementation and product decisions that require an explicit contract.

## Prefer progressive clarity over unnecessary complexity

Noctilux follows progressive disclosure: start with the smallest coherent experience and reveal additional complexity only when the task requires it.

Use semantic HTML and existing accessible behavior before introducing custom primitives. Prefer local composition for application-specific needs. Promote a shared Recipe only when a recurring task and independent reuse are demonstrated.

A Recipe is optional guidance for a recurring task, not a mandatory screen, a business workflow or a second interaction philosophy.

## Accessibility is part of the interaction

Accessibility is a constraint of the same Noctilux experience, not an alternate mode or a later adapter concern.

When relevant, every composition must account for:

- Semantic HTML and accessible names.
- Predictable keyboard operation and visible focus.
- Focus management and restoration for overlays.
- Programmatic association between fields, instructions and errors.
- States such as disabled, busy, loading, empty, error, success and selected.
- Responsive behavior at narrow viewports and zoom.
- Reduced-motion preferences.
- Feedback that does not rely on color alone.

A visual treatment is not a complete interaction when it requires state, keyboard behavior or semantics that CSS alone cannot provide.

## Keep product responsibility in the consuming application

Noctilux defines the experience contract and reusable composition guidance. The application owns its data, permissions, business validation, persistence, integrations, domain events and workflows.

The application communicates relevant outcomes to a flow through its declared signals. Noctilux resolves the corresponding experience transition but does not own or execute the underlying operation. Adapters translate the same experience into host-technology idioms without changing its meaning or identity.

## Current model: what it does and does not mean

Experience Artifact v0.2.0 provides:

- Experience state machines scoped to individual task flows.
- Explicit initial states and transitions triggered by user actions or application signals.
- Declared flow signals, so misspelled or undeclared signals can be rejected during validation.
- Presentation mappings from each experience state to one or more surface presentation states.
- Deterministic transition resolution, with explicit matched, unhandled, ambiguous and invalid-state outcomes.
- Validation of IDs, references, transition uniqueness and state reachability.

The Core resolver is a pure decision function. It does not own the current state, execute action handlers, call application services, emit signals or orchestrate domain behavior. The application/adapter controls when to call it and how to integrate its result with application behavior.

The model does not define guards, expressions, executable effects, timers, parallel or hierarchical machines, persistence, payload schemas, automatic retries, cancellation, optimistic updates or business orchestration.

## Decisions intentionally left open

The following policies are not sufficiently established by the current product contract and must not be invented by an artifact author, agent or adapter:

- Navigation history, back behavior and restoration across surfaces.
- Ownership and lifecycle of application state and the adapter's runtime state holder.
- Ordering and coordination between action handling, application operations and experience transition resolution.
- Asynchronous operation policies such as cancellation, retries, optimistic updates and duplicate submission.
- Form validation timing, error recovery and value preservation beyond the cases documented by individual Recipes.
- When an action requires confirmation, undo or other safeguards.
- Detailed keyboard interaction patterns for composite controls.
- Standardized feedback timing and announcement behavior for asynchronous results.

The state-machine contract provides explicit interaction transitions, but it does not silently decide these additional runtime policies.

## Acceptance questions

Before accepting a new interaction pattern or capability, ask:

1. What user task and decision does it support?
2. Is the user's context and the available action understandable?
3. Are experience states clearly distinguished from presentation and application states?
4. Are all transitions explicit, deterministic and understandable?
5. Are relevant outcomes and presentation states communicated?
6. Does it preserve the meaning of the experience across supported adapters?
7. Does it meet the applicable accessibility requirements?
8. Does it keep domain behavior in the consuming application?
9. Does it strengthen the single Noctilux UX without introducing a parallel philosophy?
10. Is it the simplest approach supported by real use?
