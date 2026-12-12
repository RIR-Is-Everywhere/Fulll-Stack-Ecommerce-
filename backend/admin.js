const express = require('express');
const router = express.Router();
const { User, Order, getDatabaseMode, getDatabaseName } = require('./db');

// Middleware: require admin login (checks localStorage or session)
function ensureAdminLoggedIn(req, res, next) {
  // Accept a simple secret header for basic auth in dev
  const adminToken = req.headers['x-admin-token'];
  const expectedToken = process.env.ADMIN_SECRET_TOKEN;
  if (!expectedToken) {
    // If no env var set, allow access (dev mode fallback)
    return next();
  }
  if (adminToken !== expectedToken) {
    return res.status(401).json({ error: 'Unauthorized: admin token required' });
  }
  next();
}

// Helper to get all users & orders supporting both MongoDB & SQLite
async function getAllData() {
  const mode = getDatabaseMode();
  let users = [];
  let orders = [];

  if (mode === 'mongodb') {
    users = await User.find({}).lean();
    users = users.map(u => ({ id: String(u._id), name: u.name, email: u.email, createdAt: u.createdAt }));

    orders = await Order.find({}).lean();
    orders = orders.map(o => ({
      id: String(o._id),
      userId: String(o.userId),
      items: o.items || [],
      total: Number(o.total || 0),
      status: o.status || 'placed',
      delivery: o.delivery || null,
      paymentMethod: o.paymentMethod || '',
      createdAt: o.createdAt
    }));
  } else {
    // SQLite
    const { DatabaseSync } = require('node:sqlite');
    const path = require('path');
    const dbPath = path.join(__dirname, 'data', 'store.db');
    const db = new DatabaseSync(dbPath);

    const userRows = db.prepare('SELECT id, name, email, created_at FROM users ORDER BY id DESC').all();
    users = userRows.map(u => ({ id: String(u.id), name: u.name, email: u.email, createdAt: u.created_at }));

    const orderRows = db.prepare('SELECT id, user_id, items_json, total, status, delivery_json, payment_method, created_at FROM orders ORDER BY id DESC').all();
    orders = orderRows.map(o => {
      let items = [];
      let delivery = null;
      try { items = JSON.parse(o.items_json || '[]'); } catch {}
      try { delivery = o.delivery_json ? JSON.parse(o.delivery_json) : null; } catch {}
      return {
        id: String(o.id),
        userId: String(o.user_id),
        items,
        total: Number(o.total || 0),
        status: o.status || 'placed',
        delivery,
        paymentMethod: o.payment_method || '',
        createdAt: o.created_at
      };
    });
  }

  return { users, orders };
}

// Admin API: JSON endpoint
router.get('/api', ensureAdminLoggedIn, async (req, res) => {
  try {
    const data = await getAllData();
    res.json({
      mode: getDatabaseMode(),
      database: getDatabaseName(),
      ...data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Dashboard UI (HTML page)
router.get('/', ensureAdminLoggedIn, async (req, res) => {
  try {
    const { users, orders } = await getAllData();
    const mode = getDatabaseMode();

    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>E-Commerce Admin Dashboard</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: #f8f9fa; font-family: system-ui, -apple-system, sans-serif; }
    .navbar { background: #7a1f3d !important; }
    .card { border: none; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); margin-bottom: 24px; }
    .table th { font-weight: 600; color: #495057; background: #f1f3f5 !important; }
    .badge-status { font-size: 0.85rem; padding: 6px 12px; border-radius: 20px; }
  </style>
</head>
<body>
  <nav class="navbar navbar-dark px-4 py-3 mb-4">
    <span class="navbar-brand mb-0 h1 fs-4">🛍️ Store Admin Panel</span>
    <span class="text-white small">Mode: <strong>${mode}</strong> | Database: ${getDatabaseName()}</span>
  </nav>

  <div class="container-fluid px-4">
    <div class="row mb-4">
      <div class="col-md-4">
        <div class="card p-3 bg-white border-start border-4 border-primary">
          <h6 class="text-muted mb-1">Total Users</h6>
          <h3 class="fw-bold mb-0">${users.length}</h3>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card p-3 bg-white border-start border-4 border-success">
          <h6 class="text-muted mb-1">Total Orders</h6>
          <h3 class="fw-bold mb-0">${orders.length}</h3>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card p-3 bg-white border-start border-4 border-warning">
          <h6 class="text-muted mb-1">Total Revenue</h6>
          <h3 class="fw-bold mb-0">$${orders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</h3>
        </div>
      </div>
    </div>

    <div class="row">
      <!-- Orders Table -->
      <div class="col-lg-8">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title fw-bold mb-3">📦 Customer Orders</h5>
            <div class="table-responsive">
              <table class="table align-middle">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer / Phone</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  ${orders.length === 0 ? '<tr><td colspan="7" class="text-center text-muted py-4">No orders placed yet.</td></tr>' :
                    orders.map(o => `
                      <tr>
                        <td class="fw-bold">#${o.id}</td>
                        <td>
                          <div>${o.delivery?.name || 'Customer #' + o.userId}</div>
                          <small class="text-muted">${o.delivery?.phone || 'No phone'}</small>
                        </td>
                        <td>${o.items.reduce((s, i) => s + i.quantity, 0)} items</td>
                        <td class="fw-bold text-success">$${o.total.toFixed(2)}</td>
                        <td><span class="badge bg-light text-dark border">${o.paymentMethod || 'COD'}</span></td>
                        <td><span class="badge bg-success-subtle text-success badge-status">${o.status}</span></td>
                        <td><small class="text-muted">${o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'N/A'}</small></td>
                      </tr>
                    `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Users Table -->
      <div class="col-lg-4">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title fw-bold mb-3">👥 Registered Users</h5>
            <div class="table-responsive">
              <table class="table align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  ${users.length === 0 ? '<tr><td colspan="3" class="text-center text-muted py-4">No registered users yet.</td></tr>' :
                    users.map(u => `
                      <tr>
                        <td>
                          <div class="fw-bold">${u.name}</div>
                          <small class="text-muted">ID: ${u.id}</small>
                        </td>
                        <td class="text-break">${u.email}</td>
                        <td><small class="text-muted">${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}</small></td>
                      </tr>
                    `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
    `);
  } catch (error) {
    res.status(500).send(`Error rendering admin dashboard: ${error.message}`);
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'ok', mode: getDatabaseMode(), timestamp: new Date().toISOString() });
});

module.exports = router;