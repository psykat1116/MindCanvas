export const useAuth = () => ({ getToken: async () => "token", isSignedIn: true });
export const useUser = () => ({
  isLoaded: true,
  user: { firstName: "Ada", fullName: "Ada Lovelace" },
});
export const SignOutButton = ({ children }: { children: React.ReactNode }) =>
  children;
export const UserButton = () => null;
