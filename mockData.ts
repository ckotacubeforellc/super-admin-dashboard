
/**
 * PURPOSE: Central data repository for the frontend simulation.
 * RESPONSIBILITY: Provides consistent, diverse, and realistic mocked state.
 * UPDATED: Expanded technician pool to 12 units for realistic Command Center dispatch.
 */
import { Ticket, TicketStatus, TicketPriority, TicketSource, Technician, Customer, AIAlert, AuditLog } from './types';

export const MOCK_TICKETS: Ticket[] = [
  { id: 'T-1001', customerId: 'C-501', customerName: 'Astra Dynamics', subject: 'Inverter #4 Ground Fault', status: TicketStatus.ESCALATED, priority: TicketPriority.CRITICAL, source: TicketSource.AI_PREDICTIVE, assignedTechId: 'TECH-001', assignedTechName: 'Sarah Jenkins', createdAt: '2023-10-24T08:00:00Z', slaDeadline: '2023-10-24T12:00:00Z', location: 'Region Alpha-7', description: 'Autonomous scan detected a pattern of intermittent grounding consistent with thermal degradation of insulation.' },
  { id: 'T-1002', customerId: 'C-502', customerName: 'Horizon Living', subject: 'Panel Efficiency Drop', status: TicketStatus.PENDING_ASSIGNMENT, priority: TicketPriority.MEDIUM, source: TicketSource.CUSTOMER_PORTAL, createdAt: '2023-10-24T10:15:00Z', slaDeadline: '2023-10-25T10:15:00Z', location: 'Sector Beta-3', description: 'Owner reported a 20% drop in energy output over the last 48 hours compared to baseline weather data.' },
  { id: 'T-1003', customerId: 'C-503', customerName: 'Zenith Retail', subject: 'Grid Synchronization Failure', status: TicketStatus.OPEN, priority: TicketPriority.HIGH, source: TicketSource.CHATBOT, createdAt: '2023-10-24T11:00:00Z', slaDeadline: '2023-10-24T17:00:00Z', location: 'Commercial Zone 1', description: 'Phase mismatch detected at main distribution hub. System bypassed to emergency load.' },
  { id: 'T-1004', customerId: 'C-504', customerName: 'Prime Logistics', subject: 'Battery Storage Leak', status: TicketStatus.IN_PROGRESS, priority: TicketPriority.CRITICAL, source: TicketSource.MANUAL_ADMIN, assignedTechId: 'TECH-002', assignedTechName: 'Marcus Thorne', createdAt: '2023-10-24T06:30:00Z', slaDeadline: '2023-10-24T10:30:00Z', location: 'Hub North', description: 'Electrolyte sensor triggered in Rack B. Immediate containment required.' },
  { id: 'T-1005', customerId: 'C-505', customerName: 'Eco-Ville District', subject: 'Inverter Overheating', status: TicketStatus.OPEN, priority: TicketPriority.MEDIUM, source: TicketSource.AI_PREDICTIVE, createdAt: '2023-10-24T13:45:00Z', slaDeadline: '2023-10-25T13:45:00Z', location: 'Residential Block C', description: 'Fan RPM dropping below threshold. Predicted thermal shutdown in 4 hours.' },
  { id: 'T-1006', customerId: 'C-501', customerName: 'Astra Dynamics', subject: 'Firmware Update Failure', status: TicketStatus.RESOLVED, priority: TicketPriority.LOW, source: TicketSource.MANUAL_ADMIN, createdAt: '2023-10-23T09:00:00Z', slaDeadline: '2023-10-24T09:00:00Z', location: 'Region Alpha-7', description: 'v4.2.1 deployment failed on node 7. Rolled back to stable v4.2.0.' },
  { id: 'T-1007', customerId: 'C-507', customerName: 'Solaris Farm', subject: 'Storm Damage Assessment', status: TicketStatus.OPEN, priority: TicketPriority.HIGH, source: TicketSource.CUSTOMER_PORTAL, createdAt: '2023-10-24T14:20:00Z', slaDeadline: '2023-10-25T02:20:00Z', location: 'Valley Sector', description: 'Multiple hail impacts reported on tracker arrays.' },
  { id: 'T-1008', customerId: 'C-508', customerName: 'City Hospital', subject: 'Uninterruptible Power Link', status: TicketStatus.ESCALATED, priority: TicketPriority.CRITICAL, source: TicketSource.MANUAL_ADMIN, createdAt: '2023-10-24T15:00:00Z', slaDeadline: '2023-10-24T16:00:00Z', location: 'Medical Plaza', description: 'Switchgear failure preventing solar-to-battery transition during grid dip.' },
  { id: 'T-1009', customerId: 'C-509', customerName: 'GreenData Hub', subject: 'Panel Shading Analysis', status: TicketStatus.IN_PROGRESS, priority: TicketPriority.LOW, source: TicketSource.AI_PREDICTIVE, createdAt: '2023-10-24T08:30:00Z', slaDeadline: '2023-10-26T08:30:00Z', location: 'Server Row A', description: 'Vegetation growth detected on satellite imagery affecting row 12.' },
  { id: 'T-1010', customerId: 'C-510', customerName: 'Metro Transit', subject: 'Depot Charging Node', status: TicketStatus.OVERDUE, priority: TicketPriority.HIGH, source: TicketSource.CHATBOT, createdAt: '2023-10-23T12:00:00Z', slaDeadline: '2023-10-24T00:00:00Z', location: 'Central Terminal', description: 'EV Bus fast charger reporting communication timeout with solar canopy.' }
];

export const MOCK_TECHNICIANS: Technician[] = [
  { id: 'TECH-001', name: 'Sarah Jenkins', status: 'ON_JOB', skills: ['High Voltage', 'Inverter Repair', 'Diagnostics'], activeTickets: 2, rating: 4.9, region: 'North Sector', complianceScore: 98, lastActive: 'Now' },
  { id: 'TECH-002', name: 'Marcus Thorne', status: 'AVAILABLE', skills: ['Battery Storage', 'Mechanical', 'Installation'], activeTickets: 0, rating: 4.7, region: 'South Sector', complianceScore: 94, lastActive: '15m ago' },
  { id: 'TECH-003', name: 'Elena Rodriguez', status: 'ON_JOB', skills: ['Software Integration', 'Network Systems'], activeTickets: 1, rating: 4.8, region: 'East Sector', complianceScore: 100, lastActive: '5m ago' },
  { id: 'TECH-004', name: 'David Chen', status: 'OFFLINE', skills: ['Site Surveying', 'Civil Engineering'], activeTickets: 0, rating: 4.5, region: 'West Sector', complianceScore: 92, lastActive: '2h ago' },
  { id: 'TECH-005', name: 'Sam Taylor', status: 'AVAILABLE', skills: ['PV Maintenance', 'Safety Audit'], activeTickets: 0, rating: 4.9, region: 'Central Hub', complianceScore: 99, lastActive: 'Now' },
  { id: 'TECH-006', name: 'Julian Vane', status: 'AVAILABLE', skills: ['Thermal Optics', 'Grid Sync'], activeTickets: 0, rating: 4.6, region: 'North Sector', complianceScore: 95, lastActive: '10m ago' },
  { id: 'TECH-007', name: 'Ava Sterling', status: 'AVAILABLE', skills: ['Network Security', 'AI Firmware'], activeTickets: 0, rating: 5.0, region: 'East Sector', complianceScore: 100, lastActive: 'Now' },
  { id: 'TECH-008', name: 'Leo Kastner', status: 'ON_JOB', skills: ['Mechanical Stuctures', 'Storm Repair'], activeTickets: 3, rating: 4.2, region: 'Valley Sector', complianceScore: 88, lastActive: '30m ago' },
  { id: 'TECH-009', name: 'Nadia Kostic', status: 'AVAILABLE', skills: ['Chemical Containment', 'Lithium-Ion'], activeTickets: 0, rating: 4.8, region: 'Hub North', complianceScore: 97, lastActive: '5m ago' },
  { id: 'TECH-010', name: 'Ray Hudson', status: 'AVAILABLE', skills: ['Residential PV', 'Customer Relations'], activeTickets: 0, rating: 4.4, region: 'Sector Beta-3', complianceScore: 93, lastActive: '1h ago' },
  { id: 'TECH-011', name: 'Sofia Mendez', status: 'OFFLINE', skills: ['Advanced Inverters', 'Fiber Optics'], activeTickets: 0, rating: 4.9, region: 'Commercial Zone 1', complianceScore: 99, lastActive: '4h ago' },
  { id: 'TECH-012', name: 'Kenji Sato', status: 'AVAILABLE', skills: ['Drone Diagnostics', 'Solar Tracking'], activeTickets: 0, rating: 4.7, region: 'Region Alpha-7', complianceScore: 96, lastActive: '2m ago' }
];

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'C-501', name: 'Astra Dynamics', email: 'ops@astradynamics.com', systemModel: 'SunCube Enterprise v4', installDate: '2021-05-12', location: 'Texas, USA', totalGeneration: 125400, efficiency: 94.2, activeTickets: 1 },
  { id: 'C-502', name: 'Horizon Living', email: 'management@horizon.com', systemModel: 'SunCube Residential Pro', installDate: '2022-01-20', location: 'Arizona, USA', totalGeneration: 45000, efficiency: 91.5, activeTickets: 1 },
  { id: 'C-503', name: 'Zenith Retail', email: 'facilities@zenith.com', systemModel: 'SunCube Commercial Plus', installDate: '2020-11-15', location: 'California, USA', totalGeneration: 89000, efficiency: 88.7, activeTickets: 1 }
];

export const MOCK_ALERTS: AIAlert[] = [
  { id: 'A-001', targetId: 'C-501', targetName: 'Astra Dynamics', type: 'FAILURE_PREDICTION', confidence: 0.92, timeframe: 'Next 72 Hours', description: 'Predicted breakdown of backup storage unit due to cooling fan RPM inconsistency.', severity: 'CRITICAL' },
  { id: 'A-002', targetId: 'C-505', targetName: 'Eco-Ville District', type: 'EFFICIENCY_DROP', confidence: 0.78, timeframe: 'Ongoing', description: 'Gradual decline in throughput across Block C; likely debris accumulation or partial shading.', severity: 'WARNING' },
  { id: 'A-003', targetId: 'C-503', targetName: 'Zenith Retail', type: 'GRID_ANOMALY', confidence: 0.85, timeframe: 'Next 12 Hours', description: 'Predicted grid disconnect due to incoming voltage spikes from substation Alpha.', severity: 'CRITICAL' }
];

export const MOCK_LOGS: AuditLog[] = [
  { id: 'L-9901', timestamp: '2023-10-24 11:20:45', userId: 'ADMIN_01', userRole: 'SUPER_ADMIN', action: 'TECH_OVERRIDE', module: 'TICKET_COMMAND', details: 'Manually reassigned Ticket T-1001 from AI recommended Tech to Sarah Jenkins.' },
  { id: 'L-9902', timestamp: '2023-10-24 13:00:10', userId: 'ADMIN_01', userRole: 'SUPER_ADMIN', action: 'EMERGENCY_HALT', module: 'GLOBAL_CONTROL', details: 'Initiated Emergency Halt on Region Gamma-4 due to severe weather event.' }
];
