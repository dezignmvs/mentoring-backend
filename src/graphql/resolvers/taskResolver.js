const pool = require("../../config/db");
const checkFreeze = require("../../utils/checkFreeze");
const roleGuard = require("../../middleware/roleGuard");

module.exports = {
  Mutation: {
    createTask: async (_, { title, description, deadline, file_url }, { user }) => {
      // ✅ FIXED: Rely entirely on roleGuard to handle undefined users and role checking safely
      roleGuard(["MENTOR"])(user);
      await checkFreeze();
      
      const mentor = await pool.query(
        "SELECT * FROM mentors WHERE user_id=$1",
        [user.id]
      );

      // ✅ FIXED: Prevent TypeError if the mentor profile does not exist
      if (mentor.rowCount === 0) {
        throw new Error("Mentor profile not found for this user.");
      }

      const mentor_id = mentor.rows[0].id;

      const result = await pool.query(
        "INSERT INTO tasks (title, description, deadline, file_url, mentor_id) VALUES ($1,$2,$3,$4,$5) RETURNING *",
        [title, description, deadline, file_url, mentor_id]
      );

      return result.rows[0];
    },
  },

  Query: {
    // ✅ ADDED: Require user to be logged in to view tasks
    tasks: async (_, __, { user }) => {
      if (!user) throw new Error("Not authenticated");
      const result = await pool.query("SELECT * FROM tasks");
      return result.rows;
    },
  },
};