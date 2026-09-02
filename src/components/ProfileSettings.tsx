import React, { useState, useEffect } from 'react';
import { User, UserPlus, Phone, Save, AlertCircle, CheckCircle, Loader, Building2, Mail, MapPin, Stethoscope, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ProfileData {
  full_name: string;
  phone: string;
}

interface ClinicData {
  id: string;
  name: string;
  specialization: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
}

interface UserData {
  id: string;
  email: string;
  role: string;
}

export const ProfileSettings: React.FC = () => {
  const [profile, setProfile] = useState<ProfileData>({
    full_name: '',
    phone: '',
  });

  const [clinic, setClinic] = useState<ClinicData>({
    id: '',
    name: '',
    specialization: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
  });

  const [user, setUser] = useState<UserData>({
    id: '',
    email: '',
    role: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingClinic, setIsSavingClinic] = useState(false);
  const [doctorEmail, setDoctorEmail] = useState('');
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [isClinicOwner, setIsClinicOwner] = useState(false);

  // Fetch all user and clinic data
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const session = await supabase?.auth.getSession();
        const currentUser = session?.data?.session?.user;
        
        if (!currentUser) {
          setError('User not authenticated');
          setIsLoading(false);
          return;
        }

        setUser({
          id: currentUser.id,
          email: currentUser.email || '',
          role: '',
        });

        // Fetch profile data
        const { data: profileData, error: profileError } = await supabase!
          .from('profiles')
          .select('full_name, phone')
          .eq('id', currentUser.id)
          .single();

        if (profileError) {
          console.error('Error fetching profile:', profileError);
        } else if (profileData) {
          setProfile({
            full_name: profileData.full_name || '',
            phone: profileData.phone || '',
          });
        }

        // Fetch clinic data via clinic_members
        const { data: memberData, error: memberError } = await supabase!
          .from('clinic_members')
          .select('clinic_id, role')
          .eq('user_id', currentUser.id)
          .single();

        if (memberError) {
          console.error('Error fetching clinic member:', memberError);
        } else if (memberData) {
          setUser((prev) => ({
            ...prev,
            role: memberData.role,
          }));

          if (memberData.role === 'owner') {
            setIsClinicOwner(true);
          }

          // Fetch clinic details
          const { data: clinicData, error: clinicError } = await supabase!
            .from('clinics')
            .select('id, name, specialization, email, phone, address, city, state')
            .eq('id', memberData.clinic_id)
            .single();

          if (clinicError) {
            console.error('Error fetching clinic:', clinicError);
          } else if (clinicData) {
            setClinic({
              id: clinicData.id,
              name: clinicData.name || '',
              specialization: clinicData.specialization || '',
              email: clinicData.email || '',
              phone: clinicData.phone || '',
              address: clinicData.address || '',
              city: clinicData.city || '',
              state: clinicData.state || '',
            });
          }
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setError('An unexpected error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const handleProfileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
    setSuccess('');
  };

  const handleClinicInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setClinic((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
    setSuccess('');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setError('');
    setSuccess('');

    try {
      const currentUser = user.id;
      if (!currentUser) {
        setError('User not authenticated');
        setIsSavingProfile(false);
        return;
      }

      const { error: updateError } = await supabase!
        .from('profiles')
        .update({
          full_name: profile.full_name,
          phone: profile.phone,
        })
        .eq('id', currentUser);

      if (updateError) {
        console.error('Error updating profile:', updateError);
        setError('Failed to update profile. Please try again.');
      } else {
        setSuccess('Profile updated successfully!');
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isClinicOwner) {
      setError('Only clinic owners can edit clinic information');
      return;
    }

    setIsSavingClinic(true);
    setError('');
    setSuccess('');

    try {
      const { error: updateError } = await supabase!
        .from('clinics')
        .update({
          name: clinic.name,
          specialization: clinic.specialization,
          email: clinic.email,
          phone: clinic.phone,
          address: clinic.address,
          city: clinic.city,
          state: clinic.state,
        })
        .eq('id', clinic.id);

      if (updateError) {
        console.error('Error updating clinic:', updateError);
        setError('Failed to update clinic information. Please try again.');
      } else {
        setSuccess('Clinic information updated successfully!');
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsSavingClinic(false);
    }
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isClinicOwner) {
      setError('Only clinic owners can add doctors.');
      return;
    }

    const email = doctorEmail.trim();
    if (!email) {
      setError('Enter the doctor\'s email address.');
      return;
    }

    setIsAddingDoctor(true);
    setError('');
    setSuccess('');

    try {
      const { error: addDoctorError } = await supabase!
        .rpc('add_clinic_doctor_by_email', { p_email: email });

      if (addDoctorError) {
        setError(addDoctorError.message);
        return;
      }

      setDoctorEmail('');
      setSuccess('Doctor added to the clinic successfully.');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      console.error('Unexpected error adding doctor:', err);
      setError('Unable to add the doctor. Please try again.');
    } finally {
      setIsAddingDoctor(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-4xl p-4 sm:p-6">
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Settings & Information
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Manage your profile, clinic information, and account settings
          </p>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-600" />
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <CheckCircle className="h-5 w-5 flex-shrink-0 text-emerald-600" />
            <p className="text-sm font-medium text-emerald-800">{success}</p>
          </div>
        )}

        {/* Account Information Section */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-2">
            <Lock className="h-5 w-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-900">Account Information</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Email Address</label>
              <div className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600">
                {user.email}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">Your email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Role</label>
              <div className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600 capitalize">
                {user.role || 'Loading...'}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">Your role in the clinic</p>
            </div>
          </div>
        </div>

        {/* Personal Profile Section */}
        <form onSubmit={handleSaveProfile} className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-2">
            <User className="h-5 w-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-900">Personal Profile</h2>
          </div>

          <div className="space-y-6">
            {/* Full Name */}
            <div>
              <label htmlFor="full_name" className="block text-sm font-semibold text-slate-900">
                Full Name
              </label>
              <input
                id="full_name"
                type="text"
                name="full_name"
                value={profile.full_name}
                onChange={handleProfileInputChange}
                placeholder="Enter your full name"
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Your full name as displayed in the system
              </p>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-slate-900">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleProfileInputChange}
                placeholder="Enter your phone number"
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Your contact phone number
              </p>
            </div>

            {/* Save Button */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 hover:bg-blue-700"
              >
                {isSavingProfile ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Clinic Information Section */}
        <form onSubmit={handleSaveClinic} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-2 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-900">Clinic Information</h2>
          </div>

          {!isClinicOwner && (
            <div className="mb-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              View-only mode. Only clinic owners can edit this information.
            </div>
          )}

          <div className="space-y-6">
            {/* Clinic Name */}
            <div>
              <label htmlFor="clinic_name" className="block text-sm font-semibold text-slate-900">
                Clinic Name
              </label>
              <input
                id="clinic_name"
                type="text"
                name="name"
                value={clinic.name}
                onChange={handleClinicInputChange}
                placeholder="Enter clinic name"
                disabled={!isClinicOwner}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Specialization */}
            <div>
              <label htmlFor="specialization" className="block text-sm font-semibold text-slate-900">
                <div className="flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-slate-600" />
                  Specialization
                </div>
              </label>
              <input
                id="specialization"
                type="text"
                name="specialization"
                value={clinic.specialization}
                onChange={handleClinicInputChange}
                placeholder="e.g., General Practice, Dental, etc."
                disabled={!isClinicOwner}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="clinic_email" className="block text-sm font-semibold text-slate-900">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-600" />
                  Email
                </div>
              </label>
              <input
                id="clinic_email"
                type="email"
                name="email"
                value={clinic.email}
                onChange={handleClinicInputChange}
                placeholder="clinic@example.com"
                disabled={!isClinicOwner}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Clinic Phone */}
            <div>
              <label htmlFor="clinic_phone" className="block text-sm font-semibold text-slate-900">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-600" />
                  Phone Number
                </div>
              </label>
              <input
                id="clinic_phone"
                type="tel"
                name="phone"
                value={clinic.phone}
                onChange={handleClinicInputChange}
                placeholder="Enter clinic phone"
                disabled={!isClinicOwner}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Address */}
            <div>
              <label htmlFor="address" className="block text-sm font-semibold text-slate-900">
                Address
              </label>
              <input
                id="address"
                type="text"
                name="address"
                value={clinic.address}
                onChange={handleClinicInputChange}
                placeholder="Street address"
                disabled={!isClinicOwner}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* City */}
            <div>
              <label htmlFor="city" className="block text-sm font-semibold text-slate-900">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-600" />
                  City
                </div>
              </label>
              <input
                id="city"
                type="text"
                name="city"
                value={clinic.city}
                onChange={handleClinicInputChange}
                placeholder="City"
                disabled={!isClinicOwner}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* State */}
            <div>
              <label htmlFor="state" className="block text-sm font-semibold text-slate-900">
                State/Province
              </label>
              <input
                id="state"
                type="text"
                name="state"
                value={clinic.state}
                onChange={handleClinicInputChange}
                placeholder="State or Province"
                disabled={!isClinicOwner}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Save Button */}
            {isClinicOwner && (
              <div className="flex gap-3 border-t border-slate-200 pt-6">
                <button
                  type="submit"
                  disabled={isSavingClinic}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 hover:bg-blue-700"
                >
                  {isSavingClinic ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Clinic Information
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </form>

        {isClinicOwner && (
          <form onSubmit={handleAddDoctor} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-2 flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-slate-600" />
              <h2 className="text-lg font-semibold text-slate-900">Clinic Doctors</h2>
            </div>
            <p className="mb-5 text-sm text-slate-600">
              Add a doctor who already has a CareScribe account. They will receive member access to this clinic.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <label htmlFor="doctor_email" className="sr-only">Doctor email address</label>
                <input
                  id="doctor_email"
                  type="email"
                  value={doctorEmail}
                  onChange={(e) => setDoctorEmail(e.target.value)}
                  placeholder="doctor@example.com"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <button
                type="submit"
                disabled={isAddingDoctor}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAddingDoctor ? <Loader className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                {isAddingDoctor ? 'Adding...' : 'Add doctor'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
};
