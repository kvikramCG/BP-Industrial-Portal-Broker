const apiBaseURL = "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net"; // Updated Base URL

export const HomePage = {
  validateZipCode: apiBaseURL + "/services/apexrest/Zip_Code",
  customerHelpline: apiBaseURL + "/services/apexrest/ServiceHelpLine",
  commodityType: apiBaseURL + "/services/apexrest/CommodityType",
  customertype: apiBaseURL + "/services/apexrest/CustomerType",
};

export const ChoosePlan = {
  getProductList: apiBaseURL + "/services/apexrest/Products",
  getUsageType: apiBaseURL + "/services/apexrest/UsageTypes",
};

export const AddInfo = {
  validateServiceAddress:
  apiBaseURL + "/services/apexrest/ServiceAddress?serviceaddress1=",
  ValidateEsiid: apiBaseURL + "/services/apexrest/ESIID?ESIIDName=",
  getHolidayList: apiBaseURL + "/services/apexrest/Holidays",
  fetchsecurityquestions: apiBaseURL + "/services/apexrest/SecurityQuestion",
  createOrder: apiBaseURL + "/services/apexrest/Orders",
  updateOrder: apiBaseURL + "/services/apexrest/UpdateOrders",
  creditCheck: apiBaseURL + "/services/apexrest/CreditCheck",
  serviceAddressCheck:
    apiBaseURL + "/services/apexrest/ServiceableServiceAddress",
};

export const login = {
  user: apiBaseURL + "/services/apexrest/Login",
};

export const Payment = {
  WaiverDocument: apiBaseURL + "/services/apexrest/DepositWaiver",
};


export const usage = {
  getUsageData: apiBaseURL + "/services/apexrest/UsageData",
  getUsageInsights: apiBaseURL + "/services/apexrest/UsageInsights",

};