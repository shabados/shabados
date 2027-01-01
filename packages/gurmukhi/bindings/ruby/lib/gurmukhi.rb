# frozen_string_literal: true

require_relative "gurmukhi/gurmukhi"

module Gurmukhi
  class FeatureMatch
    # UniFFI names it _end, because end is a Ruby keyword. It is still a fine method name.
    alias_method :end, :_end
  end
end
