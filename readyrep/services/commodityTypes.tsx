import { getAsync } from "@/utils/api-request";
import { HomePage } from "@/utils/api-url";

export type CommodityType = {
  id: string;
  Name: string;
};

export async function getCommodityType() {
  const url = HomePage.commodityType;
  const response = await getAsync(url);

  // Adjust the property name according to your apiResponse type, e.g., response.code or response.success
  if ("code" in response && response.code !== 200) return null;
  return response.data; // Expect array of {id, Name}
}
