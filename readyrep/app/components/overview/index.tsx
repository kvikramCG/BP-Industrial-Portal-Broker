"use client";

import { useState, useEffect } from "react";
import SkeletonCard from "../ui/skeleton-card";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";
// import { X } from "lucide-react";
import styles from "../../../styles/overview.module.css";
import HorizontalDivider from "../ui/horizontal-divider";
import { getAsync } from "@/utils/api-request";
import Image from "next/image";
import Modal from "../ui/modal-box";
import { X } from "lucide-react";
import { Input } from "@/app/components/ui/input";


export interface Customer {
  // id: number;
  name: string;
  accountNumber: string;
  serviceAddress: string;
  currentBalance: number;
  balanceStatus: boolean;
  dueDate: string;
  lastPayment: {
    amount: number;
    date: string;
  };
  nextBilling: {
    estimatedAmount: number;
    date: string;
  };
  autopayEnabled: boolean;
  services: Array<{
    id: number;
    name: string;
    type: string;
    status: "active" | "inactive";
    startDate: string;
    endDate: string;
  }>;
  usage: {
    electricity: {
      last30Days: number;
      unit: string;
      changePercent: number;
      avgDaily: number;
      dailyUnit: string;
      peakUsage: number;
      peakDate: string;
    };
    water: {
      last30Days: number;
      unit: string;
      changePercent: number;
      avgDaily: number;
      dailyUnit: string;
      peakUsage: number;
      peakDate: string;
    };
  };
}

export function OverviewTab() {
  const [customerData, setCustomerData] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // const [showWelcome, setShowWelcome] = useState(true);
  const [autopayEnabled, setAutopayEnabled] = useState(false);
  const [payNowModalActive, setPayNowModalActive] = useState(false);
  const [changeAutoPayModalActive, setChangeAutoPayModalActive] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");
  const [autopayDetails, setAutopayDetails] = useState({
    // amount : 0,
    method: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    nameOnCard: "",
  });
  const [errorMessage, setErrorMessage] = useState({
    paymentAmount: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    nameOnCard: "",
    method: "",
  });

  async function getCustomerInfo() {
    const userId = sessionStorage.getItem("userId");
    if (!userId) return { id: 0, name: "Unknown" };
    try {
      const res = await getAsync(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/CustomerInfo?ID=${userId}`
      );
      if (!res.isSuccess) throw new Error("Failed to get customer info");
      const data = res.data as { 
        username?: string ,
        initials?: string
      };
      sessionStorage.setItem("customerName", String(data.username));
      sessionStorage.setItem("initials", String(data.initials));
      return { customerName: data.username || "Unknown" };
    } catch {
      return { id: 0, name: "Unknown" };
    }
  }

  async function getAccountInfo() {
    const userId = sessionStorage.getItem("userId");
    if (!userId) return null;

    try {
      const res = await getAsync(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/AccountInfo?ID=${userId}`
      );
      if (!res.isSuccess) throw new Error("Failed to get account info");
      console.log(res.data);

      const account = res.data as {
        accountNumber: string;
        serviceAddress?: {
          street?: string;
          city?: string;
          state?: string;
          country?: string;
        };
        services?: Array<{
          name: string;
          energyType: string;
          status?: string;
          startDate: string;
          endDate: string;
        }>;
        accountName: string;
        initials: string;
      };

      return {
        accountNumber: account.accountNumber,
        accountName: account.accountName,
        initials: account.initials,
        serviceAddress: account.serviceAddress?.street || "",
        services: Array.isArray(account.services)
          ? account.services.map((service, idx) => {
              const status =
                service.status?.toLowerCase() === "active"
                  ? "active"
                  : "inactive";
              return {
                id: idx + 1,
                name: service.name,
                type: service.energyType,
                status,
                startDate: service.startDate,
                endDate: service.endDate,
              };
            })
          : [],

        // name: account.accountName,
      };
    } catch {
      return null;
    }
  }

  async function getAccountOverview() {
    const userId = sessionStorage.getItem("userId");
    if (!userId) return null;

    try {
      const res = await getAsync(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/AccountOverview?ID=${userId}`
      );
      if (!res.isSuccess) throw new Error("Failed to get account overview");
      console.log(res.data);

      const acc = res.data as {
        overdue: boolean;
        currentBalance: { amount: number; paymentDate: string };
        lastPayment: { amount: number; paymentDate: string };
        nextBilling: { amount: number; paymentDate: string };
        autopayEnabled: boolean;
      };

      return {
        currentBalance: acc.currentBalance?.amount || 0,
        balanceStatus: acc.overdue,
        dueDate: acc.currentBalance?.paymentDate || "",
        lastPayment: {
          amount: acc.lastPayment?.amount || 0,
          date: acc.lastPayment?.paymentDate || "",
        },
        nextBilling: {
          estimatedAmount: acc.nextBilling?.amount || 0,
          date: acc.nextBilling?.paymentDate || "",
        },
        autopayEnabled: !!acc.autopayEnabled,
      };
    } catch {
      return null;
    }
  }

  async function getUsage() {
    const accountId = sessionStorage.getItem("userId");
    if (!accountId) return null;

    try {
      const res = await getAsync(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/UsageInsights?accountID=${accountId}&timeRange=Days&startDate=07/02/2025&endDate=08/02/2025&utility=Both`
      );

      if (!res.isSuccess) throw new Error("Failed to fetch usage data");

      const data = res.data as {
        waterOverview: {
          lastMonthUsage: number;
          lastMonthPeak: number;
          lastMonthAverage: number;
          lastDaysUsed: number;
          changePercent: number;
        };
        electricityOverview: {
          lastMonthUsage: number;
          lastMonthPeak: number;
          lastMonthAverage: number;
          lastDaysUsed: number;
          changePercent: number;
        };
      };

      return {
        usage: {
          electricity: {
            last30Days: data.electricityOverview.lastMonthUsage,
            unit: "kWh",
            changePercent: data.electricityOverview.changePercent, // keep as number
            avgDaily: data.electricityOverview.lastMonthAverage,
            dailyUnit: "kWh",
            peakUsage: data.electricityOverview.lastMonthPeak,
            peakDate: "", // API doesn’t provide → leave blank
          },
          water: {
            last30Days: data.waterOverview.lastMonthUsage,
            unit: "gal",
            changePercent: data.waterOverview.changePercent,
            avgDaily: data.waterOverview.lastMonthAverage,
            dailyUnit: "gal",
            peakUsage: data.waterOverview.lastMonthPeak,
            peakDate: "",
          },
        },
      };
    } catch (err) {
      console.error("Error getting usage:", err);
      return null;
    }
  }

  useEffect(() => {
    async function getAll() {
      setLoading(true);
      setError(null);
      try {
        const [customerInfo, accountInfo, accountOverview, usageInfo] =
          await Promise.all([
            getCustomerInfo(),
            getAccountInfo(),
            getAccountOverview(),
            getUsage(),
          ]);

        if (!customerInfo || !accountInfo || !accountOverview || !usageInfo) {
          setError("Failed to load data.");
          setLoading(false);
          return;
        }

        const mergedData: Customer = {
          name: customerInfo.customerName ?? accountInfo?.accountName ?? "",
          accountNumber: accountInfo?.accountNumber ?? "",
          serviceAddress: accountInfo?.serviceAddress ?? "",
          currentBalance: accountOverview?.currentBalance ?? 0,
          balanceStatus: accountOverview?.balanceStatus ?? "current",
          dueDate: accountOverview?.dueDate ?? "",
          lastPayment: accountOverview?.lastPayment ?? { amount: 0, date: "" },
          nextBilling: accountOverview?.nextBilling ?? {
            estimatedAmount: 0,
            date: "",
          },
          autopayEnabled: accountOverview?.autopayEnabled ?? false,
          services: (accountInfo?.services ?? []).map((service) => ({
            ...service,
            status: service.status === "active" ? "active" : "inactive",
          })),
          usage: usageInfo.usage,
        };

        setCustomerData(mergedData);
        setAutopayEnabled(mergedData.autopayEnabled);
      } catch {
        setError("Failed to load data.");
      } finally {
        setLoading(false);
      }
    }
    getAll();
  }, []);

  const handlePayNow = () => {
    // Handle payment logic
    clearErrors();
    setPayNowModalActive(true);
    // console.log("Pay Now clicked");
  };

  const handleChangeAutoPay = () => {
    // Handle auto pay change logic
    clearErrors();
    setChangeAutoPayModalActive(true);
    // console.log("Change Auto Pay clicked");
  };

  const clearErrors = () => {
    setErrorMessage({
    paymentAmount: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    nameOnCard: "",
    method: "",
    });
  };

  const clearAutopayDetails = () => {
    setAutopayDetails({
      method: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      nameOnCard: "",
    });
  };

  const clearPayNowDetails = () => { 
    setPaymentAmount(0);
    setPaymentMethod("");
    setCardNumber("");
    setExpiryDate("");
    setCvv("");
    setNameOnCard("");
  };

  const validatePaymentAmount = (amount : number) => {
    if(isNaN((amount)) || (amount) <=0 || (amount > customerData!.currentBalance)){
      setErrorMessage((prev) => ({...prev, paymentAmount: "Please enter valid amount"}));
    }
    else
      setErrorMessage((prev) => ({...prev, paymentAmount: ""}));
  };

  const validateMethod = (method: string) => {
    if(method === ""){
      setErrorMessage((prev) => ({...prev, method: "Please select payment method"}));
    }
    else
      setErrorMessage((prev) => ({...prev, method: ""}));
  };

  const validateCardNumber = (number: string) => {
    if(!/^\d{16}$/.test(number)){
      setErrorMessage((prev) => ({...prev, cardNumber: "Please enter valid card number"})); 
    }
    else
      setErrorMessage((prev) => ({...prev, cardNumber: ""}));
  }

  const validateExpiryDate = (date: string) => {  
    if(!/\d{2}\/\d{2}/.test(date)){
      setErrorMessage((prev) => ({...prev, expiryDate: "Please enter valid expiry date"})); 
    }
    else
      setErrorMessage((prev) => ({...prev, expiryDate: ""}));
  };

  const validateCvv = (cvv: string) => {
    if(!/^\d{3}$/.test(cvv)){
      setErrorMessage((prev) => ({...prev, cvv: "Please enter valid cvv"}));
    }
    else
      setErrorMessage((prev) => ({...prev, cvv: ""}));
  };

  const validateNameOnCard = (name: string) => {
    if(name.length === 0){
      setErrorMessage((prev) => ({...prev, nameOnCard: "Please enter name on card"}));
    }
    else
      setErrorMessage((prev) => ({...prev, nameOnCard: ""}) );
  };

  const payNow =() =>{
    validatePaymentAmount(paymentAmount);
    validateMethod(paymentMethod);
    validateCardNumber(cardNumber);
    validateExpiryDate(expiryDate);
    validateCvv(cvv);
    validateNameOnCard(nameOnCard);
    if((/^\d{3}$/.test(cvv)) && (/^\d{16}$/.test(cardNumber)) && (/\d{2}\/\d{2}/.test(expiryDate)) && !(paymentAmount <=0 || paymentAmount > customerData!.currentBalance) && (paymentMethod !== "") && (nameOnCard.length > 0))
    {
      setPayNowModalActive(false);
      customerData!.currentBalance = customerData!.currentBalance - paymentAmount;
      clearPayNowDetails();
    }
  };


  const autoPaySubmit =() =>{
    validateMethod(autopayDetails.method);
    validateCardNumber(autopayDetails.cardNumber);
    validateExpiryDate(autopayDetails.expiryDate);
    validateCvv(autopayDetails.cvv);
    validateNameOnCard(autopayDetails.nameOnCard);
    if((/^\d{3}$/.test(autopayDetails.cvv)) && (/^\d{16}$/.test(autopayDetails.cardNumber)) && (/\d{2}\/\d{2}/.test(autopayDetails.expiryDate)) && (autopayDetails.method !== "") && (autopayDetails.nameOnCard.length > 0))
    {
      setChangeAutoPayModalActive(false);
      setAutopayEnabled(true);
      clearAutopayDetails();
    }
  };

  const getServiceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "electricity":
        return "/Images/LightbulbFilament.svg";
      case "water":
        return "/Images/Drop.svg";
      default:
        return "";
    }
  };

  if (loading) {
    return (
      <>
        <div className={styles.accountOverview}>
          <SkeletonCard height={180} />
        </div>
        <div className={styles.accountDetails} style={{ marginTop: "20px" }}>
          <SkeletonCard height={180} />
        </div>
      </>
    );
  }
  if (error) {
    return (
      <div className={styles.overviewContainer}>
        <p>{error}</p>
      </div>
    );
  }
  if (!customerData) {
    return null;
  }

  return (
    <div className={styles.overviewContainer}>
      {(() => {
        const now = new Date();
        const hours = now.getHours(); // 0 - 23
        const minutes = now.getMinutes();
        const minutesOfDay = hours * 60 + minutes;

        const MORNING_START = 6 * 60; // 6:00 AM
        const MORNING_END = 14 * 60; // 2:00 PM (inclusive)
        const EVENING_START = 14 * 60 + 1; // 2:01 PM
        const EVENING_END = 22 * 60; // 10:00 PM (inclusive)

        let bg = "/Images/night.png";
        if (minutesOfDay >= MORNING_START && minutesOfDay <= MORNING_END) {
          bg = "/Images/morning.png";
        } else if (
          minutesOfDay >= EVENING_START &&
          minutesOfDay <= EVENING_END
        ) {
          bg = "/Images/evening.png";
        }

        return (
          <div
        className={styles.welcomeCard}
        style={{
          backgroundImage: `url('${bg}')`,
          backgroundSize: "cover",
        }}
          >
        <div className={styles.welcomeContent}>
          <h2 className={styles.welcomeTitle}>Welcome {customerData.name}</h2>
          <p className={styles.welcomeMessage}>We hope you have a great day!</p>
        </div>
          </div>
        );
      })()}

      {/* ...existing code for accountOverview, accountDetails, usageInsight, using customerData as before... */}
      <div className={styles.accountOverview}>
        <div className={styles.sectionHeader}>
          <Image src="/Images/Account.svg" alt="" height={30} width={30} />
          <h3 className={styles.sectionTitle}>Account Overview</h3>
          {/* <div className={styles.autopayToggle}>
            <span className={styles.autopayLabel}>Enable Autopay</span>
            <Switch
              checked={autopayEnabled}
              onCheckedChange={setAutopayEnabled}
              className={
                autopayEnabled ? styles.autopayEnabled : styles.autopayDisabled
              }
              aria-label="Autopay toggle"
            />
          </div> */}
        </div>
        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Account Number</span>
            <span className={styles.detailValue}>
              {customerData.accountNumber}
            </span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Account Name</span>
            <span className={styles.detailValue}>{customerData.name}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Service Address</span>
            <span className={styles.detailValue}>
              {customerData.serviceAddress}
            </span>
          </div>
        </div>
        <div className={styles.balanceSection}>
        <div className={styles.balanceCard}>
        <div className={styles.currentBalance}>
          <div className={styles.balanceInfo} style={{ backgroundColor: customerData.balanceStatus ? '#FFE8E8' : '#fff' }}>
            <div className={styles.balanceHeader}>
              <span className={styles.balanceLabel}>Current Balance</span>
              {customerData.balanceStatus === true && (
                <span className={styles.overdueLabel}>Overdue</span>
              )}
            </div>
            <div className={styles.balanceAmount}>
              ${customerData.currentBalance.toFixed(2)}
            </div>
            <div className={styles.dueDate}>
              Due date: {customerData.dueDate}
            </div>
          </div>
          <div className={styles.actionSection}>
          <div className={styles.balanceActions}>
            <Button onClick={handlePayNow} className={styles.payButton}>
              Pay Now
            </Button>
            {
              <Modal isOpen={payNowModalActive} onClose={() => {setPayNowModalActive(false);clearPayNowDetails()}}>
                <div className={styles.modalContent}>
                  <div className={styles.modalSectionHeader}>
                  <h3 className={styles.sectionTitle}>Make Payment</h3>
                  <Button
                    className={styles.closeButton}
                    onClick={() => {clearPayNowDetails();setPayNowModalActive(false)}}
                  >
                    <X className={styles.closeIcon} />
                  </Button>
                  </div>
                  <div className={styles.modalBody}>
                  <div className={styles.modalItem}>
                    <div className={styles.itemLabel}>Payment Amount</div>
                    <Input
                    id="Payment Amount"
                    type="text"
                    placeholder={"$" + customerData.currentBalance.toFixed(2)}
                    // value={paymentAmount || customerData.currentBalance.toFixed(2)}
                    onChange={(e) =>{
                    setPaymentAmount(parseFloat(e.target.value) || 0)
                    validatePaymentAmount(parseFloat(e.target.value))
                    }
                    }
                    className={styles.input}
                    />
                    <div className={styles.error}>{errorMessage.paymentAmount}</div>
                    </div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.itemLabel}>Payment Method</div>
                    <div className={styles.paymentMethodGrid}>
                    <Button
                    variant="outline"
                    onClick={() => {setErrorMessage((prev) => ({...prev, method: ""}));setPaymentMethod("Credit Card")}}
                    className={paymentMethod==="Credit Card"? styles.selectedMethod: styles.paymentMethod}>
                      Credit Card
                    </Button>
                    <Button
                    variant="outline"
                    onClick={() => {setErrorMessage((prev) => ({...prev, method: ""}));setPaymentMethod("Apple Pay")}}
                    className={paymentMethod==="Apple Pay"? styles.selectedMethod: styles.paymentMethod}>
                      Apple Pay
                    </Button>
                    <Button
                    variant="outline"
                    onClick={() => {setErrorMessage((prev) => ({...prev, method: ""}));setPaymentMethod("Google Pay")}}
                    className={paymentMethod==="Google Pay"? styles.selectedMethod: styles.paymentMethod}>
                      Google Pay
                    </Button>
                    <Button
                    variant="outline"
                    onClick={() => {setErrorMessage((prev) => ({...prev, method: ""}));setPaymentMethod("Amazon Pay")}}
                    className={paymentMethod==="Amazon Pay"? styles.selectedMethod: styles.paymentMethod}>
                      Amazon Pay
                    </Button>
                    </div>
                    <div className={styles.error}>{errorMessage.method}</div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.itemLabel}>Card Number</div>
                    <Input
                    id="Card Number"
                    type="text"
                    placeholder={"0000 0000 0000 0000"}
                    // value={cardNumber}
                    onChange={(e) =>{
                    setCardNumber(e.target.value)
                    validateCardNumber(e.target.value)
                    }
                    }
                    className={styles.input}
                    />
                    <div className={styles.error}>{errorMessage.cardNumber}</div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.paymentMethodDetails}>
                      <div>
                        <div className={styles.itemLabel}>Expiry Date</div>
                        <Input
                        id="Expiry Date"
                        type="text"
                        placeholder={"MM/YY"}
                        // value={expiryDate}
                        onChange={(e) =>{
                        setExpiryDate(e.target.value)
                        validateExpiryDate(e.target.value)
                        }
                        }
                        className={styles.input}
                        />
                        <div className={styles.error}>{errorMessage.expiryDate}</div>
                      </div>
                      <div>
                        <div className={styles.itemLabel}>CVV</div>
                        <Input
                        id="CVV"
                        type="text"
                        placeholder={"123"}
                        // value={cvv}
                        onChange={(e) =>{
                        setCvv(e.target.value)
                        validateCvv(e.target.value)
                        }
                        }
                        className={styles.input}
                        />
                        <div className={styles.error}>{errorMessage.cvv}</div>
                      </div>
                    </div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.itemLabel}>Name on Card</div>
                    <Input
                    id="Name on Card"
                    type="text"
                    placeholder={"John Doe"}
                    // value={nameOnCard}
                    onChange={(e) =>{
                    setNameOnCard(e.target.value)
                    validateNameOnCard(e.target.value)
                    }
                    }
                    className={styles.input}
                    />
                    <div className={styles.error}>{errorMessage.nameOnCard}</div>
                  </div>
                  <div className={styles.sectionFooter}>
                    <Button
                    variant="outline"
                    onClick={() => {clearPayNowDetails();setPayNowModalActive(false)}}
                    className={styles.autoPayButton}
                    >
                    Cancel
                    </Button>
                    <Button onClick={()=>{clearPayNowDetails();payNow()}}
                    className={styles.payButton}>
                    Pay
                    </Button>
                  </div>
                </div>
              </Modal>
            }
            <Button
              variant="outline"
              onClick={handleChangeAutoPay}
              className={styles.autoPayButton}
            >
              Change Auto Pay
            </Button>
            {
              <Modal isOpen={changeAutoPayModalActive} onClose={() => {clearAutopayDetails();setChangeAutoPayModalActive(false)}}>
                <div className={styles.modalContent}>
                  <div className={styles.modalSectionHeader}>
                  <h3 className={styles.sectionTitle}>Change Auto Payment Details</h3>
                  <Button
                    className={styles.closeButton}
                    onClick={() => {clearAutopayDetails();setChangeAutoPayModalActive(false)}}
                  >
                    <X className={styles.closeIcon} />
                  </Button>
                  </div>
                  <div className={styles.modalBody}>
                  <div className={styles.modalItem}>
                  </div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.itemLabel}>Payment Method</div>
                    <div className={styles.paymentMethodGrid}>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setErrorMessage((prev) => ({...prev, method: ""}));
                        setAutopayDetails((prev) => ({
                        ...prev,
                        method: "Credit Card",
                      }))}}
                      className={autopayDetails.method==="Credit Card"? styles.selectedMethod: styles.paymentMethod}>
                      Credit Card
                    </Button>
                    <Button
                    variant="outline"
                    onClick={() => {
                        setErrorMessage((prev) => ({...prev, method: ""}));
                        setAutopayDetails((prev) => ({
                        ...prev,
                        method: "Apple Pay",
                      }))}}
                      className={autopayDetails.method==="Apple Pay"? styles.selectedMethod: styles.paymentMethod}>
                      Apple Pay
                    </Button>
                    <Button
                    variant="outline"
                    onClick={() => {
                        setErrorMessage((prev) => ({...prev, method: ""}));
                        setAutopayDetails((prev) => ({
                        ...prev,
                        method: "Google Pay",
                      }))}}
                      className={autopayDetails.method==="Google Pay"? styles.selectedMethod: styles.paymentMethod}>
                      Google Pay
                    </Button>
                    <Button
                    variant="outline"
                    onClick={() => {
                        setErrorMessage((prev) => ({...prev, method: ""}));
                        setAutopayDetails((prev) => ({
                        ...prev,
                        method: "Amazon Pay",
                      }))}}
                      className={autopayDetails.method==="Amazon Pay"? styles.selectedMethod: styles.paymentMethod}>
                      Amazon Pay
                    </Button>
                    </div>
                    <div className={styles.error}>{errorMessage.method}</div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.itemLabel}>Card Number</div>
                    <Input
                    id="Card Number"
                    type="text"
                    placeholder={"0000 0000 0000 0000"}
                    // value={cardNumber}
                    onChange={(e) =>{
                    setAutopayDetails((prev) => ({
                      ...prev,
                      cardNumber: e.target.value,
                    }))
                    validateCardNumber(e.target.value)
                    }
                    }
                    className={styles.input}
                    />
                    <div className={styles.error}>{errorMessage.cardNumber}</div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.paymentMethodDetails}>
                      <div>
                        <div className={styles.itemLabel}>Expiry Date</div>
                        <Input
                        id="Expiry Date"
                        type="text"
                        placeholder={"MM/YY"}
                        // value={expiryDate}
                        onChange={(e) =>{
                        setAutopayDetails((prev) => ({
                          ...prev,
                          expiryDate: e.target.value,
                        }))
                        validateExpiryDate(e.target.value)
                        }
                        }
                        className={styles.input}
                        />
                      <div className={styles.error}>{errorMessage.expiryDate}</div>
                      </div>
                      <div>
                        <div className={styles.itemLabel}>CVV</div>
                        <Input
                        id="CVV"
                        type="text"
                        placeholder={"123"}
                        // value={cvv}
                        onChange={(e) =>{
                        setAutopayDetails((prev) => ({
                          ...prev,
                          cvv: e.target.value,
                        }))
                        validateCvv(e.target.value)
                        }
                        }
                        className={styles.input}
                        />
                        <div className={styles.error}>{errorMessage.cvv}</div>
                      </div>
                    </div>
                  </div>
                  <div className={styles.modalItem}>
                    <div className={styles.itemLabel}>Name on Card</div>
                    <Input
                    id="Name on Card"
                    type="text"
                    placeholder={"John Doe"}
                    // value={nameOnCard}
                    onChange={(e) =>{
                    setAutopayDetails((prev) => ({
                      ...prev,
                      nameOnCard: e.target.value,
                    }))
                    validateNameOnCard(e.target.value)
                    }
                    }
                    className={styles.input}
                    />
                    <div className={styles.error}>{errorMessage.nameOnCard}</div>
                  </div>
                  <div className={styles.sectionFooter}>
                    <Button
                    variant="outline"
                    onClick={() => {clearAutopayDetails();setChangeAutoPayModalActive(false)}}
                    className={styles.autoPayButton}
                    >
                    Cancel
                    </Button>
                    <Button onClick={()=> {clearAutopayDetails();autoPaySubmit()} }
                    className={styles.payButton}>
                    Submit
                    </Button>
                  </div>
                </div>
              </Modal>
            }
          </div>
          {autopayEnabled && (
              <div className={styles.enabled}>
                  <Image src="/Images/CheckCircle Icon.svg" alt="Enabled" height={16} width={16} />
                  <div className={styles.enabledText}>Autopay Enabled</div>
                </div>
            )}
          </div>
          </div>
        </div>
        <div className={styles.paymentInfo}>
          <div className={styles.paymentCard}>
            <h4 className={styles.paymentTitle}>Last Payment</h4>
            <div>
            <div className={styles.paymentAmount}>
              ${customerData.lastPayment.amount.toFixed(2)}
            </div>
            <div className={styles.paymentDate}>
              Paid on {customerData.lastPayment.date}
            </div>
            </div>
          </div>
          <div className={styles.paymentCard}>
            <h4 className={styles.paymentTitle}>Next Billing Date</h4>
            <div>
            <div className={styles.paymentAmount}>
              Est. ${customerData.nextBilling.estimatedAmount.toFixed(2)}
            </div>
            <div className={styles.paymentDate}>
              Pay on {customerData.nextBilling.date}
            </div>
            </div>
          </div>
        </div>
        </div>
      </div>
      <div className={styles.accountDetails}>
        {/* <h3 className={styles.sectionTitle}>Account Details</h3> */}
        <div className={styles.services}>
          <div className={styles.sectionHeader}>
            <Image src="/Images/Services.svg" alt="" height={30} width={30} />
            <h3 className={styles.sectionTitle}>Services</h3>
          </div>
          <div className={styles.servicesGrid}>
            {customerData.services.map((service) => (
              <div key={service.id} className={styles.serviceCard}>
                <div className={styles.serviceHeader}>
                  <div className={styles.serviceIcon}>
                    
                    <img src={getServiceIcon(service.type)} alt="" />
                  </div>
                  <div className={styles.serviceInfo}>
                    <h4 className={styles.serviceName}>{service.name}</h4>
                    <span className={styles.serviceType}>{service.type}</span>
                  </div>
                  <span
                    className={`${styles.serviceStatus} ${
                      styles[service.status]
                    }`}
                  >
                    {service.status.charAt(0).toUpperCase() +
                      service.status.slice(1)}
                  </span>
                </div>
                <div className={styles.serviceDates}>
                  <div className={styles.dateItem}>
                    <span className={styles.dateLabel}>Start Date</span>
                    <span className={styles.dateValue}>
                      {service.startDate}
                    </span>
                  </div>
                  <div className={styles.dateItem}>
                    <span className={styles.dateLabel} style={{ display: "block", textAlign: "right" }}>End Date</span>
                    <span className={styles.dateValue}>{service.endDate}</span>
                  </div>
                </div>
                {/* <hr/> */}
                <div className={styles.usageHeader}>
                    <Image src="/Images/hignusage.svg" alt="" height={24} width={24} />
                    Usage Insight
                </div>
                <div className={styles.usageInfo}>
                    <div className={styles.usageCard}
                    style={
                      service.type.toLowerCase() === "electricity"
                        ? {
                            backgroundColor: customerData.usage.electricity.changePercent < 0 ? '#F0FCF3' : '#FFE8E8'
                          }
                        : {
                            backgroundColor: customerData.usage.water.changePercent < 0 ? '#F0FCF3' : '#FFE8E8'
                          }
                    }
                    >
                      {service.type.toLowerCase() === "electricity" && (
                        <>
                          <div className={styles.usageLabel}>Last 30 Days</div>
                          <div className={styles.usageAmount}>
                            {customerData.usage.electricity.last30Days.toLocaleString()} {customerData.usage.electricity.unit}
                          </div>
                          <div className={styles.increaseDecrease}>
                            <span className={styles.usageLabel}>Change</span>
                            <span
                              className={`${styles.usageChange} ${
                                customerData.usage.electricity.changePercent < 0
                                  ? styles.decrease
                                  : styles.increase
                              }`}
                            >
                              {customerData.usage.electricity.changePercent < 0 ? "↓" : "↑"}{" "}
                              {Math.abs(customerData.usage.electricity.changePercent)}% from previous 30 days
                            </span>
                          </div>
                        </>
                      )}
                      {service.type.toLowerCase() === "water" && (
                        <>
                          <div className={styles.usageLabel}>Last 30 Days</div>
                          <div className={styles.usageAmount}>
                            {customerData.usage.water.last30Days.toLocaleString()} {customerData.usage.water.unit}
                          </div>
                          <div className={styles.increaseDecrease}>
                            <span className={styles.usageLabel}>Change</span>
                            <span
                              className={`${styles.usageChange} ${
                                customerData.usage.water.changePercent < 0 ? styles.decrease : styles.increase
                              }`}
                            >
                              {customerData.usage.water.changePercent < 0 ? "↓" : "↑"}{" "}
                              {Math.abs(customerData.usage.water.changePercent)}% from previous 30 days
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                    <div className={styles.usageCard}>
                      {service.type.toLowerCase() === "electricity" ? (
                        <>
                           <div className={styles.usageStat}>
                            <span className={styles.usageLabel}>Avg. Daily</span>
                            <span className={styles.usageAmount}>
                              {customerData.usage.electricity.avgDaily.toFixed(2)} {customerData.usage.electricity.dailyUnit}/day
                            </span>
                          </div>

                          <div className={styles.usageStat}>
                            <span className={styles.usageLabel}>Peak Usage</span>
                            <div className={styles.usageValue}>
                              <span className={styles.usageAmount}>
                                {customerData.usage.electricity.peakUsage} {customerData.usage.electricity.unit}
                              </span>
                              <span className={styles.peakDate}>
                                {customerData.usage.electricity.peakDate}
                              </span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className={styles.usageStat}>
                            <span className={styles.usageLabel}>Avg. Daily</span>
                            <span className={styles.usageAmount}>
                              {customerData.usage.water.avgDaily.toFixed(2)} {customerData.usage.water.dailyUnit}
                            </span>
                          </div>

                          <div className={styles.usageStat}>
                            <span className={styles.usageLabel}>Peak Usage</span>
                            <div className={styles.usageValue}>
                              <span className={styles.usageAmount}>
                                {customerData.usage.water.peakUsage} {customerData.usage.water.unit}
                              </span>
                              <span className={styles.peakDate}>
                                {customerData.usage.water.peakDate}
                              </span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* <div className={styles.usageInsight}>
        <h3 className={styles.sectionTitle}>Usage Insight</h3>
        <div className={styles.usageGrid}>
          <div className={styles.usageCard}>
            <h4 className={styles.usageTitle}>Electricity Usage</h4>
            <div className={styles.usageStats}>
              <div className={styles.usageStat}>
                <div className={styles.increaseDecrease}>
                  <span className={styles.usageLabel}>Last 30 Days</span>
                  <span
                    className={`${styles.usageChange} ${
                      customerData.usage.electricity.changePercent < 0
                        ? styles.decrease
                        : styles.increase
                    }`}
                  >
                    {customerData.usage.electricity.changePercent < 0
                      ? "↓"
                      : "↑"}{" "}
                    {Math.abs(customerData.usage.electricity.changePercent)}%
                    from previous 30 days
                  </span>
                </div>
                <div className={styles.usageValue}>
                  <span className={styles.usageAmount}>
                    {customerData.usage.electricity.last30Days.toLocaleString()}{" "}
                    {customerData.usage.electricity.unit}
                  </span>
                </div>
              </div>
              <div className={styles.usageStat}>
                <span className={styles.usageLabel}>Avg. Daily</span>
                <span className={styles.usageAmount}>
                  {customerData.usage.electricity.avgDaily.toFixed(2)}{" "}
                  {customerData.usage.electricity.dailyUnit}
                </span>
              </div>
              <HorizontalDivider />
              <div className={styles.usageStat}>
                <span className={styles.usageLabel}>Peak Usage</span>
                <div className={styles.usageValue}>
                  <span className={styles.usageAmount}>
                    {customerData.usage.electricity.peakUsage}{" "}
                    {customerData.usage.electricity.unit}
                  </span>
                  <span className={styles.peakDate}>
                    {customerData.usage.electricity.peakDate}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.usageCard}>
            <h4 className={styles.usageTitle}>Water Usage</h4>
            <div className={styles.usageStats}>
              <div className={styles.usageStat}>
                <div className={styles.increaseDecrease}>
                  <span className={styles.usageLabel}>Last 30 Days</span>{" "}
                  <span
                    className={`${styles.usageChange} ${
                      customerData.usage.water.changePercent < 0
                        ? styles.decrease
                        : styles.increase
                    }`}
                  >
                    {customerData.usage.water.changePercent < 0 ? "↓" : "↑"}{" "}
                    {Math.abs(customerData.usage.water.changePercent)}% from
                    previous 30 days
                  </span>{" "}
                </div>
                <div className={styles.usageValue}>
                  <span className={styles.usageAmount}>
                    {customerData.usage.water.last30Days.toLocaleString()}{" "}
                    {customerData.usage.water.unit}
                  </span>
                </div>
              </div>
              <div className={styles.usageStat}>
                <span className={styles.usageLabel}>Avg. Daily</span>
                <span className={styles.usageAmount}>
                  {customerData.usage.water.avgDaily.toFixed(2)}{" "}
                  {customerData.usage.water.dailyUnit}
                </span>
              </div>
              <HorizontalDivider />
              <div className={styles.usageStat}>
                <span className={styles.usageLabel}>Peak Usage</span>
                <div className={styles.usageValue}>
                  <span className={styles.usageAmount}>
                    {customerData.usage.water.peakUsage}{" "}
                    {customerData.usage.water.unit}
                  </span>
                  <span className={styles.peakDate}>
                    {customerData.usage.water.peakDate}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> */}
    </div>
  );
}
