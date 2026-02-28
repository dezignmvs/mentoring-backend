const pool = require("../../config/db");
const checkFreeze = require("../../utils/checkFreeze");
const roleGuard = require("../../middleware/roleGuard"); // ✅ Added missing import

module.exports = {
  Mutation: {
    // ✅ Added the context parameter `{ user }`
    createMentor: async (_, { user_id, student_limit }, { user }) => {
      
      // ✅ SECURITY: Ensure only admins can create mentors
      roleGuard(["ADMIN"])(user);
      await checkFreeze();
      
      const result = await pool.query(
        "INSERT INTO mentors (user_id, student_limit) VALUES ($1,$2) RETURNING *",
        [user_id, student_limit]
      );
      return result.rows[0];
    },
  },

  Query: {
    mentors: async () => {
      const result = await pool.query("SELECT * FROM mentors");
      return result.rows;
    },
  },
};