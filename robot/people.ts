/** Every role on both websites, and the menu that this role must see. Anything more or less is a failure. */
export type Person = { first: string; role: string; email: string; menu: string[] };

export const bankPeople: Person[] = [
  { first: 'Ayesha', role: 'Customer', email: 'customer@demo.bank', menu: ['Home', 'Send money', 'Pay', 'Savings', 'Cards', 'Loans', 'Cheques', 'My profile', 'Complaints', 'Security'] },
  { first: 'Rafiq', role: 'Teller', email: 'teller@demo.bank', menu: ['Cash desk', 'Cheques', 'Find account'] },
  { first: 'Nusrat', role: 'Manager', email: 'manager@demo.bank', menu: ['Overview', 'Approvals', 'Accounts', 'All cards', 'Cash drawers', 'Late complaints'] },
  { first: 'Imran', role: 'Loan officer', email: 'loan@demo.bank', menu: ['Applications'] },
  { first: 'Lubna', role: 'Card officer', email: 'cards@demo.bank', menu: ['Applications', 'Debit cards', 'Wrong charges', 'All cards'] },
  { first: 'Sadia', role: 'Support', email: 'support@demo.bank', menu: ['Complaints', 'Customers'] },
  { first: 'Farhan', role: 'Risk officer', email: 'risk@demo.bank', menu: ['Safety checks', 'Locks and logins', 'Services', 'Find account'] },
  { first: 'Mahmuda', role: 'Auditor', email: 'auditor@demo.bank', menu: ['Ledger check', 'Audit log', 'Accounts', 'Loans', 'All cards', 'Reports'] },
  { first: 'Shakil', role: 'Admin', email: 'admin@demo.bank', menu: ['Staff logins', 'Audit log'] },
];

export const jonakiPeople: Person[] = [
  { first: 'Arif', role: 'Admin', email: 'arif@jonaki.demo', menu: ['People', 'Projects', 'History', 'Alerts'] },
  { first: 'Sharmin', role: 'Project manager', email: 'sharmin@jonaki.demo', menu: ['My work', 'Bugs', 'Release check', 'Coverage', 'Reports', 'Test runs', 'Test cases', 'Alerts'] },
  { first: 'Nabila', role: 'QA lead', email: 'nabila@jonaki.demo', menu: ['My work', 'Bugs', 'Test cases', 'Test runs', 'Coverage', 'Release check', 'Reports', 'Alerts'] },
  { first: 'Tania', role: 'Tester', email: 'tania@jonaki.demo', menu: ['My work', 'Test runs', 'Bugs', 'Test cases', 'Coverage', 'Release check', 'Alerts'] },
  { first: 'Fahim', role: 'Developer', email: 'fahim@jonaki.demo', menu: ['My work', 'Bugs', 'Test cases', 'Test runs', 'Release check', 'Alerts'] },
  { first: 'Kamal', role: 'Client', email: 'kamal@jonaki.demo', menu: ['Progress', 'My reports', 'Alerts'] },
];
