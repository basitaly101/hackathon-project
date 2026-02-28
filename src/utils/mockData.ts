import { v4 as uuidv4 } from 'uuid';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  medicalHistory: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  type: string;
  status: 'Scheduled' | 'Confirmed' | 'Completed' | 'Cancelled';
  notes: string;
  createdAt: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  diagnosis: string;
  medicines: { name: string; dosage: string; duration: string; instructions: string }[];
  notes: string;
  createdAt: string;
}

export interface ClinicSettings {
  clinicName: string;
  doctorName: string;
  specialization: string;
  phone: string;
  email: string;
  address: string;
  darkMode: boolean;
  language: string;
  notificationsEnabled: boolean;
}

const today = new Date();
const fmt = (d: Date) => d.toISOString().split('T')[0];
const daysAgo = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return fmt(d); };
const daysFromNow = (n: number) => { const d = new Date(today); d.setDate(d.getDate() + n); return fmt(d); };

export const mockPatients: Patient[] = [
  { id: uuidv4(), name: 'Sarah Johnson', age: 34, gender: 'Female', phone: '+1 555-0101', email: 'sarah.j@email.com', address: '123 Oak Street, Springfield', bloodGroup: 'A+', medicalHistory: 'Mild asthma, seasonal allergies', createdAt: daysAgo(45) },
  { id: uuidv4(), name: 'Michael Chen', age: 52, gender: 'Male', phone: '+1 555-0102', email: 'mchen@email.com', address: '456 Maple Ave, Riverside', bloodGroup: 'O+', medicalHistory: 'Type 2 diabetes, hypertension', createdAt: daysAgo(40) },
  { id: uuidv4(), name: 'Emily Rodriguez', age: 28, gender: 'Female', phone: '+1 555-0103', email: 'emily.r@email.com', address: '789 Pine Rd, Lakewood', bloodGroup: 'B+', medicalHistory: 'No significant history', createdAt: daysAgo(38) },
  { id: uuidv4(), name: 'James Wilson', age: 67, gender: 'Male', phone: '+1 555-0104', email: 'jwilson@email.com', address: '321 Elm Blvd, Greenfield', bloodGroup: 'AB+', medicalHistory: 'Coronary artery disease, arthritis', createdAt: daysAgo(35) },
  { id: uuidv4(), name: 'Aisha Patel', age: 41, gender: 'Female', phone: '+1 555-0105', email: 'aisha.p@email.com', address: '654 Cedar Ln, Brookside', bloodGroup: 'A-', medicalHistory: 'Migraine, iron deficiency', createdAt: daysAgo(30) },
  { id: uuidv4(), name: 'Robert Kim', age: 45, gender: 'Male', phone: '+1 555-0106', email: 'rkim@email.com', address: '987 Birch Way, Hillcrest', bloodGroup: 'O-', medicalHistory: 'Lower back pain, high cholesterol', createdAt: daysAgo(28) },
  { id: uuidv4(), name: 'Maria Garcia', age: 31, gender: 'Female', phone: '+1 555-0107', email: 'mgarcia@email.com', address: '147 Walnut St, Fairview', bloodGroup: 'B-', medicalHistory: 'PCOS, anxiety disorder', createdAt: daysAgo(25) },
  { id: uuidv4(), name: 'David Thompson', age: 58, gender: 'Male', phone: '+1 555-0108', email: 'dthompson@email.com', address: '258 Spruce Dr, Oakdale', bloodGroup: 'A+', medicalHistory: 'COPD, former smoker', createdAt: daysAgo(22) },
  { id: uuidv4(), name: 'Lisa Nakamura', age: 36, gender: 'Female', phone: '+1 555-0109', email: 'lnakamura@email.com', address: '369 Ash Ct, Meadowbrook', bloodGroup: 'AB-', medicalHistory: 'Hypothyroidism', createdAt: daysAgo(18) },
  { id: uuidv4(), name: 'Ahmed Hassan', age: 49, gender: 'Male', phone: '+1 555-0110', email: 'ahassan@email.com', address: '741 Poplar Ave, Sunnyside', bloodGroup: 'O+', medicalHistory: 'Gout, sleep apnea', createdAt: daysAgo(15) },
  { id: uuidv4(), name: 'Jennifer Lee', age: 27, gender: 'Female', phone: '+1 555-0111', email: 'jlee@email.com', address: '852 Willow Rd, Clearwater', bloodGroup: 'A+', medicalHistory: 'Eczema', createdAt: daysAgo(12) },
  { id: uuidv4(), name: 'Carlos Mendez', age: 63, gender: 'Male', phone: '+1 555-0112', email: 'cmendez@email.com', address: '963 Hickory Blvd, Westfield', bloodGroup: 'B+', medicalHistory: 'Prostate enlargement, cataracts', createdAt: daysAgo(8) },
  { id: uuidv4(), name: 'Priya Sharma', age: 39, gender: 'Female', phone: '+1 555-0113', email: 'psharma@email.com', address: '174 Magnolia Ln, Eastview', bloodGroup: 'O+', medicalHistory: 'Vitamin D deficiency, mild depression', createdAt: daysAgo(5) },
  { id: uuidv4(), name: 'Thomas Brown', age: 55, gender: 'Male', phone: '+1 555-0114', email: 'tbrown@email.com', address: '285 Cypress St, Northgate', bloodGroup: 'AB+', medicalHistory: 'Kidney stones history', createdAt: daysAgo(3) },
];

export const generateMockAppointments = (patients: Patient[]): Appointment[] => {
  const types = ['General Checkup', 'Follow-up', 'Consultation', 'Lab Review', 'Vaccination', 'Emergency', 'Physical Therapy', 'Dental Cleaning'];
  const statuses: Appointment['status'][] = ['Scheduled', 'Confirmed', 'Completed', 'Cancelled'];
  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00'];

  const appointments: Appointment[] = [];
  
  // Past appointments
  for (let i = 0; i < 12; i++) {
    const p = patients[i % patients.length];
    appointments.push({
      id: uuidv4(),
      patientId: p.id,
      patientName: p.name,
      date: daysAgo(Math.floor(Math.random() * 30) + 1),
      time: times[Math.floor(Math.random() * times.length)],
      type: types[Math.floor(Math.random() * types.length)],
      status: Math.random() > 0.2 ? 'Completed' : 'Cancelled',
      notes: 'Routine visit completed.',
      createdAt: daysAgo(35),
    });
  }

  // Upcoming appointments
  for (let i = 0; i < 10; i++) {
    const p = patients[i % patients.length];
    appointments.push({
      id: uuidv4(),
      patientId: p.id,
      patientName: p.name,
      date: daysFromNow(Math.floor(Math.random() * 14) + 1),
      time: times[Math.floor(Math.random() * times.length)],
      type: types[Math.floor(Math.random() * types.length)],
      status: statuses[Math.floor(Math.random() * 2)],
      notes: '',
      createdAt: daysAgo(2),
    });
  }

  // Today's appointments
  for (let i = 0; i < 4; i++) {
    const p = patients[(i + 5) % patients.length];
    appointments.push({
      id: uuidv4(),
      patientId: p.id,
      patientName: p.name,
      date: fmt(today),
      time: times[i + 2],
      type: types[i],
      status: i < 2 ? 'Confirmed' : 'Scheduled',
      notes: i === 0 ? 'Patient requested early morning slot' : '',
      createdAt: daysAgo(5),
    });
  }

  return appointments;
};

export const generateMockPrescriptions = (patients: Patient[]): Prescription[] => {
  return [
    {
      id: uuidv4(), patientId: patients[0].id, patientName: patients[0].name, date: daysAgo(5),
      diagnosis: 'Acute bronchitis with mild asthma exacerbation',
      medicines: [
        { name: 'Amoxicillin', dosage: '500mg', duration: '7 days', instructions: 'Take after meals, 3 times daily' },
        { name: 'Salbutamol Inhaler', dosage: '2 puffs', duration: 'As needed', instructions: 'Use when experiencing shortness of breath' },
        { name: 'Guaifenesin', dosage: '200mg', duration: '5 days', instructions: 'Take twice daily with water' },
      ],
      notes: 'Follow up in 1 week. Avoid cold beverages.', createdAt: daysAgo(5),
    },
    {
      id: uuidv4(), patientId: patients[1].id, patientName: patients[1].name, date: daysAgo(3),
      diagnosis: 'Type 2 Diabetes — routine management',
      medicines: [
        { name: 'Metformin', dosage: '1000mg', duration: '30 days', instructions: 'Take with breakfast and dinner' },
        { name: 'Glimepiride', dosage: '2mg', duration: '30 days', instructions: 'Take before breakfast' },
      ],
      notes: 'HbA1c test in 3 months. Continue diet plan.', createdAt: daysAgo(3),
    },
    {
      id: uuidv4(), patientId: patients[4].id, patientName: patients[4].name, date: daysAgo(2),
      diagnosis: 'Migraine with aura',
      medicines: [
        { name: 'Sumatriptan', dosage: '50mg', duration: 'As needed', instructions: 'Take at onset of migraine, max 2 per day' },
        { name: 'Propranolol', dosage: '40mg', duration: '30 days', instructions: 'Take once daily for prevention' },
      ],
      notes: 'Maintain headache diary. Avoid triggers.', createdAt: daysAgo(2),
    },
    {
      id: uuidv4(), patientId: patients[6].id, patientName: patients[6].name, date: daysAgo(1),
      diagnosis: 'Generalized anxiety disorder',
      medicines: [
        { name: 'Escitalopram', dosage: '10mg', duration: '30 days', instructions: 'Take once daily in the morning' },
        { name: 'Alprazolam', dosage: '0.25mg', duration: '14 days', instructions: 'Take as needed for acute anxiety, max twice daily' },
      ],
      notes: 'Therapy sessions recommended. Follow up in 2 weeks.', createdAt: daysAgo(1),
    },
    {
      id: uuidv4(), patientId: patients[8].id, patientName: patients[8].name, date: fmt(today),
      diagnosis: 'Hypothyroidism — dose adjustment',
      medicines: [
        { name: 'Levothyroxine', dosage: '75mcg', duration: '30 days', instructions: 'Take on empty stomach, 30 min before breakfast' },
      ],
      notes: 'TSH recheck in 6 weeks.', createdAt: fmt(today),
    },
    {
      id: uuidv4(), patientId: patients[3].id, patientName: patients[3].name, date: daysAgo(10),
      diagnosis: 'Osteoarthritis — knee pain management',
      medicines: [
        { name: 'Celecoxib', dosage: '200mg', duration: '14 days', instructions: 'Take once daily with food' },
        { name: 'Glucosamine', dosage: '1500mg', duration: '30 days', instructions: 'Take once daily' },
        { name: 'Topical Diclofenac Gel', dosage: 'Apply thin layer', duration: '14 days', instructions: 'Apply to affected knee 3 times daily' },
      ],
      notes: 'Physical therapy recommended. Avoid high-impact activities.', createdAt: daysAgo(10),
    },
  ];
};

export const defaultSettings: ClinicSettings = {
  clinicName: 'MedVault AI Clinic',
  doctorName: 'Dr. Alexandra Mitchell',
  specialization: 'General Medicine & Internal Medicine',
  phone: '+1 555-0100',
  email: 'clinic@medvault.ai',
  address: '100 Healthcare Blvd, Suite 200, Medical District',
  darkMode: false,
  language: 'English',
  notificationsEnabled: true,
};
