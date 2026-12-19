import type { CashflowDataset } from './cashflow-engine'

/**
 * Realistic $1.2M annual-revenue B2B SME dataset:
 * - Booked trailing-12-month revenue: $1,200,000
 * - Linked direct COGS: $816,000 (32.0% overall gross margin, $384,000 gross profit)
 * - Annual non-COGS OpEx & payroll: $240,000 (+$144,000 accrual net operating profit)
 * - Cashflow reality: Opening cash $44,000 drops to -$18,400 in Week 5 because two Net-60
 *   enterprise invoices ($38,000 from Apex and $30,000 from Monarch) are past due ahead of
 *   payroll and monthly facility/cloud OpEx, before recovering to +$64,000 by Week 13.
 */
export const SEED_DATA: CashflowDataset = {
  company: {
    name: 'Northstar Precision Systems LLC',
    scenarioSummary:
      'Profitable $1.2M B2B automation firm (32% gross margin, +$144k accrual net profit) facing a -$18,400 Week 5 cash trough because $68,000 across two Net-60 enterprise clients is overdue right before payroll and April facility bills.',
    asOfDate: '2026-03-02',
    openingCash: 44_000,
  },
  clients: [
    {
      id: 'client-apex',
      name: 'Apex Industrial Corp',
      paymentTermsDays: 60,
    },
    {
      id: 'client-monarch',
      name: 'Monarch Logistics Group',
      paymentTermsDays: 60,
    },
    {
      id: 'client-veridian',
      name: 'Veridian Health Systems',
      paymentTermsDays: 30,
    },
    {
      id: 'client-harborview',
      name: 'Harborview Retail Partners',
      paymentTermsDays: 30,
    },
    {
      id: 'client-summit',
      name: 'Summit Civic Labs',
      paymentTermsDays: 30,
    },
  ],
  invoices: [
    // --- Apex Industrial Corp ($420,000 total revenue | $327,600 COGS | 22.0% gross margin) ---
    {
      id: 'INV-1004',
      clientId: 'client-apex',
      amount: 82_000,
      directCogs: 63_960,
      issueDate: '2025-04-10',
      dueDate: '2025-06-09',
      paidDate: '2025-06-18',
    },
    {
      id: 'INV-1012',
      clientId: 'client-apex',
      amount: 80_000,
      directCogs: 62_400,
      issueDate: '2025-06-16',
      dueDate: '2025-08-15',
      paidDate: '2025-08-22',
    },
    {
      id: 'INV-1021',
      clientId: 'client-apex',
      amount: 80_000,
      directCogs: 62_400,
      issueDate: '2025-08-25',
      dueDate: '2025-10-24',
      paidDate: '2025-11-03',
    },
    {
      id: 'INV-1030',
      clientId: 'client-apex',
      amount: 80_000,
      directCogs: 62_400,
      issueDate: '2025-10-20',
      dueDate: '2025-12-19',
      paidDate: '2026-01-06',
    },
    {
      id: 'INV-1038',
      clientId: 'client-apex',
      amount: 38_000,
      directCogs: 29_640,
      issueDate: '2025-12-12',
      dueDate: '2026-02-10', // 20 days overdue as of 2026-03-02
      paidDate: null,
      expectedPaymentDate: '2026-04-14', // Projected slip into Week 7 unless rescued
    },
    {
      id: 'INV-1044',
      clientId: 'client-apex',
      amount: 25_000,
      directCogs: 19_500,
      issueDate: '2026-01-19',
      dueDate: '2026-03-20', // Week 3
      paidDate: null,
    },
    {
      id: 'INV-1049',
      clientId: 'client-apex',
      amount: 25_000,
      directCogs: 19_500,
      issueDate: '2026-02-23',
      dueDate: '2026-04-24', // Week 8
      paidDate: null,
    },
    {
      id: 'INV-1054',
      clientId: 'client-apex',
      amount: 10_000,
      directCogs: 7_800,
      issueDate: '2026-02-27',
      dueDate: '2026-05-28', // Week 13 milestone retention release
      paidDate: null,
    },

    // --- Monarch Logistics Group ($300,000 total revenue | $204,000 COGS | 32.0% gross margin) ---
    {
      id: 'INV-1006',
      clientId: 'client-monarch',
      amount: 75_000,
      directCogs: 51_000,
      issueDate: '2025-04-22',
      dueDate: '2025-06-21',
      paidDate: '2025-06-25',
    },
    {
      id: 'INV-1017',
      clientId: 'client-monarch',
      amount: 80_000,
      directCogs: 54_400,
      issueDate: '2025-07-18',
      dueDate: '2025-09-16',
      paidDate: '2025-09-24',
    },
    {
      id: 'INV-1028',
      clientId: 'client-monarch',
      amount: 75_000,
      directCogs: 51_000,
      issueDate: '2025-10-12',
      dueDate: '2025-12-11',
      paidDate: '2025-12-19',
    },
    {
      id: 'INV-1040',
      clientId: 'client-monarch',
      amount: 30_000,
      directCogs: 20_400,
      issueDate: '2025-12-20',
      dueDate: '2026-02-18', // 12 days overdue as of 2026-03-02
      paidDate: null,
      expectedPaymentDate: '2026-04-16', // Projected slip into Week 7 unless rescued
    },
    {
      id: 'INV-1047',
      clientId: 'client-monarch',
      amount: 25_000,
      directCogs: 17_000,
      issueDate: '2026-02-09',
      dueDate: '2026-04-10', // Week 6
      paidDate: null,
    },
    {
      id: 'INV-1053',
      clientId: 'client-monarch',
      amount: 15_000,
      directCogs: 10_200,
      issueDate: '2026-02-20',
      dueDate: '2026-05-21', // Week 12 rollout milestone
      paidDate: null,
    },

    // --- Veridian Health Systems ($240,000 total revenue | $144,000 COGS | 40.0% gross margin) ---
    {
      id: 'INV-1008',
      clientId: 'client-veridian',
      amount: 65_000,
      directCogs: 39_000,
      issueDate: '2025-05-12',
      dueDate: '2025-06-11',
      paidDate: '2025-06-10',
    },
    {
      id: 'INV-1019',
      clientId: 'client-veridian',
      amount: 65_000,
      directCogs: 39_000,
      issueDate: '2025-08-14',
      dueDate: '2025-09-13',
      paidDate: '2025-09-12',
    },
    {
      id: 'INV-1033',
      clientId: 'client-veridian',
      amount: 65_000,
      directCogs: 39_000,
      issueDate: '2025-11-18',
      dueDate: '2025-12-18',
      paidDate: '2025-12-17',
    },
    {
      id: 'INV-1045',
      clientId: 'client-veridian',
      amount: 16_000,
      directCogs: 9_600,
      issueDate: '2026-02-11',
      dueDate: '2026-03-13', // Week 2
      paidDate: null,
    },
    {
      id: 'INV-1048',
      clientId: 'client-veridian',
      amount: 14_000,
      directCogs: 8_400,
      issueDate: '2026-02-23',
      dueDate: '2026-04-09', // Week 6
      paidDate: null,
    },
    {
      id: 'INV-1052',
      clientId: 'client-veridian',
      amount: 15_000,
      directCogs: 9_000,
      issueDate: '2026-02-28',
      dueDate: '2026-05-14', // Week 11
      paidDate: null,
    },

    // --- Harborview Retail Partners ($150,000 total revenue | $88,500 COGS | 41.0% gross margin) ---
    {
      id: 'INV-1010',
      clientId: 'client-harborview',
      amount: 60_000,
      directCogs: 35_400,
      issueDate: '2025-05-28',
      dueDate: '2025-06-27',
      paidDate: '2025-06-26',
    },
    {
      id: 'INV-1025',
      clientId: 'client-harborview',
      amount: 63_000,
      directCogs: 37_170,
      issueDate: '2025-09-29',
      dueDate: '2025-10-29',
      paidDate: '2025-10-28',
    },
    {
      id: 'INV-1043',
      clientId: 'client-harborview',
      amount: 12_000,
      directCogs: 7_080,
      issueDate: '2026-02-04',
      dueDate: '2026-03-06', // Week 1
      paidDate: null,
    },
    {
      id: 'INV-1050',
      clientId: 'client-harborview',
      amount: 15_000,
      directCogs: 8_850,
      issueDate: '2026-03-01',
      dueDate: '2026-04-30', // Week 9
      paidDate: null,
    },

    // --- Summit Civic Labs ($90,000 total revenue | $51,900 COGS | 42.33% gross margin) ---
    {
      id: 'INV-1015',
      clientId: 'client-summit',
      amount: 35_000,
      directCogs: 20_200,
      issueDate: '2025-07-02',
      dueDate: '2025-08-01',
      paidDate: '2025-07-31',
    },
    {
      id: 'INV-1035',
      clientId: 'client-summit',
      amount: 35_000,
      directCogs: 20_200,
      issueDate: '2025-11-28',
      dueDate: '2025-12-28',
      paidDate: '2025-12-26',
    },
    {
      id: 'INV-1046',
      clientId: 'client-summit',
      amount: 10_000,
      directCogs: 5_750,
      issueDate: '2026-02-24',
      dueDate: '2026-03-26', // Week 4
      paidDate: null,
    },
    {
      id: 'INV-1051',
      clientId: 'client-summit',
      amount: 10_000,
      directCogs: 5_750,
      issueDate: '2026-02-21',
      dueDate: '2026-05-07', // Week 10
      paidDate: null,
    },
  ],
  bills: [
    // --- Prior Trailing-12M Settled Non-COGS OpEx/Payroll ($94,500 settled + $145,500 Q2 = $240,000/yr) ---
    {
      id: 'BILL-101',
      vendor: 'ADP Payroll & Benefits',
      description: 'Prior quarters settled admin & operations payroll',
      category: 'payroll',
      amount: 64_500,
      dueDate: '2025-12-15',
      paidDate: '2025-12-15',
    },
    {
      id: 'BILL-102',
      vendor: 'Midwest Industrial Park & Cloud Ops',
      description: 'Prior quarters settled facility lease, insurance & SaaS',
      category: 'opex',
      amount: 30_000,
      dueDate: '2026-01-15',
      paidDate: '2026-01-15',
    },

    // --- Upcoming 13-Week Bi-Weekly Payroll ($18,000 every 2 weeks = $126,000) ---
    {
      id: 'BILL-201',
      vendor: 'ADP Payroll',
      description: 'Bi-weekly engineering & ops payroll #1',
      category: 'payroll',
      amount: 18_000,
      dueDate: '2026-03-06', // Week 1
      paidDate: null,
    },
    {
      id: 'BILL-204',
      vendor: 'ADP Payroll',
      description: 'Bi-weekly engineering & ops payroll #2',
      category: 'payroll',
      amount: 18_000,
      dueDate: '2026-03-20', // Week 3
      paidDate: null,
    },
    {
      id: 'BILL-207',
      vendor: 'ADP Payroll',
      description: 'Bi-weekly engineering & ops payroll #3',
      category: 'payroll',
      amount: 18_000,
      dueDate: '2026-04-03', // Week 5 (Crunch week)
      paidDate: null,
    },
    {
      id: 'BILL-211',
      vendor: 'ADP Payroll',
      description: 'Bi-weekly engineering & ops payroll #4',
      category: 'payroll',
      amount: 18_000,
      dueDate: '2026-04-17', // Week 7
      paidDate: null,
    },
    {
      id: 'BILL-214',
      vendor: 'ADP Payroll',
      description: 'Bi-weekly engineering & ops payroll #5',
      category: 'payroll',
      amount: 18_000,
      dueDate: '2026-05-01', // Week 9
      paidDate: null,
    },
    {
      id: 'BILL-217',
      vendor: 'ADP Payroll',
      description: 'Bi-weekly engineering & ops payroll #6',
      category: 'payroll',
      amount: 18_000,
      dueDate: '2026-05-15', // Week 11
      paidDate: null,
    },
    {
      id: 'BILL-218',
      vendor: 'ADP Payroll',
      description: 'Bi-weekly engineering & ops payroll #7',
      category: 'payroll',
      amount: 18_000,
      dueDate: '2026-05-29', // Week 13
      paidDate: null,
    },

    // --- Upcoming Monthly Fixed OpEx ($6,500/month = $19,500) ---
    {
      id: 'BILL-202',
      vendor: 'Midwest Industrial Park',
      description: 'March facility lease, utilities & cloud infrastructure',
      category: 'opex',
      amount: 6_500,
      dueDate: '2026-03-03', // Week 1
      paidDate: null,
    },
    {
      id: 'BILL-208',
      vendor: 'Midwest Industrial Park',
      description: 'April facility lease, utilities & cloud infrastructure',
      category: 'opex',
      amount: 6_500,
      dueDate: '2026-04-01', // Week 5 (Crunch week)
      paidDate: null,
    },
    {
      id: 'BILL-215',
      vendor: 'Midwest Industrial Park',
      description: 'May facility lease, utilities & cloud infrastructure',
      category: 'opex',
      amount: 6_500,
      dueDate: '2026-05-01', // Week 9
      paidDate: null,
    },

    // --- Upcoming Supplier & Subcontractor Direct COGS Bills ($94,500) ---
    {
      id: 'BILL-203',
      vendor: 'Kestrel Robotics Supply',
      description: 'PLC controllers & servo hardware for Apex Q1 build',
      category: 'cogs',
      amount: 22_400,
      dueDate: '2026-03-12', // Week 2
      paidDate: null,
    },
    {
      id: 'BILL-205',
      vendor: 'TriState Field Integrators',
      description: 'On-site installation subcontractors for Monarch deployment',
      category: 'cogs',
      amount: 14_000,
      dueDate: '2026-03-18', // Week 3
      paidDate: null,
    },
    {
      id: 'BILL-206',
      vendor: 'OmniSensor Components',
      description: 'Optical sensor assemblies for Q1 client deliveries',
      category: 'cogs',
      amount: 15_500,
      dueDate: '2026-03-25', // Week 4
      paidDate: null,
    },
    {
      id: 'BILL-209',
      vendor: 'Great Lakes Freight & Calibration',
      description: 'Calibration lab certification & crated freight',
      category: 'cogs',
      amount: 6_500,
      dueDate: '2026-03-31', // Week 5 (Crunch week)
      paidDate: null,
    },
    {
      id: 'BILL-210',
      vendor: 'Kestrel Robotics Supply',
      description: 'Replacement actuator modules',
      category: 'cogs',
      amount: 11_600,
      dueDate: '2026-04-09', // Week 6
      paidDate: null,
    },
    {
      id: 'BILL-212',
      vendor: 'OmniSensor Components',
      description: 'Cleanroom telemetry kit for Veridian project',
      category: 'cogs',
      amount: 8_500,
      dueDate: '2026-04-15', // Week 7
      paidDate: null,
    },
    {
      id: 'BILL-213',
      vendor: 'TriState Field Integrators',
      description: 'Harborview site commissioning labor',
      category: 'cogs',
      amount: 8_000,
      dueDate: '2026-04-23', // Week 8
      paidDate: null,
    },
    {
      id: 'BILL-216',
      vendor: 'Kestrel Robotics Supply',
      description: 'Enclosure hardware for May milestones',
      category: 'cogs',
      amount: 8_000,
      dueDate: '2026-05-07', // Week 10
      paidDate: null,
    },
  ],
}

export function createSeedData(): CashflowDataset {
  return {
    company: { ...SEED_DATA.company },
    clients: SEED_DATA.clients.map((client) => ({ ...client })),
    invoices: SEED_DATA.invoices.map((invoice) => ({ ...invoice })),
    bills: SEED_DATA.bills.map((bill) => ({ ...bill })),
  }
}
