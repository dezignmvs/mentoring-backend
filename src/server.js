const { ApolloServer } = require("apollo-server-express");
const app = require("./app");
const typeDefs = require("./graphql/schema/typeDefs");
const resolvers = require("./graphql/resolvers");
const authMiddleware = require("./middleware/auth");
const { graphqlUploadExpress } = require("graphql-upload");

require("dotenv").config();

async function startServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => {
      // Safely pass the request to your auth middleware
      const user = authMiddleware(req);
      return { user , req};
    },
  });

  await server.start();
  
  // Attach Apollo to our Express app
  server.applyMiddleware({ app, path: '/graphql' });

  // Use the port from .env, or default to 5000
  const PORT = process.env.PORT || 5000;
  app.use(graphqlUploadExpress());
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}/graphql`);
  });
}

startServer();