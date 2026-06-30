import { useState, useEffect } from "react";

// 1. In-memory cache outside the hook
let photoCache = {
  data: null,
  promise: null,
};

// 2. Exportable function to clear the cache
export const clearUserProfilePhotoCache = () => {
  console.log("Clearing user profile photo cache.");
  photoCache.data = null;
  photoCache.promise = null;
};

export const useUserProfilePhoto = () => {
  const [photo, setPhoto] = useState(photoCache.data);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    // console.log("useUserProfilePhoto effect running.");

    const fetchPhoto = async () => {
      // If photo is already cached, update state and return.
      if (photoCache.data) {
        // console.log("Photo found in cache.");
        setPhoto(photoCache.data);
        return;
      }
      // console.log("Photo not in cache.");

      // If a fetch is already in progress, don't start a new one.
      if (photoCache.promise) {
        // console.log("Fetch already in progress, awaiting result.");
        setLoading(true);
        try {
          const data = await photoCache.promise;
          if (isMounted) {
            // console.log("Promise resolved, setting photo from ongoing fetch.");
            setPhoto(data);
          }
        } catch (e) {
          if (isMounted) {
            console.error("Error from ongoing fetch:", e);
            setError(e);
          }
        } finally {
          if (isMounted) setLoading(false);
        }
        return;
      }
      // console.log("No fetch in progress, starting a new one.");

      // Start a new fetch
      setLoading(true);

      // Store the promise in the cache
      photoCache.promise = fetch(
        "/api/test/reference-photo", // Using relative path
        {
          credentials: "include", // Ensure cookies are sent
        }
      )
        .then(async (res) => {
          // console.log(`Fetch response status: ${res.status}`);
          if (!res.ok) {
            if (res.status === 404) {
              console.log("Reference photo not found on server (404).");
              return null; // Photo not found is a valid case
            }
            const errData = await res
              .json()
              .catch(() => ({ message: "Failed to parse error response" }));
            throw new Error(errData.message || "Failed to fetch photo");
          }
          return res.json();
        })
        .then((data) => {
          const imageData = data ? data.photo : null;
          // console.log("Photo data received, caching now.", { hasData: !!imageData });
          photoCache.data = imageData; // Cache the successful result
          return imageData;
        })
        .finally(() => {
          // console.log("Clearing the in-flight promise from cache.");
          photoCache.promise = null; // Clear promise after completion
        });

      try {
        const data = await photoCache.promise;
        if (isMounted) {
          // console.log("Initial fetch successful, setting photo.");
          setPhoto(data);
        }
      } catch (e) {
        if (isMounted) {
          console.error("Failed to fetch user profile photo:", e);
          setError(e);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPhoto();

    return () => {
      isMounted = false;
      // console.log("useUserProfilePhoto effect cleanup.");
    };
  }, []); // Effect runs once per component instance

  return { photo, loading, error };
};
