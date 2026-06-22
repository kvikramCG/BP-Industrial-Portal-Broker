import React from "react";

import Account from "./account";

const accountServicesData = {
  helpText:
    "Below is a list of services available to you as a customer. Most service requests can be made online. If you have any questions feel free to contact the",
  contactInfo: {
    centerName: "Customer Service Center",
    phone: "555-555-555",
    email: "support@email.com",
  },
  mainServices: [
    {
      id: "start-service",
      title: "Start Service",
      description: "Start new utility service at your location",
      actionText: "Start Service",
      actionLink: "#",
      icon: "/Images/Start Service.svg",
    },
    {
      id: "stop-service",
      title: "Stop Service",
      description: "Discontinue service at your current location",
      actionText: "Call 555-555-5555",
      actionLink: "tel:555-555-5555",
      icon: "/Images/Stop Service.svg",
    },
    {
      id: "transfer-service",
      title: "Transfer Service",
      description: "Transfer service to a new address",
      actionText: "Transfer Service",
      actionLink: "#",
      icon: "/Images/Transfer Service.svg",
    },
    {
      id: "payment-arrangement",
      title: "Payment Arrangement",
      description: "Set up payment plan for your balance",
      actionText: "Set Up Payment Plan",
      actionLink: "#",
      icon: "/Images/Auto Pay Date.svg",
    },
    {
      id: "paperless-billing",
      title: "Paperless Billing",
      description: "Switch to paperless billing",
      actionText: "Go Paperless",
      actionLink: "#",
      icon: "/Images/Paperless bill.svg",
    },
    {
      id: "auto-pay",
      title: "Auto Pay",
      description: "Set up automatic payments",
      actionText: "Enroll in Auto Pay",
      actionLink: "#",
      icon: "/Images/Payment Issue.svg",
    },
    {
      id: "utility-reference",
      title: "Utility Reference Letter",
      description: "Request a utility reference letter",
      actionText: "Request Reference Letter",
      actionLink: "#",
      icon: "/Images/Utility Reference Letter.svg",
    },
  ],
};

export default function AccountServices() {
  return (
    <div>
      <Account servicesData={accountServicesData} />
    </div>
  );
}
