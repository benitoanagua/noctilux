package noctilux.tokens

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ExperienceActionContractTest {
    @Test
    fun resolvesOnlyOneDeclaredActionTransitionFromTheCurrentState() {
        val flow = org.json.JSONObject("""
            {"transitions":[
              {"id":"open-item","from_state_id":"browsing","to_state_id":"detail","trigger":{"type":"action","action_id":"view-item"}},
              {"id":"save-item","from_state_id":"browsing","to_state_id":"saved","trigger":{"type":"action","action_id":"save-item"}}
            ]}
        """.trimIndent())
        val resolved = resolveAction(flow, "browsing", "view-item")
        assertEquals("open-item", resolved?.first)
        assertEquals("detail", resolved?.second)
        assertFalse(resolveAction(flow, "missing", "view-item") != null)
        assertFalse(resolveAction(flow, "browsing", "unknown") != null)
    }

    @Test
    fun rejectsAmbiguousTransitions() {
        val flow = org.json.JSONObject("""
            {"transitions":[
              {"id":"one","from_state_id":"browsing","to_state_id":"one","trigger":{"type":"action","action_id":"open"}},
              {"id":"two","from_state_id":"browsing","to_state_id":"two","trigger":{"type":"action","action_id":"open"}}
            ]}
        """.trimIndent())
        assertTrue(resolveAction(flow, "browsing", "open") == null)
    }
}
