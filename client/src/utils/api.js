import axios from "axios";

/**
 * Fetch IP details from the backend API
 * @param {string} ipAddress - The IP address or domain to search for
 * @returns {Promise<Object>} - The data returned by the API
 */
export const fetchIPDetails = async (ipAddress) => {
  try {
    const target = ipAddress ? encodeURIComponent(ipAddress) : 'me';
    const response = await axios.get(`/api/ip/${target}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching IP details:", error);
    throw error;
  }
};
