import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './Router.tsx';
import { PatientRegistration } from './PatientRegistration.tsx';
import { PatientRegistry } from './PatientRegistry.tsx';
import { ClinicSidebar } from './components/ClinicSidebar.tsx';
import { ClinicPage } from './ClinicPage.tsx';
import { PrescriptionsPage } from './prescriptionpage.tsx';
import { WorkspaceHeader } from './components/WorkspaceHeader.tsx';

import './index.css';

const pathname = window.location.pathname;

const registrationToken = pathname.match(
    /^\/register\/([\w-]+)$/
)?.[1];

const ClinicLayout = ({
    children,
}: {
    children: JSX.Element;
}) => {
    return (
        <div className="flex min-h-screen bg-slate-50">
            <ClinicSidebar />

            <div className="min-w-0 flex-1">
                <WorkspaceHeader />

                {children}
            </div>
        </div>
    );
};

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        {registrationToken ? (
            <PatientRegistration token={registrationToken} />
        ) : pathname === '/patients' ? (
            <ClinicLayout>
                <PatientRegistry />
            </ClinicLayout>
        ) : pathname === '/prescriptions' ? (
            <ClinicLayout>
                <PrescriptionsPage />
            </ClinicLayout>
        ) : pathname === '/dashboard' ||
          pathname === '/analytics' ||
          pathname === '/settings' ? (
            <ClinicLayout>
                <ClinicPage path={pathname} />
            </ClinicLayout>
        ) : pathname === '/app' ? (
            <App />
        ) : (
            <App />
        )}
    </StrictMode>
);