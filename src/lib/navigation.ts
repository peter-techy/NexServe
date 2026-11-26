import type { AppRole } from "@/lib/types";

export type NavIcon =
  | "dashboard"
  | "clients"
  | "followups"
  | "attendance"
  | "profile"
  | "employees"
  | "activity"
  | "reports"
  | "users"
  | "settings"
  | "inquiries"
  | "audit"
  | "recruitment"
  | "payments";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIcon;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

const salesItems: NavItem[] = [
  { label: "Dashboard", href: "/sales/dashboard", icon: "dashboard" },
  { label: "Clients", href: "/sales/clients", icon: "clients" },
  { label: "Follow-ups", href: "/sales/follow-ups", icon: "followups" },
  { label: "Payments", href: "/sales/payments", icon: "payments" },
  { label: "Transaction History", href: "/finance/transactions", icon: "audit" },
  { label: "Attendance / Work Sessions", href: "/sales/attendance", icon: "attendance" },
];

const hrItems: NavItem[] = [
  { label: "Dashboard", href: "/hr/dashboard", icon: "dashboard" },
  { label: "Job Applications", href: "/hr/applications", icon: "recruitment" },
  { label: "Clients", href: "/hr/clients", icon: "clients" },
  { label: "Transaction History", href: "/finance/transactions", icon: "audit" },
  { label: "Deals Handover", href: "/hr/deals", icon: "activity" },
  { label: "Employees", href: "/hr/employees", icon: "employees" },
  { label: "Employee Activity", href: "/hr/activity", icon: "activity" },
  { label: "Reports & Excel Export", href: "/hr/reports", icon: "reports" },
  { label: "Attendance Records", href: "/hr/attendance", icon: "attendance" },
];

const financeItems: NavItem[] = [
  { label: "Dashboard", href: "/finance/dashboard", icon: "dashboard" },
  { label: "Transaction History", href: "/finance/transactions", icon: "payments" },
  { label: "Clients", href: "/finance/clients", icon: "clients" },
];

export function navFor(role: AppRole): NavGroup[] {
  if (role === "sales") {
    return [{ items: [...salesItems, { label: "My Profile", href: "/profile", icon: "profile" }] }];
  }
  if (role === "hr") {
    return [{ items: hrItems }, { label: "Account", items: [{ label: "My Profile", href: "/profile", icon: "profile" }] }];
  }
  if (role === "finance") {
    return [{ items: financeItems }, { label: "Account", items: [{ label: "My Profile", href: "/profile", icon: "profile" }] }];
  }
  return [
    { items: [{ label: "Dashboard", href: "/admin/dashboard", icon: "dashboard" }] },
    {
      label: "Sales",
      items: [
        { label: "Sales Dashboard", href: "/sales/dashboard", icon: "dashboard" },
        { label: "Clients", href: "/sales/clients", icon: "clients" },
        { label: "Follow-ups", href: "/sales/follow-ups", icon: "followups" },
        { label: "Payments", href: "/sales/payments", icon: "payments" },
        { label: "Transaction History", href: "/finance/transactions", icon: "audit" },
        { label: "Work Sessions", href: "/sales/attendance", icon: "attendance" },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: "Finance Dashboard", href: "/finance/dashboard", icon: "dashboard" },
        { label: "Transaction History", href: "/finance/transactions", icon: "payments" },
        { label: "Clients", href: "/finance/clients", icon: "clients" },
      ],
    },
    {
      label: "HR",
      items: [
        { label: "HR Dashboard", href: "/hr/dashboard", icon: "dashboard" },
        { label: "Job Applications", href: "/hr/applications", icon: "recruitment" },
        { label: "Clients", href: "/hr/clients", icon: "clients" },
        { label: "Deals Handover", href: "/hr/deals", icon: "activity" },
        { label: "Employee Activity", href: "/hr/activity", icon: "activity" },
        { label: "Attendance Records", href: "/hr/attendance", icon: "attendance" },
      ],
    },
    {
      label: "Administration",
      items: [
        { label: "Employees & Users", href: "/admin/users", icon: "users" },
        { label: "Reports", href: "/hr/reports", icon: "reports" },
        { label: "Contact Inquiries", href: "/admin/inquiries", icon: "inquiries" },
        { label: "Bug Reports", href: "/admin/bugs", icon: "audit" },
        { label: "Audit Log", href: "/admin/audit", icon: "audit" },
        { label: "Settings", href: "/admin/settings", icon: "settings" },
        { label: "My Profile", href: "/profile", icon: "profile" },
      ],
    },
  ];
}
