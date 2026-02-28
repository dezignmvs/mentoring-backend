const pool = require("../../config/db");
const roleGuard = require("../../middleware/roleGuard");

module.exports = {
  Mutation: {
    createStudent: async (_, { user_id, class: cls, admission_no, mentor_id }, { user }) => {
      
      roleGuard(["ADMIN"])(user);

      try {
        const result = await pool.query(
          "INSERT INTO students (user_id, class, admission_no, mentor_id) VALUES ($1,$2,$3,$4) RETURNING *",
          [user_id, cls, admission_no, mentor_id]
        );

        return result.rows[0];

      } catch (err) {
        console.log("❌ DB ERROR:", err);
        throw new Error(err.message);
      }
    },

    assignStudent: async (_, { student_id, mentor_id }, { user }) => {
      try {
        // ✅ ONLY admin can assign mentors
        roleGuard(["ADMIN"])(user); 

        const result = await pool.query(
          "UPDATE students SET mentor_id = $1 WHERE id = $2 RETURNING *",
          [mentor_id, student_id]
        );

        // Ensure the student actually existed before updating
        if (result.rowCount === 0) {
          throw new Error("Student not found.");
        }

        return result.rows[0];
      } catch (error) {
        console.error("assignStudent Error:", error.message);
        throw new Error(error.message || "Failed to assign student to mentor.");
      }
    },
  },

  Query: {
    students: async (_, __, { user }) => {
      try {
        // SECURITY: Prevent just anyone from viewing the entire student list
        roleGuard(["ADMIN", "TEACHER", "MENTOR"])(user);

        const result = await pool.query("SELECT * FROM students ORDER BY id DESC");
        return result.rows;
      } catch (error) {
        console.error("students Query Error:", error.message);
        throw new Error("Failed to fetch students.");
      }
    },
  },
};