module Api
  module V1
    class DoctorsController < ApplicationController
      before_action :set_doctor, only: [:show, :update, :destroy, :appointments]

      def index
        render json: Doctor.all
      end

      def show
        render json: @doctor
      end

      def appointments
        date = params[:date]
        appointments = @doctor.appointments.includes(:patient)
        appointments = appointments.where(date: date) if date.present?
        render json: appointments.as_json(include: :patient)
      end

      private

      def set_doctor
        @doctor = Doctor.find(params[:id])
      end
    end
  end
end
