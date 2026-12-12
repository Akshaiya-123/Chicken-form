export const STATUS_CONFIG = {
  ACTIVE: { label: "Active", variant: "success" },
  APPROVED: { label: "Approved", variant: "success" },
  VERIFIED: { label: "Verified", variant: "success" },
  COMPLETED: { label: "Completed", variant: "success" },
  PAID: { label: "Paid", variant: "success" },
  PRESENT: { label: "Present", variant: "success" },
  ACCEPTED_WITH_REBATE: { label: "Accepted w/ Rebate", variant: "info" },
  TRANSFERRED: { label: "Transferred", variant: "info" },
  IN_PROGRESS: { label: "In Progress", variant: "info" },
  WEIGHED: { label: "Weighed", variant: "info" },
  PARTIAL: { label: "Partial", variant: "warning" },
  PENDING: { label: "Pending", variant: "warning" },
  PENDING_VERIFICATION: { label: "Pending Verification", variant: "warning" },
  PENDING_QUALITY: { label: "Pending Quality", variant: "warning" },
  PENDING_DECISION: { label: "Pending Decision", variant: "warning" },
  HALF_DAY: { label: "Half Day", variant: "warning" },
  LEAVE: { label: "On Leave", variant: "warning" },
  REJECTED: { label: "Rejected", variant: "error" },
  RETURNED: { label: "Returned", variant: "error" },
  CANCELLED: { label: "Cancelled", variant: "error" },
  ABSENT: { label: "Absent", variant: "error" },
  UNPAID: { label: "Unpaid", variant: "error" },
  OVERDUE: { label: "Overdue", variant: "error" },
  CLOSED: { label: "Closed", variant: "neutral" },
  INACTIVE: { label: "Inactive", variant: "neutral" },
  DRAFT: { label: "Draft", variant: "neutral" },
};

export const EGG_CATEGORIES = [
  { value: "SINGLE_YOLK", label: "Single Yolk" },
  { value: "DOUBLE_YOLK", label: "Double Yolk" },
  { value: "CRACKED", label: "Cracked" },
  { value: "ROTTEN", label: "Rotten" },
];

export const PAYMENT_METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "BANK_TRANSFER", label: "Bank Transfer / NEFT / RTGS" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "CREDIT", label: "Credit (Pay Later)" },
];

export const CUSTOMER_TYPES = [
  { value: "MANDAL", label: "Mandal Customer" },
  { value: "DIRECT", label: "Direct Customer" },
  { value: "WHOLESALE", label: "Wholesale" },
  { value: "RETAIL", label: "Retail" },
];
