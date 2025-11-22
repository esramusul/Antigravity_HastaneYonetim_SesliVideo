module Api
  module V1
    class PatientsController < ApplicationController
      before_action :set_patient, only: [:show, :update, :destroy, :appointments]

      def index
        render json: Patient.all
      end

      def show
        render json: @patient
      end

      def create
        patient = Patient.new(patient_params)
        if patient.save
          render json: patient, status: :created
        else
          render json: patient.errors, status: :unprocessable_entity
        end
      end

      def appointments
        render json: @patient.appointments.includes(:doctor)
      end

      private

      def set_patient
        @patient = Patient.find(params[:id])
      end

      def patient_params
        params.require(:patient).permit(:name, :national_id, :birth_date, :phone, :email)
      end
    end
  end
end
