Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :patients do
        get 'appointments', on: :member
      end
      resources :doctors do
        get 'appointments', on: :member
      end
      resources :appointments
      get 'reports/summary', to: 'reports#summary'
    end
  end
end
