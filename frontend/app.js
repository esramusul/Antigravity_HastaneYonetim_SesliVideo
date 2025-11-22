const API_URL = 'http://localhost:3001/api/v1';

// Tab Switching
function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

    document.getElementById(`${tabId}-panel`).classList.add('active');
    document.querySelector(`button[onclick="showTab('${tabId}')"]`).classList.add('active');
}

// Fake Cursor Helper (Exposed for Cypress)
window.moveFakeCursor = (x, y) => {
    const cursor = document.getElementById('fake-cursor');
    cursor.style.display = 'block';
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
};

// --- Patient Panel ---
async function loadDoctors() {
    try {
        const res = await fetch(`${API_URL}/doctors`);
        const doctors = await res.json();
        const select = document.getElementById('patientDoctorSelect');
        select.innerHTML = '<option value="">Doktor Seçiniz</option>';
        doctors.forEach(doc => {
            select.innerHTML += `<option value="${doc.id}">${doc.name} (${doc.branch})</option>`;
        });
    } catch (e) {
        console.error("Doktorlar yüklenemedi", e);
    }
}

document.getElementById('bookingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const doctorId = document.getElementById('patientDoctorSelect').value;
    const date = document.getElementById('patientDate').value;
    const time = document.getElementById('patientTime').value;

    try {
        const res = await fetch(`${API_URL}/appointments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                patient_id: 1, // Fixed patient for demo
                doctor_id: doctorId,
                date,
                time,
                status: 'pending'
            })
        });

        if (res.ok) {
            alert('Randevu başarıyla oluşturuldu!');
            loadPatientAppointments();
        } else {
            alert('Hata oluştu.');
        }
    } catch (e) {
        alert('Bağlantı hatası.');
    }
});

async function loadPatientAppointments() {
    try {
        const res = await fetch(`${API_URL}/patients/1/appointments`);
        const apps = await res.json();
        const list = document.getElementById('patientAppointmentsList');
        list.innerHTML = '';
        apps.forEach(app => {
            list.innerHTML += `<li><span>${app.date} ${app.time}</span> <span>${app.doctor ? app.doctor.name : 'Doktor'}</span></li>`;
        });
    } catch (e) {
        console.log("Randevular yüklenemedi");
    }
}

// --- Doctor Panel ---
async function loadDoctorAppointments() {
    const doctorId = document.getElementById('doctorPanelSelect').value;
    const date = document.getElementById('doctorDate').value;

    try {
        let url = `${API_URL}/doctors/${doctorId}/appointments`;
        if (date) url += `?date=${date}`;

        const res = await fetch(url);
        const apps = await res.json();
        const list = document.getElementById('doctorAppointmentsList');
        list.innerHTML = '';
        if (apps.length === 0) {
            list.innerHTML = '<li>Randevu bulunamadı.</li>';
        }
        apps.forEach(app => {
            list.innerHTML += `<li><span>${app.time}</span> <span>${app.patient ? app.patient.name : 'Hasta'}</span></li>`;
        });
    } catch (e) {
        console.log("Doktor randevuları yüklenemedi");
    }
}

// --- Admin Panel ---
async function loadReports() {
    const from = document.getElementById('reportStart').value;
    const to = document.getElementById('reportEnd').value;

    try {
        const res = await fetch(`${API_URL}/reports/summary?from=${from}&to=${to}`);
        const data = await res.json();

        document.getElementById('reportResults').style.display = 'block';
        document.getElementById('totalAppointments').innerText = data.total_appointments;

        const list = document.getElementById('doctorStatsList');
        list.innerHTML = '';
        data.appointments_by_doctor.forEach(stat => {
            list.innerHTML += `<li><span>${stat.doctor_name}</span> <strong>${stat.count}</strong></li>`;
        });
    } catch (e) {
        console.log("Rapor yüklenemedi");
    }
}

// Init
loadDoctors();
loadPatientAppointments();
