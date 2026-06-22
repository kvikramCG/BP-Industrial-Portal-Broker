import { AddInfo } from "../utils/api-url";

import { getAsync, postAsync } from "@/utils/api-request";

export interface Address {
  Service_Address: string;
  AddressLines: string;
  City: string;
  State: string;
  Country: string;
  Esiid: string;
  AddressId: string;
}

export interface SecurityQuestions {
  Id: string;
  Name: string;
}
export interface OrderBy {
  statusCode: string;
  orderId: string;
}

export type CustomerEnrollmentRequestBody = {
  ServiceAddress: {
    Address: string;
    ESIID: string;
    serviceAddzipcode: string;
  };
  ServiceDate: {
    serviceType: string;
    IsStandardDateSelected: boolean;
    date: string;
  };
  CustomerInformation: {
    FirstName: string;
    LastName: string;
    PhoneNumber: string;
    Email: string;
    AlternateNumber: string;
    SocialSecurityNumber: string;
    SecurityAnswer: string;
  };
  BillingInformation: {
    Address: string;
    City: string;
    State: string;
    ZipCode: string;
    Digit: string;
    IsBillingAddressSameAs_ServiceAddress: boolean;
  };
  IsDepositRequired: boolean;
};

export type UpdateOrderByBillingAddressRequestBody = {
  orderId: string | string[];
  // customerInformation: {
  //   FirstName: string;
  //   LastName: string;
  //   PhoneNumber: string;
  //   Email: string;
  //   AlternateNumber: string;
  //   SocialSecurityNumber: string;
  //   SecurityQuestion: string;
  //   SecurityAnswer: string;
  // };
  billingAddress: {
    isSameAsServiceAddress: boolean;
    billingAddressDetails: {
      address: string;
      city: string;
      state: string;
      country: string;
      zipCode: string;
    };
  };
};

export type AutoPayRequestBody = {
  CustomerInformation: null;
  OrderId: string;
  BillingAddress: null;
  DepositPaymentInformation: null;
  AutoPayInformation: {
    isSameAsDepositPayment: boolean;
    PaymentDetails: string;
    ACH: boolean;
    CreditCard: boolean;
  };
  ConfirmationInformation: null;
};
export type UpdatePaymentConfirmationRequestBody = {
  customerInformation: null;
  orderId: string;
  billingAddress: null;
  depositPaymentInformation: null;
  autopayInformation: null;
  confirmationInformation: {
    AutopayAuthentication: boolean;
    EnrollmentAuthentication: boolean;
  };
};

export type updateOrderDepositPaymentInformantion = {
  customerInformation: null;
  orderId: string;
  billingAddress: null;
  depositPaymentInformation: {
    PaymentDetails: string;
    ACH: boolean;
    CreditCard: boolean;
  };
  autopayInformation: null;
  confirmationInformation: null;
};

export type createOrderRequestBody = {
  orders: {
    product: {
      productID: string;
      name: string;
      description: string;
      price_per_usage: {
        [usage: string]: { price: number };
      };
    };

    accountId: string;
    serviceAddressDetails: {
      address: string;
      country: string;
      state: string;
      city: string;
      zipCode: string;
      esiid: string;
    };
    serviceType: {
      serviceType: string;
      serviceDate: string;
      isStandardDate: boolean;
    };
    customerInformation: {
      FirstName: string;
      LastName: string;
      PhoneNumber: string;
      Email: string;
      AlternateNumber: string;
      SocialSecurityNumber: string;
      SecurityQuestion: string;
      SecurityAnswer: string;
    };
  }[];
};

export async function getServiceAddress(Address: string, zipCode: string) {
  const url = AddInfo.validateServiceAddress + Address + "&zipcode=" + zipCode;
  const apiRes = await getAsync(url);
  const Response: Address[] = [];
  if (apiRes.isSuccess) {
    if (Array.isArray(apiRes.data)) {
      apiRes.data.forEach(
        (element: {
          AddressLine1__c: string;
          AddressLine2__c: string;
          City__c: string;
          State__c: string;
          Country__c: string;
          ESI_IDs__r: { records: { Name: string }[] };
          Id: string;
        }) => {
          try {
            const data: Address = {
              Service_Address:
                element.AddressLine1__c +
                " " +
                element.AddressLine2__c +
                " " +
                element.City__c +
                " " +
                element.State__c +
                " " +
                element.Country__c,
              AddressLines:
                element.AddressLine1__c + " " + element.AddressLine2__c,
              City: " " + element.City__c,
              State: " " + element.State__c,
              Country: " " + element.Country__c,
              Esiid: element.ESI_IDs__r.records[0].Name,
              AddressId: element.Id,
            };
            Response.push(data);
            return Response;
          } catch {
            return null;
          }
        }
      );
    }
    return Response;
  } else {
    return null;
  }
}

export async function getAddressByESIId(ESIID: string) {
  const url = AddInfo.ValidateEsiid + ESIID;
  const apiRes = await getAsync(url);
  const Response: Address[] = [];
  if (apiRes.isSuccess) {
    if (Array.isArray(apiRes.data)) {
      apiRes.data.forEach(
        (element: {
          Service_Address__r: {
            AddressLine1__c: string;
            AddressLine2__c: string;
            City__c: string;
            State__c: string;
            Country__c: string;
            Id: string;
          };
          Name: string;
        }) => {
          const data: Address = {
            Service_Address:
              element.Service_Address__r.AddressLine1__c +
              " " +
              element.Service_Address__r.AddressLine2__c +
              " " +
              element.Service_Address__r.City__c +
              " " +
              element.Service_Address__r.State__c +
              " " +
              element.Service_Address__r.Country__c,
            AddressLines:
              element.Service_Address__r.AddressLine1__c +
              " " +
              element.Service_Address__r.AddressLine2__c,
            City: " " + element.Service_Address__r.City__c,
            State: " " + element.Service_Address__r.State__c,
            Country: " " + element.Service_Address__r.Country__c,
            Esiid: element.Name,
            AddressId: element.Service_Address__r.Id,
          };
          Response.push(data);
        }
      );
    }
    return Response;
  } else {
    return null;
  }
}

// Security Questions
export async function getSecurityQuestions() {
  const url = AddInfo.fetchsecurityquestions;
  const apiRes = await getAsync(url);
  const Response: SecurityQuestions[] = [];

  if (apiRes.isSuccess) {
    if (Array.isArray(apiRes.data)) {
      apiRes.data.forEach((element: SecurityQuestions) => {
        const data: SecurityQuestions = {
          Id: element.Id,
          Name: element.Name,
        };
        Response.push(data);
      });
    }
    return Response;
  } else {
    return null;
  }
}

export async function updateOrder(
  reqBody: UpdateOrderByBillingAddressRequestBody
) {
  const url = AddInfo.updateOrder;

  const apiRes = await postAsync(url, reqBody);
  if (apiRes.isSuccess) {
    return apiRes.data;
  } else {
    return null;
  }
}

//Credit Check
export async function creditCheck(fname: string, lname: string, ssn: string) {
  const url =
    AddInfo.creditCheck + "?fname=" + fname + "&lname=" + lname + "&ssn=" + ssn;
  const apiRes = await getAsync(url);
  if (apiRes.isSuccess) {
    return apiRes.data;
  } else {
    return null;
  }
}

//Service Address Check
export async function validateServiceAddress(esiid: string) {
  const url = AddInfo.serviceAddressCheck + "?esiid=" + esiid;
  const apiRes = await getAsync(url);
  if (apiRes.isSuccess) {
    return apiRes.data;
  } else {
    return null;
  }
}
