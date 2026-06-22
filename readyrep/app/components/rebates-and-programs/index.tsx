"use client";

import { useState, useEffect } from "react";
import { RebatesPrograms } from "./rebates-programs";
import { getAsync } from "@/utils/api-request";

export interface ContactInfo {
  phone: string;
  description: string;
}

export interface Program {
  id: string;
  programName: string;
  description: string;
  rebateText: string;
  programCategory?: string;
  nextSteps?: string;
}

export default function RebatesAndProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const getPrograms = async () => {
      setIsLoading(true);
      const apiUrl =
        "https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/ProgramDetails";
      try {
        const response = await getAsync(apiUrl);
        const apiData = response?.data as { programs?: Program[] };
        if (apiData && Array.isArray(apiData.programs)) {
          // Map API response to Program[]
          setPrograms(
            apiData.programs.map(
              (p: {
                id: string;
                programName: string;
                description: string;
                rebateText: string;
                programCategory?: string;
                nextSteps?: string;
              }) => ({
                id: p.id,
                programName: p.programName,
                description: p.description,
                rebateText: p.rebateText,
                programCategory: p.programCategory,
                nextSteps: p.nextSteps,
              })
            )
          );
        } else {
          setPrograms([]);
        }
      } catch {
        setPrograms([]);
      }
      setIsLoading(false);
    };
    getPrograms();
  }, []);


  

  return (
    <main>
      <RebatesPrograms
        programs={programs}
        isLoading={isLoading}
        contactInfo={{
          phone: "555-555-555",
          description:
            "Take advantage of our rebates and programs to make your home more energy efficient and save money. If you have question about these programs, Please contact our Energy Efficiency team at",
        }}
      />
    </main>
  );
}
