export const SITE_CONFIG = {
  company: {
    name: "Infinity",
    logo: "/logo.svg",
  },
  navigation: {
    payBill: "Pay Bill",
    myAccount: "My Account",
  },
} as const;

export const HERO_CONTENT = {
  title1: "Powering Your Home.",
  title2: "Flowing with Trust.",
  subtitle:
    "Setting up a new connection, choosing a plan, or managing your usage — we make it easy.",
  ctaButton: "New Account Application",
} as const;

export const SERVICES = [
  {
    id: "start-stop",
    title: "Start or Stop Service",
    description: "Sign up for or stop electricity service",
    icon: "power",
    ctaText: "View Details",
  },
  {
    id: "solar-renewables",
    title: "Solar & Renewables",
    description: "Wind and solar power information",
    icon: "solar",
    ctaText: "View Details",
  },
  {
    id: "report-outage",
    title: "Report Outage",
    description: "Let us know about an outage",
    icon: "report",
    ctaText: "View Details",
  },
] as const;

export const CUSTOMER_TYPES = [
  { value: "residential", label: "Residential" },
] as const;

export const PLAN_TYPES = [
  {
    id: "electricity",
    label: "Electricity",
    icon: "/Images/electricity.png",
  },
  {
    id: "water",
    label: "Water",
    icon: "/Images/water.png",
  },
] as const;

export const FORM_CONTENT = {
  title: "Find the right plan for you",
  fields: {
    customerType: "Customer Type ",
    location: "Zip Code ",
    locationPlaceholder: "Enter your ZIP Code",
    planType: "What type of plan are you looking for?",
  },
  ctaButton: "Get Started",
  infoMessage: "Time to switch up your energy bills",
} as const;

export const STEPPER_STEPS = [
  { id: "choose-plan", label: "Choose plan" },
  { id: "select-date", label: "Select date" },
  { id: "add-info", label: "Add Info" },
  { id: "review-details", label: "Review details" },
  { id: "confirm-order", label: "Confirm order" },
];

export const ELECTRICITY_PLANS = [
  {
    id: "electricity-plan-1",
    name: "CGI Energy",
    planName: "36 Month Home Power Plan",
    price: "79¢",
    unit: "per kWh",
    description:
      "Enjoy a 36-month fixed rate for your energy usage and get FREE energy to charge your EV at night, every night!",
    term: "36 Month",
    baseCharge: "$0",
    earlyTerminationFee: "$149",
    usage: "2000 kWh",
    icon: "/Images/group 321.png",
    documents: [
      { label: "Electricity Fact Label", url: "#" },
      { label: "Your Customer Rights", url: "#" },
      { label: "Offer Sheet", url: "#" },
      { label: "Terms & Conditions", url: "#" },
    ],
  },
  // Add more electricity plans if needed
];

export const WATER_PLANS = [
  {
    id: "water-plan-1",
    name: "CGI Water",
    planName: "36 Month Tier 1 Plan",
    price: "43¢",
    unit: "per 100 gal",
    description: "Enjoy a 36-month fixed rate for water usage",
    term: "36 Month",
    baseCharge: "$0",
    earlyTerminationFee: "$149",
    usage: "2000 gal",
    //  icon:  "/Images/energy logo.png",
    documents: [
      { label: "Water Fact Label", url: "#" },
      { label: "Your Customer Rights", url: "#" },
      { label: "Offer Sheet", url: "#" },
      { label: "Terms & Conditions", url: "#" },
    ],
  },
  // Add more water plans if needed
];

export const PLAN_PAGE_CONTENT = {
  yourPlanResult: "Your Plan Result",
  editPlan: "Edit Plan",
  promoCode: "Promo Code",
  apply: "Apply",
  serviceType: "Service Type:",
  filter: "Filter",
  usage: "Usage",
  termLength: "Term Length",
  planType: "Plan Type",
  sortBy: "Sort By",
  addToCart: "Add To Cart",
  contactNumber: "18669268192",
  planDocument: "Plan Document",
  specialOffer: "Special Offer",
  youHaveNotSelectedWater: "You have not selected any water plan yet.",
  youHaveNotSelectedElectricity:
    "You have not selected any electricity plan yet.",
  selectDate: "Select Date",
  remove: "Remove",
};

export const DATE_SELECTION_CONTENT = {
  title: "Select date",
  energyServiceQuestion: "When would you like to start your Energy service?",
  waterServiceQuestion: "When would you like to start your Water service?",
  standardSwitchDate: {
    title: "Standard Switch Date",
    description: "(On Average 2-5 Business Day)",
    icon: "/images/standard switch date.svg",
  },
  specificDate: {
    title: "Specific Date",
    description:
      "I agree to pay any utility fees that may apply to the request",
    icon: "/images/specific Date.svg",
  },
  immediateServiceNote:
    "Immediate, same-day service cutoff time is 4:00 PM CST. You are waiving your",
  rightOfRescission: "Right of Rescission",
  ifYouChooseToStart: " if you choose to start within 3 business days.",
  startServicesSameDate: "Start services on the same date",
  saveAndContinue: "Save and Continue",
  enrollmentDetail: "Enrollment Detail",
  zipCodeLabel: "ZIP Code:",
  commodityTypeLabel: "Commodity Type:",
  suggestedPlan: "Suggested Plan",
  edit: "Edit",
  planDocument: "Plan Document",
  codeApplied: "applied",
  viewOtherPlan: "View other plan",
  // START: Added 'remove' property
  remove: "Remove",
  // END: Added 'remove' property
  rightOfRescissionTitle: "Right of Rescission",
  rightOfRescissionSubtitle:
    "If you are switching services to ReadyREP, you have the right to cancel this agreement without penalty or fee within the first three (3) federal business days after the date of your receipt of these Terms of Service by contacting ReadyREP, otherwise, you may be subject to an Early Termination Fee",

  rightOfRescissionLine:
    "You may cancel this agreement by Calling us at 9876543210 no later than midnight of the third federal business day after receiving these Terms of Service. Sending us a fax at 832-510-1128 no later than midnight of the third federal business day after receiving these Terms of Service.",

  rightOfRescissionLineLink:
    "Sending us an email at HappytoHelp@ReadyREP.com no later than midnight of the third federal business day after receiving these Terms of Service.",
};

export const SUGGESTED_PLANS = {
  electricity: {
    id: "electricity-plan-2-suggested",
    name: "Energy Plan",
    suggestedPlanTitle: "CGI Energy",
    planName: "24 Month Green Energy",
    price: "85¢",
    unit: "per kWh",
    description: "Go green with 100% renewable energy for 24 months.",
    term: "24 Month",
    baseCharge: "$5",
    earlyTerminationFee: "$99",
    usage: "1500 kWh",
    icon: "/Images/logo.svg",
    documents: [
      { label: "Electricity Fact Label", url: "#" },
      { label: "Your Customer Rights", url: "#" },
    ],
  },
  water: {
    id: "water-plan-2-suggested",
    name: "Water plan",
    suggestedPlanTitle: "CGI Water",
    planName: "12 Month Eco Water",
    price: "40¢",
    unit: "per 100 gal",
    description: "Sustainable water plan with a low fixed rate.",
    term: "12 Month",
    baseCharge: "$2",
    earlyTerminationFee: "$75",
    usage: "1000 gal",
    icon: "/Images/energy logo.svg",

    documents: [
      { label: "Water Fact Label", url: "#" },
      { label: "Your Customer Rights", url: "#" },
    ],
  },
};

export const THANK_YOU_CONTENT = {
  heading: "Thank you!",
  subheading: "Your order has been received",
  orderLabel: "Order No.",
  statusLabel: "Your Enrollment is Pending",
  welcomeMessage: "Welcome to our family of energy customers.",
  enrollmentHeading: "When should you expect to be enrolled?",
  enrollmentDescription:
    "Following acceptance of your contract documentation, ReadyREP will enroll you based on your selected meter switch date and the terms of Service for this retail supply offer. Typically, you should expect an invoice from ReadyREP following your next meter read date.",
  pleaseNoteLabel: "PLEASE NOTE:",
  pleaseNoteText:
    "Now that your enrollment information has been received, successfully, we will make this change request with your local utility company. Please allow at least 24 hours for utility processing and confirmation.",
  contactHeading: "If you need any additional information:",
  contactEmail: "example@example.com",
  contactPhone: "098-987-6543",
} as const