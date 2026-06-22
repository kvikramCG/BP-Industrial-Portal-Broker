import { ChoosePlan } from "../utils/api-url";
import { getAsync } from "@/utils/api-request";

export interface ProductList {
  productName: string;
  productDesc: string;
  rates: { [usageValue: string]: string };
  phoneNumber?: string;
  term: string;
  baseCharge: string;
  rateType: string;
  earlyTerminationFee: string;
  utilityProvider: string;
  number: string;

  isSpecialProduct: boolean;
  productId: string;
  depositAmount: string;
  usage: {
    usage500: string;
    usage1000: string;
    usage2000: string;
  };
  documents: {
    yracLink: string;
    tosLink: string;
    EFLLink: string;
  };
  energyType: "electricity" | "water" | "both";
  icon?: React.ElementType | null;

  id?: string;
  planName?: string;

  unit?: string;
  description?: string;
  commodityName?: string;
  brokerId?: string;
}

export interface UsageType {
  CommodityType__r: string | number;
  Name: string;
  Id: string;
  UsageValue__c: string;
}

export const getProductList = async (
  promocode: string,
  zipCode: string,
  energyType: "electricity" | "water" | "both"
): Promise<ProductList[] | null> => {
  const params = new URLSearchParams({
    promoCode: promocode,
    zipcode: zipCode,
    energyType: energyType,
  });
  const url = `${ChoosePlan.getProductList}?${params.toString()}`;

  try {
    const apiRes = await getAsync(url);
    if (!apiRes.isSuccess) return null;

    const dataRes = apiRes.data as {
      productRecords: unknown[];
      yracLink: string;
      tosLink: string;
      [key: string]: unknown;
    };

    if (!dataRes || !Array.isArray(dataRes.productRecords)) return null;

    return dataRes.productRecords.map((e: unknown): ProductList => {
      const product = e as Partial<ProductList> & {
        Name?: string;
        Description?: string;
        ContactNumber__c?: string;
        Term__c?: string;
        Base_Charge__c?: string;
        Rate_Type__c?: string;
        Early_Termination_Fee__c?: string;
        Utility_Name__r?: string;
        Special_Product__c?: boolean;
        Id?: string;
        Deposit_Amount__c?: string;
        price?: unknown[];
        EFLLink__c?: string;
        energyType?: string;
        usage?: Partial<{
          usage500: string;
          usage1000: string;
          usage2000: string;
        }>;
        documents?: { EFLLink?: string };
        productName?: string;
        productDesc?: string;
        isSpecialProduct?: boolean;
        productId?: string;
        depositAmount?: string;
        yracLink?: string;
        tosLink?: string;
        EFLLink?: string;
        Unit__c?: string;
        commodityName?: string;
        Commodity__r?: { Name?: string };

        BrokerCode__r?: { Id?: string };

        // For nested rate object
        PlanRate__r?: {
          [key: string]: {
            UsageCode__c?: string | number;
            Rate__c?: string | number;
          };
        };
      };

      // 2. Extract rates from nested PlanRate__r object like Cost500__r ...
      const ratesFromNested: { [usageValue: string]: string } = {};
      if (product.PlanRate__r && typeof product.PlanRate__r === "object") {
        Object.values(product.PlanRate__r).forEach((value) => {
          if (value && typeof value === "object") {
            type PlanRate = {
              UsageCode__c?: string | number;
              Rate__c?: string | number;
            };
            const planRateValue = value as PlanRate;
            const usageCode = planRateValue.UsageCode__c;
            const rate = planRateValue.Rate__c;
            if (usageCode && rate !== undefined && rate !== null) {
              ratesFromNested[String(usageCode)] = String(rate);
            }
          }
        });
      }

      // 3. Merge both rate maps, prefer nested rates if present (assumption)
      const rates: { [usageValue: string]: string } = {
        ...ratesFromNested,
      };

      return {
        productName: product.productName ?? product.Name ?? "",
        productDesc: product.productDesc ?? product.Description ?? "",
        term: product.term ?? product.Term__c ?? "",
        baseCharge: product.baseCharge ?? product.Base_Charge__c ?? "",
        rateType: product.rateType ?? product.Rate_Type__c ?? "",
        earlyTerminationFee:
          product.earlyTerminationFee ?? product.Early_Termination_Fee__c ?? "",
        utilityProvider:
          product.utilityProvider ?? product.Utility_Name__r ?? "",
        number: "",
        phoneNumber: product.ContactNumber__c ?? "",
        energyType: product.energyType || "both",
        isSpecialProduct:
          product.isSpecialProduct ?? product.Special_Product__c ?? false,
        productId: product.productId ?? product.Id ?? "",
        depositAmount: product.depositAmount ?? product.Deposit_Amount__c ?? "",
        rates, // <-- Combined rates map
        usage: {
          usage500: "",
          usage1000: "",
          usage2000: "",
        },
        commodityName: product.Commodity__r?.Name ?? "",
        unit: product.Unit__c,
        brokerId: product.BrokerCode__r?.Id ?? "",
        documents: {
          yracLink: dataRes.yracLink ?? "",
          tosLink: dataRes.tosLink ?? "",
          EFLLink: product.documents?.EFLLink ?? product.EFLLink__c ?? "",
        },
      };
    });
  } catch (error) {
    console.error("Error fetching product list:", error);
    return null;
  }
};

/**
 * Fetch usage types for a given energy type.
 * Usage types provide available usage values (e.g., "500", "1000").
 */
export async function getUsageType(
  energyType: "electricity" | "water" | "both"
): Promise<UsageType[] | null> {
  const url = `${ChoosePlan.getUsageType}?energyType=${energyType}`;
  const apiRes = await getAsync(url);
  const response: UsageType[] = [];

  if (apiRes.isSuccess) {
    if (Array.isArray(apiRes.data)) {
      apiRes.data.forEach((element: unknown) => {
        const usageElement = element as UsageType;
        const usageType: UsageType = {
          Id: usageElement.Id,
          Name: usageElement.Name,
          UsageValue__c: usageElement.UsageValue__c,
          CommodityType__r: usageElement.CommodityType__r ?? "",
        };
        response.push(usageType);
      });
    }
    return response;
  } else {
    return null;
  }
}
