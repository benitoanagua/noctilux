# Noctilux Principles

These principles govern the design of the Noctilux model, core, interfaces, adapters and integrations. They are decision criteria, not a feature checklist. The product identity constraint in [Product Identity](PRODUCT_IDENTITY.md) is equally normative.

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

Allow new experience types, conventions, capabilities, tools and targets through documented extension points rather than changes to the core. Extensibility must remain inside Noctilux's product identity.

## 9. Escape Hatches

Conventions are defaults, not cages. Allow explicit target-specific extensions when necessary, while clearly identifying what is portable and what is target-bound. Escape hatches must not become a way to replace Noctilux's UX philosophy or visual identity.

## 10. Technology Independence

The canonical experience model must not require a particular language, runtime, framework, design tool, AI model or vendor. Technology independence does not mean visual or philosophical neutrality: the artifact always represents a Noctilux experience.

## 11. AI-Native, not AI-Dependent

Make the model structured, inspectable, validatable and usable by agents through stable interfaces. Noctilux must remain fully useful to people and deterministic tools without AI.

## 12. KISS — Keep It Simple, Stupid

Choose the simplest design that satisfies the actual requirement. Avoid speculative abstractions, redundant configuration, parallel concepts and unnecessary moving parts. Simplicity applies to the core, artifact format, APIs, generators and documentation.

When two approaches meet the same requirements, prefer the simpler one unless it materially harms clarity, interoperability, extensibility or correctness.

## 13. Single UX, Single UI

Noctilux has one defined philosophy of user experience and one visual identity. They are product constraints, not optional presets.

Do not add alternate UX philosophies, visual identities, themes or modes to satisfy fundamentally different design approaches. A materially different philosophy belongs in a separate project.

Technology adapters may differ in implementation, but must preserve the same Noctilux experience and visual identity. Contextual adaptation is allowed only within the boundaries of that identity.

## Applying the principles

When principles appear to conflict, preserve meaning and correctness first, then preserve Noctilux's product identity, clarity and simplicity. Do not use convention or defaults to invent product intent. Do not use extensibility as a reason to build abstractions without a current use case.

A proposed capability should answer:

1. What real user or agent task does it enable?
2. Does it strengthen the one Noctilux UX and UI?
3. Can an existing convention or capability solve it?
4. Does it belong in the core, an interface, or a target adapter?
5. What is the simplest maintainable design?
6. Can it be tested and explained without depending on a particular AI provider?

If it requires a different UX philosophy or UI identity, it does not belong in Noctilux.
