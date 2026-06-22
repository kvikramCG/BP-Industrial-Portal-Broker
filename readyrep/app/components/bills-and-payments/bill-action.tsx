import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import styles from "../../../styles/bill-action.module.css";

const billActions = [
  {
    icon: "/Images/Paperless bill.svg",
    title: "Edit Paperless Billing Details",
    // description: "Update your paperless billing preferences",
  },
  {
    icon: "/Images/hignusage.svg",
    title: "Enroll in Level Pay",
    // description: "Even out your monthly payments",
  },
  {
    icon: "/Images/refund.svg",
    title: "Request a Payment Plan",
    // description: "Set up a payment arrangement",
  },
  {
    icon: "/Images/High Bill Dispute.svg",
    title: "High Bill Dispute",
    // description: "Report an unusually high bill",
  },
  {
    icon: "/Images/Auto Pay Date.svg",
    title: "Change Auto Pay Date",
    // description: "Modify your automatic payment schedule",
  },
];

export default function BillActions() {
  return (
    <Card className={styles.card}>
      <div className={styles.title}>Bill Action</div>

      <CardContent className={styles.cardContent}>
        <div className={styles.actionsGrid}>
          {billActions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className={styles.actionButton}
            >
              <div className={styles.actionContent}>
                <span className={styles.actionIcon}><img src={action.icon}/></span>
                <div className={styles.actionText}>
                  <div className={styles.actionTitle}>{action.title}</div>
                  {/* <div className={styles.actionDescription}>
                    {action.description}   
                  </div>    */}
                </div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
