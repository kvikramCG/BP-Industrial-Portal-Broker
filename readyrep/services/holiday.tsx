import { getAsync } from "@/utils/api-request";
import { AddInfo } from "@/utils/api-url";

export interface Holidays {
  Date: string;
}

export async function getHolidays() {
  const url = AddInfo.getHolidayList;
  const apiRes = await getAsync(url);
  const Response: Holidays[] = [];

  if (apiRes.isSuccess) {
    if (Array.isArray(apiRes.data)) {
      apiRes.data.forEach((element: { Date__c: string }) => {
        const data: Holidays = {
          Date: element.Date__c,
        };
        Response.push(data);
      });
    }
    return Response;
  } else {
    return null;
  }
}
