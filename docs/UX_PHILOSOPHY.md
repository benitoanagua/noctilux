# Noctilux UX Philosophy

## Status and scope

This document defines the normative UX baseline for Noctilux. It records the interaction principles already supported by the product identity, Experience Artifact, composition rules and UI Recipes.

It is intentionally not a complete interaction specification. Where the current model and implementations do not establish a rule, the decision remains open rather than being inferred or turned into a new abstraction.

Noctilux has one UX philosophy. This document describes that philosophy; it does not introduce a selectable interaction mode, a generic UX engine or a runtime workflow engine.

## The organizing unit is the user's task

An experience starts with what a person is trying to accomplish, the decisions they need to make and the actions available to them. It does not start with a screen category, component name or framework primitive.

The Experience Artifact reflects this direction through its root intent and goal-oriented flows. Composition rules require identifying the task and relevant states before choosing a composition or abstraction.

A composition is successful when it supports the task beyond its initial appearance. Relevant loading, empty, error, success and interaction conditions are part of the experience, not optional decoration.

## Make context and structure understandable

A person should be able to understand the context they are in, the information presented and the actions available there.

Noctilux expresses this through semantic surfaces, regions and elements. These describe presentation meaning without prescribing routes, framework components or pixel geometry.

The experience may use different surfaces—such as a page, workspace, dialog, panel or overlay—when they serve the task. A surface is a presentation context, not a navigation implementation.

## Make actions intentional and outcomes legible

An action represents user intent and communicates a broad outcome. Actions and flows should be explicit enough that people, tools and adapters can understand what the user is trying to do and what the experience is expected to present next.

The Experience Artifact separates action intent from application execution. Noctilux describes the interaction; the consuming application remains responsible for business rules, authorization, data changes, persistence and domain workflows.

The experience must communicate relevant feedback: what is happening, whether an action is unavailable or in progress, and whether the visible result is success, empty or error. Feedback must not depend on color alone.

## Preserve continuity without prescribing navigation mechanics

Flows connect surfaces through identified actions and outcomes. Their goals should express the user's journey, not merely a sequence of screens.

Compositions should preserve information and context needed to continue the task when that is part of the stated experience. For example, the product-management reference flow explicitly aims to open details without losing the browsing context.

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

Noctilux defines the experience contract and reusable composition guidance. The application owns its data, permissions, business validation, persistence, integrations, events and domain workflows.

A Noctilux action may describe intent and a visible outcome; it does not authorize the Core or a Recipe to execute the business operation. Adapters translate the same experience into host-technology idioms without changing its meaning or identity.

## Current model: what it does and does not mean

The Experience Artifact v0.1.0 currently provides:

- Presentation states attached to surfaces, with kinds such as `initial`, `loading`, `empty`, `error`, `ready`, `success`, `disabled` and `selected`.
- Actions with an intent and a broad outcome such as `navigate`, `submit`, `select`, `dismiss` or `toggle`.
- Flow transitions that reference an action and connect source and target surfaces, with an optional result state.

The Core validates schema structure, unique IDs and references between surfaces, actions, flows and result states. Normalization sorts object keys without changing array order.

This is a descriptive, portable experience contract. It is not currently a runtime state machine:

- Presentation states do not define a complete lifecycle or ownership model.
- Transitions do not define guards, events, effects, timing or state-entry/exit behavior.
- The Core does not execute actions, manage application state or orchestrate business workflows.
- Validation checks references; it does not prove that every possible interaction path is behaviorally complete.

A state-machine model may be considered in the future only if real experience needs justify it. It is not implied by the current schema.

## Decisions intentionally left open

The following policies are not sufficiently established by the current product contract and must not be invented by an artifact author, agent or adapter:

- Navigation history, back behavior and restoration across surfaces.
- Ownership and lifecycle of presentation and application state.
- The semantics of asynchronous actions, including optimistic updates, cancellation, retries and duplicate submission.
- Form validation timing, error recovery and value preservation beyond the cases documented by individual Recipes.
- When an action requires confirmation, undo or other safeguards.
- Detailed keyboard interaction patterns for composite controls.
- Standardized feedback timing and announcement behavior for asynchronous results.

These decisions should be made from concrete user tasks and validated across supported targets before becoming shared Noctilux rules.

## Acceptance questions

Before accepting a new interaction pattern or capability, ask:

1. What user task and decision does it support?
2. Is the user's context and the available action understandable?
3. Are the relevant outcomes and presentation states communicated?
4. Does it preserve the meaning of the experience across supported adapters?
5. Does it meet the applicable accessibility requirements?
6. Does it keep domain behavior in the consuming application?
7. Does it strengthen the single Noctilux UX without introducing a parallel philosophy?
8. Is it the simplest approach supported by real use?
