import json
import unittest
from pathlib import Path

import django
from django.conf import settings

CONFORMANCE = json.loads(
    (Path(__file__).resolve().parents[3] / "tests/conformance/adapter-contract.json").read_text()
)

if not settings.configured:
    settings.configure(
        SECRET_KEY="noctilux-tests",
        INSTALLED_APPS=[],
        STATIC_URL="/static/",
        DEFAULT_AUTO_FIELD="django.db.models.BigAutoField",
    )
django.setup()

from django.template import Context, Engine  # noqa: E402
from django.test import override_settings  # noqa: E402


class NoctiluxTemplateTagsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.engine = Engine(
            libraries={"noctilux": "noctilux_django.templatetags.noctilux"}
        )

    def render(self, source):
        return self.engine.from_string(source).render(Context())

    def test_shared_asset_conformance_contract(self):
        html = self.render("{% load noctilux %}{% noctilux_assets %}")
        assets = CONFORMANCE["assets"]
        self.assertIn(f'/static/{assets["css"]}', html)
        self.assertIn(f'/static/{assets["javascript"]}', html)
        self.assertEqual(assets["javascript_deferred"], True)
        self.assertIn(" defer", html)

        recipes = self.render("{% load noctilux %}{% noctilux_recipe_assets %}")
        self.assertIn(f'/static/{assets["recipes"]}', recipes)
        self.assertTrue(assets["recipes_opt_in"])

    @override_settings(
        NOCTILUX_CSS_PATH="vendor/noctilux/base.css",
        NOCTILUX_JS_PATH="vendor/noctilux/runtime.js",
    )
    def test_asset_paths_can_be_configured(self):
        html = self.render("{% load noctilux %}{% noctilux_assets %}")
        self.assertIn('href="/static/vendor/noctilux/base.css"', html)
        self.assertIn('src="/static/vendor/noctilux/runtime.js"', html)

    @override_settings(NOCTILUX_INCLUDE_JS=False)
    def test_javascript_can_be_omitted(self):
        html = self.render("{% load noctilux %}{% noctilux_assets %}")
        self.assertIn('href="/static/noctilux/noctilux.css"', html)
        self.assertNotIn("<script", html)

    def test_recipes_are_loaded_only_when_explicitly_requested(self):
        base = self.render("{% load noctilux %}{% noctilux_assets %}")
        recipes = self.render("{% load noctilux %}{% noctilux_recipe_assets %}")
        self.assertNotIn("ui-recipes.css", base)
        self.assertIn('href="/static/noctilux/patterns/ui-recipes.css"', recipes)

    @override_settings(NOCTILUX_RECIPES_CSS_PATH="custom/recipes.css")
    def test_recipe_path_can_be_configured(self):
        html = self.render("{% load noctilux %}{% noctilux_recipe_assets %}")
        self.assertIn('href="/static/custom/recipes.css"', html)


if __name__ == "__main__":
    unittest.main()
