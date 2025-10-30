import { Workshop, Room, Participant, Submission, Congress } from '../types/index';

export const mockCongress: Congress = {
  id: '1',
  title: 'Tech Innovation Summit 2025',
  date: 'March 15-17, 2025',
  logo: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=60'
};

export const mockWorkshops: Workshop[] = [
  {
    id: '1',
    title: 'AI & Machine Learning Workshop',
    description: 'Deep dive into modern AI technologies and machine learning algorithms.',
    startAt: '2025-03-15T09:00:00Z',
    endAt: '2025-03-15T12:00:00Z',
    capacity: 30,
    enrollmentsCount: 28,
    status: 'Open',
    location: 'Room A-101',
    tags: ['AI', 'Machine Learning', 'Technical'],
    speakers: ['Dr. Sarah Chen', 'Prof. Michael Rodriguez'],
    facilitators: ['John Doe']
  },
  {
    id: '2',
    title: 'Blockchain Development Fundamentals',
    description: 'Learn the basics of blockchain technology and smart contract development.',
    startAt: '2025-03-15T14:00:00Z',
    endAt: '2025-03-15T17:00:00Z',
    capacity: 25,
    enrollmentsCount: 25,
    status: 'Closed',
    location: 'Room B-205',
    tags: ['Blockchain', 'Web3', 'Development'],
    speakers: ['Alex Thompson'],
    facilitators: ['Jane Smith']
  },
  {
    id: '3',
    title: 'UX Design for Mobile Applications',
    description: 'Best practices for designing intuitive mobile user experiences.',
    startAt: '2025-03-16T10:00:00Z',
    endAt: '2025-03-16T13:00:00Z',
    capacity: 20,
    enrollmentsCount: 15,
    status: 'Open',
    location: 'Design Lab',
    tags: ['UX', 'Mobile', 'Design'],
    speakers: ['Emma Wilson'],
    facilitators: ['Tom Johnson']
  }
];

export const mockRooms: Room[] = [
  {
    id: '1',
    name: 'M1',
    gender: 'Male',
    capacity: 4,
    currentOccupancy: 3,
    assignments: [
      { id: '1', user: { id: '1', name: 'John Doe', email: 'john@example.com', branch: 'Computer Science', gender: 'Male' } },
      { id: '2', user: { id: '2', name: 'Mike Smith', email: 'mike@example.com', branch: 'Engineering', gender: 'Male' } },
      { id: '3', user: { id: '3', name: 'David Wilson', email: 'david@example.com', branch: 'Computer Science', gender: 'Male' } }
    ]
  },
  {
    id: '2',
    name: 'M2',
    gender: 'Male',
    capacity: 4,
    currentOccupancy: 4,
    assignments: [
      { id: '4', user: { id: '4', name: 'Alex Brown', email: 'alex@example.com', branch: 'Mathematics', gender: 'Male' } },
      { id: '5', user: { id: '5', name: 'Chris Taylor', email: 'chris@example.com', branch: 'Physics', gender: 'Male' } },
      { id: '6', user: { id: '6', name: 'Ryan Davis', email: 'ryan@example.com', branch: 'Engineering', gender: 'Male' } },
      { id: '7', user: { id: '7', name: 'Kevin Lee', email: 'kevin@example.com', branch: 'Computer Science', gender: 'Male' } }
    ]
  },
  {
    id: '3',
    name: 'F1',
    gender: 'Female',
    capacity: 4,
    currentOccupancy: 2,
    assignments: [
      { id: '8', user: { id: '8', name: 'Sarah Johnson', email: 'sarah@example.com', branch: 'Computer Science', gender: 'Female' } },
      { id: '9', user: { id: '9', name: 'Emily Davis', email: 'emily@example.com', branch: 'Engineering', gender: 'Female' } }
    ]
  }
];

export const mockParticipants: Participant[] = [
  { id: '10', name: 'Lisa Anderson', email: 'lisa@example.com', branch: 'Mathematics', gender: 'Female' },
  { id: '11', name: 'Jessica White', email: 'jessica@example.com', branch: 'Physics', gender: 'Female' },
  { id: '12', name: 'Mark Thompson', email: 'mark@example.com', branch: 'Computer Science', gender: 'Male' },
  { id: '13', name: 'Robert Wilson', email: 'robert@example.com', branch: 'Engineering', gender: 'Male' }
];

export const mockSubmissions: Submission[] = [
  {
    id: '1',
    user: { name: 'John Doe', email: 'john@example.com', branch: 'Computer Science' },
    answers: { 
      name: 'John Doe', 
      email: 'john@example.com', 
      branch: 'Computer Science', 
      gender: 'Male',
      dietary: 'Vegetarian',
      phone: '+1-555-0123',
      emergencyContact: 'Jane Doe - +1-555-0124'
    },
    status: 'Approved',
    submittedAt: '2025-01-15T10:30:00Z'
  },
  {
    id: '2',
    user: { name: 'Sarah Johnson', email: 'sarah@example.com', branch: 'Engineering' },
    answers: { 
      name: 'Sarah Johnson', 
      email: 'sarah@example.com', 
      branch: 'Engineering', 
      gender: 'Female',
      dietary: 'Vegan',
      phone: '+1-555-0125',
      emergencyContact: 'Mike Johnson - +1-555-0126'
    },
    status: 'Pending',
    submittedAt: '2025-01-16T14:20:00Z'
  },
  {
    id: '3',
    user: { name: 'Mike Wilson', email: 'mike@example.com', branch: 'Mathematics' },
    answers: { 
      name: 'Mike Wilson', 
      email: 'mike@example.com', 
      branch: 'Mathematics', 
      gender: 'Male',
      dietary: 'None',
      phone: '+1-555-0127',
      emergencyContact: 'Lisa Wilson - +1-555-0128'
    },
    status: 'Rejected',
    submittedAt: '2025-01-17T09:15:00Z'
  }
];