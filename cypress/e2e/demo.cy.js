// Cypress demo test for Hospital Appointment Management System
// All UI text and logs are in Turkish. Added delays to synchronize video with voiceover.

describe('Hastane Randevu Sistemi Demo', () => {
    before(() => {
        cy.task('clearLogs');
    });

    // Helper to move fake cursor and log action
    const moveCursorTo = (selector, message) => {
        cy.get(selector).then($el => {
            const rect = $el[0].getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            cy.get('#fake-cursor')
                .invoke('attr', 'style', `position: fixed; top: ${y}px; left: ${x}px; width: 20px; height: 20px; background: url('https://img.icons8.com/ios-filled/50/000000/cursor.png') no-repeat center/contain; z-index: 10000; pointer-events: none; transition: all 0.5s ease; display: block;`);
            cy.wait(600); // animation
            cy.task('logAction', { message, element: selector, coords: `x: ${Math.round(x)}, y: ${Math.round(y)}` });
        });
    };

    it('Tam Tur Demo Senaryosu', () => {
        // Mock API responses
        cy.intercept('GET', '/api/v1/doctors', {
            statusCode: 200,
            body: [
                { id: 1, name: 'Dr. House', branch: 'Kardiyoloji', room_no: '101' },
                { id: 2, name: 'Dr. Strange', branch: 'Cerrahi', room_no: '202' }
            ]
        }).as('getDoctors');

        cy.intercept('GET', '/api/v1/patients/1/appointments', {
            statusCode: 200,
            body: []
        }).as('getPatientAppointments');

        cy.intercept('POST', '/api/v1/appointments', {
            statusCode: 201,
            body: { id: 100, status: 'pending' }
        }).as('createAppointment');

        // 1. Patient Flow
        cy.visit('/');
        cy.wait(1000);
        cy.task('logAction', { message: 'Ana sayfa açıldı.', element: 'body', coords: 'N/A' });
        cy.wait(2000); // pause for narration

        moveCursorTo('button[onclick="showTab(\'patient\')"]', 'Hasta paneline geçiyorum.');
        cy.get('button[onclick="showTab(\'patient\')"]').click();
        cy.wait(500);
        cy.wait(2000);

        moveCursorTo('#patientDoctorSelect', 'Doktor listesinden seçim yapıyorum.');
        cy.get('#patientDoctorSelect').select('1');
        cy.wait(500);
        cy.wait(2000);

        moveCursorTo('#patientDate', 'Randevu tarihini belirliyorum.');
        cy.get('#patientDate').type('2025-12-25');
        cy.wait(500);
        cy.wait(2000);

        moveCursorTo('#patientTime', 'Randevu saatini giriyorum.');
        cy.get('#patientTime').type('14:30');
        cy.wait(500);
        cy.wait(2000);

        // Update mock for refreshed list
        cy.intercept('GET', '/api/v1/patients/1/appointments', {
            statusCode: 200,
            body: [{ id: 100, date: '2025-12-25', time: '14:30', doctor: { name: 'Dr. House' } }]
        }).as('getPatientAppointmentsUpdated');

        moveCursorTo('button[type="submit"]', 'Randevu al butonuna tıklıyorum.');
        cy.get('button[type="submit"]').click();
        cy.wait('@createAppointment');
        cy.on('window:alert', str => expect(str).to.contain('başarıyla'));
        cy.task('logAction', { message: 'Randevu başarıyla oluşturuldu.', element: 'form', coords: 'N/A' });
        cy.wait(2000);

        moveCursorTo('#patientAppointmentsList', 'Randevumun listeye eklendiğini görüyorum.');
        cy.get('#patientAppointmentsList').should('contain', 'Dr. House');
        cy.wait(2000);

        // 2. Doctor Flow
        moveCursorTo('button[onclick="showTab(\'doctor\')"]', 'Doktor paneline geçiş yapıyorum.');
        cy.get('button[onclick="showTab(\'doctor\')"]').click();
        cy.wait(500);
        cy.wait(2000);

        cy.intercept('GET', '/api/v1/doctors/1/appointments*', {
            statusCode: 200,
            body: [{ id: 100, time: '14:30', patient: { name: 'Ahmet Yılmaz' } }]
        }).as('getDoctorAppointments');

        moveCursorTo('button[onclick="loadDoctorAppointments()"]', 'Bugünkü randevuları listeliyorum.');
        cy.get('button[onclick="loadDoctorAppointments()"]').click();
        cy.wait('@getDoctorAppointments');
        cy.get('#doctorAppointmentsList').should('contain', 'Ahmet Yılmaz');
        cy.task('logAction', { message: 'Doktor panelinde hasta randevusunu görüntülüyorum.', element: '#doctorAppointmentsList', coords: 'N/A' });
        cy.wait(2000);

        // 3. Admin Flow
        moveCursorTo('button[onclick="showTab(\'admin\')"]', 'Yönetici paneline geçiyorum.');
        cy.get('button[onclick="showTab(\'admin\')"]').click();
        cy.wait(500);
        cy.wait(2000);

        cy.intercept('GET', '/api/v1/reports/summary*', {
            statusCode: 200,
            body: {
                total_appointments: 5,
                appointments_by_doctor: [
                    { doctor_name: 'Dr. House', count: 3 },
                    { doctor_name: 'Dr. Strange', count: 2 }
                ],
                appointments_per_day: []
            }
        }).as('getReports');

        moveCursorTo('button[onclick="loadReports()"]', 'Genel raporu oluşturuyorum.');
        cy.get('button[onclick="loadReports()"]').click();
        cy.wait('@getReports');
        cy.get('#totalAppointments').should('contain', '5');
        cy.task('logAction', { message: 'Rapor başarıyla oluşturuldu, toplam randevu sayısı görüntüleniyor.', element: '#reportResults', coords: 'N/A' });
        cy.wait(2000);
    });
});
