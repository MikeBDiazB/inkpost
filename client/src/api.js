/* Every request goes through here: it adds the session token and turns an error answer into an Error. */
export const request = async (path, { method = "GET", body, token } = {}) => {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !isForm && { "Content-Type": "application/json" }),
    },
    body: isForm || !body ? body : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || "Something went wrong. Try again.");
    error.status = response.status;
    throw error;
  }
  return data;
};

export const imageUrl = (filename) => `/uploads/${filename}`;
