import { clearUserProfilePhotoCache } from '../hooks/useUserProfilePhoto';

// Optional: remove token
export const logoutUser = async () => {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include", // Ensure cookies are sent
    });

    if (response.ok) {
      clearUserProfilePhotoCache();
      // Additional cleanup of frontend state will be handled by AuthContext
      console.log("Logged out successfully from backend.");
    } else {
      console.error("Logout failed on backend.");
    }
  } catch (error) {
    console.error("Network error during logout:", error);
  }
};
