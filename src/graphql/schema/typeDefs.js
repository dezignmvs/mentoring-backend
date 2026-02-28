const { gql } = require("apollo-server-express");

const typeDefs = gql`
  # --- Custom Scalars ---
  scalar Upload

  # --- Base Types ---
  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  # --- Mentoring Types ---
  type Mentor {
    id: ID!
    user_id: ID!
    student_limit: Int
  }

  type Student {
    id: ID!
    user_id: ID!
    class: String
    admission_no: String
    mentor_id: ID
  }

  # --- Task & Admin Types ---
  type Task {
    id: ID!
    title: String
    description: String
    mentor_id: ID
    deadline: String
    file_url: String
  }

  type Submission {
    id: ID!
    task_id: ID!
    student_id: ID!
    file_url: String
    marks: Int
    feedback: String
  }

  type DashboardStats {
    totalUsers: Int
    totalMentors: Int
    totalStudents: Int
    totalTasks: Int
  }

  # --- Queries ---
  type Query {
    me: User
    adminStats: DashboardStats
    mentors: [Mentor]
    students: [Student]
    tasks: [Task]
    submissions(task_id: ID!): [Submission]
  }

  # --- Mutations ---
  type Mutation {
    # Auth
    register(name: String!, email: String!, password: String!, role: String!): AuthPayload
    login(email: String!, password: String!): AuthPayload
    
    # System Admin
    freezeSystem(until: String): String

    # Mentors & Students
    createMentor(user_id: ID!, student_limit: Int): Mentor
    createStudent(user_id: ID!, class: String, admission_no: String, mentor_id: ID): Student
    assignStudent(student_id: ID!, mentor_id: ID!): Student

    # Tasks & Submissions
    # Updated to accept Upload scalar for direct file handling
    createTask(title: String!, description: String, deadline: String, file: Upload): Task
    submitTask(task_id: ID!, file: Upload!): Submission
    
    giveMarks(submission_id: ID!, marks: Int!, feedback: String): Submission
    
    # Generic Utility
    uploadFile(file: Upload!): String

    #export 
    exportStudents: String
  }
`;

module.exports = typeDefs;