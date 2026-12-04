export const customFetch = async <T>(
  input: string,
  init?: RequestInit,
): Promise<T> => {
  const url = new URL(input, process.env.NEXT_PUBLIC_API_URL);

  const response = await fetch(url, {
    ...init,
    credentials: "include",
  });

  let data: unknown;
  if (response.status !== 204) {
    const contentType = response.headers.get("content-type");
    data = contentType?.includes("application/json")
      ? await response.json()
      : await response.text();
  }

  return {
    data,
    status: response.status,
    headers: response.headers,
  } as T;
};
