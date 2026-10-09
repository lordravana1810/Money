import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb, ensureDbInitialized, query } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Middleware to ensure DB schema is ready before serving requests
app.use(async (req, res, next) => {
  try {
    await ensureDbInitialized();
    next();
  } catch (err) {
    console.error('DB Initialization error:', err);
    res.status(500).json({ error: 'Database connection error' });
  }
});

// Helper formatting functions
const formatExpense = (row) => ({
  id: row.id,
  amount: parseFloat(row.amount),
  category: row.category,
  description: row.description,
  date: row.date,
  paymentMethod: row.payment_method,
  note: row.note || undefined,
  recurring: row.recurring || false,
});

const formatPayment = (row) => ({
  id: row.id,
  name: row.name,
  amount: parseFloat(row.amount),
  dueDay: parseInt(row.due_day, 10),
  dueDate: row.due_date || undefined,
  frequency: row.frequency,
  status: row.status || undefined,
  paidMonths: row.paid_months || [],
  category: row.category || undefined,
});

const formatRecurring = (row) => ({
  id: row.id,
  name: row.name,
  amount: parseFloat(row.amount),
  dueDay: parseInt(row.due_day, 10),
  frequency: row.frequency,
  category: row.category,
});

const formatSettings = (row) => ({
  userName: row.user_name,
  monthlyIncome: parseFloat(row.monthly_income),
  monthlyBudget: parseFloat(row.monthly_budget),
  currency: row.currency,
});

const formatRepayment = (row) => ({
  id: row.id,
  debtId: row.debt_id,
  amount: parseFloat(row.amount),
  date: row.date,
  paymentMethod: row.payment_method,
  notes: row.notes || undefined,
  createdAt: row.created_at,
});

const formatDebt = (row, repayments = []) => ({
  id: row.id,
  personName: row.person_name,
  type: row.type,
  amount: parseFloat(row.amount),
  date: row.date,
  dueDate: row.due_date,
  description: row.description,
  phoneNumber: row.phone_number || undefined,
  notes: row.notes || undefined,
  status: row.status,
  repayments: repayments.map(formatRepayment),
  createdAt: row.created_at,
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const result = await query('SELECT NOW()');
    res.json({ status: 'ok', database: 'connected', time: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// GET all data combined (for fast initial load)
app.get('/api/bootstrap', async (req, res) => {
  try {
    const [expRes, payRes, recRes, setRes, debtRes, repRes] = await Promise.all([
      query('SELECT * FROM expenses ORDER BY date DESC, created_at DESC'),
      query('SELECT * FROM payments ORDER BY due_day ASC'),
      query('SELECT * FROM recurring_expenses ORDER BY due_day ASC'),
      query('SELECT * FROM user_settings WHERE id = 1'),
      query('SELECT * FROM debts ORDER BY created_at DESC'),
      query('SELECT * FROM debt_repayments ORDER BY created_at ASC'),
    ]);

    const repaymentsByDebt = {};
    repRes.rows.forEach(r => {
      if (!repaymentsByDebt[r.debt_id]) repaymentsByDebt[r.debt_id] = [];
      repaymentsByDebt[r.debt_id].push(r);
    });

    const formattedDebts = debtRes.rows.map(d => formatDebt(d, repaymentsByDebt[d.id] || []));

    res.json({
      expenses: expRes.rows.map(formatExpense),
      payments: payRes.rows.map(formatPayment),
      recurringExpenses: recRes.rows.map(formatRecurring),
      settings: setRes.rows.length ? formatSettings(setRes.rows[0]) : null,
      debts: formattedDebts,
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: err.message });
  }
});

// EXPENSES ENDPOINTS
app.get('/api/expenses', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM expenses ORDER BY date DESC, created_at DESC');
    res.json(rows.map(formatExpense));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/expenses', async (req, res) => {
  const { amount, category, description, date, paymentMethod, note, recurring } = req.body;
  const id = 'exp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
  try {
    const { rows } = await query(
      `INSERT INTO expenses (id, amount, category, description, date, payment_method, note, recurring)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [id, amount, category, description, date, paymentMethod, note || null, recurring || false]
    );
    res.status(201).json(formatExpense(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/expenses/:id', async (req, res) => {
  const { id } = req.params;
  const { amount, category, description, date, paymentMethod, note, recurring } = req.body;
  try {
    const { rows } = await query(
      `UPDATE expenses
       SET amount = COALESCE($1, amount),
           category = COALESCE($2, category),
           description = COALESCE($3, description),
           date = COALESCE($4, date),
           payment_method = COALESCE($5, payment_method),
           note = COALESCE($6, note),
           recurring = COALESCE($7, recurring)
       WHERE id = $8
       RETURNING *`,
      [amount, category, description, date, paymentMethod, note, recurring, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Expense not found' });
    res.json(formatExpense(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/expenses/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM expenses WHERE id = $1', [id]);
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PAYMENTS ENDPOINTS
app.get('/api/payments', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM payments ORDER BY due_day ASC');
    res.json(rows.map(formatPayment));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/payments', async (req, res) => {
  const { name, amount, dueDay, dueDate, frequency, paidMonths, category } = req.body;
  const id = 'pay-' + Date.now();
  try {
    const { rows } = await query(
      `INSERT INTO payments (id, name, amount, due_day, due_date, frequency, paid_months, category)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [id, name, amount, dueDay, dueDate || null, frequency || 'Monthly', paidMonths || [], category || null]
    );
    res.status(201).json(formatPayment(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/payments/:id', async (req, res) => {
  const { id } = req.params;
  const { name, amount, dueDay, dueDate, frequency, paidMonths, category } = req.body;
  try {
    const { rows } = await query(
      `UPDATE payments
       SET name = COALESCE($1, name),
           amount = COALESCE($2, amount),
           due_day = COALESCE($3, due_day),
           due_date = COALESCE($4, due_date),
           frequency = COALESCE($5, frequency),
           paid_months = COALESCE($6, paid_months),
           category = COALESCE($7, category)
       WHERE id = $8
       RETURNING *`,
      [name, amount, dueDay, dueDate, frequency, paidMonths, category, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Payment not found' });
    res.json(formatPayment(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/payments/:id/toggle-paid', async (req, res) => {
  const { id } = req.params;
  const { month } = req.body; // YYYY-MM
  if (!month) return res.status(400).json({ error: 'Month parameter is required' });
  try {
    const getRes = await query('SELECT paid_months FROM payments WHERE id = $1', [id]);
    if (!getRes.rows.length) return res.status(404).json({ error: 'Payment not found' });
    
    let paidMonths = getRes.rows[0].paid_months || [];
    if (paidMonths.includes(month)) {
      paidMonths = paidMonths.filter(m => m !== month);
    } else {
      paidMonths = [...paidMonths, month];
    }

    const { rows } = await query(
      'UPDATE payments SET paid_months = $1 WHERE id = $2 RETURNING *',
      [paidMonths, id]
    );
    res.json(formatPayment(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/payments/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM payments WHERE id = $1', [id]);
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RECURRING EXPENSES ENDPOINTS
app.get('/api/recurring', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM recurring_expenses ORDER BY due_day ASC');
    res.json(rows.map(formatRecurring));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/recurring', async (req, res) => {
  const { name, amount, dueDay, frequency, category } = req.body;
  const id = 'rec-' + Date.now();
  try {
    const { rows } = await query(
      `INSERT INTO recurring_expenses (id, name, amount, due_day, frequency, category)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, name, amount, dueDay, frequency, category]
    );
    res.status(201).json(formatRecurring(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/recurring/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM recurring_expenses WHERE id = $1', [id]);
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// USER SETTINGS ENDPOINTS
app.get('/api/settings', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM user_settings WHERE id = 1');
    if (!rows.length) return res.status(404).json({ error: 'Settings not found' });
    res.json(formatSettings(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', async (req, res) => {
  const { userName, monthlyIncome, monthlyBudget, currency } = req.body;
  try {
    const { rows } = await query(
      `UPDATE user_settings
       SET user_name = COALESCE($1, user_name),
           monthly_income = COALESCE($2, monthly_income),
           monthly_budget = COALESCE($3, monthly_budget),
           currency = COALESCE($4, currency),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = 1
       RETURNING *`,
      [userName, monthlyIncome, monthlyBudget, currency]
    );
    res.json(formatSettings(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DEBTS ENDPOINTS
app.get('/api/debts', async (req, res) => {
  try {
    const { rows: debts } = await query('SELECT * FROM debts ORDER BY created_at DESC');
    const { rows: reps } = await query('SELECT * FROM debt_repayments ORDER BY created_at ASC');
    const repaymentsByDebt = {};
    reps.forEach(r => {
      if (!repaymentsByDebt[r.debt_id]) repaymentsByDebt[r.debt_id] = [];
      repaymentsByDebt[r.debt_id].push(r);
    });
    res.json(debts.map(d => formatDebt(d, repaymentsByDebt[d.id] || [])));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/debts', async (req, res) => {
  const { personName, type, amount, date, dueDate, description, phoneNumber, notes, status } = req.body;
  const id = 'debt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
  try {
    const { rows } = await query(
      `INSERT INTO debts (id, person_name, type, amount, date, due_date, description, phone_number, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [id, personName, type, amount, date, dueDate, description, phoneNumber || null, notes || null, status || 'pending']
    );
    res.status(201).json(formatDebt(rows[0], []));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/debts/:id', async (req, res) => {
  const { id } = req.params;
  const { personName, type, amount, date, dueDate, description, phoneNumber, notes, status } = req.body;
  try {
    const { rows } = await query(
      `UPDATE debts
       SET person_name = COALESCE($1, person_name),
           type = COALESCE($2, type),
           amount = COALESCE($3, amount),
           date = COALESCE($4, date),
           due_date = COALESCE($5, due_date),
           description = COALESCE($6, description),
           phone_number = COALESCE($7, phone_number),
           notes = COALESCE($8, notes),
           status = COALESCE($9, status)
       WHERE id = $10
       RETURNING *`,
      [personName, type, amount, date, dueDate, description, phoneNumber, notes, status, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Debt record not found' });
    const { rows: reps } = await query('SELECT * FROM debt_repayments WHERE debt_id = $1 ORDER BY created_at ASC', [id]);
    res.json(formatDebt(rows[0], reps));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/debts/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM debts WHERE id = $1', [id]);
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REPAYMENTS ENDPOINTS
app.post('/api/debts/:debtId/repayments', async (req, res) => {
  const { debtId } = req.params;
  const { amount, date, paymentMethod, notes } = req.body;
  const id = 'rep-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
  try {
    await query(
      `INSERT INTO debt_repayments (id, debt_id, amount, date, payment_method, notes)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, debtId, amount, date, paymentMethod, notes || null]
    );

    // Fetch debt details & all repayments to update status
    const debtRes = await query('SELECT * FROM debts WHERE id = $1', [debtId]);
    if (!debtRes.rows.length) return res.status(404).json({ error: 'Debt not found' });

    const repRes = await query('SELECT * FROM debt_repayments WHERE debt_id = $1', [debtId]);
    const totalRepaid = repRes.rows.reduce((sum, r) => sum + parseFloat(r.amount), 0);
    const origAmount = parseFloat(debtRes.rows[0].amount);

    let newStatus = 'pending';
    if (totalRepaid >= origAmount) {
      newStatus = 'fully_paid';
    } else if (totalRepaid > 0) {
      newStatus = 'partially_paid';
    }

    const updatedDebtRes = await query('UPDATE debts SET status = $1 WHERE id = $2 RETURNING *', [newStatus, debtId]);
    res.status(201).json(formatDebt(updatedDebtRes.rows[0], repRes.rows));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/debts/repayments/:repaymentId', async (req, res) => {
  const { repaymentId } = req.params;
  try {
    const repRes = await query('SELECT debt_id FROM debt_repayments WHERE id = $1', [repaymentId]);
    if (!repRes.rows.length) return res.status(404).json({ error: 'Repayment not found' });
    const debtId = repRes.rows[0].debt_id;

    await query('DELETE FROM debt_repayments WHERE id = $1', [repaymentId]);

    // Recalculate status
    const debtRes = await query('SELECT * FROM debts WHERE id = $1', [debtId]);
    const remainingReps = await query('SELECT * FROM debt_repayments WHERE debt_id = $1', [debtId]);
    const totalRepaid = remainingReps.rows.reduce((sum, r) => sum + parseFloat(r.amount), 0);
    const origAmount = parseFloat(debtRes.rows[0].amount);

    let newStatus = 'pending';
    if (totalRepaid >= origAmount) {
      newStatus = 'fully_paid';
    } else if (totalRepaid > 0) {
      newStatus = 'partially_paid';
    }

    const updatedDebtRes = await query('UPDATE debts SET status = $1 WHERE id = $2 RETURNING *', [newStatus, debtId]);
    res.json(formatDebt(updatedDebtRes.rows[0], remainingReps.rows));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RESET & IMPORT ENDPOINTS
app.post('/api/reset', async (req, res) => {
  try {
    await query('TRUNCATE TABLE expenses, payments, recurring_expenses, user_settings, debts, debt_repayments RESTART IDENTITY CASCADE');
    await initDb();
    res.json({ success: true, message: 'Database reset to default seed data' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/import', async (req, res) => {
  const { expenses, payments, recurringExpenses, settings, debts } = req.body;
  try {
    await query('TRUNCATE TABLE expenses, payments, recurring_expenses, user_settings, debts, debt_repayments RESTART IDENTITY CASCADE');
    
    if (settings) {
      await query(
        `INSERT INTO user_settings (id, user_name, monthly_income, monthly_budget, currency)
         VALUES (1, $1, $2, $3, $4)`,
        [settings.userName, settings.monthlyIncome, settings.monthlyBudget, settings.currency]
      );
    }
    
    if (expenses && Array.isArray(expenses)) {
      for (const e of expenses) {
        await query(
          `INSERT INTO expenses (id, amount, category, description, date, payment_method, note, recurring)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [e.id, e.amount, e.category, e.description, e.date, e.paymentMethod, e.note || null, e.recurring || false]
        );
      }
    }

    if (payments && Array.isArray(payments)) {
      for (const p of payments) {
        await query(
          `INSERT INTO payments (id, name, amount, due_day, due_date, frequency, paid_months, category)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [p.id, p.name, p.amount, p.dueDay, p.dueDate || null, p.frequency || 'Monthly', p.paidMonths || [], p.category || null]
        );
      }
    }

    if (recurringExpenses && Array.isArray(recurringExpenses)) {
      for (const r of recurringExpenses) {
        await query(
          `INSERT INTO recurring_expenses (id, name, amount, due_day, frequency, category)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [r.id, r.name, r.amount, r.dueDay, r.frequency, r.category]
        );
      }
    }

    if (debts && Array.isArray(debts)) {
      for (const d of debts) {
        await query(
          `INSERT INTO debts (id, person_name, type, amount, date, due_date, description, phone_number, notes, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [d.id, d.personName, d.type, d.amount, d.date, d.dueDate, d.description, d.phoneNumber || null, d.notes || null, d.status]
        );
        if (d.repayments && Array.isArray(d.repayments)) {
          for (const rep of d.repayments) {
            await query(
              `INSERT INTO debt_repayments (id, debt_id, amount, date, payment_method, notes)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [rep.id, d.id, rep.amount, rep.date, rep.paymentMethod, rep.notes || null]
            );
          }
        }
      }
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server locally if run directly
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Expense Tracker Backend Server running on http://localhost:${PORT}`);
  });
}

export default app;
