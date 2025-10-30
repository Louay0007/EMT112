export interface Room {
  id: string;
  name: string;
  gender: 'male' | 'female';
  capacity: number;
  currentOccupancy: number;
  assignments: Assignment[];
}

export interface Assignment {
  id: string;
  user: Participant;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  gender: 'male' | 'female';
  branch: string;
  photo?: string;
  preferences?: {
    roomType?: string;
    specialNeeds?: string;
    roommatePreferences?: string;
  };
}
