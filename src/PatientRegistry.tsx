import { FormEvent, useEffect, useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
    Plus,
    Search,
    Stethoscope,
    CalendarDays,
    History,
    FileText,
    Download,
    Eye,
    Filter,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { supabase } from './lib/supabase';

type Patient = {
    id: string;
    full_name: string;
    phone: string;
    address: string | null;
    gender: string | null;
    date_of_birth: string | null;
    created_at: string;
};

type Tab = 'today' | 'past';

type AppointmentRow = {
    id: string;
    clinic_id: string;
    patient_id: string;
    doctor_id: string;
    appointment_date: string;
    appointment_time: string;
    appointment_type: string;
    reason: string | null;
    status: string;
    created_at: string;
};

type SoapNoteContent = {
    subjective?: string | null;
    objective?: string | null;
    assessment?: string | null;
    plan?: string | null;
    approvedAt?: string | null;
    clinicianName?: string | null;
    isApproved?: boolean | null;
};

type ConsultationRow = {
    id: string;
    clinic_id: string;
    patient_id: string;
    doctor_id: string;
    appointment_id?: string | null;
    title?: string | null;
    summary?: string | null;
    consultation_date?: string | null;
    soap_note?: SoapNoteContent | null;
    prescription_items?: unknown[] | null;
    status?: string | null;
    created_at?: string | null;
};

export function PatientRegistry() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
    const [consultations, setConsultations] = useState<ConsultationRow[]>([]);
    const [q, setQ] = useState('');
    const [show, setShow] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Tabs
    const [activeTab, setActiveTab] = useState<Tab>('today');

    // Filters
    const [genderFilter, setGenderFilter] = useState('all');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const load = async () => {
        const { data } = await supabase!
            .from('patients')
            .select(
                'id,full_name,phone,address,gender,date_of_birth,created_at'
            )
            .order('created_at', { ascending: false });

        setPatients(data || []);
    };

    const loadAppointments = async () => {
        if (!supabase) return;

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data: membership } = await supabase
            .from('clinic_members')
            .select('clinic_id')
            .eq('user_id', user.id)
            .limit(1)
            .single();

        if (!membership?.clinic_id) return;

        const { data } = await supabase
            .from('appointments')
            .select('*')
            .eq('clinic_id', membership.clinic_id)
            .order('appointment_date', { ascending: true })
            .order('appointment_time', { ascending: true });

        setAppointments(data || []);
    };

    const loadConsultations = async () => {
        if (!supabase) return;

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data: membership } = await supabase
            .from('clinic_members')
            .select('clinic_id')
            .eq('user_id', user.id)
            .limit(1)
            .single();

        if (!membership?.clinic_id) return;

        const { data } = await supabase
            .from('consultations')
            .select('id, clinic_id, patient_id, doctor_id, appointment_id, title, summary, consultation_date, soap_note, prescription_items, status, created_at')
            .eq('clinic_id', membership.clinic_id)
            .order('consultation_date', { ascending: false });

        setConsultations(data || []);
    };

    useEffect(() => {
        load();
        loadAppointments();
        loadConsultations();
    }, []);

    const start = (p: Patient, appointmentId?: string) => {
        sessionStorage.setItem(
            'CareScribe_selected_patient',
            JSON.stringify(p)
        );

        if (appointmentId) {
            sessionStorage.setItem('CareScribe_selected_appointment_id', appointmentId);
        } else {
            sessionStorage.removeItem('CareScribe_selected_appointment_id');
        }

        window.location.assign('/app');
    };

    const openNewAppointment = (p: Patient) => {
        sessionStorage.setItem('CareScribe_selected_patient', JSON.stringify(p));
        sessionStorage.setItem('CareScribe_new_appointment_patient_id', p.id);
        window.location.assign('/appointment');
    };

    const getTodayAppointment = (patientId: string) => {
        const today = new Date().toISOString().slice(0, 10);
        return appointments.find(
            (appointment) =>
                appointment.patient_id === patientId &&
                appointment.appointment_date === today &&
                appointment.status !== 'Cancelled'
        );
    };

    const getLatestConsultation = (patientId: string) => {
        return [...consultations]
            .filter((consultation) => consultation.patient_id === patientId)
            .sort((a, b) => {
                const aDate = new Date(a.consultation_date || a.created_at || 0).getTime();
                const bDate = new Date(b.consultation_date || b.created_at || 0).getTime();
                return bDate - aDate;
            })[0];
    };

    const [soapPreview, setSoapPreview] = useState<{ patient: Patient; consultation: ConsultationRow } | null>(null);

    const openSoapPreview = (patient: Patient, consultation: ConsultationRow) => {
        setSoapPreview({ patient, consultation });
    };

    const closeSoapPreview = () => setSoapPreview(null);

    const exportSoapPdf = (patient: Patient, consultation: ConsultationRow) => {
        const soap = consultation.soap_note || {};
        const visitDate = consultation.consultation_date ? new Date(consultation.consultation_date) : new Date();
        const formattedDate = new Intl.DateTimeFormat('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }).format(visitDate);
        const safeName = patient.full_name.replace(/[^a-zA-Z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
        const fileName = `visit-${safeName || 'patient'}-${formattedDate.replace(/\s+/g, '-')}.pdf`;

        const prescriptionItems = Array.isArray(consultation.prescription_items)
            ? consultation.prescription_items.map((item: any) => ({
                medicine: item?.medicine ?? item?.name ?? 'Medicine',
                dosage: item?.dosage ?? '—',
                frequency: item?.frequency ?? '—',
                duration: item?.duration ?? '—',
                instructions: item?.instructions ?? item?.notes ?? 'As directed',
            }))
            : [];

        const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 30;
        const contentWidth = pageWidth - margin * 2;
        let y = 30;

        // ===== PROFESSIONAL HEADER =====
        pdf.setFillColor(37, 99, 235);
        pdf.rect(0, 0, pageWidth, 100, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(28);
        pdf.text('CareScribe', margin, 38);
        
        pdf.setFontSize(10);
        pdf.setTextColor(219, 234, 254);
        pdf.text('CLINICAL VISIT NOTE', margin, 56);
        
        pdf.setFontSize(8);
        pdf.text(`Generated: ${formattedDate}`, pageWidth - margin - 70, 56);

        // ===== PATIENT INFO CARD =====
        y = 115;
        pdf.setDrawColor(37, 99, 235);
        pdf.setLineWidth(2);
        pdf.line(margin, y, pageWidth - margin, y);
        
        pdf.setTextColor(37, 99, 235);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text('PATIENT INFORMATION', margin, y + 16);

        y += 26;
        const infoBoxWidth = (contentWidth - 16) / 3;
        const boxX = [margin, margin + infoBoxWidth + 8, margin + infoBoxWidth * 2 + 16];

        for (let i = 0; i < 3; i++) {
            pdf.setDrawColor(219, 234, 254);
            pdf.setLineWidth(0.8);
            pdf.rect(boxX[i], y, infoBoxWidth, 50);
            
            pdf.setFillColor(239, 246, 255);
            pdf.rect(boxX[i], y, infoBoxWidth, 22, 'F');
        }

        pdf.setTextColor(100, 116, 139);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7);
        pdf.text('PATIENT NAME', boxX[0] + 6, y + 9);
        pdf.text('CONTACT', boxX[1] + 6, y + 9);
        pdf.text('VISIT DATE', boxX[2] + 6, y + 9);

        pdf.setTextColor(15, 23, 42);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        const nameWrapped = pdf.splitTextToSize(patient.full_name || 'Patient', infoBoxWidth - 12);
        pdf.text(nameWrapped, boxX[0] + 6, y + 26, { maxWidth: infoBoxWidth - 12 });
        pdf.text(patient.phone || '—', boxX[1] + 6, y + 26);
        pdf.text(formattedDate, boxX[2] + 6, y + 26);

        y += 66;

        // ===== SOAP SECTIONS =====
        const soapSections = [
            { title: 'SUBJECTIVE', content: soap.subjective, color: [37, 99, 235] },
            { title: 'OBJECTIVE', content: soap.objective, color: [29, 78, 216] },
            { title: 'ASSESSMENT', content: soap.assessment, color: [37, 99, 235] },
            { title: 'PLAN', content: soap.plan, color: [29, 78, 216] },
        ];

        soapSections.forEach((section, idx) => {
            // Check if we need a new page
            if (y > pageHeight - 140) {
                pdf.addPage();
                y = 30;
            }

            // Section header
            pdf.setFillColor(section.color[0], section.color[1], section.color[2]);
            pdf.rect(margin, y, contentWidth, 20, 'F');

            pdf.setTextColor(255, 255, 255);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(10);
            pdf.text(section.title, margin + 10, y + 14);

            y += 24;

            // Section content
            pdf.setDrawColor(226, 232, 240);
            pdf.setLineWidth(0.5);
            pdf.setFillColor(255, 255, 255);
            
            const cleanText = (section.content || 'Not provided').replace(/\s+/g, ' ').trim();
            const wrapped = pdf.splitTextToSize(cleanText, contentWidth - 20);
            const contentHeight = Math.max(wrapped.length * 5.5 + 16, 35);

            pdf.rect(margin, y, contentWidth, contentHeight);

            pdf.setTextColor(71, 85, 105);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(9);
            pdf.text(wrapped, margin + 10, y + 10, { maxWidth: contentWidth - 20 });

            y += contentHeight + 12;
        });

        // ===== PRESCRIPTION SECTION =====
        if (y > pageHeight - 120) {
            pdf.addPage();
            y = 30;
        }

        pdf.setFillColor(37, 99, 235);
        pdf.rect(margin, y, contentWidth, 20, 'F');

        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text('MEDICATIONS & PRESCRIPTIONS', margin + 10, y + 14);

        y += 26;

        // Prescription table header
        pdf.setFillColor(245, 248, 255);
        pdf.setDrawColor(219, 234, 254);
        pdf.setLineWidth(0.8);
        pdf.rect(margin, y, contentWidth, 18);

        const colWidths = [90, 60, 70, 60, 100];
        const colX = [margin + 6, margin + 100, margin + 165, margin + 240, margin + 305];

        pdf.setTextColor(37, 99, 235);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8);
        pdf.text('Medicine', colX[0], y + 13);
        pdf.text('Dosage', colX[1], y + 13);
        pdf.text('Frequency', colX[2], y + 13);
        pdf.text('Duration', colX[3], y + 13);
        pdf.text('Instructions', colX[4], y + 13);

        y += 22;

        if (prescriptionItems.length === 0) {
            pdf.setDrawColor(226, 232, 240);
            pdf.setLineWidth(0.5);
            pdf.rect(margin, y, contentWidth, 32);
            
            pdf.setTextColor(148, 163, 184);
            pdf.setFont('helvetica', 'italic');
            pdf.setFontSize(9);
            pdf.text('No medications prescribed for this consultation', margin + 10, y + 16);
            y += 38;
        } else {
            prescriptionItems.forEach((item, idx) => {
                if (y > pageHeight - 50) {
                    pdf.addPage();
                    y = 30;
                }

                const isEvenRow = idx % 2 === 0;
                if (isEvenRow) {
                    pdf.setFillColor(248, 250, 252);
                    pdf.rect(margin, y, contentWidth, 32, 'F');
                }

                pdf.setDrawColor(226, 232, 240);
                pdf.setLineWidth(0.5);
                pdf.line(margin, y + 32, pageWidth - margin, y + 32);

                pdf.setTextColor(15, 23, 42);
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(8);

                const medicineWrapped = pdf.splitTextToSize(item.medicine || 'Medicine', colWidths[0] - 8);
                const dosageWrapped = pdf.splitTextToSize(item.dosage || '—', colWidths[1] - 8);
                const frequencyWrapped = pdf.splitTextToSize(item.frequency || '—', colWidths[2] - 8);
                const durationWrapped = pdf.splitTextToSize(item.duration || '—', colWidths[3] - 8);
                const instructionsWrapped = pdf.splitTextToSize(item.instructions || 'As directed', colWidths[4] - 8);

                pdf.text(medicineWrapped, colX[0], y + 6, { maxWidth: colWidths[0] - 8 });
                pdf.text(dosageWrapped, colX[1], y + 6, { maxWidth: colWidths[1] - 8 });
                pdf.text(frequencyWrapped, colX[2], y + 6, { maxWidth: colWidths[2] - 8 });
                pdf.text(durationWrapped, colX[3], y + 6, { maxWidth: colWidths[3] - 8 });
                pdf.text(instructionsWrapped, colX[4], y + 6, { maxWidth: colWidths[4] - 8 });

                y += 36;
            });
        }

        // ===== FOOTER =====
        pdf.setTextColor(148, 163, 184);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.text('This is an official clinical document. Please consult your healthcare provider for any questions.', margin, pageHeight - 14);

        pdf.save(fileName);
    };

    const exportMedicalRecordPdf = (patient: Patient, consultation: ConsultationRow) => {
        const soap = consultation.soap_note || {};
        const visitDate = consultation.consultation_date ? new Date(consultation.consultation_date) : new Date();
        const formattedDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(visitDate);
        const safeName = patient.full_name.replace(/[^a-zA-Z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
        const items = Array.isArray(consultation.prescription_items) ? consultation.prescription_items.map((item: any) => ({
            medicine: String(item?.medicine ?? item?.name ?? 'Medicine'), dosage: String(item?.dosage ?? 'Not specified'),
            frequency: String(item?.frequency ?? 'Not specified'), duration: String(item?.duration ?? 'Not specified'),
            instructions: String(item?.instructions ?? item?.notes ?? 'As directed'),
        })) : [];
        const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 42;
        const contentWidth = pageWidth - margin * 2;
        const green: [number, number, number] = [5, 126, 104];
        const ink: [number, number, number] = [25, 42, 48];
        const muted: [number, number, number] = [100, 116, 139];
        let y = 112;
        const clean = (value?: string | null) => (value || 'Not provided').replace(/\s+/g, ' ').trim();
        const header = (continued = false) => {
            pdf.setFillColor(...green); pdf.roundedRect(margin, 30, contentWidth, 60, 10, 10, 'F');
            pdf.setTextColor(255, 255, 255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(22); pdf.text('CareScribe', margin + 18, 58);
            pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.text(continued ? 'Medical Visit Record - Continued' : 'Medical Visit Record', margin + 18, 75);
            pdf.setFont('helvetica', 'bold'); pdf.text('Visit Date', pageWidth - margin - 18, 53, { align: 'right' });
            pdf.setFont('helvetica', 'normal'); pdf.text(formattedDate, pageWidth - margin - 18, 69, { align: 'right' }); y = 112;
        };
        const nextPage = () => { pdf.addPage(); header(true); };
        const space = (height: number) => { if (y + height > pageHeight - 55) nextPage(); };
        const title = (text: string) => {
            space(34); pdf.setFillColor(236, 253, 245); pdf.roundedRect(margin, y, contentWidth, 26, 6, 6, 'F');
            pdf.setTextColor(...green); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.text(text.toUpperCase(), margin + 12, y + 17); y += 38;
        };
        const note = (letter: string, label: string, value?: string | null) => {
            const lines = pdf.splitTextToSize(clean(value), contentWidth - 48) as string[];
            const height = Math.max(60, lines.length * 12 + 35); space(height + 10);
            pdf.setFillColor(240, 253, 250); pdf.circle(margin + 13, y + 13, 13, 'F');
            pdf.setTextColor(...green); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12); pdf.text(letter, margin + 13, y + 17, { align: 'center' });
            pdf.setTextColor(...ink); pdf.setFontSize(10); pdf.text(label, margin + 36, y + 8);
            pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(51, 65, 85);
            pdf.text(lines, margin + 36, y + 25, { maxWidth: contentWidth - 48, lineHeightFactor: 1.25 }); y += height + 8;
        };
        header(); title('Patient');
        const details = [['Name', patient.full_name || 'Not specified'], ['Date of birth', patient.date_of_birth || 'Not specified'], ['Gender', patient.gender || 'Not specified'], ['Contact', patient.phone || 'Not specified'], ['Visit date', formattedDate], ['Type', consultation.title || consultation.status || 'Consultation']];
        const cellWidth = contentWidth / 3;
        details.forEach(([label, value], index) => {
            const x = margin + (index % 3) * cellWidth; const cellY = y + Math.floor(index / 3) * 48;
            pdf.setDrawColor(226, 232, 240); pdf.setLineWidth(0.5); pdf.rect(x, cellY, cellWidth, 48);
            pdf.setTextColor(...muted); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7.5); pdf.text(label.toUpperCase(), x + 10, cellY + 14);
            pdf.setTextColor(...ink); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.text(pdf.splitTextToSize(value, cellWidth - 20), x + 10, cellY + 30, { maxWidth: cellWidth - 20 });
        });
        y += 114; title('Clinical notes'); note('S', 'Subjective', soap.subjective); note('O', 'Objective', soap.objective); note('A', 'Assessment', soap.assessment); note('P', 'Plan', soap.plan); title('Prescriptions');
        if (!items.length) { pdf.setTextColor(...muted); pdf.setFont('helvetica', 'italic'); pdf.setFontSize(9.5); pdf.text('No medications prescribed for this consultation.', margin, y + 4); y += 24; }
        items.forEach((item, index) => {
            const instructions = pdf.splitTextToSize(item.instructions, contentWidth - 24) as string[]; const cardHeight = Math.max(84, 61 + instructions.length * 11); space(cardHeight + 10);
            pdf.setDrawColor(209, 250, 229); pdf.setLineWidth(0.8); pdf.roundedRect(margin, y, contentWidth, cardHeight, 8, 8, 'S');
            pdf.setFillColor(236, 253, 245); pdf.roundedRect(margin, y, 48, 28, 8, 8, 'F'); pdf.setTextColor(...green); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.text(`Rx ${index + 1}`, margin + 24, y + 18, { align: 'center' });
            pdf.setTextColor(...ink); pdf.setFontSize(11); pdf.text(item.medicine, margin + 60, y + 18);
            [['Dosage', item.dosage], ['Frequency', item.frequency], ['Duration', item.duration]].forEach(([label, value], i) => {
                const x = margin + 12 + i * ((contentWidth - 24) / 3); const width = (contentWidth - 24) / 3;
                pdf.setTextColor(...muted); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7.5); pdf.text(label.toUpperCase(), x, y + 43);
                pdf.setTextColor(...ink); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.text(pdf.splitTextToSize(value, width - 8), x, y + 56, { maxWidth: width - 8 });
            });
            pdf.setTextColor(51, 65, 85); pdf.setFontSize(8.5); pdf.text(instructions, margin + 12, y + 76, { maxWidth: contentWidth - 24, lineHeightFactor: 1.2 }); y += cardHeight + 10;
        });
        const pages = pdf.getNumberOfPages();
        for (let page = 1; page <= pages; page++) { pdf.setPage(page); pdf.setDrawColor(226, 232, 240); pdf.line(margin, pageHeight - 35, pageWidth - margin, pageHeight - 35); pdf.setTextColor(...muted); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.text('Confidential medical record - CareScribe - Do not share with others', margin, pageHeight - 20); pdf.text(`${page} / ${pages}`, pageWidth - margin, pageHeight - 20, { align: 'right' }); }
        pdf.save(`visit-${safeName || 'patient'}-${formattedDate.replace(/\s+/g, '-')}.pdf`);
    };

    const closePatientModal = () => {
        setShow(false);
        setEditingPatient(null);
        setFormError(null);
        setIsSubmitting(false);
    };

    const openCreatePatientModal = () => {
        setEditingPatient(null);
        setFormError(null);
        setShow(true);
    };

    const openEditPatientModal = (patient: Patient) => {
        setSelectedPatient(null);
        setEditingPatient(patient);
        setFormError(null);
        setShow(true);
    };

    const deletePatient = async (patient: Patient) => {
        if (!window.confirm(`Delete ${patient.full_name}? This action cannot be undone.`)) {
            return;
        }

        const { error } = await supabase!.from('patients').delete().eq('id', patient.id);

        if (error) {
            setFormError(error.message);
            return;
        }

        if (selectedPatient?.id === patient.id) {
            setSelectedPatient(null);
        }

        load();
    };

    const add = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError(null);

        const f = new FormData(e.currentTarget);
        const name = String(f.get('name') ?? '').trim();
        const phone = String(f.get('phone') ?? '').trim();
        const dateOfBirth = String(f.get('date_of_birth') ?? '').trim();
        const gender = String(f.get('gender') ?? '').trim();
        const address = String(f.get('address') ?? '').trim();

        if (!name || !phone || !dateOfBirth) {
            setFormError('Name, phone number and date of birth are required.');
            return;
        }

        if (name.length < 2) {
            setFormError('Please enter a valid patient name.');
            return;
        }

        if (!/[0-9]/.test(phone) || phone.length < 7) {
            setFormError('Please enter a valid phone number.');
            return;
        }

        const dob = new Date(dateOfBirth);

        if (Number.isNaN(dob.getTime()) || dob > new Date()) {
            setFormError('Date of birth must be a valid date in the past.');
            return;
        }

        const {
            data: { user },
        } = await supabase!.auth.getUser();

        if (!user) {
            setFormError('You must be signed in to add a patient.');
            return;
        }

        const { data: m } = await supabase!
            .from('clinic_members')
            .select('clinic_id')
            .eq('user_id', user.id)
            .single();

        if (!m?.clinic_id) {
            setFormError('Clinic membership was not found.');
            return;
        }

        setIsSubmitting(true);

        try {
            if (editingPatient) {
                const { error } = await supabase!
                    .from('patients')
                    .update({
                        full_name: name,
                        phone,
                        address: address || null,
                        date_of_birth: dateOfBirth,
                        gender: gender || null,
                    })
                    .eq('id', editingPatient.id);

                if (error) {
                    setFormError(error.message);
                    return;
                }
            } else {
                const { data: existing } = await supabase!
                    .from('patients')
                    .select('id')
                    .eq('clinic_id', m.clinic_id)
                    .eq('phone', phone)
                    .maybeSingle();

                if (existing) {
                    setFormError('A patient with this phone number already exists in this clinic.');
                    return;
                }

                const { error } = await supabase!.from('patients').insert({
                    clinic_id: m.clinic_id,
                    full_name: name,
                    phone,
                    address: address || null,
                    date_of_birth: dateOfBirth,
                    gender: gender || null,
                });

                if (error) {
                    setFormError(error.message);
                    return;
                }
            }

            closePatientModal();
            load();
        } finally {
            setIsSubmitting(false);
        }
    };

    const calculateAge = (dateOfBirth: string | null) => {
        if (!dateOfBirth) return 'Not specified';

        const dob = new Date(dateOfBirth);
        const today = new Date();

        let age =
            today.getFullYear() -
            dob.getFullYear();

        const hasHadBirthday =
            today.getMonth() > dob.getMonth() ||
            (
                today.getMonth() === dob.getMonth() &&
                today.getDate() >= dob.getDate()
            );

        if (!hasHadBirthday) {
            age--;
        }

        return `${age} years`;
    };

    /*
    |--------------------------------------------------------------------------
    | Search + Filter
    |--------------------------------------------------------------------------
    */

    const toDateValue = (value: string | null) => {
        if (!value) return null;

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return null;
        }

        return new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        );
    };

    const filteredRows = useMemo(() => {
        const today = new Date();
        const todayStart = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        return patients.filter((p) => {
            const searchText =
                `${p.full_name} ${p.phone}`.toLowerCase();

            const matchesSearch =
                searchText.includes(q.toLowerCase());

            const matchesGender =
                genderFilter === 'all' ||
                p.gender?.toLowerCase() ===
                    genderFilter.toLowerCase();

            const patientDate = toDateValue(p.created_at);

            let matchesTab = true;

            if (activeTab === 'today') {
                matchesTab =
                    patientDate !== null &&
                    patientDate.getTime() === todayStart.getTime();
            }

            if (activeTab === 'past') {
                const from = toDateValue(fromDate);
                const to = toDateValue(toDate);

                if (patientDate === null) {
                    matchesTab = false;
                } else {
                    const beforeToday = patientDate < todayStart;

                    if (!beforeToday) {
                        matchesTab = false;
                    } else {
                        if (from && patientDate < from) {
                            matchesTab = false;
                        }

                        if (to && patientDate > to) {
                            matchesTab = false;
                        }
                    }
                }
            }

            return (
                matchesSearch &&
                matchesGender &&
                matchesTab
            );
        });
    }, [patients, q, genderFilter, activeTab, fromDate, toDate]);

    /*
    |--------------------------------------------------------------------------
    | Pagination
    |--------------------------------------------------------------------------
    */

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRows.length / rowsPerPage)
    );

    const paginatedRows = useMemo(() => {
        const startIndex =
            (currentPage - 1) * rowsPerPage;

        return filteredRows.slice(
            startIndex,
            startIndex + rowsPerPage
        );
    }, [
        filteredRows,
        currentPage,
        rowsPerPage,
    ]);

    const startRecord =
        filteredRows.length === 0
            ? 0
            : (currentPage - 1) * rowsPerPage + 1;

    const endRecord = Math.min(
        currentPage * rowsPerPage,
        filteredRows.length
    );

    /*
    |--------------------------------------------------------------------------
    | Reset Pagination
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        setCurrentPage(1);
    }, [q, genderFilter, activeTab, rowsPerPage, fromDate, toDate]);

    /*
    |--------------------------------------------------------------------------
    | Page Numbers
    |--------------------------------------------------------------------------
    */

    const pageNumbers = Array.from(
        { length: totalPages },
        (_, index) => index + 1
    );

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

                {/* =========================================================
                    HEADER
                ========================================================= */}

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Patient Registry
                        </h1>

                        <p className="text-sm text-slate-500">
                            Manage patients and start clinical consultations.
                        </p>
                    </div>

                    <button
                        onClick={openCreatePatientModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
                    >
                        <Plus size={17} />
                        Add patient
                    </button>
                </div>

                {/* =========================================================
                    MAIN CARD
                ========================================================= */}

                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {/* =====================================================
                        TODAY / PAST TABS
                    ===================================================== */}

                    <div className="border-b border-slate-200 px-4 pt-4 sm:px-5">
                        <div className="flex w-full max-w-md items-center gap-1 rounded-xl bg-slate-100 p-1">

                            {/* Today */}

                            <button
                                type="button"
                                onClick={() =>
                                    setActiveTab('today')
                                }
                                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm transition ${
                                    activeTab === 'today'
                                        ? 'bg-white font-semibold text-blue-600 shadow-sm'
                                        : 'font-medium text-slate-500 hover:text-slate-900'
                                }`}
                            >
                                <CalendarDays size={16} />
                                Today
                            </button>

                            {/* Past */}

                            <button
                                type="button"
                                onClick={() =>
                                    setActiveTab('past')
                                }
                                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm transition ${
                                    activeTab === 'past'
                                        ? 'bg-white font-semibold text-blue-600 shadow-sm'
                                        : 'font-medium text-slate-500 hover:text-slate-900'
                                }`}
                            >
                                <History size={16} />
                                Past
                            </button>
                        </div>

                        <div className="pb-4 pt-3">
                            {activeTab === 'today' ? (
                                <p className="text-xs text-slate-500">
                                    Today's consultations and generated SOAP notes.
                                </p>
                            ) : (
                                <p className="text-xs text-slate-500">
                                    View previous consultations and SOAP notes.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* =====================================================
                        SEARCH + FILTER HEADER
                    ===================================================== */}

                    <div className="border-b border-slate-200 p-4 sm:p-5">

                        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">

                            {/* Title */}

                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    {activeTab === 'today'
                                        ? "Today's patients"
                                        : 'Previous patients'}
                                </h2>

                                <p className="mt-0.5 text-xs text-slate-500">
                                    {activeTab === 'today'
                                        ? "Today's consultation records."
                                        : 'Search previous patient records.'}
                                </p>
                            </div>

                            {/* Search + Filter */}

                            <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">

                                {/* Search */}

                                <div className="relative w-full sm:w-72">
                                    <Search
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        value={q}
                                        onChange={(e) =>
                                            setQ(e.target.value)
                                        }
                                        placeholder="Search by name or phone..."
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* Filter Dropdown */}

                                <div className="relative w-full sm:w-48">
                                    <Filter
                                        size={16}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <select
                                        value={genderFilter}
                                        onChange={(e) =>
                                            setGenderFilter(
                                                e.target.value
                                            )
                                        }
                                        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                    >
                                        <option value="all">
                                            All genders
                                        </option>

                                        <option value="Male">
                                            Male
                                        </option>

                                        <option value="Female">
                                            Female
                                        </option>

                                        <option value="Other">
                                            Other
                                        </option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* =====================================================
                        TODAY SOAP SUMMARY
                    ===================================================== */}

                    {activeTab === 'today' && (
                        <div className="border-b border-slate-200 bg-blue-50/40 px-4 py-4 sm:px-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                                        <FileText size={18} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            Today's generated SOAP notes
                                        </p>

                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Generated SOAP notes will appear here after completing a consultation.
                                        </p>
                                    </div>
                                </div>

                                <span className="inline-flex w-fit items-center rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-500 shadow-sm">
                                    Ready for consultation
                                </span>
                            </div>
                        </div>
                    )}

                    {/* =====================================================
                        PAST DATE FILTER
                    ===================================================== */}

                    {activeTab === 'past' && (
                        <div className="border-b border-slate-200 bg-slate-50/60 px-4 py-4 sm:px-5">

                            <div className="flex flex-col gap-3 sm:flex-row">

                                <div className="flex-1">
                                    <label className="mb-1.5 block text-xs font-medium text-slate-500">
                                        From date
                                    </label>

                                    <input
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div className="flex-1">
                                    <label className="mb-1.5 block text-xs font-medium text-slate-500">
                                        To date
                                    </label>

                                    <input
                                        type="date"
                                        value={toDate}
                                        onChange={(e) => setToDate(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* =====================================================
                        DESKTOP TABLE
                    ===================================================== */}

                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-sm">

                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">

                                    <th className="px-5 py-3.5">
                                        Patient
                                    </th>

                                    <th className="px-5 py-3.5">
                                        Phone
                                    </th>

                                    <th className="px-5 py-3.5">
                                        Address
                                    </th>

                                    <th className="px-5 py-3.5">
                                        Gender
                                    </th>

                                    {/* <th className="px-5 py-3.5">
                                        Date of birth
                                    </th> */}

                                    <th className="px-5 py-3.5">
                                        Age
                                    </th>

                                    {activeTab === 'today' && (
                                        <th className="px-5 py-3.5">
                                            SOAP
                                        </th>
                                    )}

                                    <th className="px-5 py-3.5 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>

                                {paginatedRows.map((p) => {
                                    const consultation = getLatestConsultation(p.id);
                                    const hasSoap = Boolean(
                                        consultation &&
                                        consultation.soap_note &&
                                        (
                                            consultation.soap_note.subjective ||
                                            consultation.soap_note.objective ||
                                            consultation.soap_note.assessment ||
                                            consultation.soap_note.plan
                                        )
                                    );

                                    return (
                                    <tr
                                        key={p.id}
                                        className="border-b border-slate-100 transition hover:bg-slate-50/70"
                                    >

                                        {/* Patient */}

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">

                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                                                    {p.full_name
                                                        .split(' ')
                                                        .map(
                                                            (n) => n[0]
                                                        )
                                                        .slice(0, 2)
                                                        .join('')
                                                        .toUpperCase()}
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-slate-900">
                                                        {p.full_name}
                                                    </p>

                                                    <p className="text-xs text-slate-400">
                                                        Patient
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Phone */}

                                        <td className="px-5 py-4 text-slate-600">
                                            {p.phone}
                                        </td>

                                        {/* Address */}

                                        <td className="px-5 py-4 text-slate-600">
                                            {p.address || 'Not specified'}
                                        </td>

                                        {/* Gender */}

                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                                {p.gender ||
                                                    'Not specified'}
                                            </span>
                                        </td>

                                        {/* DOB */}

                                        {/* <td className="px-5 py-4">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                                {p.date_of_birth ||
                                                    'Not specified'}
                                            </span>
                                        </td> */}

                                        {/* Age */}

                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                                {calculateAge(
                                                    p.date_of_birth
                                                )}
                                            </span>
                                        </td>

                                        {/* SOAP */}

                                        {activeTab === 'today' && (
                                            <td className="px-5 py-4">
                                                <div className="flex flex-col gap-1.5">

                                                    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${hasSoap ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                                        <FileText size={12} />
                                                        {hasSoap ? 'Generated' : 'Not generated'}
                                                    </span>

                                                    <div className="flex items-center gap-2">

                                                        <button
                                                            type="button"
                                                            disabled={!hasSoap}
                                                            title={hasSoap ? 'View SOAP note' : 'Available after consultation'}
                                                            onClick={() => hasSoap && openSoapPreview(p, consultation!)}
                                                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${hasSoap ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'border-slate-200 bg-slate-50 text-slate-400'}`}
                                                        >
                                                            <Eye size={13} />
                                                            View
                                                        </button>

                                                        <button
                                                            type="button"
                                                            disabled={!hasSoap}
                                                            title={hasSoap ? 'Print SOAP note as PDF' : 'Available after SOAP note is generated'}
                                                            onClick={() => hasSoap && exportMedicalRecordPdf(p, consultation!)}
                                                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${hasSoap ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'border-slate-200 bg-slate-50 text-slate-400'}`}
                                                        >
                                                            <Download size={13} />
                                                            PDF
                                                        </button>

                                                    </div>
                                                </div>
                                            </td>
                                        )}

                                        {/* Action */}

                                        <td className="px-5 py-4 text-right">
                                            <div className="flex flex-col items-end gap-2">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedPatient(p)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50"
                                                    >
                                                        <Eye size={12} />
                                                        View
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => openNewAppointment(p)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50"
                                                    >
                                                        <CalendarDays size={12} />
                                                        New Appointment
                                                    </button>
                                                </div>

                                                {(() => {
                                                    const todayAppointment = getTodayAppointment(p.id);
                                                    if (!todayAppointment) return null;

                                                    return (
                                                        <div className="w-full max-w-xs rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-left">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                                                                    Today
                                                                </span>
                                                                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-blue-700">
                                                                    {todayAppointment.status}
                                                                </span>
                                                            </div>
                                                            <p className="mt-1 text-[11px] text-slate-700">
                                                                {todayAppointment.appointment_time} · {todayAppointment.appointment_type}
                                                            </p>
                                                            <button
                                                                type="button"
                                                                onClick={() => start(p, todayAppointment.id)}
                                                                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[10px] font-semibold text-white transition hover:bg-blue-700"
                                                            >
                                                                <Stethoscope size={12} />
                                                                Start Consultation
                                                            </button>
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        </td>

                                    </tr>
                                    );
                                })}

                                {/* Empty */}

                                {!paginatedRows.length && (
                                    <tr>
                                        <td
                                            colSpan={
                                                activeTab === 'today'
                                                    ? 7
                                                    : 6
                                            }
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex max-w-sm flex-col items-center">

                                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                    <Search size={24} />
                                                </div>

                                                <h3 className="mt-4 font-semibold text-slate-900">
                                                    No patients found
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Try another name, phone number,
                                                    or filter.
                                                </p>

                                                <button
                                                    onClick={() =>
                                                        setShow(true)
                                                    }
                                                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                                >
                                                    <Plus size={16} />
                                                    Add patient
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>
                    </div>

                    {/* =====================================================
                        MOBILE CARDS
                    ===================================================== */}

                    <div className="space-y-3 p-4 md:hidden">

{paginatedRows.map((p) => {
                            const consultation = getLatestConsultation(p.id);
                            const hasSoap = Boolean(
                                consultation &&
                                consultation.soap_note &&
                                (
                                    consultation.soap_note.subjective ||
                                    consultation.soap_note.objective ||
                                    consultation.soap_note.assessment ||
                                    consultation.soap_note.plan
                                )
                            );

                            return (
                            <div
                                key={p.id}
                                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200"
                            >

                                <div className="flex items-start justify-between gap-3">

                                    <div className="flex items-center gap-3">

                                        <button
    type="button"
    onClick={() => setSelectedPatient(p)}
    title="View patient"
    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600 transition hover:bg-blue-100 hover:ring-2 hover:ring-blue-200 active:scale-95"
>
    {p.full_name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()}
</button>

                                        <div>
                                            <p className="font-semibold text-slate-900">
                                                {p.full_name}
                                            </p>
                                            

                                            <p className="text-sm text-slate-500">
                                                {p.phone}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                                        {p.gender || '—'}
                                    </span>
                                </div>

                                <div className="mt-3 rounded-lg bg-slate-50 p-2.5">
                                    <p className="text-[11px] text-slate-400">
                                        Address
                                    </p>

                                    <p className="mt-0.5 text-xs font-medium text-slate-700">
                                        {p.address || 'Not specified'}
                                    </p>
                                </div>

                                {/* DOB / AGE */}

                                <div className="mt-3 grid grid-cols-2 gap-2">

                                    <div className="rounded-lg bg-slate-50 p-2.5">
                                        <p className="text-[11px] text-slate-400">
                                            Date of birth
                                        </p>

                                        <p className="mt-0.5 text-xs font-medium text-slate-700">
                                            {p.date_of_birth ||
                                                'Not specified'}
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-slate-50 p-2.5">
                                        <p className="text-[11px] text-slate-400">
                                            Age
                                        </p>

                                        <p className="mt-0.5 text-xs font-medium text-slate-700">
                                            {calculateAge(
                                                p.date_of_birth
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {/* SOAP */}

                                {activeTab === 'today' && (
                                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">

                                        <div className="flex items-center justify-between">

                                            <div className="flex items-center gap-2">
                                                <FileText
                                                    size={15}
                                                    className={hasSoap ? 'text-emerald-500' : 'text-amber-500'}
                                                />

                                                <span className="text-xs font-medium text-slate-600">
                                                    SOAP note
                                                </span>
                                            </div>

                                            <span className={`rounded-full px-2 py-1 text-[11px] font-medium ${hasSoap ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                                {hasSoap ? 'Generated' : 'Not generated'}
                                            </span>
                                        </div>

                                        <div className="mt-2 grid grid-cols-2 gap-2">

                                            <button
                                                type="button"
                                                disabled={!hasSoap}
                                                onClick={() => hasSoap && openSoapPreview(p, consultation!)}
                                                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium ${hasSoap ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'border-slate-200 bg-white text-slate-400'}`}
                                            >
                                                <Eye size={13} />
                                                View SOAP
                                            </button>

                                            <button
                                                type="button"
                                                disabled={!hasSoap}
                                                onClick={() => hasSoap && exportMedicalRecordPdf(p, consultation!)}
                                                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium ${hasSoap ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'border-slate-200 bg-white text-slate-400'}`}
                                            >
                                                <Download size={13} />
                                                Download PDF
                                            </button>

                                        </div>
                                    </div>
                                )}

                                {/* Start */}

                                {(() => {
                                    const todayAppointment = getTodayAppointment(p.id);
                                    if (todayAppointment) {
                                        return (
                                            <div className="mt-4 space-y-2">
                                                <div className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-left">
                                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                                                        Today appointment
                                                    </p>
                                                    <p className="mt-1 text-xs font-medium text-slate-700">
                                                        {todayAppointment.appointment_time} · {todayAppointment.appointment_type}
                                                    </p>
                                                    <p className="mt-1 text-[11px] text-slate-500">
                                                        {todayAppointment.status}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => start(p, todayAppointment.id)}
                                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                                                >
                                                    <Stethoscope size={14} />
                                                    Start Consultation
                                                </button>
                                            </div>
                                        );
                                    }

                                    return (
                                        <button
                                            type="button"
                                            onClick={() => openNewAppointment(p)}
                                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                                        >
                                            <CalendarDays size={14} />
                                            New Appointment
                                        </button>
                                    );
                                })()}
                            </div>
                            );
                        })}

                        {!paginatedRows.length && (
                            <div className="py-12 text-center">

                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                    <Search size={24} />
                                </div>

                                <h3 className="mt-4 font-semibold text-slate-900">
                                    No patients found
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    Try another search or filter.
                                </p>

                            </div>
                        )}
                    </div>

                    {/* =====================================================
                        PAGINATION
                    ===================================================== */}

                    <div className="flex flex-col gap-4 border-t border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">

                        {/* Results */}

                        <div className="text-xs text-slate-500">
                            Showing{' '}
                            <span className="font-semibold text-slate-700">
                                {startRecord}
                            </span>
                            {' '}to{' '}
                            <span className="font-semibold text-slate-700">
                                {endRecord}
                            </span>
                            {' '}of{' '}
                            <span className="font-semibold text-slate-700">
                                {filteredRows.length}
                            </span>
                            {' '}patients
                        </div>

                        {/* Controls */}

                        <div className="flex flex-wrap items-center gap-2">

                            {/* Rows per page */}

                            <div className="flex items-center gap-2">
                                <span className="hidden text-xs text-slate-500 sm:block">
                                    Rows
                                </span>

                                <select
                                    value={rowsPerPage}
                                    onChange={(e) =>
                                        setRowsPerPage(
                                            Number(
                                                e.target.value
                                            )
                                        )
                                    }
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value={5}>
                                        5
                                    </option>

                                    <option value={10}>
                                        10
                                    </option>

                                    <option value={20}>
                                        20
                                    </option>
                                </select>
                            </div>

                            {/* Previous */}

                            <button
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() =>
                                    setCurrentPage(
                                        (page) =>
                                            Math.max(
                                                1,
                                                page - 1
                                            )
                                    )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={14} />
                                <span className="hidden sm:inline">
                                    Previous
                                </span>
                            </button>

                            {/* Page numbers */}

                            <div className="flex items-center gap-1">

                                {pageNumbers.map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() =>
                                            setCurrentPage(
                                                page
                                            )
                                        }
                                        className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition ${
                                            currentPage === page
                                                ? 'bg-blue-600 text-white'
                                                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                            </div>

                            {/* Next */}

                            <button
                                type="button"
                                disabled={
                                    currentPage ===
                                    totalPages
                                }
                                onClick={() =>
                                    setCurrentPage(
                                        (page) =>
                                            Math.min(
                                                totalPages,
                                                page + 1
                                            )
                                    )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <span className="hidden sm:inline">
                                    Next
                                </span>
                                <ChevronRight size={14} />
                            </button>

                        </div>
                    </div>
                </div>

                {/* =========================================================
                    ADD PATIENT MODAL
                ========================================================= */}

                {selectedPatient && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
                        <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
                            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-5">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Patient details</h2>
                                    <p className="mt-1 text-sm text-slate-500">Patient record overview</p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openEditPatientModal(selectedPatient)}
                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            const patient = selectedPatient;
                                            setSelectedPatient(null);
                                            deletePatient(patient);
                                        }}
                                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4 px-6 py-5">
                                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                                        {selectedPatient.full_name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
                                    </div>

                                    <div>
                                        <p className="font-semibold text-slate-900">{selectedPatient.full_name}</p>
                                        <p className="text-xs text-slate-500">Patient record</p>
                                    </div>
                                </div>

                                <div className="grid gap-3 text-sm">
                                    <div className="rounded-xl border border-slate-200 p-3">
                                        <p className="text-[11px] uppercase tracking-wide text-slate-400">Phone</p>
                                        <p className="mt-1 font-medium text-slate-700">{selectedPatient.phone}</p>
                                    </div>

                                    <div className="rounded-xl border border-slate-200 p-3">
                                        <p className="text-[11px] uppercase tracking-wide text-slate-400">Address</p>
                                        <p className="mt-1 font-medium text-slate-700">{selectedPatient.address || 'Not specified'}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-xl border border-slate-200 p-3">
                                            <p className="text-[11px] uppercase tracking-wide text-slate-400">Gender</p>
                                            <p className="mt-1 font-medium text-slate-700">{selectedPatient.gender || 'Not specified'}</p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 p-3">
                                            <p className="text-[11px] uppercase tracking-wide text-slate-400">Age</p>
                                            <p className="mt-1 font-medium text-slate-700">{calculateAge(selectedPatient.date_of_birth)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedPatient(null)}
                                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                    Close
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        const patient = selectedPatient;
                                        setSelectedPatient(null);
                                        start(patient);
                                    }}
                                    className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                >
                                    Start consultation
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {soapPreview && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
                        <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">SOAP Note Preview</h2>
                                    <p className="mt-1 text-sm text-slate-500">{soapPreview.patient.full_name}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => exportMedicalRecordPdf(soapPreview.patient, soapPreview.consultation)}
                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={closeSoapPreview}
                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>

                            <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5 text-sm text-slate-700">
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Consultation</p>
                                    <p className="mt-1 font-semibold text-slate-800">{soapPreview.consultation.title || 'Clinical consultation'}</p>
                                    <p className="mt-1 text-xs text-slate-500">{soapPreview.consultation.consultation_date ? new Date(soapPreview.consultation.consultation_date).toLocaleString() : 'Date not available'}</p>
                                </div>

                                <div className="rounded-xl border border-slate-200 p-4">
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Subjective</p>
                                    <p className="whitespace-pre-line">{soapPreview.consultation.soap_note?.subjective || 'Not available'}</p>
                                </div>

                                <div className="rounded-xl border border-slate-200 p-4">
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Objective</p>
                                    <p className="whitespace-pre-line">{soapPreview.consultation.soap_note?.objective || 'Not available'}</p>
                                </div>

                                <div className="rounded-xl border border-slate-200 p-4">
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Assessment</p>
                                    <p className="whitespace-pre-line">{soapPreview.consultation.soap_note?.assessment || 'Not available'}</p>
                                </div>

                                <div className="rounded-xl border border-slate-200 p-4">
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Plan</p>
                                    <p className="whitespace-pre-line">{soapPreview.consultation.soap_note?.plan || 'Not available'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {show && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">

                        <form
                            onSubmit={add}
                            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                            key={editingPatient?.id ?? 'new-patient'}
                        >

                            {/* Header */}

                            <div className="border-b border-slate-200 px-6 py-5">

                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingPatient ? 'Update patient' : 'Add patient'}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    {editingPatient
                                        ? 'Update the patient record before continuing.'
                                        : 'Add basic patient information before starting the consultation.'}
                                </p>

                            </div>

                            {/* Form */}

                            <div className="space-y-4 px-6 py-5">
                                {formError && (
                                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                                        {formError}
                                    </div>
                                )}

                                {/* Name */}

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Full name
                                    </label>

                                    <input
                                        required
                                        name="name"
                                        defaultValue={editingPatient?.full_name ?? ''}
                                        placeholder="e.g. Rahul Kumar"
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* Phone */}

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Phone number
                                    </label>

                                    <input
                                        required
                                        name="phone"
                                        defaultValue={editingPatient?.phone ?? ''}
                                        placeholder="e.g. +91 98765 43210"
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* Address */}

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Address
                                    </label>

                                    <textarea
                                        name="address"
                                        rows={3}
                                        defaultValue={editingPatient?.address ?? ''}
                                        placeholder="e.g. 12 Market Road, Delhi"
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* DOB */}

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Date of birth
                                    </label>

                                    <input
                                        required
                                        type="date"
                                        name="date_of_birth"
                                        defaultValue={editingPatient?.date_of_birth ?? ''}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* Gender */}

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Gender
                                    </label>

                                    <select
                                        name="gender"
                                        defaultValue={editingPatient?.gender ?? ''}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    >
                                        <option value="">
                                            Select gender
                                        </option>

                                        <option value="Male">
                                            Male
                                        </option>

                                        <option value="Female">
                                            Female
                                        </option>

                                        <option value="Other">
                                            Other
                                        </option>
                                    </select>
                                </div>
                            </div>

                            {/* Footer */}

                            <div className="flex gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">

                                <button
                                    type="button"
                                    onClick={closePatientModal}
                                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSubmitting ? 'Saving...' : editingPatient ? 'Update patient' : 'Save patient'}
                                </button>

                            </div>
                        </form>
                    </div>
                )}
            </div>
        </main>
    );
}
