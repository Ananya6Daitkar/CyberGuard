export interface MockCase {
  case_id: string;
  status: string;
  summary: string;
  created_date: string;
  priority: string;
  assigned_officer?: string;
  evidence_count?: number;
  witness_count?: number;
  last_updated?: string;
  details?: string;
}

export const mockCases: MockCase[] = [
  {
    case_id: "CFD-2024-001",
    status: "Active",
    summary: "UPI fraud investigation - Multiple victims reported unauthorized transactions",
    created_date: "2024-10-01",
    priority: "High",
    assigned_officer: "Inspector Sharma",
    evidence_count: 5,
    witness_count: 3,
    last_updated: "2024-10-11",
    details: "Investigation into a sophisticated UPI fraud scheme targeting elderly citizens. Multiple complaints received regarding unauthorized transactions from various banks."
  },
  {
    case_id: "CFD-2024-002", 
    status: "Under Review",
    summary: "Phishing scam targeting bank customers via fake SMS",
    created_date: "2024-10-05",
    priority: "Medium",
    assigned_officer: "Sub-Inspector Patel",
    evidence_count: 8,
    witness_count: 12,
    last_updated: "2024-10-10",
    details: "Large-scale phishing operation using fake SMS messages to steal banking credentials. Over 50 victims identified across multiple states."
  },
  {
    case_id: "CFD-2024-003",
    status: "Active", 
    summary: "Credit card cloning operation in Delhi NCR region",
    created_date: "2024-10-08",
    priority: "Critical",
    assigned_officer: "Inspector Kumar",
    evidence_count: 12,
    witness_count: 6,
    last_updated: "2024-10-11",
    details: "Organized credit card cloning ring operating across Delhi NCR. Multiple ATM skimming devices recovered. International connections suspected."
  },
  {
    case_id: "CFD-2024-004",
    status: "Resolved",
    summary: "Online shopping fraud - Fake e-commerce website",
    created_date: "2024-09-15",
    priority: "Medium",
    assigned_officer: "Inspector Singh",
    evidence_count: 6,
    witness_count: 8,
    last_updated: "2024-10-01",
    details: "Fake e-commerce website scamming customers. Website shut down, perpetrators arrested. Case resolved with full recovery of funds."
  },
  {
    case_id: "CFD-2024-005",
    status: "Active",
    summary: "Investment fraud scheme - Cryptocurrency ponzi scheme",
    created_date: "2024-10-10",
    priority: "High",
    assigned_officer: "Inspector Gupta",
    evidence_count: 15,
    witness_count: 25,
    last_updated: "2024-10-11",
    details: "Large-scale cryptocurrency investment fraud. Victims promised high returns on crypto investments. Estimated losses exceed ₹50 crores."
  },
  {
    case_id: "CFD-2024-006",
    status: "Under Review",
    summary: "Romance scam targeting professionals on dating apps",
    created_date: "2024-10-07",
    priority: "Medium",
    assigned_officer: "Sub-Inspector Verma",
    evidence_count: 4,
    witness_count: 7,
    last_updated: "2024-10-09",
    details: "Organized romance scam operation targeting working professionals through dating applications. Multiple fake profiles identified."
  },
  {
    case_id: "CFD-2024-007",
    status: "Active",
    summary: "ATM cash trapping incidents across Mumbai",
    created_date: "2024-10-09",
    priority: "High",
    assigned_officer: "Inspector Joshi",
    evidence_count: 9,
    witness_count: 4,
    last_updated: "2024-10-11",
    details: "Series of ATM cash trapping incidents reported across Mumbai. Sophisticated devices used to trap cash and cards. CCTV footage being analyzed."
  },
  {
    case_id: "CFD-2024-008",
    status: "Closed",
    summary: "Fake loan app harassment case",
    created_date: "2024-09-20",
    priority: "Low",
    assigned_officer: "Sub-Inspector Rao",
    evidence_count: 3,
    witness_count: 2,
    last_updated: "2024-09-30",
    details: "Harassment by fake loan app operators. Perpetrators identified and arrested. Case closed with conviction."
  }
];

export const getCaseById = (caseId: string): MockCase | undefined => {
  return mockCases.find(c => c.case_id === caseId);
};

export const getCasesByStatus = (status: string): MockCase[] => {
  if (status === 'all') return mockCases;
  return mockCases.filter(c => c.status.toLowerCase() === status.toLowerCase());
};

export const getCasesByPriority = (priority: string): MockCase[] => {
  if (priority === 'all') return mockCases;
  return mockCases.filter(c => c.priority.toLowerCase() === priority.toLowerCase());
};

export const searchCases = (searchTerm: string): MockCase[] => {
  if (!searchTerm) return mockCases;
  const term = searchTerm.toLowerCase();
  return mockCases.filter(c => 
    c.case_id.toLowerCase().includes(term) ||
    c.summary.toLowerCase().includes(term) ||
    c.details?.toLowerCase().includes(term)
  );
};