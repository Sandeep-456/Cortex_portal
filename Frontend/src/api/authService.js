export const getUserStatus = async () => {
  try {
    const response = await fetch("/api/auth/status", {
      method: "GET",
      credentials: "include", // Ensure cookies are sent
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Check if the response is successful (status 200-299)
    if (!response.ok) {
      throw new Error(`Error fetching user status: ${response.statusText}`);
    }

    const data = await response.json();
    return data; // Assuming the response contains user status like { isEmailVerified, isPhotoCaptured }
  } catch (error) {
    console.error("Error fetching user status:", error);
    throw error;
  }
};
