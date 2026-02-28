module.exports = (allowedRoles) => {
  return (user) => {
    if (!user) throw new Error("Not authenticated");

    if (!allowedRoles.includes(user.role)) {
      throw new Error("Access denied");
    }
  };
};