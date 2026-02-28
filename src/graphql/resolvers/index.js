const authResolver = require("./authResolver");
const mentorResolver = require("./mentorResolver");
const studentResolver = require("./studentResolver");
const taskResolver = require("./taskResolver");
const submissionResolver = require("./submissionResolver");
const adminResolver = require("./adminResolver"); 
const uploadResolver = require("./uploadResolver");

module.exports = {
  // ✅ ADDED: You must export the Upload scalar type here so GraphQL knows how to handle it
  Upload: uploadResolver.Upload,
  
  Query: {
    ...authResolver.Query,
    ...mentorResolver.Query,
    ...studentResolver.Query,
    ...taskResolver.Query,
    ...submissionResolver.Query,
    ...adminResolver.Query,
    ...(uploadResolver.Query || {}) // ✅ Safely spread in case it's undefined
  },
  
  Mutation: {
    ...authResolver.Mutation,
    ...mentorResolver.Mutation,
    ...studentResolver.Mutation,
    ...taskResolver.Mutation,
    ...submissionResolver.Mutation,
    ...adminResolver.Mutation,
    ...uploadResolver.Mutation,
  },
};