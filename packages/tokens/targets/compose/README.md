# Noctilux Jetpack Compose Android target

This target provides generated native Kotlin tokens and a Jetpack Compose Experience Artifact materializer for Android only.

The NoctiluxExperience composable accepts the canonical Experience Artifact JSON, a flow ID and a selected state ID. It materializes text, groups, fields, collections, declared actions and separators with native Compose controls. The host receives action and field-change callbacks; it retains lifecycle, state transitions, data, permissions and business operations.

Compose Multiplatform desktop and iOS are not supported targets. Validate the artifact against the canonical JSON Schema before rendering.
