import { HomePage } from "@/utils/api-url";

import { getAsync } from "@/utils/api-request";


export interface CommodityUtilityList {
    commodityId: string,
    commodityName: string,
    utilityId: string,
    utilityName: string,
    
  }

export  type PlanSearchedParam = {
    zipcode: string,
    commodity: string,
    promocode:string,
    utility: {
      id:string,
      name:string
    }
  }

export type customerHelpline = {
  serviceNumber: string,
  serviceEmail: string
}

export async function getCustomerHelpline(): Promise<customerHelpline[] | null> {

    const url = HomePage.customerHelpline;
    const apiRes = await getAsync(url);

    const response: customerHelpline[] = [];

    if (apiRes && typeof apiRes === "object" && "isSuccess" in apiRes) {
        const typedApiRes = apiRes as {
            isSuccess: boolean;
            data?: Array<{ Service_Number__c: string; Service_Email__c: string }>;
        };

        if (typedApiRes.isSuccess && Array.isArray(typedApiRes.data)) {
            typedApiRes.data.forEach((element) => {
                if (element.Service_Number__c && element.Service_Email__c) {
                    response.push({
                        serviceNumber: element.Service_Number__c,
                        serviceEmail: element.Service_Email__c,
                    });
                }
            });
            return response;
        }
    }

    return null;
}
