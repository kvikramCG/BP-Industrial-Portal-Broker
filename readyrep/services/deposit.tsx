import { Payment } from "../utils/api-url";
import { postAsync } from "@/utils/api-request";

export async function UploadDocument(
  reqBody: Record<string, unknown>,
  orderId: string | number,
  fileName: string
) {
  const url = Payment.WaiverDocument;
  const paramsObject = {
    OrderId: orderId,
    fileName: fileName,
  };
  const apiRes = await postAsync(url, reqBody, paramsObject);

  if (apiRes.isSuccess) {
    return apiRes.data;
  } else {
    return null;
  }
}
