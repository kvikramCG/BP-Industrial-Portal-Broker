"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";
import { getAsync } from "@/utils/api-request";
import styles from "../../../styles/current-bal.module.css";
import HorizontalDivider from "../ui/horizontal-divider";
import Image from "next/image";
import SkeletonCard from "../ui/skeleton-card";
import Modal from "../ui/modal-box";
import { X } from "lucide-react";
import { Input } from "@/app/components/ui/input";



type AccountOverview = {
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
  electricityAmount: number;
  waterAmount: number;
  autopayEnabled: boolean;
} | null;

export default function CurrentBalanceCard() {
  const [accountOverview, setAccountOverview] = useState<AccountOverview>(null);
  const [autopayEnabled, setAutopayEnabled] = useState(false);
  const [ebillEnabled, setEbillEnabled] = useState(false);
  const [levelBillingEnabled, setLevelBillingEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [payNowModalActive, setPayNowModalActive] = useState(false);
  const [changeAutoPayModalActive, setChangeAutoPayModalActive] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");
  const [autopayDetails, setAutopayDetails] = useState({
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


  async function getAccountOverview() {
    const userId = sessionStorage.getItem("userId");
    if (!userId) return null;

    try {
      setLoading(true);
      const res = await getAsync(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/AccountOverview?ID=${userId}`
      );
      if (!res.isSuccess) throw new Error("Failed to get account overview");
      console.log(res.data);
      const acc = res.data as {
        overdue: boolean;
        currentBalance: { amount: number; paymentDate: string };
        electricityAmount: number;
        waterAmount: number;
        lastPayment: { amount: number; paymentDate: string };
        nextBilling: { amount: number; paymentDate: string };
        autopayEnabled: boolean;
      };
      
      setLoading(false);
      return {
        currentBalance: acc.currentBalance?.amount || 0,
        balanceStatus: acc.overdue,
        waterAmount: acc.waterAmount || 0,
        electricityAmount: acc.electricityAmount || 0,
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
      setLoading(false);
      return null;
    }
    finally{
      setLoading(false);
    }
  }

  

  useEffect(() => {
    getAccountOverview().then(setAccountOverview);
    // setLoading(false);  
  }, []);
  
  if (loading) {
    return (
      <Card className={styles.card}>
        <CardContent className={styles.content}>
          <SkeletonCard />
          <SkeletonCard />
        </CardContent>
      </Card>
    );
  }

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

  const validatePaymentAmount = (amount: number) => {
    if(isNaN((amount)) || (amount) <=0 || (amount > accountOverview!.currentBalance)){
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
    if((/^\d{3}$/.test(cvv)) && (/^\d{16}$/.test(cardNumber)) && (/\d{2}\/\d{2}/.test(expiryDate)) && !(paymentAmount <=0 || paymentAmount > accountOverview!.currentBalance) && (paymentMethod !== "") && (nameOnCard.length > 0))
    {
      setPayNowModalActive(false);
      accountOverview!.currentBalance = accountOverview!.currentBalance - paymentAmount;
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

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <div className={styles.balanceDetails}
        style={
                accountOverview?.balanceStatus
                  ? { backgroundColor: "#FFE8E8" }
                  : { backgroundColor: "#fff" }
              }>
        <div className={styles.balanceInfo}>
          <div className={styles.balanceInfo}>
            {" "}
            <div className={styles.title}>Current Balance</div>
            <span
              className={styles.overdueLabel}
              style={
                accountOverview?.balanceStatus
                  ? { backgroundColor: "#fff", border: "1px solid #cc1a07" }
                  : {}
              }
            >
              {accountOverview ? (accountOverview.balanceStatus ? "Overdue" : "") : ""}
            </span>
          </div>
          
        </div>

        <div className={styles.balanceSection}>
          <div className={styles.balance}>
            {accountOverview
              ? `$${accountOverview.currentBalance.toFixed(2)}`
              : "$0.00"}
          </div>
          <div className={styles.dueDate}>
            Due date: {accountOverview ? accountOverview.dueDate : "N/A"}
          </div>
        </div>

        <div className={styles.services}>
          <div className={styles.serviceItem}>
            <span>Electricity Service</span>
            <span className={styles.amount}>
              {accountOverview
                ? `$${accountOverview.electricityAmount.toFixed(2)}`
                : "$0.00"}
            </span>
          </div>
          <div className={styles.divider}>
            {/* {" "} */}
            {/* <HorizontalDivider />{" "} */}
          </div>

          <div className={styles.serviceItem}>
            <span>Water Service</span>
            <span className={styles.amount}>
              {accountOverview
                ? `$${accountOverview.waterAmount.toFixed(2)}`
                : "$0.00"}
            </span>
          </div>
        </div>
        </div>
        <div className={styles.balanceActions}>
            <div className={styles.actions}>
            <div className={styles.actionButtons}>
              <Button onClick={handlePayNow} className={styles.payButton}>
              Pay Now
            </Button>
            {
              <Modal isOpen={payNowModalActive} onClose={() => {setPayNowModalActive(false); clearPayNowDetails()}}>
                <div className={styles.modalContent}>
                  <div className={styles.modalSectionHeader}>
                  <h3 className={styles.sectionTitle}>Make Payment</h3>
                  <Button
                    className={styles.closeButton}
                    onClick={() => {
                      setPayNowModalActive(false)
                      clearPayNowDetails()
                    }
                  }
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
                    placeholder={"$" + accountOverview?.currentBalance.toFixed(2)}
                    //value={paymentAmount || customerData.currentBalance.toFixed(2)}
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
                    className={paymentMethod==="Credit Card"? styles.selectedMethod: styles.paymentMethod}
                    onClick={() => {setPaymentMethod("Credit Card");setErrorMessage((prev) => ({...prev, method: ""}))}}
                    >
                      Credit Card
                    </Button>
                    <Button
                    variant="outline"
                    onClick={() => {setPaymentMethod("Apple Pay"); setErrorMessage((prev) => ({...prev, method: ""}))}}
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
                    onClick={() => {
                      setPayNowModalActive(false)
                      clearPayNowDetails()}
                    }
                    className={styles.autoPayButton}
                    >
                    Cancel
                    </Button>
                    <Button onClick={()=>payNow()} 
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
              <Modal isOpen={changeAutoPayModalActive} onClose={() => {setChangeAutoPayModalActive(false); clearAutopayDetails()}}>
                <div className={styles.modalContent}>
                  <div className={styles.modalSectionHeader}>
                  <h3 className={styles.sectionTitle}>Change Auto Payment Details</h3>
                  <Button
                    className={styles.closeButton}
                    onClick={() => {setChangeAutoPayModalActive(false); clearAutopayDetails()}}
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
                    onClick={() => {setChangeAutoPayModalActive(false); clearAutopayDetails()}}
                    className={styles.autoPayButton}
                    >
                    Cancel
                    </Button>
                    <Button onClick={()=> autoPaySubmit()} 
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
            )
            }
            </div>
        </div>
      </div>
      <div className={styles.lastPaymentSection}>
        <Card className={styles.lastPayment}>
          <div className={styles.paymentInfo}>
            <div className={styles.paymentLabel}>Last Payment</div>
            <div className={styles.lastAmount}>
            <div
              className={styles.paymentAmount}
            >{`$${accountOverview?.lastPayment.amount.toFixed(2)}`}</div>
            <div className={styles.paymentDate}>
              Paid on {accountOverview?.lastPayment.date}
            </div>
            </div>
          </div>
        </Card>
        <Card className={styles.accountStatus}>
          <div className={styles.paymentLabel}>Account Status</div>
          
          {/* <span className={styles.toggleLabel}>
            <div>E-Bill Enabled</div>
            <div>{ebillEnabled ? <Image src="/Images/circle-check-regular-full.svg" alt="" height={20} width={20} /> : ""}</div>
          </span>
          <span className={styles.toggleLabel}>
            <div>Level Billing Enabled</div>
            <div>{levelBillingEnabled ? <Image src="/Images/circle-check-regular-full.svg" alt="" height={20} width={24} /> : ""}</div>
          </span> */}
          {/* <div className={styles.toggle}>
            <span className={styles.toggleLabel}>Enable Autopay</span>
            <Switch 
            checked={autopayEnabled}
              onCheckedChange={setAutopayEnabled}
              className={
                autopayEnabled ? styles.toggleEnabled : styles.toggleDisabled
              }
            />
          </div> */}
          <div className={styles.accountToggles}>
          <div className={styles.toggle}>
            <span className={styles.toggleLabel}>E-Bill</span>
            <Switch 
              checked={ebillEnabled}
              onCheckedChange={setEbillEnabled}
              className={
                ebillEnabled ? styles.toggleEnabled : styles.toggleDisabled
              }
            />
          </div>
          <div className={styles.toggle}>
            <span className={styles.toggleLabel}>Level Billing</span>
            <Switch 
            checked={levelBillingEnabled}
              onCheckedChange={setLevelBillingEnabled}
              className={
                levelBillingEnabled ? styles.toggleEnabled : styles.toggleDisabled
              }
            />
          </div>
          </div>
        </Card>
      </div>
    </Card>
  );
}
