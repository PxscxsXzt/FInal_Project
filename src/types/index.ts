export interface Vaccine {
  id: string;
  name: string;
  category: string;
  target_group: string;
  temp_min: number;
  temp_max: number;
  ideal_temp: string;
  unit: string;
  status: 'critical' | 'normal' | 'low';
}

export interface Lot {
  id: string;
  vaccine_id: string;
  lot_number: string;
  mfg_date: string;
  exp_date: string;
  qty_initial: number;
  qty_remaining: number;
  unit: string;
  dept_id: string;
  storage_location: string;
  status: 'good' | 'expiring' | 'low' | 'out_of_stock' | 'expired';
}

export interface User {
  id: string;
  name: string;
  role: string;
  dept_id: string;
  dept_name: string;
  email: string;
  pin: string;
  avatar: string;
}

export interface Department {
  id: string;
  name: string;
  fridge_count: number;
  alert_level: string;
}

export interface Fridge {
  id: string;
  dept_id: string;
  model: string;
  temp_min_set: number;
  temp_max_set: number;
  sensor_id: string;
  current_temp: number;
  door_status: 'closed' | 'open';
  last_updated: string;
  online: boolean;
}

export interface TempLog {
  id: string;
  fridge_id: string;
  temp: number;
  door_status: 'closed' | 'open';
  logged_at: string;
  alert_flag: boolean;
}

export interface Incident {
  id: string;
  fridge_id: string;
  dept_id: string;
  type: string;
  description: string;
  occurred_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
  resolution_note: string | null;
  status: 'pending' | 'resolved';
}

export interface Requisition {
  id: string;
  lot_id: string;
  vaccine_id: string;
  lot_number: string;
  from_dept: string;
  to_dept: string;
  qty_requested: number;
  qty_approved: number | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISPENSED';
  requested_by: string;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
  reason?: string;
  urgency?: 'normal' | 'urgent';
}

export interface AuditLog {
  id: string;
  time: string;
  user: string;
  action: string;
  details?: string;
}

export interface MonthlyStat {
  month: string;
  received: number;
  dispensed: number;
  wasted: number;
}
