import { queryOptions } from "@tanstack/react-query";
import { getPortfolio } from "./portfolio.functions";

export const portfolioQuery = queryOptions({
  queryKey: ["portfolio"],
  queryFn: () => getPortfolio(),
  staleTime: 30_000,
});