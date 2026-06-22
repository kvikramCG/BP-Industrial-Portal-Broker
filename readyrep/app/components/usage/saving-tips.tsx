"use client";

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Lightbulb, Thermometer, Zap, Sun, Snowflake } from "lucide-react";
import styles from "../../../styles/usage.module.css";
import Image from "next/image";

export function EnergySavingTips() {
  const tips = [
    {
      icon: "/Images/bulb.svg",
      text: "Using LED bulbs can reduce electricity consumption by up to 75% compared to incandescent bulbs.",
    },
    {
      icon: "/Images/Wrench.svg",
      text: "Installing a smart thermostat can help manage temperature variability and reduce energy waste.",
    },
    {
      icon: "/Images/plug.svg",
      text: 'Unplug electronics when not in use to avoid "vampire" energy drain.',
    },
    {
      icon: "/Images/sun.svg",
      text: "Take advantage of natural light during the day to reduce lighting needs.",
    },
    {
      icon: "/Images/box.svg",
      text: "Set your thermostat a few degrees lower in winter and wear warmer clothes to save on heating.",
    },
  ];

  return (
    <Card className={styles.savingTipsCard}>
      <CardHeader>
        <CardTitle className={styles.savingCardTitle}>
          ENERGY SAVING TIPS
        </CardTitle>
      </CardHeader>
      <CardContent className={styles.savingTipsContent}>
        <div className={styles.savingTipsContainer}>
          {tips.map((tip, index) => (
            <div key={index} className={styles.savingTipItem}>
              <div className={styles.icon}>
                <Image src={tip.icon} alt="icon" width={40}  height={40}/>
              </div>
              <div className={styles.savingTipText}>
                {tip.text}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
