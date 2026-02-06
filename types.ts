
export enum TicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  PENDING_ASSIGNMENT = 'PENDING_ASSIGNMENT',
  ESCALATED = 'ESCALATED',
  RESOLVED = 'RESOLVED',
  OVERDUE = 'OVERDUE'
}

export enum TicketPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum TicketSource {
  AI_PREDICTIVE = 'AI_PREDICTIVE',
  CUSTOMER_PORTAL = 'CUSTOMER_PORTAL',
  CHATBOT = 'CHATBOT',
  MANUAL_ADMIN = 'MANUAL_ADMIN'
}

export interface Ticket {
  id: string;
  customerId: string;
  customerName: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  source: TicketSource;
  assignedTechId?: string;
  assignedTechName?: string;
  createdAt: string;
  slaDeadline: string;
  location: string;
  description: string;
}

export interface Technician {
  id: string;
  name: string;
  status: 'AVAILABLE' | 'ON_JOB' | 'OFFLINE';
  skills: string[];
  activeTickets: number;
  rating: number;
  region: string;
  complianceScore: number;
  lastActive: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  systemModel: string;
  installDate: string;
  location: string;
  totalGeneration: number; // kWh
  efficiency: number; // Percentage
  activeTickets: number;
}

export interface AIAlert {
  id: string;
  targetId: string; // Customer or Device ID
  targetName: string;
  type: 'FAILURE_PREDICTION' | 'EFFICIENCY_DROP' | 'GRID_ANOMALY';
  confidence: number;
  timeframe: string;
  description: string;
  severity: 'WARNING' | 'CRITICAL';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userRole: string;
  action: string;
  module: string;
  details: string;
}
