import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getData, setData, initializeIfEmpty, STORAGE_KEYS } from '@/utils/storage';
import {
  Patient, Appointment, Prescription, ClinicSettings,
  mockPatients, generateMockAppointments, generateMockPrescriptions, defaultSettings,
} from '@/utils/mockData';

type Page = 'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'analytics' | 'settings';

interface AppContextType {
  // Navigation
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Global search navigation
  highlightedItemId: string | null;
  setHighlightedItemId: (id: string | null) => void;
  navigateToItem: (page: Page, itemId: string) => void;

  // Data
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  settings: ClinicSettings;
  loading: boolean;

  // Patient CRUD
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt'>) => void;
  updatePatient: (id: string, data: Partial<Patient>) => void;
  deletePatient: (id: string) => void;

  // Appointment CRUD
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => void;
  updateAppointment: (id: string, data: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;

  // Prescription CRUD
  addPrescription: (prescription: Omit<Prescription, 'id' | 'createdAt'>) => void;
  updatePrescription: (id: string, data: Partial<Prescription>) => void;
  deletePrescription: (id: string) => void;

  // Settings
  updateSettings: (data: Partial<ClinicSettings>) => void;
  toggleDarkMode: () => void;
}

const AppContext = createContext<AppContextType>({} as AppContextType);

export const useAppContext = () => useContext(AppContext);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [settings, setSettings] = useState<ClinicSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);

  // Navigate to a specific item on a page
  const navigateToItem = useCallback((page: Page, itemId: string) => {
    setHighlightedItemId(itemId);
    setCurrentPage(page);
    // Auto-clear highlight after 5 seconds
    setTimeout(() => setHighlightedItemId(null), 5000);
  }, []);

  // Initialize data from localStorage
  useEffect(() => {
    const storedPatients = initializeIfEmpty<Patient[]>(STORAGE_KEYS.PATIENTS, mockPatients);
    setPatients(storedPatients);

    const storedAppointments = initializeIfEmpty<Appointment[]>(
      STORAGE_KEYS.APPOINTMENTS,
      generateMockAppointments(storedPatients)
    );
    setAppointments(storedAppointments);

    const storedPrescriptions = initializeIfEmpty<Prescription[]>(
      STORAGE_KEYS.PRESCRIPTIONS,
      generateMockPrescriptions(storedPatients)
    );
    setPrescriptions(storedPrescriptions);

    const storedSettings = initializeIfEmpty<ClinicSettings>(STORAGE_KEYS.SETTINGS, defaultSettings);
    setSettings(storedSettings);

    if (storedSettings.darkMode) {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    }

    setLoading(false);
  }, []);

  const toggleSidebar = () => setSidebarOpen(prev => !prev);

  // Patient CRUD
  const addPatient = useCallback((data: Omit<Patient, 'id' | 'createdAt'>) => {
    const newPatient: Patient = { ...data, id: uuidv4(), createdAt: new Date().toISOString().split('T')[0] };
    setPatients(prev => {
      const updated = [newPatient, ...prev];
      setData(STORAGE_KEYS.PATIENTS, updated);
      return updated;
    });
  }, []);

  const updatePatient = useCallback((id: string, data: Partial<Patient>) => {
    setPatients(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...data } : p);
      setData(STORAGE_KEYS.PATIENTS, updated);
      return updated;
    });
  }, []);

  const deletePatient = useCallback((id: string) => {
    setPatients(prev => {
      const updated = prev.filter(p => p.id !== id);
      setData(STORAGE_KEYS.PATIENTS, updated);
      return updated;
    });
  }, []);

  // Appointment CRUD
  const addAppointment = useCallback((data: Omit<Appointment, 'id' | 'createdAt'>) => {
    const newAppt: Appointment = { ...data, id: uuidv4(), createdAt: new Date().toISOString().split('T')[0] };
    setAppointments(prev => {
      const updated = [newAppt, ...prev];
      setData(STORAGE_KEYS.APPOINTMENTS, updated);
      return updated;
    });
  }, []);

  const updateAppointment = useCallback((id: string, data: Partial<Appointment>) => {
    setAppointments(prev => {
      const updated = prev.map(a => a.id === id ? { ...a, ...data } : a);
      setData(STORAGE_KEYS.APPOINTMENTS, updated);
      return updated;
    });
  }, []);

  const deleteAppointment = useCallback((id: string) => {
    setAppointments(prev => {
      const updated = prev.filter(a => a.id !== id);
      setData(STORAGE_KEYS.APPOINTMENTS, updated);
      return updated;
    });
  }, []);

  // Prescription CRUD
  const addPrescription = useCallback((data: Omit<Prescription, 'id' | 'createdAt'>) => {
    const newRx: Prescription = { ...data, id: uuidv4(), createdAt: new Date().toISOString().split('T')[0] };
    setPrescriptions(prev => {
      const updated = [newRx, ...prev];
      setData(STORAGE_KEYS.PRESCRIPTIONS, updated);
      return updated;
    });
  }, []);

  const updatePrescription = useCallback((id: string, data: Partial<Prescription>) => {
    setPrescriptions(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...data } : p);
      setData(STORAGE_KEYS.PRESCRIPTIONS, updated);
      return updated;
    });
  }, []);

  const deletePrescription = useCallback((id: string) => {
    setPrescriptions(prev => {
      const updated = prev.filter(p => p.id !== id);
      setData(STORAGE_KEYS.PRESCRIPTIONS, updated);
      return updated;
    });
  }, []);

  // Settings
  const updateSettings = useCallback((data: Partial<ClinicSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...data };
      setData(STORAGE_KEYS.SETTINGS, updated);
      return updated;
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setSettings(prev => {
      const updated = { ...prev, darkMode: !prev.darkMode };
      setData(STORAGE_KEYS.SETTINGS, updated);
      if (updated.darkMode) {
        document.documentElement.classList.remove('light');
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
        localStorage.setItem('theme', 'light');
      }
      return updated;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentPage, setCurrentPage,
        sidebarOpen, toggleSidebar, setSidebarOpen,
        highlightedItemId, setHighlightedItemId, navigateToItem,
        patients, appointments, prescriptions, settings, loading,
        addPatient, updatePatient, deletePatient,
        addAppointment, updateAppointment, deleteAppointment,
        addPrescription, updatePrescription, deletePrescription,
        updateSettings, toggleDarkMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
