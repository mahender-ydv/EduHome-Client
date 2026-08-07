// Where a logged-in user should land, based on their role. Used after login,
// after registering an organization, and by PublicOnlyRoute (to redirect an
// already-authenticated user away from login/register pages).
export const getDashboardPath = (user) => {
  if (!user) return "/";
  if (user.role === "super_admin") return "/super-admin";
  if (user.role === "admin") return "/admin";
  return "/dashboard";
};
