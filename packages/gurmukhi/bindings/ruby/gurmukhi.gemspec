# frozen_string_literal: true

Gem::Specification.new do |spec|
  spec.name          = 'gurmukhi'
  spec.version       = '1.0.0' # x-release-please-version
  # Each gem holds one platform's library. Not `gem build --platform`: on a machine of that
  # same platform it makes a gem that claims to run everywhere.
  spec.platform      = ENV.fetch('GEM_PLATFORM', Gem::Platform::RUBY)
  spec.authors       = ['Shabad OS', 'Bhajneet S.K', 'Harjot Singh']
  spec.email         = ['team@shabados.com', 'bhajneet@gmail.com', 'harjot@harkul.com']

  spec.summary       = 'A utility gem for converting, analyzing, and testing Gurmukhi strings.'
  spec.description   = 'Library for working with Gurmukhi text, providing various operations like unicode conversion, ascii conversion, and more. Powered by Rust via UniFFI.'
  spec.homepage      = 'https://github.com/shabados/shabados/tree/main/packages/gurmukhi'
  spec.license       = 'MIT'

  spec.required_ruby_version = '>= 3.0.0'

  spec.files = Dir['lib/**/*.rb'] + Dir['lib/gurmukhi/libgurmukhi.{so,dylib}'] + Dir['lib/gurmukhi/gurmukhi.dll'] + Dir['{LICENSE,README.md}']
  spec.require_paths = ['lib']

  spec.add_dependency 'ffi', '~> 1.0'

  spec.metadata['source_code_uri'] = spec.homepage
  spec.metadata['rubygems_mfa_required'] = 'true'
end
