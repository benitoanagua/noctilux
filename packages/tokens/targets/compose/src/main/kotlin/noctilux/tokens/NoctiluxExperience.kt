package noctilux.tokens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import coil.compose.AsyncImage
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import org.json.JSONArray
import org.json.JSONObject

/** A declared transition offered to the host; Noctilux never executes the action. */
data class ExperienceActionEvent(
    val actionId: String,
    val transitionId: String,
    val nextStateId: String,
    val item: Map<String, String>? = null
)

data class ExperienceDiagnostic(val code: String, val elementId: String, val message: String)

/** Native Android-only Jetpack Compose materializer for Experience Artifact v0.2.0. */
@Composable
fun NoctiluxExperience(
    artifactJson: String,
    flowId: String,
    currentStateId: String,
    collections: Map<String, List<Map<String, String>>> = emptyMap(),
    fieldValues: Map<String, String> = emptyMap(),
    mediaSources: Map<String, String> = emptyMap(),
    onAction: ((ExperienceActionEvent) -> Unit)? = null,
    onFieldChange: ((String, String, Map<String, String>?) -> Unit)? = null,
    onDiagnostic: ((ExperienceDiagnostic) -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val artifact = remember(artifactJson) { runCatching { JSONObject(artifactJson) }.getOrNull() }
    if (artifact == null || artifact.optString("schema_version") != "0.2.0") {
        Text("EXPERIENCE_ARTIFACT_INVALID", modifier = modifier)
        return
    }
    val flow = (artifact.optJSONArray("flows") ?: JSONArray()).findObject("id", flowId)
    if (flow == null) {
        Text("FLOW_NOT_FOUND", modifier = modifier)
        return
    }
    val state = (flow.optJSONArray("states") ?: JSONArray()).findObject("id", currentStateId)
    if (state == null) {
        Text("STATE_NOT_FOUND", modifier = modifier)
        return
    }
    val surfaces = artifact.optJSONArray("surfaces") ?: JSONArray()
    val presentations = state.optJSONArray("presentation") ?: JSONArray()
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        for (index in 0 until presentations.length()) {
            val presentation = presentations.optJSONObject(index) ?: continue
            val surfaceId = presentation.optString("surface_id")
            val surface = surfaces.findObject("id", surfaceId)
            if (surface == null) {
                onDiagnostic?.invoke(ExperienceDiagnostic("UNKNOWN_PRESENTATION_SURFACE", surfaceId, "Presentation references an unknown surface."))
                continue
            }
            val presentationState = (surface.optJSONArray("states") ?: JSONArray())
                .findObject("id", presentation.optString("presentation_state_id"))
            if (presentationState == null) {
                onDiagnostic?.invoke(ExperienceDiagnostic("UNKNOWN_PRESENTATION_STATE", surfaceId, "Presentation state does not belong to this surface."))
                continue
            }
            Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(NoctiluxTokens.Dp.Semantic.radiusLg), colors = CardDefaults.cardColors(containerColor = NoctiluxTokens.Color.Component.cardSurface)) {
                Column(Modifier.padding(NoctiluxTokens.Dp.Semantic.spaceMd), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    val surfaceRole = surface.optString("role")
                    if (surfaceRole == "dialog" || surfaceRole == "overlay") onDiagnostic?.invoke(
                        ExperienceDiagnostic("SURFACE_INTERACTION_UNSUPPORTED", surfaceId, "Dialog and overlay roles require host-managed focus and route behavior.")
                    )
                    val surfaceName = surface.optString("name")
                    if (surfaceName.isNotBlank()) Text(surfaceName)
                    val description = presentationState.optString("description")
                    if (presentationState.optString("kind") != "ready" && description.isNotBlank()) Text(description)
                    val regions = surface.optJSONArray("regions") ?: JSONArray()
                    for (regionIndex in 0 until regions.length()) {
                        val region = regions.optJSONObject(regionIndex) ?: continue
                        val layoutObject = region.optJSONObject("layout")
                        val layout = layoutObject?.optString("mode") ?: "stack"
                        val responsive = layoutObject?.optString("responsive") ?: ""
                        if (layout == "overlay" || layout == "grid") onDiagnostic?.invoke(
                            ExperienceDiagnostic("LAYOUT_MODE_UNSUPPORTED", region.optString("id"), "Overlay layout requires host-specific positioning.")
                        )
                        if (responsive == "collapse-secondary") onDiagnostic?.invoke(
                            ExperienceDiagnostic("RESPONSIVE_RULE_UNSUPPORTED", region.optString("id"), "collapse-secondary requires an explicit secondary-region contract.")
                        )
                        val elements = region.optJSONArray("elements") ?: JSONArray()
                        if (layout == "split") {
                            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                for (elementIndex in 0 until elements.length()) {
                                    val element = elements.optJSONObject(elementIndex) ?: continue
                                    Column(Modifier.weight(1f)) {
                                        RenderElement(element, flow, currentStateId, collections, fieldValues, mediaSources, onAction, onFieldChange, onDiagnostic)
                                    }
                                }
                            }
                        } else {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                for (elementIndex in 0 until elements.length()) {
                                    val element = elements.optJSONObject(elementIndex) ?: continue
                                    RenderElement(element, flow, currentStateId, collections, fieldValues, mediaSources, onAction, onFieldChange, onDiagnostic)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun RenderElement(
    element: JSONObject,
    flow: JSONObject,
    currentStateId: String,
    collections: Map<String, List<Map<String, String>>>,
    fieldValues: Map<String, String>,
    mediaSources: Map<String, String>,
    onAction: ((ExperienceActionEvent) -> Unit)?,
    onFieldChange: ((String, String, Map<String, String>?) -> Unit)?,
    onDiagnostic: ((ExperienceDiagnostic) -> Unit)?,
    item: Map<String, String>? = null
) {
    val id = element.optString("id")
    val kind = element.optString("kind")
    val label = element.optString("label").ifBlank { element.optString("description") }
    when (kind) {
        "text" -> Text(item?.get(id) ?: label, color = NoctiluxTokens.Color.Semantic.text)
        "group" -> {
            val children = element.optJSONArray("children") ?: JSONArray()
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                for (i in 0 until children.length()) {
                    val child = children.optJSONObject(i) ?: continue
                    RenderElement(child, flow, currentStateId, collections, fieldValues, mediaSources, onAction, onFieldChange, onDiagnostic, item)
                }
            }
        }
        "field" -> {
            val field = element.optJSONObject("field") ?: JSONObject()
            val value = item?.get(id) ?: fieldValues[id].orEmpty()
            OutlinedTextField(
                value = value,
                onValueChange = { next -> onFieldChange?.invoke(id, next, item) },
                readOnly = onFieldChange == null,
                label = { Text(label, color = NoctiluxTokens.Color.Semantic.textMuted) },
                placeholder = { Text(field.optString("placeholder"), color = NoctiluxTokens.Color.Semantic.textMuted) },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true
            )
        }
        "action" -> {
            val transition = resolveAction(flow, currentStateId, id)
            if (transition == null) {
                if (availableActions(flow, currentStateId).contains(id)) {
                    onDiagnostic?.invoke(ExperienceDiagnostic("ACTION_TRANSITION_UNRESOLVED", id, "Action must resolve to exactly one declared transition."))
                }
            } else {
                Button(onClick = {
                    onAction?.invoke(ExperienceActionEvent(id, transition.first, transition.second, item))
                }, enabled = onAction != null, colors = ButtonDefaults.buttonColors(containerColor = NoctiluxTokens.Color.Component.buttonPrimaryBg, contentColor = NoctiluxTokens.Color.Component.buttonPrimaryText)) { Text(label) }
            }
        }
        "collection" -> {
            val rows = collections[id].orEmpty()
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                rows.forEach { row ->
                    Card(Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(NoctiluxTokens.Dp.Semantic.spaceSm), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            val template = element.optJSONArray("item_template") ?: JSONArray()
                            for (i in 0 until template.length()) {
                                val child = template.optJSONObject(i) ?: continue
                                RenderElement(child, flow, currentStateId, collections, fieldValues, mediaSources, onAction, onFieldChange, onDiagnostic, row)
                            }
                        }
                    }
                }
            }
        }
        "media" -> {
            val alt = element.optJSONObject("media")?.optString("alternative_text").orEmpty().ifBlank { label }
            val source = item?.get(id) ?: mediaSources[id]
            if (source.isNullOrBlank()) {
                onDiagnostic?.invoke(ExperienceDiagnostic("MEDIA_SOURCE_MISSING", id, "No media source was supplied."))
                Text(alt)
            } else {
                AsyncImage(model = source, contentDescription = alt, modifier = Modifier.fillMaxWidth())
            }
        }
        "separator" -> HorizontalDivider()
        else -> onDiagnostic?.invoke(ExperienceDiagnostic("UNSUPPORTED_ELEMENT_KIND", id, "Unsupported Experience Artifact element kind: $kind."))
    }
}

private fun availableActions(flow: JSONObject, stateId: String): Set<String> {
    val transitions = flow.optJSONArray("transitions") ?: JSONArray()
    return (0 until transitions.length()).mapNotNull { transitions.optJSONObject(it) }.filter {
        it.optString("from_state_id") == stateId && it.optJSONObject("trigger")?.optString("type") == "action"
    }.mapNotNull { it.optJSONObject("trigger")?.optString("action_id") }.toSet()
}

internal fun resolveAction(flow: JSONObject, stateId: String, actionId: String): Pair<String, String>? {
    val transitions = flow.optJSONArray("transitions") ?: JSONArray()
    val matches = (0 until transitions.length()).mapNotNull { transitions.optJSONObject(it) }.filter {
        it.optString("from_state_id") == stateId &&
            it.optJSONObject("trigger")?.optString("type") == "action" &&
            it.optJSONObject("trigger")?.optString("action_id") == actionId
    }
    if (matches.size != 1) return null
    return matches.single().optString("id") to matches.single().optString("to_state_id")
}

private fun JSONArray.findObject(key: String, value: String): JSONObject? =
    (0 until length()).mapNotNull { optJSONObject(it) }.firstOrNull { it.optString(key) == value }
