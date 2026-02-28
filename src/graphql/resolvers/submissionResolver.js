const pool = require("../../config/db");
const checkFreeze = require("../../utils/checkFreeze");
const roleGuard = require("../../middleware/roleGuard");

module.exports = {
  Mutation: {
    submitTask: async (_, { task_id, file_url }, { user }) => {
      try {
        // 1. Authentication & State Checks
        // roleGuard handles the check, so we don't need the manual `if (user.role !== "STUDENT")`
        roleGuard(["STUDENT"])(user); 
        await checkFreeze();

        // 2. Safely Fetch Student
        const student = await pool.query(
          "SELECT id FROM students WHERE user_id = $1",
          [user.id]
        );

        // Prevent crashes if the student record doesn't exist
        if (student.rowCount === 0) {
          throw new Error("Student profile not found.");
        }

        const student_id = student.rows[0].id;

        // 3. Insert Submission
        const result = await pool.query(
          "INSERT INTO submissions (task_id, student_id, file_url) VALUES ($1, $2, $3) RETURNING *",
          [task_id, student_id, file_url]
        );

        return result.rows[0];
      } catch (error) {
        console.error("submitTask Error:", error);
        throw new Error(error.message || "Failed to submit task.");
      }
    },

    giveMarks: async (_, { submission_id, marks, feedback }, { user }) => {
      try {
        // SECURITY: Ensure only authorized roles can grade tasks
        roleGuard(["TEACHER", "ADMIN"])(user);

        const result = await pool.query(
          "UPDATE submissions SET marks = $1, feedback = $2 WHERE id = $3 RETURNING *",
          [marks, feedback, submission_id]
        );

        // Ensure we actually updated something
        if (result.rowCount === 0) {
          throw new Error("Submission not found.");
        }

        return result.rows[0];
      } catch (error) {
        console.error("giveMarks Error:", error);
        throw new Error(error.message || "Failed to submit grades.");
      }
    },
  },

  Query: {
    submissions: async (_, { task_id }, { user }) => {
      try {
        // SECURITY: Prevent students from querying the whole class's submissions
        roleGuard(["TEACHER", "ADMIN"])(user);

        const result = await pool.query(
          "SELECT * FROM submissions WHERE task_id = $1 ORDER BY created_at DESC",
          [task_id]
        );
        
        return result.rows;
      } catch (error) {
        console.error("submissions Query Error:", error);
        throw new Error("Could not fetch submissions.");
      }
    },
  },
};