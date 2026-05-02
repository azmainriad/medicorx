const mongoose = require("mongoose");
const MONGODB_URI = "mongodb://localhost:27017/medicorx";

// ── Inline Schemas ─────────────────────────────────────────────────────────
const categorySchema = new mongoose.Schema({ categoryName: { type: String, required: true, unique: true } }, { timestamps: true });
const Category = mongoose.models.Category || mongoose.model("Category", categorySchema);

const userSchema = new mongoose.Schema({ name: String, email: String, role: String }, { timestamps: true });
const User = mongoose.models.User || mongoose.model("User", userSchema);

const pharmacySchema = new mongoose.Schema({ pharmacyId: String, ownerId: mongoose.Schema.Types.ObjectId, name: String, licenseNo: String, address: String, status: String }, { timestamps: true });
const Pharmacy = mongoose.models.Pharmacy || mongoose.model("Pharmacy", pharmacySchema);

const medicineSchema = new mongoose.Schema({ name: String, genericName: String, categoryId: mongoose.Schema.Types.ObjectId, description: String }, { timestamps: true });
const Medicine = mongoose.models.Medicine || mongoose.model("Medicine", medicineSchema);

const inventorySchema = new mongoose.Schema({
  pharmacyId: mongoose.Schema.Types.ObjectId,
  medicineId: mongoose.Schema.Types.ObjectId,
  batchNo: String, expiryDate: Date,
  purchasePrice: Number, sellingPrice: Number, quantity: Number,
}, { timestamps: true });
const Inventory = mongoose.models.Inventory || mongoose.model("Inventory", inventorySchema);

// ── Real Bangladeshi Medicines ──────────────────────────────────────────────
// format: { name, generic, cat, sell, purchase, desc, mfr }
// sell prices are round figures (multiples of 0.50)
const MEDICINES = [
  // ── Analgesic / Antipyretic
  { name:"Napa",          generic:"Paracetamol 500mg",          cat:"Analgesic",           sell:1.50,  purchase:0.80,  mfr:"Beximco Pharma",  desc:"Fever and mild pain relief" },
  { name:"Napa Extra",    generic:"Paracetamol 500mg + Caffeine 65mg", cat:"Analgesic",    sell:2.00,  purchase:1.20,  mfr:"Beximco Pharma",  desc:"Fast-acting headache and pain relief" },
  { name:"Ace",           generic:"Paracetamol 500mg",          cat:"Analgesic",           sell:1.50,  purchase:0.80,  mfr:"Square Pharma",   desc:"Fever and pain relief tablet" },
  { name:"Ace Plus",      generic:"Paracetamol 500mg + Caffeine 65mg", cat:"Analgesic",    sell:2.00,  purchase:1.20,  mfr:"Square Pharma",   desc:"Combination analgesic for headache" },
  { name:"Flamex",        generic:"Ibuprofen 400mg",            cat:"Analgesic",           sell:3.00,  purchase:1.80,  mfr:"Incepta Pharma",  desc:"Anti-inflammatory pain relief" },
  { name:"Brufen",        generic:"Ibuprofen 200mg",            cat:"Analgesic",           sell:2.50,  purchase:1.50,  mfr:"Abbott BD",       desc:"Pain and fever relief" },
  { name:"Voltalin",      generic:"Diclofenac Sodium 50mg",     cat:"Analgesic",           sell:4.00,  purchase:2.50,  mfr:"Opsonin Pharma",  desc:"Anti-inflammatory for joint and muscle pain" },
  { name:"Clofenac",      generic:"Diclofenac Sodium 75mg",     cat:"Analgesic",           sell:5.00,  purchase:3.00,  mfr:"General Pharma",  desc:"Stronger anti-inflammatory tablet" },
  { name:"Ketorol",       generic:"Ketorolac Tromethamine 10mg",cat:"Analgesic",           sell:10.00, purchase:6.00,  mfr:"Square Pharma",   desc:"Short-term moderate to severe pain" },
  { name:"Torax",         generic:"Tramadol HCl 50mg",          cat:"Analgesic",           sell:8.00,  purchase:5.00,  mfr:"Renata Pharma",   desc:"Opioid-like pain reliever" },

  // ── Antibiotic
  { name:"Moxacil",       generic:"Amoxicillin 500mg",          cat:"Antibiotic",          sell:6.00,  purchase:3.50,  mfr:"Square Pharma",   desc:"Broad-spectrum antibiotic for respiratory and urinary infections" },
  { name:"Tycil",         generic:"Amoxicillin 250mg",          cat:"Antibiotic",          sell:4.50,  purchase:2.50,  mfr:"Incepta Pharma",  desc:"Antibiotic for ear, throat and chest infections" },
  { name:"Cipro",         generic:"Ciprofloxacin 500mg",        cat:"Antibiotic",          sell:10.00, purchase:6.00,  mfr:"Beximco Pharma",  desc:"Fluoroquinolone for urinary and GI infections" },
  { name:"Ciprocin",      generic:"Ciprofloxacin 250mg",        cat:"Antibiotic",          sell:7.00,  purchase:4.00,  mfr:"Square Pharma",   desc:"Antibiotic for bacterial infections" },
  { name:"Zithrox",       generic:"Azithromycin 500mg",         cat:"Antibiotic",          sell:35.00, purchase:22.00, mfr:"Beximco Pharma",  desc:"Macrolide antibiotic for respiratory infections" },
  { name:"Azimax",        generic:"Azithromycin 250mg",         cat:"Antibiotic",          sell:20.00, purchase:13.00, mfr:"Incepta Pharma",  desc:"Macrolide for atypical pneumonia and sinusitis" },
  { name:"Furotil",       generic:"Cefuroxime 250mg",           cat:"Antibiotic",          sell:25.00, purchase:16.00, mfr:"Square Pharma",   desc:"Second-generation cephalosporin antibiotic" },
  { name:"Cef-3",         generic:"Cefixime 200mg",             cat:"Antibiotic",          sell:30.00, purchase:19.00, mfr:"Renata Pharma",   desc:"Third-generation cephalosporin for resistant bacteria" },
  { name:"Metrogyl",      generic:"Metronidazole 400mg",        cat:"Antibiotic",          sell:3.50,  purchase:2.00,  mfr:"J.M.I. Pharma",   desc:"Antibiotic and antiprotozoal for GI and vaginal infections" },
  { name:"Orin",          generic:"Doxycycline HCl 100mg",      cat:"Antibiotic",          sell:8.00,  purchase:5.00,  mfr:"Opsonin Pharma",  desc:"Tetracycline for acne, chest infections and Lyme disease" },

  // ── Antacid / GI
  { name:"Seclo",         generic:"Omeprazole 20mg",            cat:"Antacid",             sell:5.00,  purchase:3.00,  mfr:"Square Pharma",   desc:"Proton pump inhibitor — reduces stomach acid" },
  { name:"Maxpro",        generic:"Esomeprazole 20mg",          cat:"Antacid",             sell:7.00,  purchase:4.50,  mfr:"Square Pharma",   desc:"Acid reflux and GERD treatment" },
  { name:"Pantacid",      generic:"Pantoprazole 40mg",          cat:"Antacid",             sell:8.00,  purchase:5.00,  mfr:"Incepta Pharma",  desc:"Long-acting proton pump inhibitor" },
  { name:"Ranitac",       generic:"Ranitidine 150mg",           cat:"Antacid",             sell:3.00,  purchase:1.50,  mfr:"Beximco Pharma",  desc:"H2 blocker for heartburn and peptic ulcer" },
  { name:"Mutigut",       generic:"Domperidone 10mg",           cat:"Antacid",             sell:3.50,  purchase:2.00,  mfr:"Square Pharma",   desc:"Anti-nausea and motility agent" },
  { name:"Omidon",        generic:"Domperidone 10mg",           cat:"Antacid",             sell:3.50,  purchase:2.00,  mfr:"Incepta Pharma",  desc:"Reduces nausea and vomiting" },
  { name:"Gastona",       generic:"Famotidine 20mg",            cat:"Antacid",             sell:4.00,  purchase:2.50,  mfr:"Renata Pharma",   desc:"Reduces stomach acid production" },
  { name:"Antacid Plus",  generic:"Aluminium Hydroxide + Magnesium Hydroxide", cat:"Antacid", sell:2.50, purchase:1.50, mfr:"General Pharma", desc:"Antacid suspension for immediate heartburn relief" },

  // ── Antidiabetic
  { name:"Glucomin",      generic:"Metformin HCl 500mg",        cat:"Antidiabetic",        sell:3.50,  purchase:2.00,  mfr:"Square Pharma",   desc:"First-line type 2 diabetes management" },
  { name:"Comet",         generic:"Gliclazide 80mg",            cat:"Antidiabetic",        sell:6.00,  purchase:3.50,  mfr:"Incepta Pharma",  desc:"Sulfonylurea for blood glucose control" },
  { name:"Diabecon",      generic:"Glimepiride 2mg",            cat:"Antidiabetic",        sell:7.00,  purchase:4.00,  mfr:"Beximco Pharma",  desc:"Third-generation sulfonylurea" },
  { name:"Pioglar",       generic:"Pioglitazone 15mg",          cat:"Antidiabetic",        sell:10.00, purchase:6.50,  mfr:"Renata Pharma",   desc:"Insulin sensitizer for type 2 diabetes" },
  { name:"Janumet",       generic:"Sitagliptin 50mg + Metformin 500mg", cat:"Antidiabetic", sell:40.00, purchase:26.00, mfr:"Square Pharma",  desc:"Combination DPP-4 inhibitor for diabetes" },

  // ── Antihypertensive / Cardiac
  { name:"Amdocal",       generic:"Amlodipine 5mg",             cat:"Cardiovascular",      sell:6.00,  purchase:3.50,  mfr:"Square Pharma",   desc:"Calcium channel blocker for hypertension" },
  { name:"Cardova",       generic:"Losartan Potassium 50mg",    cat:"Cardiovascular",      sell:8.00,  purchase:5.00,  mfr:"Renata Pharma",   desc:"ARB for blood pressure control" },
  { name:"Osartil",       generic:"Losartan Potassium 25mg",    cat:"Cardiovascular",      sell:5.50,  purchase:3.50,  mfr:"Incepta Pharma",  desc:"Angiotensin receptor blocker" },
  { name:"Aten",          generic:"Atenolol 50mg",              cat:"Cardiovascular",      sell:4.00,  purchase:2.50,  mfr:"Square Pharma",   desc:"Beta-blocker for hypertension and angina" },
  { name:"Concor",        generic:"Bisoprolol Fumarate 5mg",    cat:"Cardiovascular",      sell:10.00, purchase:6.50,  mfr:"Beximco Pharma",  desc:"Selective beta-1 blocker for heart failure" },
  { name:"Statin",        generic:"Atorvastatin 10mg",          cat:"Cardiovascular",      sell:7.00,  purchase:4.50,  mfr:"Square Pharma",   desc:"Statin to lower LDL cholesterol" },
  { name:"Rosucard",      generic:"Rosuvastatin 10mg",          cat:"Cardiovascular",      sell:12.00, purchase:8.00,  mfr:"Incepta Pharma",  desc:"High-potency statin for cholesterol" },
  { name:"Deplatt",       generic:"Clopidogrel 75mg",           cat:"Cardiovascular",      sell:15.00, purchase:10.00, mfr:"Renata Pharma",   desc:"Antiplatelet for heart attack prevention" },

  // ── Antihistamine / Allergy
  { name:"Cetrizin",      generic:"Cetirizine HCl 10mg",        cat:"Antihistamine",       sell:3.00,  purchase:1.80,  mfr:"Square Pharma",   desc:"Non-drowsy antihistamine for allergy relief" },
  { name:"Fexo",          generic:"Fexofenadine HCl 120mg",     cat:"Antihistamine",       sell:8.00,  purchase:5.00,  mfr:"Renata Pharma",   desc:"Long-acting antihistamine for rhinitis and urticaria" },
  { name:"Loratid",       generic:"Loratadine 10mg",            cat:"Antihistamine",       sell:4.00,  purchase:2.50,  mfr:"Incepta Pharma",  desc:"24-hour non-sedating antihistamine" },
  { name:"Montelair",     generic:"Montelukast Sodium 10mg",    cat:"Antihistamine",       sell:12.00, purchase:8.00,  mfr:"Square Pharma",   desc:"Leukotriene antagonist for asthma and allergic rhinitis" },
  { name:"Avil",          generic:"Pheniramine Maleate 25mg",   cat:"Antihistamine",       sell:2.50,  purchase:1.50,  mfr:"J.M.I. Pharma",   desc:"Classic antihistamine for acute allergy" },

  // ── Antifungal
  { name:"Flugal",        generic:"Fluconazole 150mg",          cat:"Antifungal",          sell:15.00, purchase:9.00,  mfr:"Square Pharma",   desc:"Single-dose antifungal for vaginal and oral candidiasis" },
  { name:"Lucan",         generic:"Fluconazole 50mg",           cat:"Antifungal",          sell:8.00,  purchase:5.00,  mfr:"Incepta Pharma",  desc:"Antifungal for systemic and superficial infections" },
  { name:"Clomid",        generic:"Clotrimazole 1% cream 20g",  cat:"Antifungal",          sell:35.00, purchase:22.00, mfr:"Beximco Pharma",  desc:"Topical antifungal for skin fungal infections" },
  { name:"Ketocon",       generic:"Ketoconazole 200mg",         cat:"Antifungal",          sell:12.00, purchase:7.50,  mfr:"Renata Pharma",   desc:"Antifungal for resistant dermatophyte infections" },

  // ── Respiratory
  { name:"Salbutol",      generic:"Salbutamol 2mg",             cat:"Respiratory",         sell:2.00,  purchase:1.00,  mfr:"Square Pharma",   desc:"Bronchodilator for asthma and COPD" },
  { name:"Ventolin",      generic:"Salbutamol 100mcg inhaler",  cat:"Respiratory",         sell:150.00,purchase:100.00,mfr:"GlaxoSmithKline",  desc:"Reliever inhaler for acute asthma" },
  { name:"Aminophylin",   generic:"Aminophylline 100mg",        cat:"Respiratory",         sell:3.00,  purchase:1.50,  mfr:"Opsonin Pharma",  desc:"Bronchodilator for reversible airway obstruction" },
  { name:"Montek",        generic:"Montelukast 5mg (chewable)", cat:"Respiratory",         sell:10.00, purchase:6.50,  mfr:"Incepta Pharma",  desc:"Chewable leukotriene antagonist for children with asthma" },
  { name:"Cefdiel",       generic:"Cefdinir 300mg",             cat:"Respiratory",         sell:45.00, purchase:30.00, mfr:"Renata Pharma",   desc:"Third-gen cephalosporin for respiratory tract infections" },

  // ── Vitamin & Supplement
  { name:"Vitacee",       generic:"Ascorbic Acid 500mg",        cat:"Vitamin & Supplement", sell:4.00, purchase:2.50, mfr:"Square Pharma",   desc:"Vitamin C for immune support and antioxidant protection" },
  { name:"Neuro-B",       generic:"Vitamin B1+B6+B12",          cat:"Vitamin & Supplement", sell:6.00, purchase:3.50, mfr:"Beximco Pharma",  desc:"Neurotropic B-vitamin complex for nerve health" },
  { name:"Calvita",       generic:"Calcium + Vitamin D3",       cat:"Vitamin & Supplement", sell:8.00, purchase:5.00, mfr:"Incepta Pharma",  desc:"Bone health supplement" },
  { name:"Zincovit",      generic:"Zinc Sulphate 20mg",         cat:"Vitamin & Supplement", sell:3.50, purchase:2.00, mfr:"Renata Pharma",   desc:"Zinc supplement for immunity and wound healing" },
  { name:"Ferrous",       generic:"Ferrous Sulphate 200mg",     cat:"Vitamin & Supplement", sell:2.50, purchase:1.50, mfr:"Square Pharma",   desc:"Iron supplement for iron-deficiency anaemia" },
  { name:"Omega-3",       generic:"Fish Oil 1000mg",            cat:"Vitamin & Supplement", sell:12.00,purchase:8.00, mfr:"Beximco Pharma",  desc:"Omega-3 fatty acids for cardiovascular and brain health" },

  // ── Neurological / CNS
  { name:"Clonazem",      generic:"Clonazepam 0.5mg",           cat:"Neurology",           sell:5.00,  purchase:3.00,  mfr:"Square Pharma",   desc:"Benzodiazepine for seizures and panic disorder" },
  { name:"Tegretol",      generic:"Carbamazepine 200mg",        cat:"Neurology",           sell:6.00,  purchase:3.50,  mfr:"Incepta Pharma",  desc:"Anticonvulsant for epilepsy and trigeminal neuralgia" },
  { name:"Serlift",       generic:"Sertraline HCl 50mg",        cat:"Neurology",           sell:15.00, purchase:9.50,  mfr:"Renata Pharma",   desc:"SSRI antidepressant for depression and OCD" },
  { name:"Lexapro",       generic:"Escitalopram 10mg",          cat:"Neurology",           sell:18.00, purchase:12.00, mfr:"Beximco Pharma",  desc:"SSRI for major depressive disorder and anxiety" },
  { name:"Neurotin",      generic:"Gabapentin 300mg",           cat:"Neurology",           sell:20.00, purchase:13.00, mfr:"Square Pharma",   desc:"Anticonvulsant and neuropathic pain treatment" },

  // ── Thyroid
  { name:"Thyron",        generic:"Levothyroxine 50mcg",        cat:"Thyroid",             sell:4.00,  purchase:2.50,  mfr:"Incepta Pharma",  desc:"Thyroid hormone replacement for hypothyroidism" },
  { name:"Carbimazol",    generic:"Carbimazole 5mg",            cat:"Thyroid",             sell:5.00,  purchase:3.00,  mfr:"Square Pharma",   desc:"Antithyroid drug for hyperthyroidism" },

  // ── Dermatology / Topical
  { name:"Betaderm",      generic:"Betamethasone 0.1% cream",   cat:"Dermatology",         sell:25.00, purchase:16.00, mfr:"Opsonin Pharma",  desc:"Topical corticosteroid for skin inflammation" },
  { name:"Fucidin",       generic:"Fusidic Acid 2% cream",      cat:"Dermatology",         sell:30.00, purchase:20.00, mfr:"Beximco Pharma",  desc:"Topical antibiotic for bacterial skin infections" },
  { name:"Whitogel",      generic:"Hydroquinone 2% gel",        cat:"Dermatology",         sell:40.00, purchase:26.00, mfr:"Square Pharma",   desc:"Skin-lightening agent for hyperpigmentation" },

  // ── Urinary / Renal
  { name:"Fludex",        generic:"Furosemide 40mg",            cat:"Urology",             sell:3.50,  purchase:2.00,  mfr:"Incepta Pharma",  desc:"Loop diuretic for oedema and hypertension" },
  { name:"Uromax",        generic:"Tamsulosin HCl 0.4mg",       cat:"Urology",             sell:20.00, purchase:13.00, mfr:"Renata Pharma",   desc:"Alpha-blocker for benign prostatic hyperplasia" },
  { name:"Norflox",       generic:"Norfloxacin 400mg",          cat:"Urology",             sell:6.00,  purchase:3.50,  mfr:"Square Pharma",   desc:"Fluoroquinolone antibiotic for urinary tract infections" },

  // ── Ophthalmic / Eye
  { name:"Tobrex",        generic:"Tobramycin 0.3% eye drops",  cat:"Ophthalmic",          sell:45.00, purchase:30.00, mfr:"Alcon BD",        desc:"Antibiotic eye drops for bacterial conjunctivitis" },
  { name:"Xalatan",       generic:"Latanoprost 0.005% eye drops",cat:"Ophthalmic",         sell:80.00, purchase:55.00, mfr:"Incepta Pharma",  desc:"Prostaglandin analogue for glaucoma" },

  // ── Antiparasitic
  { name:"Mebex",         generic:"Mebendazole 100mg",          cat:"Antiparasitic",       sell:3.00,  purchase:1.50,  mfr:"Square Pharma",   desc:"Broad-spectrum anthelmintic for intestinal worms" },
  { name:"Alben",         generic:"Albendazole 400mg",          cat:"Antiparasitic",       sell:5.00,  purchase:3.00,  mfr:"Beximco Pharma",  desc:"Single-dose deworming tablet" },
  { name:"Flagyl",        generic:"Metronidazole 500mg",        cat:"Antiparasitic",       sell:4.00,  purchase:2.50,  mfr:"Opsonin Pharma",  desc:"Antiprotozoal for giardiasis and amoebiasis" },
];

// ── Category list derived from medicine data ────────────────────────────────
const CATEGORY_NAMES = [...new Set(MEDICINES.map(m => m.cat))].sort();

function randDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function runSeed() {
  await mongoose.connect(MONGODB_URI);
  console.log("✅ Connected to MongoDB");

  // ── Clear only medicine-related data, preserve users/orders/pharmacy ─────
  await Medicine.deleteMany({});
  await Category.deleteMany({});
  await Inventory.deleteMany({});
  console.log("🗑  Cleared old medicines, categories, inventory");

  // ── Create categories ──────────────────────────────────────────────────────
  const catDocs = await Category.insertMany(CATEGORY_NAMES.map(n => ({ categoryName: n })));
  const catMap  = Object.fromEntries(catDocs.map(c => [c.categoryName, c._id]));
  console.log(`📂 Created ${catDocs.length} categories`);

  // ── Resolve pharmacy ──────────────────────────────────────────────────────
  let pharma = await Pharmacy.findOne({});
  if (!pharma) {
    let admin = await User.findOne({ role: "Admin" });
    if (!admin) admin = await User.create({ name: "Admin", email: "admin@medicorx.com", role: "Admin", password: "hashed" });
    pharma = await Pharmacy.create({
      pharmacyId: "PHARMA001", ownerId: admin._id,
      name: "NOOR PHARMA", licenseNo: "LIC-001",
      address: "Dhaka, Bangladesh", status: "Approved"
    });
    console.log("🏥 Created pharmacy");
  }

  // ── Insert medicines + inventory ──────────────────────────────────────────
  const expStart = new Date("2026-12-01");
  const expEnd   = new Date("2028-12-31");
  let i = 1;

  for (const m of MEDICINES) {
    const catId = catMap[m.cat] || catDocs[0]._id;
    const med   = await Medicine.create({
      name: m.name, genericName: m.generic,
      categoryId: catId, description: m.desc,
    });
    const qty = Math.floor(Math.random() * 451) + 50; // 50–500
    await Inventory.create({
      pharmacyId:    pharma._id,
      medicineId:    med._id,
      batchNo:       `BT-2025-${String(i).padStart(3, "0")}`,
      expiryDate:    randDate(expStart, expEnd),
      purchasePrice: m.purchase,
      sellingPrice:  m.sell,
      quantity:      qty,
    });
    i++;
  }

  const total = await Medicine.countDocuments();
  console.log(`✅ Seeded ${total} medicines across ${catDocs.length} categories`);
  await mongoose.disconnect();
  console.log("🔌 Disconnected");
}

runSeed().catch(e => { console.error(e); process.exit(1); });
