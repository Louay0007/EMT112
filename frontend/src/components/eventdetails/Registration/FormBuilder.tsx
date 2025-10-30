
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';

// =================================================================================
// --- TYPES ---
// =================================================================================

type FormFieldType =
  | 'text' | 'longtext' | 'email' | 'phone' | 'number' | 'date'
  | 'select' | 'multiselect' | 'radio' | 'checkbox' | 'file'
  | 'header' | 'consent' | 'hidden' | 'branch' | 'gender';

interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  helpText?: string;
  validation?: string;
  options?: string[];
  conditionalLogic?: any;
  icon?: string; // Icon name for header fields
}

interface FormTheme {
  primaryColor: string;
  logo: string;
  banner: string;
  title: string;
  subtitle: string;
}

interface RegistrationForm {
    fields: FormField[];
    paymentMethods: any[];
}

// =================================================================================
// --- ICONS ---
// =================================================================================

type IconProps = { className?: string };

const Eye: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const Save: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);
const Settings: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2.82l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2.82l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const Palette: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.667 0-.422-.162-.816-.432-1.125-.27-.308-.432-.714-.432-1.125s.162-.816.432-1.125c.27-.308.432-.714.432-1.125s-.162-.816-.432-1.125c-.27-.308-.432-.714-.432-1.125S13.1 8 13.5 8s.7.3.7.8c0 .422.162.816.432 1.125.27.308.432.714.432 1.125s-.162.816-.432 1.125C14.002 11.53 14 12.01 14 12.5c0 .926.746 1.667 1.667 1.667.92 0 1.666-.74 1.666-1.667 0-.422-.162-.816-.432-1.125-.27-.308-.432-.714-.432-1.125s.162-.816.432-1.125C17.162 9.184 17.324 8.78 17.324 8.36c0-.926-.746-1.667-1.667-1.667-1.6 0-2.875.912-3.548 2.25" />
  </svg>
);
const Trash2: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);
const Copy: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);
const MoveUp: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m5 15 7-7 7 7" />
  </svg>
);
const MoveDown: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m5 9 7 7 7-7" />
  </svg>
);
const Plus: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);
const FileText: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <line x1="10" y1="9" x2="8" y2="9" />
  </svg>
);
const CheckSquare: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="9 11 12 14 22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);
const ChevronDown: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const TypeIcon: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="4 7 4 4 20 4 20 7" />
    <line x1="9" y1="20" x2="15" y2="20" />
    <line x1="12" y1="4" x2="12" y2="20" />
  </svg>
);
const Mail: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);
const Phone: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);
const Hash: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);
const Calendar: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const List: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);
const Circle: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
  </svg>
);
const Paperclip: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.59a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);
const Heading2: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 12h8" />
    <path d="M4 18V6" />
    <path d="M12 18V6" />
    <path d="M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1" />
  </svg>
);
const Check: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const EyeOff: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);
const Building2: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4" />
    <path d="M10 10h4" />
    <path d="M10 14h4" />
    <path d="M10 18h4" />
  </svg>
);
const Users: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const Loader: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`${className} animate-spin`}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);

// =================================================================================
// --- ICON LIBRARY FOR SECTION HEADERS ---
// =================================================================================

const IconLibrary: { [key: string]: React.FC<IconProps> } = {
  user: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  mail: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  phone: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  building: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
      <path d="M9 9h1v1H9z" />
      <path d="M14 9h1v1h-1z" />
      <path d="M9 14h1v1H9z" />
      <path d="M14 14h1v1h-1z" />
      <path d="M9 19h1v1H9z" />
      <path d="M14 19h1v1h-1z" />
    </svg>
  ),
  calendar: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  mapPin: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  creditCard: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  shield: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 13c0 5-3.278 9-8 9s-8-4-8-9V5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8Z" />
      <path d="M12 2v20" />
    </svg>
  ),
  star: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2" />
    </svg>
  ),
  heart: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  award: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  ),
  bookOpen: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  graduationCap: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  briefcase: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  home: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9,22 9,12 15,12 15,22" />
    </svg>
  ),
  settings: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2.82l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2.82l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  info: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  alertCircle: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  checkCircle: ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22,4 12,14.01 9,11.01" />
    </svg>
  )
};

// =================================================================================
// --- SERVICES ---
// =================================================================================

import { registrationApi } from '@/services/registrationApi';
import { publicApi } from '@/services/publicApi';


// =================================================================================
// --- UI COMPONENTS ---
// =================================================================================




// --- Form Preview ---
interface FormPreviewProps {
  fields: FormField[];
  theme: FormTheme;
  onBack: () => void;
}

const renderPreviewField = (field: FormField) => {
  const { id, type, label, placeholder, required, helpText, options } = field;
  const labelElement = (
    <label htmlFor={id} className="block text-sm font-semibold text-gray-800 mb-2">
      {label} {required && <span className="text-red-500 text-base">*</span>}
    </label>
  );
  const helpTextElement = helpText && (
    <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{helpText}</p>
  );

  switch (type) {
    case 'text':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <input 
            type="text" 
            id={id} 
            name={id} 
            placeholder={placeholder || 'Enter text...'} 
            required={required}
            className="w-full px-4 py-3 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
          {helpTextElement}
        </div>
      );
    
    case 'email':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="email" 
              id={id} 
              name={id} 
              placeholder={placeholder || 'example@email.com'} 
              required={required}
              className="w-full pl-11 pr-4 py-3 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          {helpTextElement}
        </div>
      );
    
    case 'phone':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="tel" 
              id={id} 
              name={id} 
              placeholder={placeholder || '+1 (555) 000-0000'} 
              required={required}
              className="w-full pl-11 pr-4 py-3 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          {helpTextElement}
        </div>
      );
    
    case 'number':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="number" 
              id={id} 
              name={id} 
              placeholder={placeholder || '0'} 
              required={required}
              className="w-full pl-11 pr-4 py-3 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          {helpTextElement}
        </div>
      );
    
    case 'date':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input 
              type="date" 
              id={id} 
              name={id} 
              required={required}
              className="w-full pl-11 pr-4 py-3 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all [&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
            />
          </div>
          {helpTextElement}
        </div>
      );
    
    case 'longtext':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <textarea 
            id={id} 
            name={id} 
            placeholder={placeholder || 'Enter detailed information...'} 
            rows={4} 
            required={required}
            className="w-full px-4 py-3 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-y"
          ></textarea>
          {helpTextElement}
        </div>
      );
    
    case 'select':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <select 
              id={id} 
              name={id} 
              required={required}
              defaultValue=""
              className="w-full px-4 py-3 pr-10 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none cursor-pointer"
            >
              <option value="" disabled>Select an option...</option>
              {options?.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
          {helpTextElement}
        </div>
      );
    
    case 'multiselect':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <select 
            id={id} 
            name={id} 
            multiple 
            required={required}
            size={Math.min(options?.length || 3, 5)}
            className="w-full px-4 py-3 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          >
            {options?.map((opt, i) => <option key={i} value={opt} className="py-2">{opt}</option>)}
          </select>
          <p className="mt-1 text-xs text-gray-500 italic">Hold Ctrl/Cmd to select multiple options</p>
          {helpTextElement}
        </div>
      );
    
    case 'radio':
      return (
        <fieldset key={id} className="mb-6">
          <legend className="text-sm font-semibold text-gray-800 mb-3">{label} {required && <span className="text-red-500">*</span>}</legend>
          <div className="space-y-3">
            {options?.map((opt, i) => (
              <div key={i} className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all cursor-pointer">
                <input 
                  id={`${id}-${i}`} 
                  name={id} 
                  type="radio" 
                  value={opt}
                  required={required}
                  className="h-5 w-5 border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor={`${id}-${i}`} className="ml-3 block text-sm font-medium text-gray-700 cursor-pointer flex-1">{opt}</label>
              </div>
            ))}
          </div>
          {helpTextElement}
        </fieldset>
      );
    
    case 'checkbox':
      return (
        <fieldset key={id} className="mb-6">
          <legend className="text-sm font-semibold text-gray-800 mb-3">{label} {required && <span className="text-red-500">*</span>}</legend>
          <div className="space-y-3">
            {options?.map((opt, i) => (
              <div key={i} className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all cursor-pointer">
                <input 
                  id={`${id}-${i}`} 
                  name={id} 
                  type="checkbox" 
                  value={opt}
                  className="h-5 w-5 border-gray-300 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor={`${id}-${i}`} className="ml-3 block text-sm font-medium text-gray-700 cursor-pointer flex-1">{opt}</label>
              </div>
            ))}
          </div>
          {helpTextElement}
        </fieldset>
      );
    
    case 'header':
      const HeaderIcon = field.icon && IconLibrary[field.icon] ? IconLibrary[field.icon] : null;
      return (
        <div key={id} className="flex items-center gap-3 border-b-2 border-blue-200 pb-3 mt-8 mb-6">
          {HeaderIcon && (
            <div className="p-2 bg-blue-100 rounded-lg">
              <HeaderIcon className="w-6 h-6 text-blue-700" />
            </div>
          )}
          <h2 className="text-2xl font-bold text-blue-900">{label}</h2>
        </div>
      );
    
    case 'consent':
      return (
        <div key={id} className="mb-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <input 
              id={id} 
              name={id} 
              type="checkbox" 
              required={required}
              className="mt-1 h-5 w-5 border-gray-300 rounded text-blue-600 focus:ring-blue-500 cursor-pointer flex-shrink-0"
            />
            <label htmlFor={id} className="text-sm font-medium text-gray-700 cursor-pointer">
              {label} {required && <span className="text-red-500">*</span>}
              {helpText && <span className="block mt-1 text-xs text-gray-600 font-normal">{helpText}</span>}
            </label>
          </div>
        </div>
      );
    
    case 'file':
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <input
              type="file"
              id={id}
              name={id}
              required={required}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              className="w-full px-4 py-3 bg-white text-black border-2 border-dashed border-gray-300 rounded-lg cursor-pointer
                       file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold 
                       file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer
                       focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all
                       hover:border-blue-400 hover:bg-blue-50"
            />
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
              <Paperclip className="w-4 h-4" />
              <span>Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB)</span>
            </div>
          </div>
          {helpTextElement}
        </div>
      );
    
    case 'branch': {
      const branchOptions = [
        "IEEE ENET'Com Student Branch",
        'IEEE ENIG Student Branch',
        'IEEE ENISo Student Branch',
        'IEEE ENIT Student Branch',
        'IEEE ESPRIT Student Branch',
        'Other',
      ];
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <select
              id={id}
              name={id}
              required={required}
              defaultValue=""
              className="w-full px-4 py-3 pr-10 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none cursor-pointer"
            >
              <option value="" disabled>-- Select your IEEE branch --</option>
              {branchOptions.map((opt, i) => (
                <option key={i} value={opt}>{opt}</option>
              ))}
            </select>
            <Building2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
          {helpTextElement}
        </div>
      );
    }
    
    case 'gender': {
      const genderOptions = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];
      return (
        <div key={id} className="mb-6">
          {labelElement}
          <div className="relative">
            <select
              id={id}
              name={id}
              required={required}
              defaultValue=""
              className="w-full px-4 py-3 pr-10 bg-white text-black border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none cursor-pointer"
            >
              <option value="" disabled>-- Select your gender --</option>
              {genderOptions.map((opt, i) => (
                <option key={i} value={opt}>{opt}</option>
              ))}
            </select>
            <Users className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
          {helpTextElement}
        </div>
      );
    }
    
    case 'hidden':
      return (
        <input key={id} type="hidden" id={id} name={id} value={placeholder || ''} />
      );
    
    default:
      return null;
  }
};

const FormPreview: React.FC<FormPreviewProps> = ({ fields, theme, onBack }) => {
  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <button onClick={onBack} className="mb-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
        &larr; Back to Builder
      </button>

      <div className="bg-white rounded-lg shadow-xl overflow-hidden">
        {theme.banner && <img src={theme.banner} alt="Event Banner" className="w-full h-32 sm:h-48 lg:h-56 object-cover"/>}
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="text-center mb-6 sm:mb-8">
            {theme.logo && <img src={theme.logo} alt="Event Logo" className="mx-auto h-12 w-auto sm:h-16 lg:h-20 mb-4"/>}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900" style={{ color: theme.primaryColor }}>{theme.title}</h1>
            <p className="mt-2 text-sm sm:text-base lg:text-lg text-gray-600">{theme.subtitle}</p>
          </div>
          <form className="space-y-4 sm:space-y-6" onSubmit={(e) => e.preventDefault()}>
            {fields.map(field => renderPreviewField(field))}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm sm:text-base font-medium text-white bg-blue-600 hover:bg-blue-700"
                style={{ backgroundColor: theme.primaryColor }}
              >
                Submit Registration
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- FORM BUILDER ---
// =================================================================================

interface FormBuilderProps {
  eventId: string;
  eventData?: any; // Event data to check completion status
}

const IeeeBlue = '#006699';

export const FormBuilder: React.FC<FormBuilderProps> = ({ eventId, eventData }) => {
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showFieldLibrary, setShowFieldLibrary] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [theme, setTheme] = useState<FormTheme>({
    primaryColor: IeeeBlue,
    logo: 'https://via.placeholder.com/150x50.png?text=IEEE+Logo',
    banner: 'https://picsum.photos/1200/300',
    title: 'IEEE Event Registration',
    subtitle: 'Please fill out the form to register for our event.'
  });

  // Check if event is completed
  const isEventCompleted = eventData ? (
    (eventData as any).isCompleted || 
    (eventData as any).hasPassedDate || 
    eventData.status === 'COMPLETED' ||
    (eventData.date && new Date(eventData.date) < new Date())
  ) : false;



  const fieldTypes: { type: FormFieldType; label: string; icon: React.ReactNode; description: string }[] = [
    { type: 'text', label: 'Text Input', icon: <TypeIcon className="w-5 h-5"/>, description: 'Single line text input' },
    { type: 'longtext', label: 'Long Text', icon: <FileText className="w-5 h-5"/>, description: 'Multi-line text area' },
    { type: 'email', label: 'Email', icon: <Mail className="w-5 h-5"/>, description: 'Email address input' },
    { type: 'phone', label: 'Phone', icon: <Phone className="w-5 h-5"/>, description: 'Phone number input' },
    { type: 'number', label: 'Number', icon: <Hash className="w-5 h-5"/>, description: 'Numeric input' },
    { type: 'date', label: 'Date', icon: <Calendar className="w-5 h-5"/>, description: 'Date picker' },
    { type: 'select', label: 'Dropdown', icon: <ChevronDown className="w-5 h-5"/>, description: 'Single choice dropdown' },
    { type: 'multiselect', label: 'Multi Select', icon: <List className="w-5 h-5"/>, description: 'Multiple choice dropdown' },
    { type: 'radio', label: 'Radio Buttons', icon: <Circle className="w-5 h-5"/>, description: 'Single choice radio buttons' },
    { type: 'checkbox', label: 'Checkboxes', icon: <CheckSquare className="w-5 h-5"/>, description: 'Multiple choice checkboxes' },
    { type: 'file', label: 'File Upload', icon: <Paperclip className="w-5 h-5"/>, description: 'File attachment' },
    { type: 'header', label: 'Section Header', icon: <Heading2 className="w-5 h-5"/>, description: 'Section divider with title' },
    { type: 'consent', label: 'Consent Checkbox', icon: <Check className="w-5 h-5"/>, description: 'Terms and conditions' },
    { type: 'hidden', label: 'Hidden Field', icon: <EyeOff className="w-5 h-5"/>, description: 'Hidden data field' },
    { type: 'branch', label: 'Branch Selector', icon: <Building2 className="w-5 h-5"/>, description: 'IEEE branch selection' },
    { type: 'gender', label: 'Gender Selector', icon: <Users className="w-5 h-5"/>, description: 'Gender selection' }
  ];

  useEffect(() => {
    const load = async () => {
      try {
        // Fetch event details to get banner and logo
        const eventData = await publicApi.getEventById(String(eventId));
        
        // Update theme with actual event banner and logo
        setTheme(prev => ({
          ...prev,
          banner: eventData.bannerUrl || prev.banner,
          logo: eventData.logoUrl || prev.logo,
          title: `${eventData.title} - Registration`,
          subtitle: eventData.description || prev.subtitle
        }));
        
        // Fetch form data
        const form = await registrationApi.getForm(String(eventId));
        // Transform backend fields (prefer populated fieldIds) to frontend format
        const backendFields: any[] = (form as any)?.fieldIds || (form as any)?.fields || [];
        const loadedFields = backendFields.map((field: any) => ({
          id: `field_${field._id || field.id}`,
          type: field.type,
          label: field.label,
          placeholder: '',
          required: !!field.required,
          helpText: '',
          validation: '',
          options: field.options ? (typeof field.options === 'string' ? (() => { try { return JSON.parse(field.options); } catch { return []; } })() : field.options) : undefined,
          icon: field.icon || undefined
        })) as FormField[];
        setFields(loadedFields);
        if (loadedFields.length > 0) {
          setIsPublished(true);
        }
        if (typeof (form as any)?.enabled === 'boolean') {
          setEnabled(!!(form as any).enabled);
        }
      } catch (e) {
        console.warn('Error loading event or form data:', e);
        setFields([]);
        setIsPublished(false);
        setEnabled(true);
      }
    };
    load();
  }, [eventId]);

  const addField = (type: FormFieldType) => {
    const newField: FormField = {
      id: `field_${Date.now()}`,
      type: type,
      label: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
      placeholder: '',
      required: false,
      helpText: '',
      validation: '',
      options: ['select', 'multiselect', 'radio', 'checkbox'].includes(type) ? ['Option 1'] : undefined,
    };
    setFields([...fields, newField]);
    setSelectedField(newField);
    toast.success(`Added ${type} field`);
  };

  const updateField = (updatedField: FormField) => {
    setFields(fields.map(field => field.id === updatedField.id ? updatedField : field));
    setSelectedField(updatedField);
  };
  
  const duplicateField = (fieldToDuplicate: FormField) => {
    const newField = { 
      ...fieldToDuplicate, 
      id: `field_${Date.now()}`, 
      label: `${fieldToDuplicate.label} (Copy)` 
    };
    const index = fields.findIndex(f => f.id === fieldToDuplicate.id);
    const newFields = [...fields];
    newFields.splice(index + 1, 0, newField);
    setFields(newFields);
    setSelectedField(newField);
    toast.success('Field duplicated');
  };

  const removeField = (fieldId: string) => {
    setFields(fields.filter(field => field.id !== fieldId));
    if (selectedField?.id === fieldId) {
      setSelectedField(null);
    }
    toast.success('Field removed');
  };

  const moveField = (fieldId: string, direction: 'up' | 'down') => {
    const currentIndex = fields.findIndex(f => f.id === fieldId);
    if (currentIndex === -1) return;
    
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= fields.length) return;
    
    const newFields = [...fields];
    [newFields[currentIndex], newFields[newIndex]] = [newFields[newIndex], newFields[currentIndex]];
    setFields(newFields);
    toast.success(`Field moved ${direction}`);
  };

  const addOption = (fieldId: string) => {
    const field = fields.find(f => f.id === fieldId);
    if (!field || !field.options) return;
    const newOptions = [...field.options, `Option ${field.options.length + 1}`];
    updateField({ ...field, options: newOptions });
  };

  const removeOption = (fieldId: string, optionIndex: number) => {
    const field = fields.find(f => f.id === fieldId);
    if (!field || !field.options) return;
    const newOptions = field.options.filter((_, index) => index !== optionIndex);
    updateField({ ...field, options: newOptions });
  };

  const updateOption = (fieldId: string, optionIndex: number, value: string) => {
    const field = fields.find(f => f.id === fieldId);
    if (!field || !field.options) return;
    const newOptions = [...field.options];
    newOptions[optionIndex] = value;
    updateField({ ...field, options: newOptions });
  };

  const handleDeleteField = (fieldId: string) => {
    setFieldToDelete(fieldId);
    setShowDeleteDialog(true);
  };

  const confirmDeleteField = () => {
    if (fieldToDelete) {
      removeField(fieldToDelete);
      setFieldToDelete(null);
    }
    setShowDeleteDialog(false);
  };

  const saveForm = async () => {
    if (fields.length === 0) {
      toast.error('Please add at least one field to your form');
      return;
    }
    setIsSaving(true);
    try {
      // Transform fields to match backend schema
      const transformedFields = fields
        .filter(field => field.type !== 'hidden') // Include header fields but skip hidden fields
        .map(field => ({
          label: field.label,
          type: field.type,
          required: field.required || false,
          options: field.options ? JSON.stringify(field.options) : null,
          icon: field.icon || null // Include icon for header fields
        }));
      
      const formData = { fields: transformedFields, paymentMethods: [] };
      await registrationApi.upsertForm(String(eventId), { ...formData, enabled });
      setIsPublished(true);
      toast.success('Form published successfully! Registration is now open.');
    } catch (e) {
      console.error(e);
      toast.error('Failed to publish form. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEnabled = async (checked: boolean) => {
    setEnabled(checked);
    try {
      await registrationApi.toggleEnabled(String(eventId), checked);
      toast.success(checked ? 'Registration enabled' : 'Registration disabled');
    } catch (e) {
      toast.error('Failed to update registration status');
      setEnabled(!checked);
    }
  };

  if (previewMode) {
    return <FormPreview fields={fields} theme={theme} onBack={() => setPreviewMode(false)} />;
  }

  return (
    <div className="w-full mx-auto px-2 sm:px-4 lg:px-6 pb-20 lg:pb-0">
      {/* Event Completion Notice */}
      {isEventCompleted && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 rounded-r-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-5 h-5 text-red-400">🏁</div>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Event Completed</h3>
              <p className="text-sm text-red-700 mt-1">
                This event has ended and registration is closed. Forms can be viewed but not modified.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile-Optimized Header */}
      <div className="flex flex-col space-y-3 mb-4 lg:mb-6">
        {/* Title Section */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Form Customization</h2>
            <p className="text-gray-600 mt-0.5 text-xs sm:text-sm lg:text-base">Design and publish your custom registration form.</p>
            {isPublished && (
              <div className="mt-1.5 flex items-center gap-1.5">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs sm:text-sm text-green-700 font-medium">Live</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Enable Toggle */}
          <div className="flex items-center justify-between sm:justify-start gap-2 p-2 bg-gray-50 rounded-lg">
            <span className="text-xs sm:text-sm text-gray-700 font-medium">Enable</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={enabled} onChange={(e) => handleToggleEnabled(e.target.checked)} className="sr-only peer"/>
              <div className="w-9 h-5 sm:w-11 sm:h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-500 peer-checked:after:translate-x-4 sm:peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 sm:after:h-5 sm:after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Preview & Save Buttons */}
          <div className="flex gap-2 flex-1 sm:flex-none">
            <button 
              onClick={() => setPreviewMode(true)} 
              disabled={fields.length === 0} 
              className="flex-1 sm:flex-none inline-flex items-center justify-center px-3 py-2.5 sm:px-4 border border-gray-300 text-xs sm:text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Eye className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline ml-1">Preview</span>
            </button>
            <button 
              onClick={saveForm} 
              disabled={isSaving} 
              className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2.5 sm:px-5 border border-transparent text-xs sm:text-sm font-semibold rounded-lg shadow-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {isSaving ? <Loader className="w-4 h-4 sm:mr-1.5"/> : <Save className="w-4 h-4 sm:mr-1.5" />}
              <span className="ml-1">{isSaving ? 'Publishing...' : (isPublished ? 'Update' : 'Publish')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Layout: Stacked on Mobile, Side-by-side on Desktop */}
      <div className="flex flex-col lg:flex-row gap-3 lg:gap-6">
        {/* Desktop Field Library - Hidden on Mobile */}
        <div className="hidden lg:block flex-shrink-0 w-20">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-3 sticky top-8">
            <div className="text-center mb-4 pb-3 border-b border-gray-200">
              <div className="mx-auto w-10 h-10 bg-white border-2 border-blue-900 rounded-xl flex items-center justify-center shadow-sm">
                <FileText className="w-5 h-5 text-blue-900" />
              </div>
              <p className="text-[10px] font-bold text-blue-900 mt-1.5 uppercase tracking-wide">Fields</p>
            </div>

            <div className="space-y-2">
              {fieldTypes.map((fieldType) => (
                <div key={fieldType.type} className="relative group">
                  <button
                    onClick={() => addField(fieldType.type as FormFieldType)}
                    className="relative w-full aspect-square flex items-center justify-center bg-white hover:bg-blue-50 rounded-xl border-2 border-blue-900 hover:border-blue-700 transition-all duration-200 shadow-sm hover:shadow-lg hover:scale-105 active:scale-95"
                  >
                    <div className="text-blue-900 transition-colors">
                      {fieldType.icon}
                    </div>
                    <div className="absolute -right-2 -top-2 w-6 h-6 bg-blue-900 text-white rounded-full flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                      <Plus className="w-3 h-3" />
                    </div>
                  </button>
                  
                  {/* Tooltip Popup */}
                  <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none">
                    <div className="bg-blue-900 text-white px-4 py-3 rounded-xl shadow-2xl min-w-[200px] max-w-[280px]">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="text-white">
                          {fieldType.icon}
                        </div>
                        <p className="font-bold text-sm">{fieldType.label}</p>
                      </div>
                      <p className="text-xs text-blue-100 leading-relaxed">{fieldType.description}</p>
                      
                      {/* Arrow pointing to button */}
                      <div className="absolute left-full top-1/2 -translate-y-1/2 ml-[-1px]">
                        <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[6px] border-l-blue-900"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile-Optimized Form Canvas */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-xl lg:rounded-2xl shadow-lg border border-gray-200 p-3 sm:p-6 lg:p-8">
            {/* Mobile-Optimized Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 lg:mb-8 pb-3 sm:pb-4 lg:pb-6 border-b-2 border-gray-100 gap-3">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="p-2 sm:p-2.5 lg:p-3 bg-white border-2 border-blue-900 rounded-lg lg:rounded-xl shadow-sm">
                  <Settings className="w-5 h-5 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-blue-900" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-900">Form Canvas</h3>
                  <p className="hidden sm:block text-xs lg:text-sm text-gray-600 mt-0.5">
                    <span className="hidden lg:inline">Click any field to edit its properties →</span>
                    <span className="lg:hidden">Tap to edit →</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-blue-200 flex-1 sm:flex-none justify-center">
                  <span className="text-xl sm:text-2xl font-bold text-blue-600">{fields.length}</span>
                  <span className="text-xs sm:text-sm text-gray-600 font-medium">
                    {fields.length === 1 ? 'Field' : 'Fields'}
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile-Optimized Field List */}
            <div className="space-y-2 sm:space-y-3 min-h-[400px] sm:min-h-[500px] lg:min-h-[600px]">
              {fields.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-96 border-3 border-dashed border-gray-300 rounded-2xl bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 p-8 sm:p-12 lg:p-16">
                  <div className="text-center space-y-6">
                    <div className="w-24 h-24 mx-auto bg-white border-4 border-blue-900 rounded-3xl flex items-center justify-center shadow-lg">
                      <FileText className="w-12 h-12 text-blue-900" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">Let's Build Your Form!</p>
                      <p className="text-base text-gray-600 mt-3 max-w-md mx-auto">
                        Your canvas is ready. Click any icon on the left to add form fields and start customizing.
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-100 px-5 py-2.5 rounded-full font-medium">
                        <span>👈</span>
                        <span>Choose a field type to begin</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        <span>Drag • Reorder • Customize</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                fields.map((field, index) => (
                  <div
                    key={field.id}
                    onClick={() => {
                      setSelectedField(field);
                      // Auto-open settings on mobile when field is tapped
                      if (window.innerWidth < 1024) {
                        setShowSettingsPanel(true);
                      }
                    }}
                    className={`group relative p-2.5 sm:p-4 lg:p-5 border-l-[3px] sm:border-l-[5px] lg:border-l-[6px] rounded-lg lg:rounded-2xl cursor-pointer transition-all duration-300 active:scale-[0.98] ${
                      selectedField?.id === field.id
                        ? 'border-blue-500 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 shadow-xl ring-2 ring-blue-200'
                        : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 hover:shadow-lg'
                    }`}
                  >
                    {/* Selection indicator */}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                          <div className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-lg lg:rounded-xl flex items-center justify-center bg-white border-2 border-blue-900 text-blue-900">
                            <div className="scale-75 sm:scale-90 lg:scale-100">
                              {fieldTypes.find(ft => ft.type === field.type)?.icon}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 truncate">
                              {field.label}
                            </p>
                            <p className="text-[10px] sm:text-xs text-gray-500 font-medium capitalize flex items-center gap-1.5 sm:gap-2">
                              <span className={`inline-block px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase ${
                                field.type === 'header' ? 'bg-purple-200 text-purple-700' :
                                field.type === 'text' ? 'bg-blue-200 text-blue-700' :
                                'bg-gray-200 text-gray-700'
                              }`}>
                                {field.type}
                              </span>
                              {field.required && <span className="text-red-500 font-bold text-[10px] sm:text-xs">• Required</span>}
                            </p>
                          </div>
                        </div>
                        {field.required && (
                          <span className="text-red-500 text-xs sm:text-sm font-bold">*</span>
                        )}
                      </div>

                      {/* Action Buttons - Hidden on mobile, shown on desktop hover/select */}
                      <div className={`hidden lg:flex items-center gap-1.5 lg:gap-2 transition-all duration-200 ${
                        selectedField?.id === field.id ? 'opacity-100 scale-100' : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                      }`}>
                        <button
                          onClick={(e) => { e.stopPropagation(); moveField(field.id, 'up'); }}
                          disabled={index === 0}
                          className="p-1.5 lg:p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-sm"
                          title="Move up"
                        >
                          <MoveUp className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); moveField(field.id, 'down'); }}
                          disabled={index === fields.length - 1}
                          className="p-1.5 lg:p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-sm"
                          title="Move down"
                        >
                          <MoveDown className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); duplicateField(field); }}
                          className="p-1.5 lg:p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all shadow-sm"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                        </button>
                        <div className="w-px h-5 bg-gray-300 mx-0.5"></div>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteField(field.id); }}
                          className="p-2 lg:p-2.5 text-white bg-red-500 hover:bg-red-600 rounded-lg transition-all shadow-md hover:shadow-lg"
                          title="Delete field"
                        >
                          <Trash2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Field details - More compact on mobile */}
                    <div className="mt-1.5 sm:mt-2 pl-3 sm:pl-5 hidden sm:block">
                      {field.placeholder && (
                        <p className="text-xs sm:text-sm text-gray-500 italic truncate">
                          "{field.placeholder}"
                        </p>
                      )}
                      {field.options && field.options.length > 0 && (
                        <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 sm:mt-1">
                          <span className="text-[10px] sm:text-xs text-gray-500">Options:</span>
                          <div className="flex flex-wrap gap-1">
                            {field.options.slice(0, 2).map((opt, idx) => (
                              <span key={idx} className="text-[10px] sm:text-xs bg-gray-100 text-gray-700 px-1.5 sm:px-2 py-0.5 rounded-md">
                                {opt.length > 12 ? `${opt.substring(0, 12)}...` : opt}
                              </span>
                            ))}
                            {field.options.length > 2 && (
                              <span className="text-[10px] sm:text-xs text-gray-500">
                                +{field.options.length - 2}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Selection Checkmark - Top Right Corner - Smaller on mobile */}
                    {selectedField?.id === field.id && (
                      <div className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 p-1.5 sm:p-2 bg-blue-900 text-white rounded-full shadow-xl border-2 sm:border-4 border-white animate-pulse">
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Enhanced Field Settings Panel - Hidden on Mobile */}
        <div className="hidden lg:block flex-shrink-0 w-80">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 sticky top-8">
            <div className="p-5 border-b-2 border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white border-2 border-blue-900 rounded-xl shadow-sm">
                  <Settings className="w-5 h-5 text-blue-900" />
                </div>
                <h3 className="text-lg font-bold text-blue-900">Field Settings</h3>
              </div>
            </div>

            <div className="p-5 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
              {selectedField ? (
                <div className="space-y-6">
                  {/* Field Type Badge */}
                  <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2 text-sm">
                      <div className={`px-2 py-1 rounded-md text-xs font-medium ${
                        selectedField.type === 'header' ? 'bg-purple-100 text-purple-700' :
                        selectedField.type === 'text' ? 'bg-blue-100 text-blue-700' :
                        selectedField.type === 'select' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {selectedField.type}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-gray-800 block mb-2">
                        Field Label
                      </label>
                      <input
                        value={selectedField.label}
                        onChange={(e) => updateField({ ...selectedField, label: e.target.value })}
                        placeholder="Enter field label"
                        className="w-full px-3 py-2 bg-white text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                    </div>

                    {/* Icon Selection for Header Fields */}
                    {selectedField.type === 'header' && (
                      <div>
                        <label className="text-sm font-semibold text-gray-800 block mb-2">
                          Section Icon
                        </label>
                        <div className="grid grid-cols-5 gap-1.5 p-3 bg-gray-50 rounded-lg border border-gray-200 max-h-32 overflow-y-auto">
                          {Object.entries(IconLibrary).map(([iconName, IconComponent]) => (
                            <button
                              key={iconName}
                              onClick={() => updateField({ ...selectedField, icon: iconName })}
                              className={`p-2 rounded-lg border transition-all hover:scale-110 ${
                                selectedField.icon === iconName
                                  ? 'border-blue-500 bg-blue-100 text-blue-700 shadow-sm'
                                  : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50'
                              }`}
                              title={iconName}
                            >
                              <IconComponent className="w-4 h-4 mx-auto" />
                            </button>
                          ))}
                        </div>
                        {selectedField.icon && (
                          <p className="text-xs text-blue-600 mt-1 font-medium">
                            ✓ {selectedField.icon} selected
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-semibold text-gray-800 block mb-2">
                        Placeholder Text
                      </label>
                      <input
                        value={selectedField.placeholder || ''}
                        onChange={(e) => updateField({ ...selectedField, placeholder: e.target.value })}
                        placeholder="Hint text shown in field"
                        className="w-full px-3 py-2 bg-white text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-800 block mb-2">
                        Help Text
                      </label>
                      <textarea
                        value={selectedField.helpText || ''}
                        onChange={(e) => updateField({ ...selectedField, helpText: e.target.value })}
                        placeholder="Additional guidance for users..."
                        rows={3}
                        className="w-full px-3 py-2 bg-white text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      />
                    </div>

                    {/* Required Toggle */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-semibold text-gray-800">Required Field</div>
                        <div className="text-xs text-gray-600">Users must fill this field</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedField.required}
                          onChange={(e) => updateField({ ...selectedField, required: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    {/* Options Management */}
                    {['select', 'multiselect', 'radio', 'checkbox'].includes(selectedField.type) && (
                      <div className="space-y-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-gray-800">Choice Options</div>
                            <div className="text-xs text-gray-600">Available selections for users</div>
                          </div>
                          <button
                            onClick={() => addOption(selectedField.id)}
                            className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Add Option
                          </button>
                        </div>

                        {selectedField.options && selectedField.options.length > 0 ? (
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {selectedField.options.map((option, index) => (
                              <div key={index} className="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg">
                                <span className="text-xs text-gray-500 font-medium min-w-[20px]">
                                  {index + 1}.
                                </span>
                                <input
                                  value={option}
                                  onChange={(e) => updateOption(selectedField.id, index, e.target.value)}
                                  placeholder={`Option ${index + 1}`}
                                  className="flex-1 text-sm bg-white text-black border-0 focus:ring-0 p-0"
                                />
                                <button
                                  onClick={() => removeOption(selectedField.id, index)}
                                  className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-6 text-gray-500">
                            <div className="text-sm">No options configured</div>
                            <button
                              onClick={() => addOption(selectedField.id)}
                              className="text-xs text-blue-600 hover:text-blue-800 mt-1"
                            >
                              Add your first option
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 px-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-white border-2 border-blue-900 rounded-full mb-4">
                    <Settings className="w-8 h-8 text-blue-900" />
                  </div>
                  <p className="font-semibold text-gray-700 mb-1">No Field Selected</p>
                  <p className="text-sm text-gray-500 mb-4">
                    Click on a field in the form canvas to edit its properties and settings.
                  </p>
                  <div className="flex items-center justify-center gap-2 text-xs text-blue-600">
                    <span>👆</span>
                    <span>Tap any field to configure</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-Only FAB Buttons */}
      <div className="lg:hidden fixed bottom-6 right-4 flex flex-col gap-3 z-[9999]">
        {/* Add Field Button */}
        <button
          onClick={() => !isEventCompleted && setShowFieldLibrary(true)}
          disabled={isEventCompleted}
          className={`w-14 h-14 text-white rounded-full shadow-2xl flex items-center justify-center transition-all ${
            isEventCompleted 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 hover:scale-110 active:scale-95'
          }`}
        >
          <Plus className="w-6 h-6" />
        </button>
        
        {/* Settings Button - Only show if field is selected */}
        {selectedField && (
          <button
            onClick={() => setShowSettingsPanel(true)}
            className="w-14 h-14 bg-blue-900 hover:bg-blue-800 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          >
            <Settings className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Mobile Field Library Modal */}
      {showFieldLibrary && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div className="w-full bg-white rounded-t-3xl shadow-2xl max-h-[80vh] overflow-hidden flex flex-col animate-slide-up">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-900" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Add Field</h3>
              </div>
              <button
                onClick={() => setShowFieldLibrary(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl text-gray-500">×</span>
              </button>
            </div>
            
            {/* Field Types Grid */}
            <div className="p-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-3 gap-3">
                {fieldTypes.map((fieldType) => (
                  <button
                    key={fieldType.type}
                    onClick={() => {
                      addField(fieldType.type as FormFieldType);
                      setShowFieldLibrary(false);
                    }}
                    className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-gray-50 to-blue-50 hover:from-blue-50 hover:to-indigo-100 border-2 border-gray-200 hover:border-blue-400 rounded-2xl transition-all active:scale-95 shadow-sm"
                  >
                    <div className="text-blue-900">
                      {fieldType.icon}
                    </div>
                    <span className="text-xs font-semibold text-gray-800 text-center leading-tight">
                      {fieldType.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Settings Panel Modal */}
      {showSettingsPanel && selectedField && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div className="w-full bg-white rounded-t-3xl shadow-2xl max-h-[85vh] overflow-hidden flex flex-col animate-slide-up">
            {/* Header */}
            <div className="p-4 border-b-2 border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-white border-2 border-blue-900 rounded-lg">
                  <Settings className="w-5 h-5 text-blue-900" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-900">Field Settings</h3>
                  <p className="text-xs text-gray-600">{selectedField.label}</p>
                </div>
              </div>
              <button
                onClick={() => setShowSettingsPanel(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl text-gray-500">×</span>
              </button>
            </div>
            
            {/* Settings Content */}
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {/* Field Type Badge */}
              <div className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold uppercase ${
                selectedField.type === 'header' ? 'bg-purple-100 text-purple-700' :
                selectedField.type === 'text' ? 'bg-blue-100 text-blue-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {selectedField.type}
              </div>

              {/* Field Label */}
              <div>
                <label className="text-sm font-semibold text-gray-800 block mb-2">
                  Field Label
                </label>
                <input
                  value={selectedField.label}
                  onChange={(e) => updateField({ ...selectedField, label: e.target.value })}
                  placeholder="Enter field label"
                  className="w-full px-4 py-3 bg-white text-black border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-base"
                />
              </div>

              {/* Placeholder Text */}
              <div>
                <label className="text-sm font-semibold text-gray-800 block mb-2">
                  Placeholder
                </label>
                <input
                  value={selectedField.placeholder || ''}
                  onChange={(e) => updateField({ ...selectedField, placeholder: e.target.value })}
                  placeholder="Hint text..."
                  className="w-full px-4 py-3 bg-white text-black border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-base"
                />
              </div>

              {/* Help Text */}
              <div>
                <label className="text-sm font-semibold text-gray-800 block mb-2">
                  Help Text
                </label>
                <textarea
                  value={selectedField.helpText || ''}
                  onChange={(e) => updateField({ ...selectedField, helpText: e.target.value })}
                  placeholder="Additional guidance..."
                  rows={3}
                  className="w-full px-4 py-3 bg-white text-black border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none text-base"
                />
              </div>

              {/* Required Toggle */}
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border-2 border-blue-100">
                <div>
                  <div className="font-semibold text-gray-800">Required Field</div>
                  <div className="text-xs text-gray-600">Must be filled</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedField.required}
                    onChange={(e) => updateField({ ...selectedField, required: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-8 bg-gray-200 rounded-full peer peer-checked:after:translate-x-6 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Options for select/radio/checkbox */}
              {['select', 'multiselect', 'radio', 'checkbox'].includes(selectedField.type) && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-800">Options</label>
                    <button
                      onClick={() => addOption(selectedField.id)}
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {selectedField.options?.map((option, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                        <span className="text-xs text-gray-500 font-bold min-w-[24px]">
                          {index + 1}.
                        </span>
                        <input
                          value={option}
                          onChange={(e) => updateOption(selectedField.id, index, e.target.value)}
                          className="flex-1 text-sm bg-transparent border-0 focus:ring-0 p-0 text-black"
                        />
                        <button
                          onClick={() => removeOption(selectedField.id, index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Footer with Done Button */}
            <div className="p-4 border-t-2 border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowSettingsPanel(false)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteDialog && (
         <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
           <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 text-center">
             <h3 className="text-lg font-medium text-gray-900">Delete Field</h3>
             <p className="mt-2 text-sm text-gray-500">Are you sure you want to delete this field? This action cannot be undone.</p>
             <div className="mt-6 flex justify-center gap-3">
               <button onClick={() => setShowDeleteDialog(false)} className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
               <button onClick={confirmDeleteField} className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700">Delete</button>
             </div>
           </div>
         </div>
      )}
    </div>
  );
};
