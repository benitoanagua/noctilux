"""Django integration for the Noctilux composition engine."""

__version__ = "0.1.0"

from .experience import render_experience

__all__ = ["render_experience", "__version__"]
