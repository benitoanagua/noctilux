import json
import unittest
from pathlib import Path

from noctilux_django.experience import render_experience


ARTIFACT = json.loads(
    (Path(__file__).resolve().parents[3] / "examples/experience/product-management.json").read_text()
)
CONVENTIONS = json.loads(
    (Path(__file__).resolve().parents[3] / "examples/project/noctilux.conventions.json").read_text()
)


class ExperienceRendererTests(unittest.TestCase):
    def render(self, state="browsing", **kwargs):
        return render_experience(
            ARTIFACT,
            "inspect-product",
            state,
            project_conventions=CONVENTIONS,
            **kwargs,
        )

    def test_renders_only_surfaces_presented_by_current_state(self):
        result = self.render(collections={"product-results": [{"product-name": "Desk lamp"}]})
        self.assertTrue(result["valid"], result["errors"])
        self.assertIn('data-nx-experience="product-management"', result["html"])
        self.assertIn('data-nx-flow="inspect-product"', result["html"])
        self.assertIn('data-nx-state="browsing"', result["html"])
        self.assertIn('data-nx-surface="product-list"', result["html"])
        self.assertNotIn('data-nx-surface="product-detail"', result["html"])
        self.assertIn("Desk lamp", result["html"])

    def test_renders_only_actions_with_outgoing_transitions(self):
        result = self.render(collections={"product-results": [{"product-name": "Desk lamp"}]})
        self.assertIn('data-nx-action="open-product"', result["html"])
        self.assertNotIn('data-nx-action="retry-products"', result["html"])
        self.assertIn('data-nx-next-state="viewing-product"', result["html"])

    def test_error_state_exposes_retry_action_not_product_action(self):
        result = self.render("load-failed")
        self.assertTrue(result["valid"], result["errors"])
        self.assertIn('data-nx-action="retry-products"', result["html"])
        self.assertNotIn('data-nx-action="open-product"', result["html"])
        self.assertIn('role="alert"', result["html"])

    def test_fields_receive_host_values_and_escape_them(self):
        result = self.render(field_values={"product-search": '" onfocus="alert(1)'})
        self.assertIn('name="product-search"', result["html"])
        self.assertIn('&quot; onfocus=&quot;alert(1)', result["html"])
        self.assertNotIn('value="" onfocus=', result["html"])

    def test_media_without_source_is_reported_not_silently_dropped(self):
        artifact = json.loads(json.dumps(ARTIFACT))
        artifact["surfaces"][0]["regions"][1]["elements"].append({
            "id": "product-preview",
            "kind": "media",
            "media": {"purpose": "preview", "alternative_text": "Product preview"},
        })
        result = render_experience(artifact, "inspect-product", "browsing")
        self.assertTrue(result["valid"], result["errors"])
        self.assertTrue(any(item["code"] == "MEDIA_SOURCE_MISSING" for item in result["diagnostics"]))
        self.assertIn('data-nx-unresolved="media-source"', result["html"])

    def test_invalid_collection_rows_are_diagnosed(self):
        result = self.render(collections={"product-results": [None]})
        self.assertTrue(result["valid"], result["errors"])
        self.assertTrue(any(item["code"] == "COLLECTION_ITEM_INVALID" for item in result["diagnostics"]))

    def test_invalid_state_is_rejected(self):
        result = self.render("not-a-state")
        self.assertFalse(result["valid"])
        self.assertEqual(result["errors"][0]["code"], "STATE_NOT_FOUND")

    def test_invalid_artifact_version_is_rejected(self):
        artifact = json.loads(json.dumps(ARTIFACT))
        artifact["schema_version"] = "9.9.9"
        result = render_experience(artifact, "inspect-product", "browsing")
        self.assertFalse(result["valid"])
        self.assertTrue(any(item["code"] == "SCHEMA_VERSION_UNSUPPORTED" for item in result["errors"]))

    def test_non_object_render_options_are_rejected(self):
        result = self.render(collections=[])
        self.assertFalse(result["valid"])
        self.assertEqual(result["errors"][0]["code"], "RENDER_OPTIONS_INVALID")

    def test_shared_conformance_contract(self):
        contract = json.loads((Path(__file__).resolve().parents[3] / "tests/conformance/adapter-contract.json").read_text())["experience"]
        browsing = contract["browsing"]
        result = self.render(browsing["state_id"], collections={"product-results": [{"product-name": "Desk lamp"}]})
        self.assertIn(f'data-nx-surface="{browsing["visible_surface"]}"', result["html"])
        self.assertNotIn(f'data-nx-surface="{browsing["hidden_surface"]}"', result["html"])
        self.assertIn(f'data-nx-action="{browsing["available_action"]}"', result["html"])
        self.assertNotIn(f'data-nx-action="{browsing["unavailable_action"]}"', result["html"])
        self.assertIn(f'data-nx-next-state="{browsing["next_state"]}"', result["html"])
        error = contract["error"]
        error_result = self.render(error["state_id"])
        self.assertIn(f'data-nx-action="{error["available_action"]}"', error_result["html"])
        self.assertNotIn(f'data-nx-action="{error["unavailable_action"]}"', error_result["html"])
        self.assertIn(f'role="{error["alert_role"]}"', error_result["html"])
        escaped = contract["escaped_field"]
        escaped_result = self.render(field_values={escaped["field_id"]: escaped["input"]})
        self.assertIn(escaped["escaped_fragment"], escaped_result["html"])
        self.assertNotIn(escaped["unsafe_fragment"], escaped_result["html"])
        invalid = contract["invalid_state"]
        invalid_result = self.render(invalid["state_id"])
        self.assertFalse(invalid_result["valid"])
        self.assertEqual(invalid["error_code"], invalid_result["errors"][0]["code"])


if __name__ == "__main__":
    unittest.main()
