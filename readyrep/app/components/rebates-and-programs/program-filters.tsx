"use client";

import { Button } from "../ui/button";
import styles from "../../../styles/program-filters.module.css";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

type ProgramFilter = {
  id: string;
  label: string;
  category: string;
  icon: string;
};

interface ProgramFiltersProps {
  filters: ProgramFilter[];
  activeFilter: string;
  onFilterChange: (filterId: string) => void;
}

export function ProgramFilters({
  filters,
  activeFilter,
  onFilterChange,
}: ProgramFiltersProps) {
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 900);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const handleResize = useCallback(() => {
      setWindowWidth(window.innerWidth);
    }, []);
  
    useEffect(() => {
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }, [handleResize]);

  return (
    <>
    {windowWidth <= 900 && (
    <div className={styles.filterDropdown}>
      <Button onClick={()=>setIsOpen((v) => !v)}>Filters</Button>
      <ChevronDown
          className={isOpen ? styles.arrowIconOpen : styles.arrowIcon}
          size={1}
          onClick={() => setIsOpen((v) => !v)}
      />
    </div>)}
    {windowWidth>900 || isOpen ? (
    <div className={styles.filtersContainer}>
      {filters.map((filter) => (
        <Button
          key={filter.id}
          variant="outline"
          size="sm"
          onClick={() => onFilterChange(filter.id)}
          className={
            activeFilter === filter.id
              ? styles.filterButtonActive
              : styles.filterButtonInactive
          }
        >
          <span className={styles.filterIcon}>
            {filter.icon ? (
              <>
                <Image src={`${filter.icon}`} alt="" width={20} height={20} />
              </>
            ) : null}
          </span>
          {filter.label}
        </Button>
      ))}
    </div>): 
    null
    }
    </>
  );
}
