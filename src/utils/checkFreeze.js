const pool = require("../config/db");

const checkFreeze = async () => {
  const result = await pool.query("SELECT * FROM system_settings LIMIT 1");
  const settings = result.rows[0];

  if (!settings) return;

  if (settings.is_frozen) {
    if (settings.freeze_until && new Date() > settings.freeze_until) {
      await pool.query("UPDATE system_settings SET is_frozen=false");
      return;
    }
    throw new Error("System is frozen");
  }
};

module.exports = checkFreeze;