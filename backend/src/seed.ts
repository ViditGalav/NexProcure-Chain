import { initializeDatabase } from "./database";
import db from "./database";
import { evaluateBid, ContractorData, BidData, TenderData } from "./services/aiEvaluator";

async function seed() {
  console.log("🌱 Seeding database with sample data...\n");

  // Initialize database tables
  await initializeDatabase();

  // Clear existing data
  db.exec(`DELETE FROM bids;`);
  db.exec(`DELETE FROM audit_trail;`);
  db.exec(`DELETE FROM tenders;`);
  db.exec(`DELETE FROM contractors;`);
  db.exec(`DELETE FROM blockchain_blocks;`);
  db.exec(`DELETE FROM smart_contracts;`);

  // Seed Contractors
  const contractors = [
    { wallet_address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", name: "Contractor Alpha", email: "contractor-alpha@example.com", phone: "+1-555-0101", company_registration: "REG001", reputation_score: 8.5, past_projects: 15, completion_rate: 95.0, average_rating: 4.5 },
    { wallet_address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", name: "Contractor Beta", email: "contractor-beta@example.com", phone: "+1-555-0102", company_registration: "REG002", reputation_score: 7.2, past_projects: 8, completion_rate: 88.0, average_rating: 4.0 },
    { wallet_address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", name: "Contractor Gamma", email: "contractor-gamma@example.com", phone: "+1-555-0103", company_registration: "REG003", reputation_score: 9.1, past_projects: 22, completion_rate: 98.0, average_rating: 4.8 },
    { wallet_address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906", name: "Contractor Delta", email: "contractor-delta@example.com", phone: "+1-555-0104", company_registration: "REG004", reputation_score: 6.8, past_projects: 5, completion_rate: 82.0, average_rating: 3.8 },
    { wallet_address: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", name: "Contractor Epsilon", email: "contractor-epsilon@example.com", phone: "+1-555-0105", company_registration: "REG005", reputation_score: 8.0, past_projects: 12, completion_rate: 91.0, average_rating: 4.2 },
  ];

  for (const c of contractors) {
    db.prepare(
      `INSERT INTO contractors (wallet_address, name, email, phone, company_registration, reputation_score, past_projects, completion_rate, average_rating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(c.wallet_address, c.name, c.email, c.phone, c.company_registration, c.reputation_score, c.past_projects, c.completion_rate, c.average_rating);
  }
  console.log(`✅ Inserted ${contractors.length} contractors`);

  // Seed Tenders
  const tenders = [
    { title: "City Park Renovation", description: "Complete renovation of the central city park including landscaping, playground equipment, walking paths, and lighting. Must include eco-friendly materials and ADA compliance.", budget: 250000, deadline: "2026-12-31", requirements: "Must have 5+ years experience in public park projects. Green certification preferred.", created_by: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", status: "open" },
    { title: "School Building Construction", description: "Construction of a new K-8 school building with 30 classrooms, gymnasium, cafeteria, library, administrative offices, and outdoor facilities.", budget: 1500000, deadline: "2027-06-30", requirements: "Minimum 10 years experience in educational facility construction. Must meet state safety codes.", created_by: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", status: "open" },
    { title: "Bridge Maintenance Project", description: "Structural assessment and maintenance of the River Cross Bridge. Includes inspection, load testing, concrete repair, and re-painting.", budget: 800000, deadline: "2026-09-15", requirements: "Must have structural engineering certification. Bridge work experience of 3+ years required.", created_by: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", status: "open" },
    { title: "Community Center Upgrade", description: "Modernization of the downtown community center including HVAC system replacement, energy-efficient windows, interior renovation, and technology upgrades.", budget: 450000, deadline: "2026-11-30", requirements: "Experience in commercial building renovation. LEED certification a plus.", created_by: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", status: "open" },
  ];

  for (const t of tenders) {
    db.prepare(
      `INSERT INTO tenders (title, description, budget, deadline, requirements, created_by, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(t.title, t.description, t.budget, t.deadline, t.requirements, t.created_by, t.status);
  }
  console.log(`✅ Inserted ${tenders.length} tenders`);

  // Seed Bids for Tender 1 (City Park Renovation)
  const bidConfigs = [
    { tender_id: 1, contractor_id: 1, bid_amount: 235000, proposal: "We propose a comprehensive park renovation with sustainable materials. Our team has completed many similar projects with a strong on-time delivery record. We will use eco-friendly materials and energy-efficient lighting throughout.", estimated_completion_days: 90 },
    { tender_id: 1, contractor_id: 2, bid_amount: 242000, proposal: "Our engineering team will deliver a high-quality park renovation. We specialize in public infrastructure and will ensure all accessibility standards are met. Includes 2-year warranty.", estimated_completion_days: 85 },
    { tender_id: 1, contractor_id: 3, bid_amount: 248000, proposal: "This contractor brings extensive experience to this renovation. We guarantee high-quality materials and workmanship, with a track record of excellent completion rates.", estimated_completion_days: 80 },
  ];

  const allBidAmounts = bidConfigs.map(b => b.bid_amount);

  for (const b of bidConfigs) {
    const contractor = contractors[b.contractor_id - 1];
    const contractorData: ContractorData = {
      reputation_score: contractor.reputation_score,
      past_projects: contractor.past_projects,
      completion_rate: contractor.completion_rate,
      average_rating: contractor.average_rating,
    };
    const bidData: BidData = { bid_amount: b.bid_amount, estimated_completion_days: b.estimated_completion_days };
    const tenderData: TenderData = { budget: 250000 };

    const aiBreakdown = evaluateBid(contractorData, bidData, tenderData, allBidAmounts);

    db.prepare(
      `INSERT INTO bids (tender_id, contractor_id, bid_amount, proposal, estimated_completion_days, ai_score, ai_breakdown, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'evaluated')`
    ).run(b.tender_id, b.contractor_id, b.bid_amount, b.proposal, b.estimated_completion_days, aiBreakdown.final_mcda_score, JSON.stringify(aiBreakdown));
    console.log(`   📊 Bid from ${contractor.name}: AI Score = ${aiBreakdown.final_mcda_score}`);
  }
  console.log(`✅ Inserted ${bidConfigs.length} bids with AI evaluations`);

  // Seed Audit Trail
  const auditEntries = [
    { action: "CREATE", entity_type: "contractor", entity_id: 1, user_wallet: contractors[0].wallet_address, details: { name: contractors[0].name } },
    { action: "CREATE", entity_type: "contractor", entity_id: 2, user_wallet: contractors[1].wallet_address, details: { name: contractors[1].name } },
    { action: "CREATE", entity_type: "contractor", entity_id: 3, user_wallet: contractors[2].wallet_address, details: { name: contractors[2].name } },
    { action: "CREATE", entity_type: "contractor", entity_id: 4, user_wallet: contractors[3].wallet_address, details: { name: contractors[3].name } },
    { action: "CREATE", entity_type: "contractor", entity_id: 5, user_wallet: contractors[4].wallet_address, details: { name: contractors[4].name } },
    { action: "CREATE", entity_type: "tender", entity_id: 1, user_wallet: tenders[0].created_by, details: { title: tenders[0].title, budget: tenders[0].budget } },
    { action: "CREATE", entity_type: "tender", entity_id: 2, user_wallet: tenders[1].created_by, details: { title: tenders[1].title, budget: tenders[1].budget } },
    { action: "CREATE", entity_type: "tender", entity_id: 3, user_wallet: tenders[2].created_by, details: { title: tenders[2].title, budget: tenders[2].budget } },
    { action: "CREATE", entity_type: "tender", entity_id: 4, user_wallet: tenders[3].created_by, details: { title: tenders[3].title, budget: tenders[3].budget } },
    { action: "BID", entity_type: "bid", entity_id: 1, user_wallet: contractors[0].wallet_address, details: { tender_id: 1, bid_amount: 235000 } },
    { action: "BID", entity_type: "bid", entity_id: 2, user_wallet: contractors[1].wallet_address, details: { tender_id: 1, bid_amount: 242000 } },
    { action: "BID", entity_type: "bid", entity_id: 3, user_wallet: contractors[2].wallet_address, details: { tender_id: 1, bid_amount: 248000 } },
  ];

  for (const a of auditEntries) {
    db.prepare(
      `INSERT INTO audit_trail (action, entity_type, entity_id, user_wallet, details)
       VALUES (?, ?, ?, ?, ?)`
    ).run(a.action, a.entity_type, a.entity_id, a.user_wallet, JSON.stringify(a.details));
  }
  console.log(`✅ Inserted ${auditEntries.length} audit trail entries`);

  console.log("\n🎉 Database seeded successfully!\n");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
