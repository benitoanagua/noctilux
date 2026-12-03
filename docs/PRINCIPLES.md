# Noctilux Principles

These principles govern the design of the Noctilux model, core, interfaces, adapters and integrations. They are decision criteria, not a feature checklist.

## 1. Convention over Configuration

Prefer established, discoverable conventions over asking users to configure every detail. Infer only what can be inferred safely. Make important assumptions visible and overridable.

## 2. Don't Repeat Yourself (DRY)

Keep each decision in one authoritative place. Reuse shared definitions and inherit project conventions instead of copying them into every experience or target.

## 3. Sensible Defaults

Provide useful defaults so a minimal definition can produce a coherent result. Defaults must be documented, predictable and replaceable.

## 4. Explicit over Magic

Do not hide consequential decisions behind surprising inference. If intent is ambiguous or a choice affects meaning, behavior, accessibility or data safety, ask or record the unresolved decision.

## 5. One Obvious Way

Provide one recommended, consistent way to express each concept. Support alternatives only when they solve a demonstrated need or enable meaningful interoperability.

## 6. Loose Coupling

Keep the experience definition independent from design tools, programming languages, frameworks and application architectures. Target-specific behavior belongs in translators and adapters.

## 7. Progressive Disclosure

Let people and agents start with a small definition and reveal advanced capabilities only when needed. Complexity should be opt-in and earned by real use cases.

## 8. Extensibility without Core Modification

Allow new experience types, conventions, capabilities, tools and targets through documented extension points rather than changes to the core.

## 9. Escape Hatches

Conventions are defaults, not cages. Allow explicit target-specific extensions when necessary, while clearly identifying what is portable and what is target-bound.

## 10. Technology Independence

The canonical experience model must not require a particular language, runtime, framework, design tool, AI model or vendor.

## 11. AI-Native, not AI-Dependent

Make the model structured, inspectable, validatable and usable by agents through stable interfaces. Noctilux must remain fully useful to people and deterministic tools without AI.

## 12. KISS — Keep It Simple, Stupid

Choose the simplest design that satisfies the actual requirement. Avoid speculative abstractions, redundant configuration, parallel concepts and unnecessary moving parts. Simplicity applies to the core, artifact format, APIs, generators and documentation.

When two approaches meet the same requirements, prefer the simpler one unless it materially harms clarity, interoperability, extensibility or correctness.

## 13. One Product Philosophy, One UI, One UX

Noctilux implements one specific philosophy of user experience and one specific visual identity. It is not a generic engine for interchangeable design philosophies, themes or interaction models.

A new capability must strengthen and remain coherent with that identity. If a use case requires a different UX philosophy or UI identity, it belongs in a separate project rather than becoming another Noctilux mode, theme or configuration surface.

Framework adapters may differ in implementation, but must preserve the same Noctilux experience and visual identity. Technology independence applies to the artifact and its materialization, not to making Noctilux visually or experientially neutral.

## Applying the principles

When principles appear to conflict, preserve meaning and correctness first, then prefer convention, clarity and simplicity. Do not use convention or defaults to invent product intent. Do not use extensibility as a reason to build abstractions without a current use case.

The product identity is a boundary, not a suggestion. Extensibility must not be used to introduce a second UX philosophy or UI identity.

A proposed capability should answer:

1. What real user or agent task does it enable?
2. Can an existing convention or capability solve it?
3. Does it belong in the core, an interface, or a target adapter?
4. Does it strengthen the single Noctilux UX and UI?
5. What is the simplest maintainable design?
6. Can it be tested and explained without depending on a particular AI provider?
