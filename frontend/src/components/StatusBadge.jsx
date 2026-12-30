import React from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Minus,
  ArrowDown,
  ShieldCheck,
  User,
} from 'lucide-react';

export function TaskStatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="badge badge-success">
        <CheckCircle2 size={12} aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  if (status === 'In-progress') {
    return (
      <span className="badge badge-warning">
        <Clock size={12} aria-hidden="true" />
        <span>In Progress</span>
      </span>
    );
  }
  return (
    <span className="badge badge-neutral">
      <Circle size={12} aria-hidden="true" />
      <span>To Do</span>
    </span>
  );
}

export function ProjectStatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="badge badge-neutral">
        <CheckCircle2 size={12} aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  return (
    <span className="badge badge-success">
      <Circle size={8} fill="currentColor" aria-hidden="true" />
      <span>Active</span>
    </span>
  );
}

export function PriorityBadge({ priority }) {
  if (priority === 'High') {
    return (
      <span className="badge badge-danger">
        <AlertCircle size={12} aria-hidden="true" />
        <span>High</span>
      </span>
    );
  }
  if (priority === 'Medium') {
    return (
      <span className="badge badge-warning">
        <Minus size={12} aria-hidden="true" />
        <span>Medium</span>
      </span>
    );
  }
  return (
    <span className="badge badge-info">
      <ArrowDown size={12} aria-hidden="true" />
      <span>Low</span>
    </span>
  );
}

export function RoleBadge({ role }) {
  if (role === 'admin') {
    return (
      <span className="badge badge-primary">
        <ShieldCheck size={12} aria-hidden="true" />
        <span>Admin</span>
      </span>
    );
  }
  return (
    <span className="badge badge-neutral">
      <User size={12} aria-hidden="true" />
      <span>Member</span>
    </span>
  );
}
