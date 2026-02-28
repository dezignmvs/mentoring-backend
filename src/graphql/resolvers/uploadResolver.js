const { GraphQLUpload } = require("graphql-upload");
const supabase = require("../../config/supabase");

module.exports = {
  Upload: GraphQLUpload,

  Mutation: {
    // ✅ ADDED: `{ user }` to context to verify the user is logged in
    uploadFile: async (_, { file }, { user }) => {
      
      // ✅ SECURITY FIX: Prevent anonymous file uploads
      if (!user) throw new Error("You must be logged in to upload files.");

      const { createReadStream, filename } = await file;

      const stream = createReadStream();

      const chunks = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }

      const buffer = Buffer.concat(chunks);

      const filePath = `uploads/${Date.now()}-${filename}`;

      const { error } = await supabase.storage
        .from("uploads")
        .upload(filePath, buffer);

      if (error) throw error;

      return filePath;
    },
  },
};