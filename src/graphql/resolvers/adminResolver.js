const pool = require("../../config/db");
const { Parser } = require("json2csv");
const roleGuard = require("../../middleware/roleGuard");

module.exports = {
  Query: {
    adminStats: async (_, __, { user }) => {
      try {
        // 1. SECURITY: Check authorization BEFORE doing any work
        roleGuard(["ADMIN"])(user);

        // 2. OPTIMIZATION: Run independent queries concurrently instead of sequentially
        const [users, mentors, students, tasks] = await Promise.all([
          pool.query("SELECT COUNT(*) FROM users"),
          pool.query("SELECT COUNT(*) FROM mentors"),
          pool.query("SELECT COUNT(*) FROM students"),
          pool.query("SELECT COUNT(*) FROM tasks")
        ]);

        return {
          totalUsers: parseInt(users.rows[0].count),
          totalMentors: parseInt(mentors.rows[0].count),
          totalStudents: parseInt(students.rows[0].count),
          totalTasks: parseInt(tasks.rows[0].count),
        };
      } catch (error) {
        console.error("adminStats Error:", error.message);
        throw new Error("Failed to fetch dashboard stats");
      }
    },
  },

  Mutation: {
    freezeSystem: async (_, { until }, { user }) => {
      try {
        // SECURITY: Only ADMIN can freeze
        roleGuard(["ADMIN"])(user);

        await pool.query(
          "UPDATE system_settings SET is_frozen=true, freeze_until=$1",
          [until]
        );

        return "System frozen successfully.";
      } catch (error) {
        console.error("freezeSystem Error:", error.message);
        throw new Error("Failed to freeze system.");
      }
    },

    exportStudents: async (_, __, { user }) => {
      try {
        // SECURITY: Ensure only admins can export sensitive data
        roleGuard(["ADMIN"])(user);

        // Joining with users table to get actual names/emails in the CSV
        const result = await pool.query(`
          SELECT s.id, u.name, u.email, s.class, s.admission_no 
          FROM students s
          JOIN users u ON s.user_id = u.id
        `);

        if (result.rows.length === 0) {
          throw new Error("No student data available to export.");
        }

        const parser = new Parser();
        const csv = parser.parse(result.rows);

        return csv; // Returns the raw CSV string to the client
      } catch (error) {
        console.error("exportStudents Error:", error.message);
        throw new Error("Failed to generate student export");
      }
    },
  },
};