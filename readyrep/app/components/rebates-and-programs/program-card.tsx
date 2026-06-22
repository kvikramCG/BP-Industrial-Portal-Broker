"use client";

import { Card } from "../ui/card";
import { Button } from "../ui/button";
import styles from "../../../styles/program-card.module.css";
import { useState } from "react";
import Popup from "../ui/popup";
import Image from "next/image";

interface ProgramCardProps {
  program: Program;
}

export interface Program {
  id: string;
  programName: string;
  description: string;
  rebateText: string;
  programCategory?: string;
  nextSteps?: string;
}

export function ProgramCard({ program }: ProgramCardProps) {
  const [showPopup, setShowPopup] = useState(false);

  const handleAction = () => {
    // Handle different action types
    switch (program.nextSteps) {
      case "Apply now":
        // Navigate to application form
        setShowPopup(true);
        console.log("Apply now for:", program.programName);
        console.log(program.id);
        break;
      case "Learn More":
        // Navigate to details page
        setShowPopup(true);
        console.log("Learn more about:", program.programName);
        console.log(program.id);
        break;
      case "Check Eligibility":
        // Navigate to eligibility checker
        setShowPopup(true);
        console.log("Check eligibility for:", program.programName);
        console.log(program.id);
        break;
      case "Schedule Audit":
        // Navigate to scheduling
        setShowPopup(true);
        console.log("Schedule audit for:", program.programName);
        console.log(program.id);
        break;
      case "View Details":
        // Navigate to details view
        setShowPopup(true);
        console.log("View details for:", program.programName);
        console.log(program.id);
        break;
      default:
        console.log("Action for:", program.programName);
        console.log(program.id);
    }
  };

  // Returns an icon (emoji) for a given program category
  function getCategoryIcon(category?: string) {
    switch ((category || "").toLowerCase()) {
      case "energy":
        return "/Images/Lightning.svg";
      case "heating cooling":
        return "/Images/ThermometerSimple.svg";
      case "outdoor":
        return "/Images/Farm.svg";
      case "home":
        return "/Images/HouseLine.svg";
      case "appliance":
        return "/Images/LampPendant.svg";
      default:
        return " ";
    }
  }

  function getProgramIcon(programName: string) {
    switch (programName.toLowerCase()) {
      case "solar panel installation":
        return "/Images/Solar Panel Installation.svg";
      case "energy efficient window":
        return "/Images/Energy Efficient Window.svg";
      case "home energy audit":
        return "/Images/Home Energy Audit.svg";
      case "smart thermostat":
        return "/Images/Smart Thermostat.svg";
      case "ev charger station":
        return "/Images/EV Charger Station.svg";
      case "heat pump water heater":
        return "/Images/Water Heater.svg";
      case "smart sprinkler system":
        return "/Images/Smart Sprinkler System.svg";
      case "insulation upgrade":
        return "/Images/Insulation Upgrade.svg";
      default:
        return "/Images/Smart Thermostat.svg";
    }
  }

  return (
    <Card className={styles.card}>
      <div className={styles.cardHeader}>
        <img src={getProgramIcon(program.programName)} alt={program.programName}/>
        <div>
        <h3 className={styles.cardTitle}>{program.programName}</h3>
        <div className={styles.rebateAmount}>
        <Image src="/Images/pricetag.svg" alt="Rebate Icon" width={16} height={16} />
        {program.rebateText}
        </div>
        </div>
      </div>

      {showPopup && (
        <Popup
          open={showPopup}
          onClose={() => setShowPopup(false)}
          title="Success"
          buttonText="Continue"
        >
          You have successfully taken action for <b>{program.programName}</b>.
        </Popup>
      )}

      <div className={styles.cardContent}>
        
        <p className={styles.description}>{program.description}</p>
      </div>

      <div className={styles.cardFooter}>
        <div className={styles.categoryTag}>
          <span className={styles.categoryIcon}>
            <img
              src={getCategoryIcon(program.programCategory)}
              alt={program.programCategory}
            />
          </span>
          <span className={styles.categoryLabel}>
            {program.programCategory ? program.programCategory : "Other"}
          </span>
        </div>

        <div>
          <Button
            variant="default"
            size="sm"
            onClick={handleAction}
            className={styles.actionButton}
          >
            {program.nextSteps
              ? program.nextSteps
                  .split("-")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")
              : "Take Action"}{" "}
            <span className={styles.arrow}>→</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
