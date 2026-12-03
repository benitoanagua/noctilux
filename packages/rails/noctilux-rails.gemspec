Gem::Specification.new do |spec|
  spec.name = "noctilux-rails"
  spec.version = "0.1.0"
  spec.authors = ["Noctilux contributors"]
  spec.summary = "Thin Rails integration for the Noctilux composition engine"
  spec.description = "Rails view helpers and an engine for consuming Noctilux's framework-agnostic assets."
  spec.license = "MIT"
  spec.required_ruby_version = ">= 3.1"

  spec.files = Dir["lib/**/*", "README.md", "LICENSE"]
  spec.require_paths = ["lib"]

  spec.add_dependency "railties", ">= 7.1", "< 9.0"
end
