module Noctilux
  module Rails
    class Engine < ::Rails::Engine
      initializer "noctilux.action_view_helpers" do
        ActiveSupport.on_load(:action_view) do
          include Noctilux::Rails::Helper
        end
      end
    end
  end
end
