"use client";

import { useState, useEffect } from "react";

import { ProgramCard } from "./program-card";
import { ProgramFilters } from "./program-filters";
import { HelpSection } from "./help-section";
import styles from "../../../styles/rebate-programs.module.css";
import { Card } from "../ui/card";
import SkeletonCard from "../ui/skeleton-card";

export interface Program {
  id: string;
  programName: string;
  description: string;
  rebateText: string;
  programCategory?: string;
  nextSteps?: string;
}

export type ProgramFiltersType = {
  id: string;
  label: string;
  category: string;
  icon: string;
};

type ContactInfo = {
  phone: string;
  description: string;
};

interface RebatesProgramsProps {
  programs?: Program[];
  contactInfo?: ContactInfo;
  isLoading?: boolean;
}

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
      return "";
  }
}

const defaultContactInfo: ContactInfo = {
  phone: "555-555-555",
  description:
    "Take advantage of our rebates and programs to make your home more energy efficient and save money. If you have question about these programs, Please contact our Energy Efficiency team at",
};

export function RebatesPrograms({
  programs = [],
  contactInfo = defaultContactInfo,
  isLoading = false,
}: RebatesProgramsProps) {
  console.log(programs.map((p) => p.programCategory));
  // Build filters dynamically from unique program categories
  const categorySet = new Set<string>();
  programs.forEach((p) => {
    if (p.programCategory) categorySet.add(p.programCategory);
  });
  const dynamicFilters: ProgramFiltersType[] = [
    { id: "all", label: "All Programs", category: "all", icon: "" },
    ...Array.from(categorySet).map((cat) => ({
      id: cat,
      label: cat.charAt(0).toUpperCase() + cat.slice(1),
      category: cat,
      icon: getCategoryIcon(cat),
    })),
  ];

  console.log(dynamicFilters);

  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [filteredPrograms, setFilteredPrograms] = useState<Program[]>(programs);

  useEffect(() => {
    if (activeFilter === "all") {
      setFilteredPrograms(programs);
    } else {
      setFilteredPrograms(
        programs.filter((program) => program.programCategory === activeFilter)
      );
    }
  }, [programs, activeFilter]);

  if (isLoading) {
    return (
      <>
        <div className={styles.container}>
          <SkeletonCard />
        </div>
        {/* <div className={styles.card}>
          <SkeletonCard />
        </div> */}
        <div className={styles.filtersContainer}>
          <SkeletonCard />
        </div>
      </>
    );
  }

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Rebates & Energy Efficiency Programs</h1>
          <p className={styles.description}>
            {contactInfo.description}{" "}
            <a href={`tel:${contactInfo.phone}`} className={styles.phoneLink}>
              {contactInfo.phone}
            </a>
          </p>
        </div>
      </Card>
      <div className={styles.filtersContainer}>
        <ProgramFilters
          filters={dynamicFilters}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />
      </div>
      <div className={styles.programsGrid}>
        {filteredPrograms?.map((program) => (
          <ProgramCard key={program.id} program={program} />
        ))}
      </div>

      {filteredPrograms?.length === 0 && !isLoading && (
        <div className={styles.emptyState}>
          <p>No programs found for the selected category.</p>
        </div>
      )}

      {/* <HelpSection /> */}
    </div>
  );
}
