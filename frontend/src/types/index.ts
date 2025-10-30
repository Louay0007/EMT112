export interface Congress {
    id: string;
    title: string;
    date: string;
    logo?: string;
  }
  
  export interface Workshop {
    id: string;
    title: string;
    description: string;
    startAt: string;
    endAt: string;
    capacity: number;
    enrollmentsCount: number;
    status: 'Open' | 'Closed';
    location: string;
    tags: string[];
    speakers: string[];
    facilitators: string[];
  }
  
  export interface Enrollment {
    id: string;
    userId: string;
    user: {
      name: string;
      email: string;
      branch: string;
    };
    status: 'Enrolled' | 'Waitlisted';
    enrolledAt: string;
  }
  
  export interface Room {
    id: string;
    name: string;
    gender: 'Male' | 'Female';
    capacity: number;
    currentOccupancy: number;
    assignments: RoomAssignment[];
  }
  
  export interface RoomAssignment {
    id: string;
    user: {
      id: string;
      name: string;
      email: string;
      branch: string;
      gender: 'Male' | 'Female';
    };
  }
  
  export interface Participant {
    id: string;
    name: string;
    email: string;
    branch: string;
    gender: 'Male' | 'Female';
  }
  
  export interface FormField {
    id: string;
    type: 'text' | 'longtext' | 'email' | 'phone' | 'number' | 'date' | 'select' | 'multiselect' | 'radio' | 'checkbox' | 'file' | 'header' | 'consent' | 'hidden' | 'branch' | 'gender';
    label: string;
    placeholder?: string;
    required: boolean;
    helpText?: string;
    validation?: string;
    options?: string[];
    conditionalLogic?: {
      field: string;
      operator: string;
      value: string;
    };
  }
  
  export interface FormSchema {
    id: string;
    fields: FormField[];
    theme: {
      primaryColor: string;
      logo?: string;
      banner?: string;
    };
  }
  
  export interface Submission {
    id: string;
    user: {
      name: string;
      email: string;
      branch: string;
    };
    answers: Record<string, any>;
    status: 'Pending' | 'Approved' | 'Rejected';
    submittedAt: string;
  }