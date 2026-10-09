import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('DATABASE_URL is missing from environment variables!');
}

export const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false,
  },
});

export const query = (text, params) => pool.query(text, params);

const now = new Date();
const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const prevDateObj = new Date(now.getFullYear(), now.getMonth() - 1, 1);
const prevMonthStr = `${prevDateObj.getFullYear()}-${String(prevDateObj.getMonth() + 1).padStart(2, '0')}`;
const currentDayStr = String(now.getDate()).padStart(2, '0');

const INITIAL_SETTINGS = {
  userName: 'Maneesh',
  monthlyIncome: 50000,
  monthlyBudget: 15000,
  currency: '₹',
};

const INITIAL_PAYMENTS = [
  { id: 'pay-1', name: 'Slice', amount: 1000, dueDay: 4, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-2', name: 'Moneyview', amount: 3190, dueDay: 4, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-3', name: 'Paytm Postpaid', amount: 2450, dueDay: 7, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-4', name: 'KreditBee', amount: 1000, dueDay: 9, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-5', name: 'LazyPay', amount: 1500, dueDay: 16, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-6', name: 'Pocketly', amount: 3535, dueDay: 17, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-7', name: 'Credit Card', amount: 1500, dueDay: 20, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-8', name: 'LazyPay', amount: 1500, dueDay: 30, frequency: 'Monthly', paidMonths: [] },
  { id: 'pay-9', name: 'Rent', amount: 10000, dueDay: 30, frequency: 'Monthly', paidMonths: [] },
];

const INITIAL_RECURRING_EXPENSES = [
  { id: 'rec-1', name: 'Netflix', amount: 649, dueDay: 5, frequency: 'Every month', category: 'Subscriptions' },
  { id: 'rec-2', name: 'Gym', amount: 1000, dueDay: 1, frequency: 'Every month', category: 'Health' },
  { id: 'rec-3', name: 'Electricity', amount: 2000, dueDay: 10, frequency: 'Every month', category: 'Bills' },
];

const INITIAL_EXPENSES = [
  { id: 'exp-1', amount: 250, category: 'Food', description: 'Lunch', date: `${currentMonthStr}-${currentDayStr}`, paymentMethod: 'UPI', note: 'Swiggy order' },
  { id: 'exp-2', amount: 320, category: 'Travel', description: 'Uber', date: `${currentMonthStr}-${currentDayStr}`, paymentMethod: 'UPI', note: 'Commute to office' },
  { id: 'exp-3', amount: 899, category: 'Shopping', description: 'Amazon', date: `${currentMonthStr}-${currentDayStr}`, paymentMethod: 'Credit Card', note: 'Wireless mouse' },
  { id: 'exp-4', amount: 120, category: 'Food', description: 'Breakfast', date: `${currentMonthStr}-25`, paymentMethod: 'UPI', note: 'South Indian Dosa' },
  { id: 'exp-5', amount: 1780, category: 'Travel', description: 'Fuel', date: `${currentMonthStr}-23`, paymentMethod: 'Debit Card', note: 'HP Petrol Pump' },
  { id: 'exp-6', amount: 1800, category: 'Food', description: 'Monthly Groceries', date: `${currentMonthStr}-20`, paymentMethod: 'UPI', note: 'Blinkit staples' },
  { id: 'exp-7', amount: 951, category: 'Shopping', description: 'Zara', date: `${currentMonthStr}-18`, paymentMethod: 'Credit Card', note: 'Cotton T-Shirt' },
  { id: 'exp-8', amount: 649, category: 'Subscriptions', description: 'Netflix Premium', date: `${currentMonthStr}-05`, paymentMethod: 'Credit Card', note: 'Monthly recurring' },
  { id: 'exp-9', amount: 1000, category: 'Health', description: 'Gym Membership', date: `${currentMonthStr}-01`, paymentMethod: 'UPI', note: 'Gold\'s Gym' },
  { id: 'exp-10', amount: 1200, category: 'Bills', description: 'Electricity & Internet', date: `${currentMonthStr}-10`, paymentMethod: 'Bank Transfer', note: 'Airtel Broadband + BESCOM' },
  { id: 'exp-11', amount: 2080, category: 'Food', description: 'Team Dinner', date: `${currentMonthStr}-14`, paymentMethod: 'Credit Card', note: 'Weekend dining' },
  { id: 'exp-12', amount: 1301, category: 'Other', description: 'Personal Care & Pharmacy', date: `${currentMonthStr}-12`, paymentMethod: 'UPI', note: 'Apollo Pharmacy' },
  { id: 'exp-prev-1', amount: 4100, category: 'Food', description: 'Groceries & Dining', date: `${prevMonthStr}-15`, paymentMethod: 'UPI' },
  { id: 'exp-prev-2', amount: 1950, category: 'Travel', description: 'Cab & Metro', date: `${prevMonthStr}-20`, paymentMethod: 'UPI' },
  { id: 'exp-prev-3', amount: 1600, category: 'Shopping', description: 'Clothing', date: `${prevMonthStr}-10`, paymentMethod: 'Credit Card' },
  { id: 'exp-prev-4', amount: 1400, category: 'Bills', description: 'Utility Bills', date: `${prevMonthStr}-05`, paymentMethod: 'UPI' },
  { id: 'exp-prev-5', amount: 1200, category: 'Subscriptions', description: 'Streaming & Apps', date: `${prevMonthStr}-01`, paymentMethod: 'Credit Card' },
];

const INITIAL_DEBTS = [
  {
    id: 'debt-1',
    personName: 'Rahul Sharma',
    type: 'given',
    amount: 5000,
    date: `${currentMonthStr}-01`,
    dueDate: `${currentMonthStr}-28`,
    description: 'Emergency medical expense loan',
    phoneNumber: '+91 98765 43210',
    notes: 'Promised to repay before month end via GPay.',
    status: 'partially_paid',
    repayments: [
      {
        id: 'rep-1',
        debtId: 'debt-1',
        amount: 2000,
        date: `${currentMonthStr}-05`,
        paymentMethod: 'UPI',
        notes: 'First installment received',
      },
    ],
  },
  {
    id: 'debt-2',
    personName: 'Priya Verma',
    type: 'given',
    amount: 12000,
    date: `${currentMonthStr}-02`,
    dueDate: `${currentMonthStr}-20`,
    description: 'Goa Trip Booking Advance',
    phoneNumber: '+91 98123 45678',
    notes: 'Lent for hotel booking',
    status: 'pending',
    repayments: [],
  },
  {
    id: 'debt-3',
    personName: 'Amit Patel',
    type: 'borrowed',
    amount: 8000,
    date: `${prevMonthStr}-15`,
    dueDate: `${currentMonthStr}-05`,
    description: 'Laptop repair charge',
    phoneNumber: '+91 97112 23344',
    notes: 'Borrowed during tech conference',
    status: 'pending',
    repayments: [],
  },
  {
    id: 'debt-4',
    personName: 'Sneha Reddy',
    type: 'given',
    amount: 3500,
    date: `${prevMonthStr}-10`,
    dueDate: `${currentMonthStr}-10`,
    description: 'Concert tickets purchase',
    phoneNumber: '+91 99887 76655',
    notes: 'Settled full amount on time',
    status: 'fully_paid',
    repayments: [
      {
        id: 'rep-2',
        debtId: 'debt-4',
        amount: 3500,
        date: `${currentMonthStr}-08`,
        paymentMethod: 'UPI',
        notes: 'Full payment clear',
      },
    ],
  },
];

export async function initDb() {
  const client = await pool.connect();
  try {
    console.log('⚡ Initializing Neon PostgreSQL Database Schema...');

    // Create tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id VARCHAR(100) PRIMARY KEY,
        amount NUMERIC(12, 2) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        date VARCHAR(20) NOT NULL,
        payment_method VARCHAR(100) NOT NULL,
        note TEXT,
        recurring BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS payments (
        id VARCHAR(100) PRIMARY KEY,
        name TEXT NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        due_day INT NOT NULL,
        due_date VARCHAR(20),
        frequency VARCHAR(50) NOT NULL DEFAULT 'Monthly',
        status VARCHAR(50),
        paid_months TEXT[] DEFAULT '{}',
        category VARCHAR(100),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS recurring_expenses (
        id VARCHAR(100) PRIMARY KEY,
        name TEXT NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        due_day INT NOT NULL,
        frequency VARCHAR(50) NOT NULL,
        category VARCHAR(100) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS user_settings (
        id INT PRIMARY KEY DEFAULT 1,
        user_name TEXT NOT NULL,
        monthly_income NUMERIC(12, 2) NOT NULL,
        monthly_budget NUMERIC(12, 2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT '₹',
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS debts (
        id VARCHAR(100) PRIMARY KEY,
        person_name TEXT NOT NULL,
        type VARCHAR(20) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        date VARCHAR(20) NOT NULL,
        due_date VARCHAR(20) NOT NULL,
        description TEXT NOT NULL,
        phone_number VARCHAR(50),
        notes TEXT,
        status VARCHAR(30) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS debt_repayments (
        id VARCHAR(100) PRIMARY KEY,
        debt_id VARCHAR(100) NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
        amount NUMERIC(12, 2) NOT NULL,
        date VARCHAR(20) NOT NULL,
        payment_method VARCHAR(100) NOT NULL,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed User Settings
    const settingsCheck = await client.query('SELECT COUNT(*) FROM user_settings');
    if (parseInt(settingsCheck.rows[0].count, 10) === 0) {
      console.log('Seeding initial User Settings...');
      await client.query(
        `INSERT INTO user_settings (id, user_name, monthly_income, monthly_budget, currency)
         VALUES (1, $1, $2, $3, $4) ON CONFLICT (id) DO NOTHING`,
        [INITIAL_SETTINGS.userName, INITIAL_SETTINGS.monthlyIncome, INITIAL_SETTINGS.monthlyBudget, INITIAL_SETTINGS.currency]
      );
    }

    // Seed Payments
    const paymentsCheck = await client.query('SELECT COUNT(*) FROM payments');
    if (parseInt(paymentsCheck.rows[0].count, 10) === 0) {
      console.log('Seeding initial Payments...');
      for (const p of INITIAL_PAYMENTS) {
        await client.query(
          `INSERT INTO payments (id, name, amount, due_day, frequency, paid_months)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
          [p.id, p.name, p.amount, p.dueDay, p.frequency, p.paidMonths]
        );
      }
    }

    // Seed Recurring Expenses
    const recCheck = await client.query('SELECT COUNT(*) FROM recurring_expenses');
    if (parseInt(recCheck.rows[0].count, 10) === 0) {
      console.log('Seeding initial Recurring Expenses...');
      for (const r of INITIAL_RECURRING_EXPENSES) {
        await client.query(
          `INSERT INTO recurring_expenses (id, name, amount, due_day, frequency, category)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
          [r.id, r.name, r.amount, r.dueDay, r.frequency, r.category]
        );
      }
    }

    // Seed Expenses
    const expCheck = await client.query('SELECT COUNT(*) FROM expenses');
    if (parseInt(expCheck.rows[0].count, 10) === 0) {
      console.log('Seeding initial Expenses...');
      for (const e of INITIAL_EXPENSES) {
        await client.query(
          `INSERT INTO expenses (id, amount, category, description, date, payment_method, note, recurring)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
          [e.id, e.amount, e.category, e.description, e.date, e.paymentMethod, e.note || null, e.recurring || false]
        );
      }
    }

    // Seed Debts & Repayments
    const debtsCheck = await client.query('SELECT COUNT(*) FROM debts');
    if (parseInt(debtsCheck.rows[0].count, 10) === 0) {
      console.log('Seeding initial Debts & Repayments...');
      for (const d of INITIAL_DEBTS) {
        await client.query(
          `INSERT INTO debts (id, person_name, type, amount, date, due_date, description, phone_number, notes, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (id) DO NOTHING`,
          [d.id, d.personName, d.type, d.amount, d.date, d.dueDate, d.description, d.phoneNumber || null, d.notes || null, d.status]
        );
        for (const rep of d.repayments) {
          await client.query(
            `INSERT INTO debt_repayments (id, debt_id, amount, date, payment_method, notes)
             VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
            [rep.id, rep.debtId, rep.amount, rep.date, rep.paymentMethod, rep.notes || null]
          );
        }
      }
    }

    console.log('✅ Neon PostgreSQL Database ready and initialized!');
  } catch (err) {
    console.error('❌ Error initializing Neon PostgreSQL Database:', err);
    throw err;
  } finally {
    client.release();
  }
}

let initDbPromise = null;
export function ensureDbInitialized() {
  if (!initDbPromise) {
    initDbPromise = initDb().catch((err) => {
      initDbPromise = null;
      throw err;
    });
  }
  return initDbPromise;
}
