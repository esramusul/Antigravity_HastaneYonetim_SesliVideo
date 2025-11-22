class Patient < ApplicationRecord
  has_many :appointments, dependent: :destroy
  validates :name, presence: true
  validates :national_id, presence: true, uniqueness: true
end
