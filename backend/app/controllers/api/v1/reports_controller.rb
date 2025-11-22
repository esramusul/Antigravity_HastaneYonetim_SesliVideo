module Api
  module V1
    class ReportsController < ApplicationController
      def summary
        from = params[:from]
        to = params[:to]
        
        appointments = Appointment.all
        appointments = appointments.where("date >= ? AND date <= ?", from, to) if from && to

        total = appointments.count
        
        by_doctor = Doctor.all.map do |doc|
          {
            doctor_name: doc.name,
            count: appointments.where(doctor_id: doc.id).count
          }
        end

        per_day = appointments.group(:date).count.map do |date, count|
          { date: date, count: count }
        end

        render json: {
          total_appointments: total,
          appointments_by_doctor: by_doctor,
          appointments_per_day: per_day
        }
      end
    end
  end
end
