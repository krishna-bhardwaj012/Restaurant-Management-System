const db = require('../config/db');

/*
====================================
 CREATE NOTIFICATION
 Types: INFO | WARNING | ALERT
====================================
*/
const createNotification = async (message, type = 'INFO') => {
  await db.query(
    'INSERT INTO notifications (message, type) VALUES (?, ?)',
    [message, type]
  );
};

/*
====================================
 FETCH ALL NOTIFICATIONS
====================================
*/
const getNotifications = async () => {
  const [rows] = await db.query(
    'SELECT * FROM notifications ORDER BY created_at DESC'
  );
  return rows;
};

/*
====================================
 MARK NOTIFICATION AS READ
====================================
*/
const markNotificationAsRead = async (id) => {
  await db.query(
    'UPDATE notifications SET is_read = TRUE WHERE id = ?',
    [id]
  );
};

/*
====================================
 BACKGROUND TASK:
 CHECK PENDING BILLS
------------------------------------
 - Finds tables stuck in BILL_REQUESTED
 - Older than 5 minutes
 - Creates ALERT notification
====================================
*/
const checkPendingBills = async () => {
  try {
    const [rows] = await db.query(`
      SELECT 
        rt.table_number,
        o.id AS order_id,
        TIMESTAMPDIFF(MINUTE, o.created_at, NOW()) AS minutes_pending
      FROM restaurant_tables rt
      JOIN orders o ON o.table_id = rt.id
      WHERE rt.status = 'BILL_REQUESTED'
        AND o.created_at < NOW() - INTERVAL 5 MINUTE
    `);

    for (const row of rows) {
      const message = `Table ${row.table_number} has pending bill for ${row.minutes_pending} minutes (Order #${row.order_id})`;

      await createNotification(message, 'ALERT');
    }
  } catch (error) {
    console.error('❌ Pending bill check failed:', error.message);
  }
};

module.exports = {
  createNotification,
  getNotifications,
  markNotificationAsRead,
  checkPendingBills
};
