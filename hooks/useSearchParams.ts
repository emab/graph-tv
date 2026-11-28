import { useRouter } from "next/router";
import { useCallback } from "react";

export const useSearchParams = () => {
  const { push, asPath } = useRouter();

  const setParam = useCallback(
    (key: string, value: string | number) => {
      const [pathAndQuery, hash] = asPath.split("#", 2);
      const queryIndex = pathAndQuery.indexOf("?");
      const pathname = queryIndex === -1 ? pathAndQuery : pathAndQuery.slice(0, queryIndex);
      const params = new URLSearchParams(
        queryIndex === -1 ? "" : pathAndQuery.slice(queryIndex + 1),
      );

      params.set(key, String(value));

      void push(`${pathname}?${params.toString()}${hash ? `#${hash}` : ""}`);
    },
    [asPath, push],
  );

  return { setParam };
};
