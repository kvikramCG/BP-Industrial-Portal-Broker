"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ComposedChart,
  Bar,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { contracts } from "../data/contractsData";
import "../../../styles/contracts-module.css";

const ContractDetailsPage = ({ id }: { id: string }) => {
  const contract = contracts.find((c) => c.id === Number(id));

  const formatToInputDate = (value: string | undefined) => {
    const parsed = value ? new Date(value) : null;
    return parsed && !isNaN(parsed.getTime())
      ? parsed.toISOString().slice(0, 10)
      : "2025-08-01";
  };

  const meterOptions = useMemo(
    () => Array.from({ length: contract?.meterCount ?? 1 }, (_, index) => `0031386${index + 7}`),
    [contract?.meterCount]
  );

  const [meter, setMeter] = useState(() => meterOptions[0] ?? "00313867");
  const [startDate, setStartDate] = useState(() => formatToInputDate(contract?.startDate));
  const [endDate, setEndDate] = useState(() => formatToInputDate(contract?.endDate));
  const [activeTab, setActiveTab] = useState<"info" | "history" | "invoices" | "meters">("invoices");
  const [showActualUsage, setShowActualUsage] = useState(true);
  const [showContractedVolume, setShowContractedVolume] = useState(true);
  const [showMarketVolume, setShowMarketVolume] = useState(true);
  const [showTemperature, setShowTemperature] = useState(true);

  if (!contract) return <p>Not found</p>;

  const chartData = useMemo(
    () => {
      const start = new Date(startDate);
      return contract.usage.map((value, index) => {
        const date = new Date(start.getFullYear(), start.getMonth(), index + 1);
        return {
          day: `${index + 1}`,
          date: date.toISOString().slice(0, 10),
          usage: value,
          blocked: Number((value * 0.775).toFixed(1)),
          market: Number((value * 0.18 + 1.6).toFixed(1)),
          temperature: contract.temperature[index] ?? 0,
        };
      });
    },
    [contract, startDate]
  );

  const filteredChartData = useMemo(
    () =>
      chartData.filter((dataPoint) => {
        const pointDate = new Date(dataPoint.date).getTime();
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        return pointDate >= start && pointDate <= end;
      }),
    [chartData, startDate, endDate]
  );

  const displayData = filteredChartData.length ? filteredChartData : chartData;

  const totalUsage = useMemo(
    () => displayData.reduce((sum, current) => sum + current.usage, 0),
    [displayData]
  );

  const blockedVolume = useMemo(() => totalUsage * 0.775, [totalUsage]);
  const marketVolume = useMemo(() => totalUsage - blockedVolume, [totalUsage, blockedVolume]);
  const coverage = useMemo(
    () => (totalUsage ? (blockedVolume / totalUsage) * 100 : 0),
    [totalUsage, blockedVolume]
  );
  const contractedDailyVolume = useMemo(
    () => (displayData.length ? blockedVolume / displayData.length : 0),
    [blockedVolume, displayData.length]
  );

  const chartHeight = 410;

  const historyData = [
    { date: "4/10/2025",  type: "Original Contract Executed",  description: "Customer signed Fixed Price Energy Supply Agreement",               document: "Energy Supply Agreement - Fixed Price" },
    { date: "4/10/2025",  type: "Authorization Received",      description: "Customer authorized BP to act on account",                          document: "Letter of Authorization (LOA)" },
    { date: "4/11/2025",  type: "Contract Amendment",          description: "Added new meter to existing agreement",                              document: "Amendment #1 - Meter Addition" },
    { date: "2/5/2026",   type: "Contract Amendment",          description: "Updated service address information",                                document: "Amendment #2 - Service Address Update" },
    { date: "3/20/2026",  type: "Renewal Executed",            description: "Customer renewed Fixed Price agreement for additional 24 months",    document: "Renewal Amendment - Fixed Price 24 Month Term" },
    { date: "4/1/2025",   type: "Rate Change",                 description: "Contract rate adjusted per index reset",                             document: "Rate Change Notice #1" },
    { date: "4/15/2025",  type: "Meter Addition",              description: "New service meter 00313862 added to contract",                       document: "Meter Addition Form #1" },
    { date: "5/1/2025",   type: "Price Lock",                  description: "Price locked at current fixed rate for contract term",               document: "Price Lock Confirmation" },
    { date: "5/10/2025",  type: "Contract Amendment",          description: "Updated billing cycle from monthly to bi-monthly",                   document: "Amendment #3 - Billing Cycle Update" },
    { date: "5/20/2025",  type: "Authorization Received",      description: "Updated authorization form received",                                document: "Revised LOA - May 2025" },
    { date: "6/1/2025",   type: "Rate Change",                 description: "Summer rate adjustment applied per contract terms",                  document: "Rate Change Notice #2" },
    { date: "6/15/2025",  type: "Meter Addition",              description: "New service meter 00313861 added to contract",                       document: "Meter Addition Form #2" },
    { date: "7/1/2025",   type: "Contract Amendment",          description: "Extended payment terms from net-15 to net-30",                       document: "Amendment #4 - Payment Terms" },
    { date: "7/10/2025",  type: "Term Extension",              description: "Contract term extended by 6 months per mutual agreement",            document: "Term Extension Agreement #1" },
    { date: "7/20/2025",  type: "Price Lock",                  description: "Q3 price lock confirmed with supplier",                              document: "Q3 Price Lock Confirmation" },
    { date: "8/1/2025",   type: "Rate Change",                 description: "Rate adjusted following ERCOT market update",                        document: "Rate Change Notice #3" },
    { date: "8/15/2025",  type: "Meter Removal",               description: "Meter 00313860 removed from service",                                document: "Meter Removal Form #1" },
    { date: "9/1/2025",   type: "Contract Amendment",          description: "Added early termination clause to agreement",                        document: "Amendment #5 - Termination Clause" },
    { date: "9/10/2025",  type: "Authorization Received",      description: "New contact authorized for account management",                      document: "LOA - New Authorized Contact" },
    { date: "9/20/2025",  type: "Renewal Executed",            description: "Partial renewal executed for subset of meters",                      document: "Partial Renewal Agreement #1" },
    { date: "10/1/2025",  type: "Rate Change",                 description: "Fall rate adjustment applied per tariff schedule",                   document: "Rate Change Notice #4" },
    { date: "10/10/2025", type: "Meter Addition",              description: "New service meter 00313859 added to contract",                       document: "Meter Addition Form #3" },
    { date: "10/20/2025", type: "Contract Amendment",          description: "Updated demand charge calculation methodology",                       document: "Amendment #6 - Demand Charges" },
    { date: "11/1/2025",  type: "Price Lock",                  description: "Q4 price lock confirmed with supplier",                              document: "Q4 Price Lock Confirmation" },
    { date: "11/10/2025", type: "Term Extension",              description: "Contract term extended by additional 12 months",                     document: "Term Extension Agreement #2" },
    { date: "11/20/2025", type: "Rate Change",                 description: "Rate adjusted following regulatory filing",                          document: "Rate Change Notice #5" },
    { date: "12/1/2025",  type: "Meter Addition",              description: "New service meter 00313858 added to contract",                       document: "Meter Addition Form #4" },
    { date: "12/10/2025", type: "Contract Amendment",          description: "Updated penalty clause for late payments",                           document: "Amendment #7 - Late Payment Penalty" },
    { date: "12/20/2025", type: "Authorization Received",      description: "Annual authorization renewal received",                              document: "Annual LOA Renewal - 2026" },
    { date: "1/5/2026",   type: "Rate Change",                 description: "New year rate reset per contract schedule",                          document: "Rate Change Notice #6" },
    { date: "1/15/2026",  type: "Meter Removal",               description: "Meter 00313857 removed per customer request",                        document: "Meter Removal Form #2" },
    { date: "1/25/2026",  type: "Contract Amendment",          description: "Added renewable energy credit provision",                            document: "Amendment #8 - REC Provision" },
    { date: "2/1/2026",   type: "Price Lock",                  description: "Q1 2026 price lock confirmed with supplier",                         document: "Q1 2026 Price Lock Confirmation" },
    { date: "2/10/2026",  type: "Meter Addition",              description: "New service meter 00313856 added to contract",                       document: "Meter Addition Form #5" },
    { date: "2/20/2026",  type: "Term Extension",              description: "Contract term extended to align with fiscal year end",               document: "Term Extension Agreement #3" },
    { date: "3/1/2026",   type: "Rate Change",                 description: "Spring rate adjustment applied",                                     document: "Rate Change Notice #7" },
    { date: "3/10/2026",  type: "Contract Amendment",          description: "Updated force majeure language in contract",                         document: "Amendment #9 - Force Majeure" },
    { date: "3/20/2026",  type: "Renewal Executed",            description: "Customer renewed Fixed Price agreement for additional 24 months",    document: "Renewal Amendment - Fixed Price 24 Month Term" },
    { date: "4/1/2026",   type: "Price Lock",                  description: "Q2 2026 price lock confirmed",                                       document: "Q2 2026 Price Lock Confirmation" },
    { date: "4/10/2026",  type: "Meter Addition",              description: "New service meter 00313855 added to contract",                       document: "Meter Addition Form #6" },
    { date: "4/20/2026",  type: "Authorization Received",      description: "Updated authorization from new account manager",                     document: "LOA - Updated Account Manager" },
    { date: "5/1/2026",   type: "Rate Change",                 description: "Rate adjusted per index review",                                     document: "Rate Change Notice #8" },
    { date: "5/10/2026",  type: "Contract Amendment",          description: "Added new dispute resolution procedure",                             document: "Amendment #10 - Dispute Resolution" },
    { date: "5/20/2026",  type: "Term Extension",              description: "Short-term extension granted pending renewal negotiation",            document: "Term Extension Agreement #4" },
    { date: "6/1/2026",   type: "Meter Removal",               description: "Meter 00313854 decommissioned",                                      document: "Meter Removal Form #3" },
    { date: "6/5/2026",   type: "Contract Amendment",          description: "Updated notification period for rate changes",                       document: "Amendment #11 - Notification Period" },
    { date: "6/10/2026",  type: "Price Lock",                  description: "Mid-year price lock executed",                                       document: "Mid-Year Price Lock Confirmation" },
    { date: "6/15/2026",  type: "Meter Addition",              description: "New service meter 00313853 added to contract",                       document: "Meter Addition Form #7" },
    { date: "6/20/2026",  type: "Rate Change",                 description: "Rate adjusted following summer peak filing",                         document: "Rate Change Notice #9" },
    { date: "6/25/2026",  type: "Authorization Received",      description: "Semi-annual authorization renewal confirmed",                        document: "LOA - Semi-Annual Renewal" },
    { date: "7/1/2026",   type: "Renewal Executed",            description: "12-month renewal executed for primary meters",                       document: "Renewal Amendment - 12 Month" },
    { date: "7/5/2026",   type: "Contract Amendment",          description: "Updated capacity reservation terms",                                 document: "Amendment #12 - Capacity Reservation" },
    { date: "7/10/2026",  type: "Meter Addition",              description: "New service meter 00313852 added to contract",                       document: "Meter Addition Form #8" },
    { date: "7/15/2026",  type: "Price Lock",                  description: "Q3 2026 price lock executed",                                        document: "Q3 2026 Price Lock Confirmation" },
    { date: "7/20/2026",  type: "Rate Change",                 description: "Mid-year rate review adjustment",                                    document: "Rate Change Notice #10" },
    { date: "8/1/2026",   type: "Contract Amendment",          description: "Added ancillary services provision",                                 document: "Amendment #13 - Ancillary Services" },
    { date: "8/5/2026",   type: "Term Extension",              description: "6-month extension for legacy meters",                                document: "Term Extension Agreement #5" },
    { date: "8/10/2026",  type: "Authorization Received",      description: "Annual authorization for 2026-2027 received",                        document: "LOA - Annual 2026-2027" },
    { date: "8/15/2026",  type: "Meter Removal",               description: "Meter 00313851 removed after relocation",                            document: "Meter Removal Form #4" },
    { date: "8/20/2026",  type: "Price Lock",                  description: "Price lock extended through Q4 2026",                               document: "Extended Price Lock Confirmation" },
    { date: "9/1/2026",   type: "Rate Change",                 description: "Fall tariff rate applied",                                           document: "Rate Change Notice #11" },
    { date: "9/5/2026",   type: "Contract Amendment",          description: "Updated demand response provisions",                                 document: "Amendment #14 - Demand Response" },
    { date: "9/10/2026",  type: "Meter Addition",              description: "New service meter 00313850 added to contract",                       document: "Meter Addition Form #9" },
    { date: "9/15/2026",  type: "Renewal Executed",            description: "36-month renewal executed for industrial meters",                    document: "Renewal Amendment - 36 Month Industrial" },
    { date: "9/20/2026",  type: "Term Extension",              description: "Term extended to accommodate new fiscal period",                     document: "Term Extension Agreement #6" },
    { date: "10/1/2026",  type: "Rate Change",                 description: "Quarterly rate reset applied",                                       document: "Rate Change Notice #12" },
    { date: "10/5/2026",  type: "Contract Amendment",          description: "Updated credit and collateral requirements",                         document: "Amendment #15 - Credit Requirements" },
    { date: "10/10/2026", type: "Price Lock",                  description: "Q4 2026 price lock confirmed",                                       document: "Q4 2026 Price Lock Confirmation" },
    { date: "10/15/2026", type: "Meter Addition",              description: "New service meter 00313849 added to contract",                       document: "Meter Addition Form #10" },
    { date: "10/20/2026", type: "Authorization Received",      description: "Authorization updated with new signatory",                           document: "LOA - Updated Signatory" },
    { date: "11/1/2026",  type: "Rate Change",                 description: "Rate adjustment per winter schedule",                                document: "Rate Change Notice #13" },
    { date: "11/5/2026",  type: "Contract Amendment",          description: "Added green energy procurement clause",                              document: "Amendment #16 - Green Energy Clause" },
    { date: "11/10/2026", type: "Meter Removal",               description: "Meter 00313848 removed after facility closure",                      document: "Meter Removal Form #5" },
    { date: "11/15/2026", type: "Term Extension",              description: "12-month extension for renewable meters",                            document: "Term Extension Agreement #7" },
    { date: "11/20/2026", type: "Renewal Executed",            description: "24-month renewal for Fort Worth facility meters",                    document: "Renewal Amendment - Fort Worth 24 Month" },
    { date: "12/1/2026",  type: "Price Lock",                  description: "Year-end price lock executed",                                       document: "Year-End Price Lock Confirmation" },
    { date: "12/5/2026",  type: "Rate Change",                 description: "December rate schedule applied",                                     document: "Rate Change Notice #14" },
    { date: "12/10/2026", type: "Meter Addition",              description: "New service meter 00313847 added to contract",                       document: "Meter Addition Form #11" },
    { date: "12/15/2026", type: "Contract Amendment",          description: "Updated termination notice period to 60 days",                       document: "Amendment #17 - Termination Notice" },
    { date: "12/20/2026", type: "Authorization Received",      description: "Year-end authorization renewal received",                            document: "LOA - Year-End Renewal 2027" },
    { date: "1/5/2027",   type: "Rate Change",                 description: "New year rate reset per annual tariff filing",                       document: "Rate Change Notice #15" },
    { date: "1/10/2027",  type: "Contract Amendment",          description: "Added carbon offset credit provision",                               document: "Amendment #18 - Carbon Offset" },
    { date: "1/15/2027",  type: "Renewal Executed",            description: "36-month renewal for Dallas campus meters",                          document: "Renewal Amendment - Dallas 36 Month" },
    { date: "1/20/2027",  type: "Meter Addition",              description: "New service meter 00313846 added to contract",                       document: "Meter Addition Form #12" },
    { date: "2/1/2027",   type: "Price Lock",                  description: "Q1 2027 price lock confirmed",                                       document: "Q1 2027 Price Lock Confirmation" },
    { date: "2/5/2027",   type: "Term Extension",              description: "Extension granted for contract renegotiation period",                 document: "Term Extension Agreement #8" },
    { date: "2/10/2027",  type: "Rate Change",                 description: "February rate adjustment per ERCOT filing",                          document: "Rate Change Notice #16" },
    { date: "2/15/2027",  type: "Meter Removal",               description: "Meter 00313845 decommissioned after upgrade",                        document: "Meter Removal Form #6" },
    { date: "2/20/2027",  type: "Contract Amendment",          description: "Updated load forecasting methodology",                               document: "Amendment #19 - Load Forecasting" },
    { date: "3/1/2027",   type: "Authorization Received",      description: "Q1 2027 authorization confirmation",                                 document: "LOA - Q1 2027" },
    { date: "3/5/2027",   type: "Renewal Executed",            description: "Houston facility 12-month renewal executed",                         document: "Renewal Amendment - Houston 12 Month" },
    { date: "3/10/2027",  type: "Price Lock",                  description: "Spring 2027 price lock confirmed",                                   document: "Spring 2027 Price Lock Confirmation" },
    { date: "3/15/2027",  type: "Meter Addition",              description: "New service meter 00313844 added to contract",                       document: "Meter Addition Form #13" },
    { date: "3/20/2027",  type: "Rate Change",                 description: "Spring rate schedule adjustment",                                    document: "Rate Change Notice #17" },
    { date: "4/1/2027",   type: "Contract Amendment",          description: "Updated invoicing format to consolidated billing",                   document: "Amendment #20 - Consolidated Billing" },
    { date: "4/5/2027",   type: "Term Extension",              description: "6-month extension pending new agreement",                            document: "Term Extension Agreement #9" },
    { date: "4/10/2027",  type: "Authorization Received",      description: "Authorization extended to new facility manager",                     document: "LOA - New Facility Manager" },
    { date: "4/15/2027",  type: "Meter Removal",               description: "Meter 00313843 removed due to site decommission",                    document: "Meter Removal Form #7" },
    { date: "4/20/2027",  type: "Price Lock",                  description: "Q2 2027 price lock executed",                                        document: "Q2 2027 Price Lock Confirmation" },
    { date: "5/1/2027",   type: "Rate Change",                 description: "Rate adjusted per spring tariff review",                             document: "Rate Change Notice #18" },
    { date: "5/5/2027",   type: "Renewal Executed",            description: "Austin facility 24-month renewal executed",                          document: "Renewal Amendment - Austin 24 Month" },
    { date: "5/10/2027",  type: "Contract Amendment",          description: "Added peak demand management terms",                                 document: "Amendment #21 - Peak Demand Management" },
  ];

  const invoiceData = [
    { id: "INV100", totalDue: "$496,000.00",  date: "6/28/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV099", totalDue: "$238,920.00",  date: "5/28/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV098", totalDue: "$412,750.00",  date: "5/14/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV097", totalDue: "$598,300.00",  date: "4/30/2026",  pastDue: "$42,500.00",  status: "OVERDUE" },
    { id: "INV096", totalDue: "$327,850.00",  date: "4/15/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV095", totalDue: "$486,120.00",  date: "4/1/2026",   pastDue: "$28,750.00",  status: "OVERDUE" },
    { id: "INV094", totalDue: "$514,600.00",  date: "3/28/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV093", totalDue: "$372,430.00",  date: "3/14/2026",  pastDue: "$15,000.00",  status: "OVERDUE" },
    { id: "INV092", totalDue: "$445,780.00",  date: "2/28/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV091", totalDue: "$623,100.00",  date: "2/14/2026",  pastDue: "$55,000.00",  status: "OVERDUE" },
    { id: "INV090", totalDue: "$289,560.00",  date: "1/31/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV089", totalDue: "$534,870.00",  date: "1/15/2026",  pastDue: "$0.00",       status: "DUE" },
    { id: "INV088", totalDue: "$398,240.00",  date: "12/31/2025", pastDue: "$22,000.00",  status: "OVERDUE" },
    { id: "INV087", totalDue: "$467,990.00",  date: "12/15/2025", pastDue: "$0.00",       status: "DUE" },
    { id: "INV086", totalDue: "$312,670.00",  date: "11/30/2025", pastDue: "$0.00",       status: "DUE" },
    { id: "INV085", totalDue: "$589,450.00",  date: "11/15/2025", pastDue: "$38,500.00",  status: "OVERDUE" },
    { id: "INV084", totalDue: "$421,830.00",  date: "10/31/2025", pastDue: "$0.00",       status: "DUE" },
    { id: "INV083", totalDue: "$256,780.00",  date: "10/15/2025", pastDue: "$0.00",       status: "DUE" },
    { id: "INV082", totalDue: "$647,200.00",  date: "9/30/2025",  pastDue: "$61,000.00",  status: "OVERDUE" },
    { id: "INV081", totalDue: "$378,940.00",  date: "9/15/2025",  pastDue: "$0.00",       status: "DUE" },
  ];

  const invoiceHistoryData = [
    { id: "INV080", date: "9/1/2025",   totalDue: "$496,000.00",  pastDue: "$0.00" },
    { id: "INV079", date: "8/15/2025",  totalDue: "$238,920.00",  pastDue: "$15,000.00" },
    { id: "INV078", date: "8/1/2025",   totalDue: "$412,750.00",  pastDue: "$0.00" },
    { id: "INV077", date: "7/15/2025",  totalDue: "$598,300.00",  pastDue: "$42,500.00" },
    { id: "INV076", date: "7/1/2025",   totalDue: "$327,850.00",  pastDue: "$0.00" },
    { id: "INV075", date: "6/15/2025",  totalDue: "$486,120.00",  pastDue: "$28,750.00" },
    { id: "INV074", date: "6/1/2025",   totalDue: "$514,600.00",  pastDue: "$0.00" },
    { id: "INV073", date: "5/15/2025",  totalDue: "$372,430.00",  pastDue: "$0.00" },
    { id: "INV072", date: "5/1/2025",   totalDue: "$445,780.00",  pastDue: "$17,500.00" },
    { id: "INV071", date: "4/15/2025",  totalDue: "$623,100.00",  pastDue: "$0.00" },
    { id: "INV070", date: "4/1/2025",   totalDue: "$289,560.00",  pastDue: "$0.00" },
    { id: "INV069", date: "3/15/2025",  totalDue: "$534,870.00",  pastDue: "$33,000.00" },
    { id: "INV068", date: "3/1/2025",   totalDue: "$398,240.00",  pastDue: "$0.00" },
    { id: "INV067", date: "2/15/2025",  totalDue: "$467,990.00",  pastDue: "$0.00" },
    { id: "INV066", date: "2/1/2025",   totalDue: "$312,670.00",  pastDue: "$0.00" },
    { id: "INV065", date: "1/15/2025",  totalDue: "$589,450.00",  pastDue: "$45,000.00" },
    { id: "INV064", date: "1/1/2025",   totalDue: "$421,830.00",  pastDue: "$0.00" },
    { id: "INV063", date: "12/15/2024", totalDue: "$256,780.00",  pastDue: "$0.00" },
    { id: "INV062", date: "12/1/2024",  totalDue: "$647,200.00",  pastDue: "$0.00" },
    { id: "INV061", date: "11/15/2024", totalDue: "$378,940.00",  pastDue: "$22,000.00" },
    { id: "INV060", date: "11/1/2024",  totalDue: "$503,120.00",  pastDue: "$0.00" },
    { id: "INV059", date: "10/15/2024", totalDue: "$334,560.00",  pastDue: "$0.00" },
    { id: "INV058", date: "10/1/2024",  totalDue: "$612,880.00",  pastDue: "$52,500.00" },
    { id: "INV057", date: "9/15/2024",  totalDue: "$289,340.00",  pastDue: "$0.00" },
    { id: "INV056", date: "9/1/2024",   totalDue: "$457,650.00",  pastDue: "$0.00" },
    { id: "INV055", date: "8/15/2024",  totalDue: "$391,780.00",  pastDue: "$18,000.00" },
    { id: "INV054", date: "8/1/2024",   totalDue: "$548,920.00",  pastDue: "$0.00" },
    { id: "INV053", date: "7/15/2024",  totalDue: "$267,430.00",  pastDue: "$0.00" },
    { id: "INV052", date: "7/1/2024",   totalDue: "$634,100.00",  pastDue: "$38,000.00" },
    { id: "INV051", date: "6/15/2024",  totalDue: "$412,560.00",  pastDue: "$0.00" },
    { id: "INV050", date: "6/1/2024",   totalDue: "$356,780.00",  pastDue: "$0.00" },
    { id: "INV049", date: "5/15/2024",  totalDue: "$589,230.00",  pastDue: "$0.00" },
    { id: "INV048", date: "5/1/2024",   totalDue: "$478,340.00",  pastDue: "$29,500.00" },
    { id: "INV047", date: "4/15/2024",  totalDue: "$312,670.00",  pastDue: "$0.00" },
    { id: "INV046", date: "4/1/2024",   totalDue: "$567,890.00",  pastDue: "$0.00" },
    { id: "INV045", date: "3/15/2024",  totalDue: "$423,450.00",  pastDue: "$0.00" },
    { id: "INV044", date: "3/1/2024",   totalDue: "$298,760.00",  pastDue: "$12,000.00" },
    { id: "INV043", date: "2/15/2024",  totalDue: "$645,230.00",  pastDue: "$0.00" },
    { id: "INV042", date: "2/1/2024",   totalDue: "$387,560.00",  pastDue: "$0.00" },
    { id: "INV041", date: "1/15/2024",  totalDue: "$512,340.00",  pastDue: "$44,000.00" },
    { id: "INV040", date: "1/1/2024",   totalDue: "$276,890.00",  pastDue: "$0.00" },
    { id: "INV039", date: "12/15/2023", totalDue: "$598,120.00",  pastDue: "$0.00" },
    { id: "INV038", date: "12/1/2023",  totalDue: "$445,670.00",  pastDue: "$0.00" },
    { id: "INV037", date: "11/15/2023", totalDue: "$334,560.00",  pastDue: "$25,000.00" },
    { id: "INV036", date: "11/1/2023",  totalDue: "$623,780.00",  pastDue: "$0.00" },
    { id: "INV035", date: "10/15/2023", totalDue: "$489,230.00",  pastDue: "$0.00" },
    { id: "INV034", date: "10/1/2023",  totalDue: "$356,780.00",  pastDue: "$0.00" },
    { id: "INV033", date: "9/15/2023",  totalDue: "$512,450.00",  pastDue: "$35,000.00" },
    { id: "INV032", date: "9/1/2023",   totalDue: "$398,670.00",  pastDue: "$0.00" },
    { id: "INV031", date: "8/15/2023",  totalDue: "$267,890.00",  pastDue: "$0.00" },
    { id: "INV030", date: "8/1/2023",   totalDue: "$578,340.00",  pastDue: "$0.00" },
    { id: "INV029", date: "7/15/2023",  totalDue: "$445,120.00",  pastDue: "$18,500.00" },
    { id: "INV028", date: "7/1/2023",   totalDue: "$312,560.00",  pastDue: "$0.00" },
    { id: "INV027", date: "6/15/2023",  totalDue: "$634,780.00",  pastDue: "$0.00" },
    { id: "INV026", date: "6/1/2023",   totalDue: "$389,450.00",  pastDue: "$0.00" },
    { id: "INV025", date: "5/15/2023",  totalDue: "$256,780.00",  pastDue: "$22,000.00" },
    { id: "INV024", date: "5/1/2023",   totalDue: "$567,230.00",  pastDue: "$0.00" },
    { id: "INV023", date: "4/15/2023",  totalDue: "$423,670.00",  pastDue: "$0.00" },
    { id: "INV022", date: "4/1/2023",   totalDue: "$298,450.00",  pastDue: "$0.00" },
    { id: "INV021", date: "3/15/2023",  totalDue: "$645,890.00",  pastDue: "$48,000.00" },
    { id: "INV020", date: "3/1/2023",   totalDue: "$378,120.00",  pastDue: "$0.00" },
    { id: "INV019", date: "2/15/2023",  totalDue: "$512,670.00",  pastDue: "$0.00" },
    { id: "INV018", date: "2/1/2023",   totalDue: "$289,340.00",  pastDue: "$0.00" },
    { id: "INV017", date: "1/15/2023",  totalDue: "$623,450.00",  pastDue: "$32,500.00" },
    { id: "INV016", date: "1/1/2023",   totalDue: "$467,890.00",  pastDue: "$0.00" },
    { id: "INV015", date: "12/15/2022", totalDue: "$334,120.00",  pastDue: "$0.00" },
    { id: "INV014", date: "12/1/2022",  totalDue: "$589,670.00",  pastDue: "$0.00" },
    { id: "INV013", date: "11/15/2022", totalDue: "$445,230.00",  pastDue: "$19,500.00" },
    { id: "INV012", date: "11/1/2022",  totalDue: "$312,890.00",  pastDue: "$0.00" },
    { id: "INV011", date: "10/15/2022", totalDue: "$634,560.00",  pastDue: "$0.00" },
    { id: "INV010", date: "10/1/2022",  totalDue: "$378,230.00",  pastDue: "$0.00" },
    { id: "INV009", date: "9/15/2022",  totalDue: "$256,780.00",  pastDue: "$27,000.00" },
    { id: "INV008", date: "9/1/2022",   totalDue: "$567,450.00",  pastDue: "$0.00" },
    { id: "INV007", date: "8/15/2022",  totalDue: "$423,120.00",  pastDue: "$0.00" },
    { id: "INV006", date: "4/1/2026",   totalDue: "$496,000.00",  pastDue: "$0.00" },
    { id: "INV005", date: "3/1/2026",   totalDue: "$238,920.00",  pastDue: "$15,000.00" },
    { id: "INV004", date: "2/1/2026",   totalDue: "$412,750.00",  pastDue: "$0.00" },
    { id: "INV003", date: "1/1/2026",   totalDue: "$598,300.00",  pastDue: "$42,500.00" },
    { id: "INV002", date: "12/1/2025",  totalDue: "$327,850.00",  pastDue: "$0.00" },
    { id: "INV001", date: "11/1/2025",  totalDue: "$486,120.00",  pastDue: "$28,750.00" },
  ];

  const paymentData = [
    { id: "PAY100", invoiceId: "INV080", date: "9/8/2025",   type: "ACH",  amount: "$496,000.00" },
    { id: "PAY099", invoiceId: "INV079", date: "8/22/2025",  type: "ACH",  amount: "$238,920.00" },
    { id: "PAY098", invoiceId: "INV078", date: "8/8/2025",   type: "Wire", amount: "$412,750.00" },
    { id: "PAY097", invoiceId: "INV077", date: "7/22/2025",  type: "ACH",  amount: "$598,300.00" },
    { id: "PAY096", invoiceId: "INV076", date: "7/8/2025",   type: "ACH",  amount: "$327,850.00" },
    { id: "PAY095", invoiceId: "INV075", date: "6/22/2025",  type: "Wire", amount: "$486,120.00" },
    { id: "PAY094", invoiceId: "INV074", date: "6/8/2025",   type: "ACH",  amount: "$514,600.00" },
    { id: "PAY093", invoiceId: "INV073", date: "5/22/2025",  type: "ACH",  amount: "$372,430.00" },
    { id: "PAY092", invoiceId: "INV072", date: "5/8/2025",   type: "ACH",  amount: "$445,780.00" },
    { id: "PAY091", invoiceId: "INV071", date: "4/22/2025",  type: "Wire", amount: "$623,100.00" },
    { id: "PAY090", invoiceId: "INV070", date: "4/8/2025",   type: "ACH",  amount: "$289,560.00" },
    { id: "PAY089", invoiceId: "INV069", date: "3/22/2025",  type: "ACH",  amount: "$534,870.00" },
    { id: "PAY088", invoiceId: "INV068", date: "3/8/2025",   type: "ACH",  amount: "$398,240.00" },
    { id: "PAY087", invoiceId: "INV067", date: "2/22/2025",  type: "Wire", amount: "$467,990.00" },
    { id: "PAY086", invoiceId: "INV066", date: "2/8/2025",   type: "ACH",  amount: "$312,670.00" },
    { id: "PAY085", invoiceId: "INV065", date: "1/22/2025",  type: "ACH",  amount: "$589,450.00" },
    { id: "PAY084", invoiceId: "INV064", date: "1/8/2025",   type: "ACH",  amount: "$421,830.00" },
    { id: "PAY083", invoiceId: "INV063", date: "12/22/2024", type: "Wire", amount: "$256,780.00" },
    { id: "PAY082", invoiceId: "INV062", date: "12/8/2024",  type: "ACH",  amount: "$647,200.00" },
    { id: "PAY081", invoiceId: "INV061", date: "11/22/2024", type: "ACH",  amount: "$378,940.00" },
    { id: "PAY080", invoiceId: "INV060", date: "11/8/2024",  type: "ACH",  amount: "$503,120.00" },
    { id: "PAY079", invoiceId: "INV059", date: "10/22/2024", type: "Wire", amount: "$334,560.00" },
    { id: "PAY078", invoiceId: "INV058", date: "10/8/2024",  type: "ACH",  amount: "$612,880.00" },
    { id: "PAY077", invoiceId: "INV057", date: "9/22/2024",  type: "ACH",  amount: "$289,340.00" },
    { id: "PAY076", invoiceId: "INV056", date: "9/8/2024",   type: "ACH",  amount: "$457,650.00" },
    { id: "PAY075", invoiceId: "INV055", date: "8/22/2024",  type: "Wire", amount: "$391,780.00" },
    { id: "PAY074", invoiceId: "INV054", date: "8/8/2024",   type: "ACH",  amount: "$548,920.00" },
    { id: "PAY073", invoiceId: "INV053", date: "7/22/2024",  type: "ACH",  amount: "$267,430.00" },
    { id: "PAY072", invoiceId: "INV052", date: "7/8/2024",   type: "ACH",  amount: "$634,100.00" },
    { id: "PAY071", invoiceId: "INV051", date: "6/22/2024",  type: "Wire", amount: "$412,560.00" },
    { id: "PAY070", invoiceId: "INV050", date: "6/8/2024",   type: "ACH",  amount: "$356,780.00" },
    { id: "PAY069", invoiceId: "INV049", date: "5/22/2024",  type: "ACH",  amount: "$589,230.00" },
    { id: "PAY068", invoiceId: "INV048", date: "5/8/2024",   type: "ACH",  amount: "$478,340.00" },
    { id: "PAY067", invoiceId: "INV047", date: "4/22/2024",  type: "Wire", amount: "$312,670.00" },
    { id: "PAY066", invoiceId: "INV046", date: "4/8/2024",   type: "ACH",  amount: "$567,890.00" },
    { id: "PAY065", invoiceId: "INV045", date: "3/22/2024",  type: "ACH",  amount: "$423,450.00" },
    { id: "PAY064", invoiceId: "INV044", date: "3/8/2024",   type: "ACH",  amount: "$298,760.00" },
    { id: "PAY063", invoiceId: "INV043", date: "2/22/2024",  type: "Wire", amount: "$645,230.00" },
    { id: "PAY062", invoiceId: "INV042", date: "2/8/2024",   type: "ACH",  amount: "$387,560.00" },
    { id: "PAY061", invoiceId: "INV041", date: "1/22/2024",  type: "ACH",  amount: "$512,340.00" },
    { id: "PAY060", invoiceId: "INV040", date: "1/8/2024",   type: "ACH",  amount: "$276,890.00" },
    { id: "PAY059", invoiceId: "INV039", date: "12/22/2023", type: "Wire", amount: "$598,120.00" },
    { id: "PAY058", invoiceId: "INV038", date: "12/8/2023",  type: "ACH",  amount: "$445,670.00" },
    { id: "PAY057", invoiceId: "INV037", date: "11/22/2023", type: "ACH",  amount: "$334,560.00" },
    { id: "PAY056", invoiceId: "INV036", date: "11/8/2023",  type: "ACH",  amount: "$623,780.00" },
    { id: "PAY055", invoiceId: "INV035", date: "10/22/2023", type: "Wire", amount: "$489,230.00" },
    { id: "PAY054", invoiceId: "INV034", date: "10/8/2023",  type: "ACH",  amount: "$356,780.00" },
    { id: "PAY053", invoiceId: "INV033", date: "9/22/2023",  type: "ACH",  amount: "$512,450.00" },
    { id: "PAY052", invoiceId: "INV032", date: "9/8/2023",   type: "ACH",  amount: "$398,670.00" },
    { id: "PAY051", invoiceId: "INV031", date: "8/22/2023",  type: "Wire", amount: "$267,890.00" },
    { id: "PAY050", invoiceId: "INV030", date: "8/8/2023",   type: "ACH",  amount: "$578,340.00" },
    { id: "PAY049", invoiceId: "INV029", date: "7/22/2023",  type: "ACH",  amount: "$445,120.00" },
    { id: "PAY048", invoiceId: "INV028", date: "7/8/2023",   type: "ACH",  amount: "$312,560.00" },
    { id: "PAY047", invoiceId: "INV027", date: "6/22/2023",  type: "Wire", amount: "$634,780.00" },
    { id: "PAY046", invoiceId: "INV026", date: "6/8/2023",   type: "ACH",  amount: "$389,450.00" },
    { id: "PAY045", invoiceId: "INV025", date: "5/22/2023",  type: "ACH",  amount: "$256,780.00" },
    { id: "PAY044", invoiceId: "INV024", date: "5/8/2023",   type: "ACH",  amount: "$567,230.00" },
    { id: "PAY043", invoiceId: "INV023", date: "4/22/2023",  type: "Wire", amount: "$423,670.00" },
    { id: "PAY042", invoiceId: "INV022", date: "4/8/2023",   type: "ACH",  amount: "$298,450.00" },
    { id: "PAY041", invoiceId: "INV021", date: "3/22/2023",  type: "ACH",  amount: "$645,890.00" },
    { id: "PAY040", invoiceId: "INV020", date: "3/8/2023",   type: "ACH",  amount: "$378,120.00" },
    { id: "PAY039", invoiceId: "INV019", date: "2/22/2023",  type: "Wire", amount: "$512,670.00" },
    { id: "PAY038", invoiceId: "INV018", date: "2/8/2023",   type: "ACH",  amount: "$289,340.00" },
    { id: "PAY037", invoiceId: "INV017", date: "1/22/2023",  type: "ACH",  amount: "$623,450.00" },
    { id: "PAY036", invoiceId: "INV016", date: "1/8/2023",   type: "ACH",  amount: "$467,890.00" },
    { id: "PAY035", invoiceId: "INV015", date: "12/22/2022", type: "Wire", amount: "$334,120.00" },
    { id: "PAY034", invoiceId: "INV014", date: "12/8/2022",  type: "ACH",  amount: "$589,670.00" },
    { id: "PAY033", invoiceId: "INV013", date: "11/22/2022", type: "ACH",  amount: "$445,230.00" },
    { id: "PAY032", invoiceId: "INV012", date: "11/8/2022",  type: "ACH",  amount: "$312,890.00" },
    { id: "PAY031", invoiceId: "INV011", date: "10/22/2022", type: "Wire", amount: "$634,560.00" },
    { id: "PAY030", invoiceId: "INV010", date: "10/8/2022",  type: "ACH",  amount: "$378,230.00" },
    { id: "PAY029", invoiceId: "INV009", date: "9/22/2022",  type: "ACH",  amount: "$256,780.00" },
    { id: "PAY028", invoiceId: "INV008", date: "9/8/2022",   type: "ACH",  amount: "$567,450.00" },
    { id: "PAY027", invoiceId: "INV007", date: "8/22/2022",  type: "Wire", amount: "$423,120.00" },
    { id: "PAY026", invoiceId: "INV006", date: "4/8/2026",   type: "ACH",  amount: "$496,000.00" },
    { id: "PAY025", invoiceId: "INV005", date: "3/8/2026",   type: "ACH",  amount: "$238,920.00" },
    { id: "PAY024", invoiceId: "INV004", date: "2/8/2026",   type: "ACH",  amount: "$412,750.00" },
    { id: "PAY023", invoiceId: "INV003", date: "1/8/2026",   type: "Wire", amount: "$598,300.00" },
    { id: "PAY022", invoiceId: "INV002", date: "12/8/2025",  type: "ACH",  amount: "$327,850.00" },
    { id: "PAY021", invoiceId: "INV001", date: "11/8/2025",  type: "ACH",  amount: "$486,120.00" },
    { id: "PAY020", invoiceId: "INV080", date: "9/15/2025",  type: "ACH",  amount: "$496,000.00" },
    { id: "PAY019", invoiceId: "INV079", date: "8/29/2025",  type: "Wire", amount: "$238,920.00" },
    { id: "PAY018", invoiceId: "INV078", date: "8/15/2025",  type: "ACH",  amount: "$412,750.00" },
    { id: "PAY017", invoiceId: "INV077", date: "7/29/2025",  type: "ACH",  amount: "$598,300.00" },
    { id: "PAY016", invoiceId: "INV076", date: "7/15/2025",  type: "ACH",  amount: "$327,850.00" },
    { id: "PAY015", invoiceId: "INV075", date: "6/29/2025",  type: "Wire", amount: "$486,120.00" },
    { id: "PAY014", invoiceId: "INV074", date: "6/15/2025",  type: "ACH",  amount: "$514,600.00" },
    { id: "PAY013", invoiceId: "INV073", date: "5/29/2025",  type: "ACH",  amount: "$372,430.00" },
    { id: "PAY012", invoiceId: "INV072", date: "5/15/2025",  type: "ACH",  amount: "$445,780.00" },
    { id: "PAY011", invoiceId: "INV071", date: "4/29/2025",  type: "Wire", amount: "$623,100.00" },
    { id: "PAY010", invoiceId: "INV070", date: "4/15/2025",  type: "ACH",  amount: "$289,560.00" },
    { id: "PAY009", invoiceId: "INV069", date: "3/29/2025",  type: "ACH",  amount: "$534,870.00" },
    { id: "PAY008", invoiceId: "INV068", date: "3/15/2025",  type: "ACH",  amount: "$398,240.00" },
    { id: "PAY007", invoiceId: "INV067", date: "2/28/2025",  type: "Wire", amount: "$467,990.00" },
    { id: "PAY006", invoiceId: "INV066", date: "2/15/2025",  type: "ACH",  amount: "$312,670.00" },
    { id: "PAY005", invoiceId: "INV065", date: "1/29/2025",  type: "ACH",  amount: "$589,450.00" },
    { id: "PAY004", invoiceId: "INV004", date: "4/8/2026",   type: "ACH",  amount: "$496,000.00" },
    { id: "PAY003", invoiceId: "INV003", date: "3/9/2026",   type: "ACH",  amount: "$496,000.00" },
    { id: "PAY002", invoiceId: "INV002", date: "2/16/2026",  type: "ACH",  amount: "$412,750.00" },
    { id: "PAY001", invoiceId: "INV001", date: "2/11/2026",  type: "ACH",  amount: "$412,750.00" },
  ];

  const metersData = [
    { meterId: "00313867", uan: "—", ldc: "23220644990", utility: "Northeast Electric",     serviceAddress: "456 Oak Street, Dallas, TX 75201",                   status: "ACTIVE",   startDate: "5/1/2024",   stopDate: "—",          annualUsage: "1,248,750" },
    { meterId: "00313866", uan: "—", ldc: "23220644991", utility: "Metro Energy Services",  serviceAddress: "789 Pine Street, Houston, TX 77002",                  status: "ACTIVE",   startDate: "8/15/2024",  stopDate: "—",          annualUsage: "1,087,320" },
    { meterId: "00313865", uan: "—", ldc: "23220644992", utility: "Monarch Energy",          serviceAddress: "321 Birch Lane, Austin, TX 78701",                    status: "PENDING",  startDate: "7/1/2026",   stopDate: "—",          annualUsage: "1,356,890" },
    { meterId: "00313864", uan: "—", ldc: "23220644993", utility: "Metro Energy Services",  serviceAddress: "654 Cedar Boulevard, Fort Worth, TX 76102",            status: "ACTIVE",   startDate: "2/10/2025",  stopDate: "—",          annualUsage: "1,192,440" },
    { meterId: "00313863", uan: "—", ldc: "23220644994", utility: "Monarch Energy",          serviceAddress: "123 Maplewood Avenue, San Antonio, TX 78201",         status: "INACTIVE", startDate: "5/1/2024",   stopDate: "4/15/2026",  annualUsage: "1,024,610" },
    { meterId: "00313862", uan: "—", ldc: "23220644995", utility: "Texas Power Grid",        serviceAddress: "987 Elm Avenue, Plano, TX 75023",                     status: "ACTIVE",   startDate: "3/1/2024",   stopDate: "—",          annualUsage: "1,312,580" },
    { meterId: "00313861", uan: "—", ldc: "23220644996", utility: "Gulf Coast Energy",       serviceAddress: "234 Magnolia Drive, Arlington, TX 76010",             status: "ACTIVE",   startDate: "6/15/2024",  stopDate: "—",          annualUsage: "985,140" },
    { meterId: "00313860", uan: "—", ldc: "23220644997", utility: "Lone Star Utilities",     serviceAddress: "567 Pecan Street, Corpus Christi, TX 78401",          status: "INACTIVE", startDate: "1/1/2023",   stopDate: "3/31/2026",  annualUsage: "874,230" },
    { meterId: "00313859", uan: "—", ldc: "23220644998", utility: "Northeast Electric",      serviceAddress: "890 Willow Way, Lubbock, TX 79401",                   status: "ACTIVE",   startDate: "9/1/2024",   stopDate: "—",          annualUsage: "1,143,670" },
    { meterId: "00313858", uan: "—", ldc: "23220644999", utility: "Metro Energy Services",   serviceAddress: "112 Cypress Court, Garland, TX 75040",                status: "PENDING",  startDate: "8/1/2026",   stopDate: "—",          annualUsage: "1,278,450" },
    { meterId: "00313857", uan: "—", ldc: "23220645000", utility: "Monarch Energy",          serviceAddress: "345 Redwood Road, Irving, TX 75061",                  status: "ACTIVE",   startDate: "11/1/2024",  stopDate: "—",          annualUsage: "1,095,880" },
    { meterId: "00313856", uan: "—", ldc: "23220645001", utility: "Texas Power Grid",        serviceAddress: "678 Juniper Lane, Laredo, TX 78041",                  status: "ACTIVE",   startDate: "4/1/2024",   stopDate: "—",          annualUsage: "1,387,220" },
    { meterId: "00313855", uan: "—", ldc: "23220645002", utility: "Gulf Coast Energy",       serviceAddress: "901 Sycamore Street, Amarillo, TX 79101",             status: "INACTIVE", startDate: "2/1/2023",   stopDate: "1/31/2026",  annualUsage: "932,560" },
    { meterId: "00313854", uan: "—", ldc: "23220645003", utility: "Lone Star Utilities",     serviceAddress: "234 Chestnut Avenue, Grand Prairie, TX 75050",        status: "ACTIVE",   startDate: "7/15/2024",  stopDate: "—",          annualUsage: "1,214,390" },
    { meterId: "00313853", uan: "—", ldc: "23220645004", utility: "Northeast Electric",      serviceAddress: "567 Poplar Drive, McKinney, TX 75069",                status: "ACTIVE",   startDate: "12/1/2024",  stopDate: "—",          annualUsage: "1,056,710" },
    { meterId: "00313852", uan: "—", ldc: "23220645005", utility: "Metro Energy Services",   serviceAddress: "890 Birchwood Blvd, Frisco, TX 75034",                status: "PENDING",  startDate: "9/1/2026",   stopDate: "—",          annualUsage: "1,432,880" },
    { meterId: "00313851", uan: "—", ldc: "23220645006", utility: "Monarch Energy",          serviceAddress: "123 Aspen Court, Brownsville, TX 78520",              status: "ACTIVE",   startDate: "1/15/2025",  stopDate: "—",          annualUsage: "1,178,340" },
    { meterId: "00313850", uan: "—", ldc: "23220645007", utility: "Texas Power Grid",        serviceAddress: "456 Walnut Street, Pasadena, TX 77501",               status: "ACTIVE",   startDate: "3/15/2024",  stopDate: "—",          annualUsage: "1,301,650" },
    { meterId: "00313849", uan: "—", ldc: "23220645008", utility: "Gulf Coast Energy",       serviceAddress: "789 Hickory Lane, Killeen, TX 76541",                 status: "INACTIVE", startDate: "6/1/2022",   stopDate: "5/31/2025",  annualUsage: "798,420" },
    { meterId: "00313848", uan: "—", ldc: "23220645009", utility: "Lone Star Utilities",     serviceAddress: "012 Spruce Road, McAllen, TX 78501",                  status: "ACTIVE",   startDate: "5/15/2024",  stopDate: "—",          annualUsage: "1,267,890" },
    { meterId: "00313847", uan: "—", ldc: "23220645010", utility: "Northeast Electric",      serviceAddress: "345 Dogwood Drive, Waco, TX 76701",                   status: "ACTIVE",   startDate: "10/1/2024",  stopDate: "—",          annualUsage: "1,139,470" },
    { meterId: "00313846", uan: "—", ldc: "23220645011", utility: "Metro Energy Services",   serviceAddress: "678 Magnolia Court, Midland, TX 79701",               status: "PENDING",  startDate: "10/1/2026",  stopDate: "—",          annualUsage: "1,498,230" },
    { meterId: "00313845", uan: "—", ldc: "23220645012", utility: "Monarch Energy",          serviceAddress: "901 Tulip Avenue, Odessa, TX 79761",                  status: "ACTIVE",   startDate: "2/15/2025",  stopDate: "—",          annualUsage: "1,064,810" },
    { meterId: "00313844", uan: "—", ldc: "23220645013", utility: "Texas Power Grid",        serviceAddress: "234 Azalea Street, Abilene, TX 79601",                status: "ACTIVE",   startDate: "8/1/2024",   stopDate: "—",          annualUsage: "1,223,560" },
    { meterId: "00313843", uan: "—", ldc: "23220645014", utility: "Gulf Coast Energy",       serviceAddress: "567 Camellia Drive, Beaumont, TX 77701",              status: "INACTIVE", startDate: "3/1/2022",   stopDate: "2/28/2026",  annualUsage: "856,790" },
    { meterId: "00313842", uan: "—", ldc: "23220645015", utility: "Lone Star Utilities",     serviceAddress: "890 Petunia Lane, Round Rock, TX 78664",              status: "ACTIVE",   startDate: "4/15/2024",  stopDate: "—",          annualUsage: "1,345,670" },
    { meterId: "00313841", uan: "—", ldc: "23220645016", utility: "Northeast Electric",      serviceAddress: "123 Orchid Court, Sugar Land, TX 77478",              status: "ACTIVE",   startDate: "11/15/2024", stopDate: "—",          annualUsage: "1,112,340" },
    { meterId: "00313840", uan: "—", ldc: "23220645017", utility: "Metro Energy Services",   serviceAddress: "456 Lily Road, League City, TX 77573",                status: "ACTIVE",   startDate: "6/1/2024",   stopDate: "—",          annualUsage: "1,289,450" },
    { meterId: "00313839", uan: "—", ldc: "23220645018", utility: "Monarch Energy",          serviceAddress: "789 Violet Street, Pearland, TX 77581",               status: "PENDING",  startDate: "11/1/2026",  stopDate: "—",          annualUsage: "1,401,780" },
    { meterId: "00313838", uan: "—", ldc: "23220645019", utility: "Texas Power Grid",        serviceAddress: "012 Daisy Avenue, Richardson, TX 75080",              status: "ACTIVE",   startDate: "1/1/2025",   stopDate: "—",          annualUsage: "1,156,920" },
    { meterId: "00313837", uan: "—", ldc: "23220645020", utility: "Gulf Coast Energy",       serviceAddress: "345 Clover Drive, Tyler, TX 75701",                   status: "ACTIVE",   startDate: "7/1/2024",   stopDate: "—",          annualUsage: "1,078,630" },
    { meterId: "00313836", uan: "—", ldc: "23220645021", utility: "Lone Star Utilities",     serviceAddress: "678 Sunflower Lane, College Station, TX 77840",       status: "INACTIVE", startDate: "4/1/2022",   stopDate: "3/31/2026",  annualUsage: "912,350" },
    { meterId: "00313835", uan: "—", ldc: "23220645022", utility: "Northeast Electric",      serviceAddress: "901 Bluebonnet Court, Allen, TX 75002",               status: "ACTIVE",   startDate: "3/1/2025",   stopDate: "—",          annualUsage: "1,334,780" },
    { meterId: "00313834", uan: "—", ldc: "23220645023", utility: "Metro Energy Services",   serviceAddress: "234 Primrose Road, Denton, TX 76201",                 status: "ACTIVE",   startDate: "9/15/2024",  stopDate: "—",          annualUsage: "1,201,560" },
    { meterId: "00313833", uan: "—", ldc: "23220645024", utility: "Monarch Energy",          serviceAddress: "567 Lavender Street, Wichita Falls, TX 76301",        status: "ACTIVE",   startDate: "5/1/2025",   stopDate: "—",          annualUsage: "1,123,890" },
    { meterId: "00313832", uan: "—", ldc: "23220645025", utility: "Texas Power Grid",        serviceAddress: "890 Heather Avenue, San Angelo, TX 76901",            status: "PENDING",  startDate: "12/1/2026",  stopDate: "—",          annualUsage: "1,467,230" },
    { meterId: "00313831", uan: "—", ldc: "23220645026", utility: "Gulf Coast Energy",       serviceAddress: "123 Rosemary Drive, Edinburg, TX 78539",              status: "ACTIVE",   startDate: "10/15/2024", stopDate: "—",          annualUsage: "1,045,670" },
    { meterId: "00313830", uan: "—", ldc: "23220645027", utility: "Lone Star Utilities",     serviceAddress: "456 Thyme Court, Lewisville, TX 75067",               status: "ACTIVE",   startDate: "2/1/2025",   stopDate: "—",          annualUsage: "1,378,450" },
    { meterId: "00313829", uan: "—", ldc: "23220645028", utility: "Northeast Electric",      serviceAddress: "789 Basil Road, Carrollton, TX 75006",                status: "INACTIVE", startDate: "5/1/2022",   stopDate: "4/30/2026",  annualUsage: "887,320" },
    { meterId: "00313828", uan: "—", ldc: "23220645029", utility: "Metro Energy Services",   serviceAddress: "012 Sage Avenue, Mesquite, TX 75149",                 status: "ACTIVE",   startDate: "4/1/2025",   stopDate: "—",          annualUsage: "1,234,890" },
    { meterId: "00313827", uan: "—", ldc: "23220645030", utility: "Monarch Energy",          serviceAddress: "345 Mint Street, Killeen, TX 76540",                  status: "ACTIVE",   startDate: "11/1/2024",  stopDate: "—",          annualUsage: "1,167,450" },
    { meterId: "00313826", uan: "—", ldc: "23220645031", utility: "Texas Power Grid",        serviceAddress: "678 Parsley Drive, Longview, TX 75601",               status: "ACTIVE",   startDate: "6/15/2025",  stopDate: "—",          annualUsage: "1,289,670" },
    { meterId: "00313825", uan: "—", ldc: "23220645032", utility: "Gulf Coast Energy",       serviceAddress: "901 Fennel Lane, Abilene, TX 79602",                  status: "PENDING",  startDate: "1/1/2027",   stopDate: "—",          annualUsage: "1,523,780" },
    { meterId: "00313824", uan: "—", ldc: "23220645033", utility: "Lone Star Utilities",     serviceAddress: "234 Dill Court, Amarillo, TX 79102",                  status: "ACTIVE",   startDate: "5/15/2025",  stopDate: "—",          annualUsage: "1,098,340" },
    { meterId: "00313823", uan: "—", ldc: "23220645034", utility: "Northeast Electric",      serviceAddress: "567 Chive Road, Lubbock, TX 79402",                   status: "ACTIVE",   startDate: "12/15/2024", stopDate: "—",          annualUsage: "1,412,560" },
    { meterId: "00313822", uan: "—", ldc: "23220645035", utility: "Metro Energy Services",   serviceAddress: "890 Tarragon Avenue, Waco, TX 76702",                 status: "INACTIVE", startDate: "6/1/2022",   stopDate: "5/31/2026",  annualUsage: "943,210" },
    { meterId: "00313821", uan: "—", ldc: "23220645036", utility: "Monarch Energy",          serviceAddress: "123 Cumin Drive, Midland, TX 79702",                  status: "ACTIVE",   startDate: "7/1/2025",   stopDate: "—",          annualUsage: "1,178,890" },
    { meterId: "00313820", uan: "—", ldc: "23220645037", utility: "Texas Power Grid",        serviceAddress: "456 Coriander Street, Odessa, TX 79762",              status: "ACTIVE",   startDate: "1/15/2025",  stopDate: "—",          annualUsage: "1,056,340" },
    { meterId: "00313819", uan: "—", ldc: "23220645038", utility: "Gulf Coast Energy",       serviceAddress: "789 Cardamom Lane, Beaumont, TX 77702",               status: "ACTIVE",   startDate: "8/15/2025",  stopDate: "—",          annualUsage: "1,345,670" },
    { meterId: "00313818", uan: "—", ldc: "23220645039", utility: "Lone Star Utilities",     serviceAddress: "012 Saffron Court, Tyler, TX 75702",                  status: "PENDING",  startDate: "2/1/2027",   stopDate: "—",          annualUsage: "1,489,230" },
    { meterId: "00313817", uan: "—", ldc: "23220645040", utility: "Northeast Electric",      serviceAddress: "345 Paprika Road, Wichita Falls, TX 76302",           status: "ACTIVE",   startDate: "9/1/2025",   stopDate: "—",          annualUsage: "1,134,560" },
    { meterId: "00313816", uan: "—", ldc: "23220645041", utility: "Metro Energy Services",   serviceAddress: "678 Turmeric Avenue, San Angelo, TX 76902",           status: "INACTIVE", startDate: "7/1/2022",   stopDate: "6/30/2026",  annualUsage: "867,450" },
    { meterId: "00313815", uan: "—", ldc: "23220645042", utility: "Monarch Energy",          serviceAddress: "901 Anise Drive, College Station, TX 77841",          status: "ACTIVE",   startDate: "10/1/2025",  stopDate: "—",          annualUsage: "1,267,890" },
    { meterId: "00313814", uan: "—", ldc: "23220645043", utility: "Texas Power Grid",        serviceAddress: "234 Vanilla Street, Edinburg, TX 78540",              status: "ACTIVE",   startDate: "2/15/2025",  stopDate: "—",          annualUsage: "1,189,450" },
    { meterId: "00313813", uan: "—", ldc: "23220645044", utility: "Gulf Coast Energy",       serviceAddress: "567 Ginger Lane, Allen, TX 75003",                    status: "ACTIVE",   startDate: "11/1/2025",  stopDate: "—",          annualUsage: "1,023,780" },
    { meterId: "00313812", uan: "—", ldc: "23220645045", utility: "Lone Star Utilities",     serviceAddress: "890 Clove Court, Denton, TX 76202",                   status: "PENDING",  startDate: "3/1/2027",   stopDate: "—",          annualUsage: "1,556,340" },
    { meterId: "00313811", uan: "—", ldc: "23220645046", utility: "Northeast Electric",      serviceAddress: "123 Nutmeg Road, Lewisville, TX 75068",               status: "ACTIVE",   startDate: "3/15/2025",  stopDate: "—",          annualUsage: "1,301,230" },
    { meterId: "00313810", uan: "—", ldc: "23220645047", utility: "Metro Energy Services",   serviceAddress: "456 Cinnamon Avenue, Carrollton, TX 75007",           status: "ACTIVE",   startDate: "12/1/2025",  stopDate: "—",          annualUsage: "1,145,670" },
    { meterId: "00313809", uan: "—", ldc: "23220645048", utility: "Monarch Energy",          serviceAddress: "789 Allspice Drive, Mesquite, TX 75150",              status: "INACTIVE", startDate: "8/1/2022",   stopDate: "7/31/2026",  annualUsage: "923,450" },
    { meterId: "00313808", uan: "—", ldc: "23220645049", utility: "Texas Power Grid",        serviceAddress: "012 Bay Leaf Street, Longview, TX 75602",             status: "ACTIVE",   startDate: "4/15/2025",  stopDate: "—",          annualUsage: "1,378,900" },
    { meterId: "00313807", uan: "—", ldc: "23220645050", utility: "Gulf Coast Energy",       serviceAddress: "345 Marjoram Lane, Richardson, TX 75081",             status: "ACTIVE",   startDate: "1/1/2026",   stopDate: "—",          annualUsage: "1,212,340" },
    { meterId: "00313806", uan: "—", ldc: "23220645051", utility: "Lone Star Utilities",     serviceAddress: "678 Oregano Court, Sugar Land, TX 77479",             status: "ACTIVE",   startDate: "5/1/2026",   stopDate: "—",          annualUsage: "1,089,560" },
    { meterId: "00313805", uan: "—", ldc: "23220645052", utility: "Northeast Electric",      serviceAddress: "901 Parsley Road, Frisco, TX 75035",                  status: "PENDING",  startDate: "4/1/2027",   stopDate: "—",          annualUsage: "1,612,780" },
    { meterId: "00313804", uan: "—", ldc: "23220645053", utility: "Metro Energy Services",   serviceAddress: "234 Rosemary Avenue, League City, TX 77574",          status: "ACTIVE",   startDate: "6/1/2026",   stopDate: "—",          annualUsage: "1,256,890" },
    { meterId: "00313803", uan: "—", ldc: "23220645054", utility: "Monarch Energy",          serviceAddress: "567 Thyme Drive, Pearland, TX 77582",                 status: "ACTIVE",   startDate: "2/1/2026",   stopDate: "—",          annualUsage: "1,134,560" },
    { meterId: "00313802", uan: "—", ldc: "23220645055", utility: "Texas Power Grid",        serviceAddress: "890 Lavender Street, Round Rock, TX 78665",           status: "INACTIVE", startDate: "9/1/2022",   stopDate: "8/31/2026",  annualUsage: "978,340" },
    { meterId: "00313801", uan: "—", ldc: "23220645056", utility: "Gulf Coast Energy",       serviceAddress: "123 Sage Road, McKinney, TX 75070",                   status: "ACTIVE",   startDate: "7/1/2026",   stopDate: "—",          annualUsage: "1,345,780" },
    { meterId: "00313800", uan: "—", ldc: "23220645057", utility: "Lone Star Utilities",     serviceAddress: "456 Mint Avenue, Plano, TX 75024",                    status: "ACTIVE",   startDate: "3/1/2026",   stopDate: "—",          annualUsage: "1,189,230" },
    { meterId: "00313799", uan: "—", ldc: "23220645058", utility: "Northeast Electric",      serviceAddress: "789 Basil Drive, Garland, TX 75041",                  status: "ACTIVE",   startDate: "8/1/2026",   stopDate: "—",          annualUsage: "1,067,450" },
    { meterId: "00313798", uan: "—", ldc: "23220645059", utility: "Metro Energy Services",   serviceAddress: "012 Chive Lane, Grand Prairie, TX 75051",             status: "PENDING",  startDate: "5/1/2027",   stopDate: "—",          annualUsage: "1,578,900" },
    { meterId: "00313797", uan: "—", ldc: "23220645060", utility: "Monarch Energy",          serviceAddress: "345 Dill Court, Irving, TX 75062",                    status: "ACTIVE",   startDate: "4/1/2026",   stopDate: "—",          annualUsage: "1,234,560" },
    { meterId: "00313796", uan: "—", ldc: "23220645061", utility: "Texas Power Grid",        serviceAddress: "678 Cumin Road, Arlington, TX 76011",                 status: "ACTIVE",   startDate: "9/1/2026",   stopDate: "—",          annualUsage: "1,112,890" },
    { meterId: "00313795", uan: "—", ldc: "23220645062", utility: "Gulf Coast Energy",       serviceAddress: "901 Coriander Avenue, Corpus Christi, TX 78402",      status: "INACTIVE", startDate: "10/1/2022",  stopDate: "9/30/2026",  annualUsage: "845,670" },
    { meterId: "00313794", uan: "—", ldc: "23220645063", utility: "Lone Star Utilities",     serviceAddress: "234 Fennel Street, Laredo, TX 78042",                 status: "ACTIVE",   startDate: "10/1/2026",  stopDate: "—",          annualUsage: "1,389,230" },
    { meterId: "00313793", uan: "—", ldc: "23220645064", utility: "Northeast Electric",      serviceAddress: "567 Saffron Drive, Brownsville, TX 78521",            status: "ACTIVE",   startDate: "5/15/2026",  stopDate: "—",          annualUsage: "1,167,450" },
    { meterId: "00313792", uan: "—", ldc: "23220645065", utility: "Metro Energy Services",   serviceAddress: "890 Paprika Lane, El Paso, TX 79901",                 status: "ACTIVE",   startDate: "11/1/2026",  stopDate: "—",          annualUsage: "1,045,780" },
    { meterId: "00313791", uan: "—", ldc: "23220645066", utility: "Monarch Energy",          serviceAddress: "123 Turmeric Court, McAllen, TX 78502",               status: "PENDING",  startDate: "6/1/2027",   stopDate: "—",          annualUsage: "1,634,560" },
    { meterId: "00313790", uan: "—", ldc: "23220645067", utility: "Texas Power Grid",        serviceAddress: "456 Anise Road, Killeen, TX 76542",                   status: "ACTIVE",   startDate: "6/1/2026",   stopDate: "—",          annualUsage: "1,278,900" },
    { meterId: "00313789", uan: "—", ldc: "23220645068", utility: "Gulf Coast Energy",       serviceAddress: "789 Vanilla Avenue, Waco, TX 76703",                  status: "ACTIVE",   startDate: "12/1/2026",  stopDate: "—",          annualUsage: "1,156,340" },
    { meterId: "00313788", uan: "—", ldc: "23220645069", utility: "Lone Star Utilities",     serviceAddress: "012 Ginger Street, Tyler, TX 75703",                  status: "INACTIVE", startDate: "11/1/2022",  stopDate: "10/31/2026", annualUsage: "912,780" },
    { meterId: "00313787", uan: "—", ldc: "23220645070", utility: "Northeast Electric",      serviceAddress: "345 Clove Drive, Odessa, TX 79763",                   status: "ACTIVE",   startDate: "7/1/2026",   stopDate: "—",          annualUsage: "1,423,560" },
    { meterId: "00313786", uan: "—", ldc: "23220645071", utility: "Metro Energy Services",   serviceAddress: "678 Nutmeg Lane, Midland, TX 79703",                  status: "ACTIVE",   startDate: "1/1/2027",   stopDate: "—",          annualUsage: "1,201,890" },
    { meterId: "00313785", uan: "—", ldc: "23220645072", utility: "Monarch Energy",          serviceAddress: "901 Cinnamon Court, Abilene, TX 79603",               status: "ACTIVE",   startDate: "8/1/2026",   stopDate: "—",          annualUsage: "1,089,340" },
    { meterId: "00313784", uan: "—", ldc: "23220645073", utility: "Texas Power Grid",        serviceAddress: "234 Allspice Road, San Angelo, TX 76903",             status: "PENDING",  startDate: "7/1/2027",   stopDate: "—",          annualUsage: "1,567,890" },
    { meterId: "00313783", uan: "—", ldc: "23220645074", utility: "Gulf Coast Energy",       serviceAddress: "567 Bay Leaf Avenue, Wichita Falls, TX 76303",        status: "ACTIVE",   startDate: "2/1/2027",   stopDate: "—",          annualUsage: "1,334,560" },
    { meterId: "00313782", uan: "—", ldc: "23220645075", utility: "Lone Star Utilities",     serviceAddress: "890 Marjoram Street, College Station, TX 77842",      status: "ACTIVE",   startDate: "9/1/2026",   stopDate: "—",          annualUsage: "1,178,230" },
    { meterId: "00313781", uan: "—", ldc: "23220645076", utility: "Northeast Electric",      serviceAddress: "123 Oregano Drive, Edinburg, TX 78541",               status: "INACTIVE", startDate: "12/1/2022",  stopDate: "11/30/2026", annualUsage: "867,890" },
    { meterId: "00313780", uan: "—", ldc: "23220645077", utility: "Metro Energy Services",   serviceAddress: "456 Parsley Lane, Allen, TX 75004",                   status: "ACTIVE",   startDate: "3/1/2027",   stopDate: "—",          annualUsage: "1,456,780" },
    { meterId: "00313779", uan: "—", ldc: "23220645078", utility: "Monarch Energy",          serviceAddress: "789 Basil Court, Denton, TX 76203",                   status: "ACTIVE",   startDate: "10/1/2026",  stopDate: "—",          annualUsage: "1,245,670" },
    { meterId: "00313778", uan: "—", ldc: "23220645079", utility: "Texas Power Grid",        serviceAddress: "012 Chive Road, Lewisville, TX 75069",                status: "ACTIVE",   startDate: "4/1/2027",   stopDate: "—",          annualUsage: "1,123,450" },
    { meterId: "00313777", uan: "—", ldc: "23220645080", utility: "Gulf Coast Energy",       serviceAddress: "345 Dill Avenue, Carrollton, TX 75008",               status: "PENDING",  startDate: "8/1/2027",   stopDate: "—",          annualUsage: "1,589,230" },
    { meterId: "00313776", uan: "—", ldc: "23220645081", utility: "Lone Star Utilities",     serviceAddress: "678 Cumin Drive, Mesquite, TX 75151",                 status: "ACTIVE",   startDate: "11/1/2026",  stopDate: "—",          annualUsage: "1,367,890" },
    { meterId: "00313775", uan: "—", ldc: "23220645082", utility: "Northeast Electric",      serviceAddress: "901 Coriander Street, Longview, TX 75603",            status: "ACTIVE",   startDate: "5/1/2027",   stopDate: "—",          annualUsage: "1,212,340" },
    { meterId: "00313774", uan: "—", ldc: "23220645083", utility: "Metro Energy Services",   serviceAddress: "234 Fennel Road, Richardson, TX 75082",               status: "INACTIVE", startDate: "1/1/2023",   stopDate: "12/31/2026", annualUsage: "934,560" },
    { meterId: "00313773", uan: "—", ldc: "23220645084", utility: "Monarch Energy",          serviceAddress: "567 Saffron Lane, Sugar Land, TX 77480",              status: "ACTIVE",   startDate: "6/1/2027",   stopDate: "—",          annualUsage: "1,489,780" },
    { meterId: "00313772", uan: "—", ldc: "23220645085", utility: "Texas Power Grid",        serviceAddress: "890 Paprika Court, Frisco, TX 75036",                 status: "ACTIVE",   startDate: "12/1/2026",  stopDate: "—",          annualUsage: "1,278,450" },
    { meterId: "00313771", uan: "—", ldc: "23220645086", utility: "Gulf Coast Energy",       serviceAddress: "123 Turmeric Road, League City, TX 77575",            status: "ACTIVE",   startDate: "7/1/2027",   stopDate: "—",          annualUsage: "1,145,670" },
    { meterId: "00313770", uan: "—", ldc: "23220645087", utility: "Lone Star Utilities",     serviceAddress: "456 Anise Avenue, Pearland, TX 77583",                status: "PENDING",  startDate: "9/1/2027",   stopDate: "—",          annualUsage: "1,623,450" },
    { meterId: "00313769", uan: "—", ldc: "23220645088", utility: "Northeast Electric",      serviceAddress: "789 Vanilla Street, Round Rock, TX 78666",            status: "ACTIVE",   startDate: "1/1/2027",   stopDate: "—",          annualUsage: "1,356,780" },
    { meterId: "00313768", uan: "—", ldc: "23220645089", utility: "Metro Energy Services",   serviceAddress: "012 Ginger Drive, McKinney, TX 75071",                status: "ACTIVE",   startDate: "8/1/2027",   stopDate: "—",          annualUsage: "1,234,560" },
  ];

  const [searchQuery, setSearchQuery] = useState("");
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
  const [invoiceRecordsPerPage, setInvoiceRecordsPerPage] = useState(10);
  const [invoicePage, setInvoicePage] = useState(1);
  const [invoiceHistorySearchQuery, setInvoiceHistorySearchQuery] = useState("");
  const [invoiceHistoryRecordsPerPage, setInvoiceHistoryRecordsPerPage] = useState(10);
  const [invoiceHistoryPage, setInvoiceHistoryPage] = useState(1);
  const [paymentSearchQuery, setPaymentSearchQuery] = useState("");
  const [paymentRecordsPerPage, setPaymentRecordsPerPage] = useState(10);
  const [paymentPage, setPaymentPage] = useState(1);
  const [meterSearchQuery, setMeterSearchQuery] = useState("");
  const [meterRecordsPerPage, setMeterRecordsPerPage] = useState(10);
  const [meterPage, setMeterPage] = useState(1);

  const handleExportHistoryCSV = () => {
    const headers = ["Effective Date", "Event Type", "Description", "Document"];
    const rows = historyData.map((item) => [
      item.date,
      item.type,
      item.description,
      item.document,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "contract-history.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredHistoryData = historyData.filter((item) => {
    const normalized = searchQuery.toLowerCase();
    return (
      item.date.includes(normalized) ||
      item.type.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized) ||
      item.document.toLowerCase().includes(normalized)
    );
  });

  const totalHistoryPages = Math.max(1, Math.ceil(filteredHistoryData.length / recordsPerPage));

  const visibleHistoryRows = filteredHistoryData.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const filteredInvoiceData = invoiceData.filter((item) => {
    const normalized = invoiceSearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized);
  });

  const totalInvoicePages = Math.max(1, Math.ceil(filteredInvoiceData.length / invoiceRecordsPerPage));

  const visibleInvoiceRows = filteredInvoiceData.slice(
    (invoicePage - 1) * invoiceRecordsPerPage,
    invoicePage * invoiceRecordsPerPage
  );

  const filteredInvoiceHistoryData = invoiceHistoryData.filter((item) => {
    const normalized = invoiceHistorySearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized);
  });

  const totalInvoiceHistoryPages = Math.max(1, Math.ceil(filteredInvoiceHistoryData.length / invoiceHistoryRecordsPerPage));

  const visibleInvoiceHistoryRows = filteredInvoiceHistoryData.slice(
    (invoiceHistoryPage - 1) * invoiceHistoryRecordsPerPage,
    invoiceHistoryPage * invoiceHistoryRecordsPerPage
  );

  const filteredPaymentData = paymentData.filter((item) => {
    const normalized = paymentSearchQuery.toLowerCase();
    return item.id.toLowerCase().includes(normalized) || item.invoiceId.toLowerCase().includes(normalized);
  });

  const totalPaymentPages = Math.max(1, Math.ceil(filteredPaymentData.length / paymentRecordsPerPage));

  const visiblePaymentRows = filteredPaymentData.slice(
    (paymentPage - 1) * paymentRecordsPerPage,
    paymentPage * paymentRecordsPerPage
  );

  const filteredMetersData = metersData.filter((item) => {
    const normalized = meterSearchQuery.toLowerCase();
    return (
      item.meterId.toLowerCase().includes(normalized) ||
      item.ldc.toLowerCase().includes(normalized) ||
      item.utility.toLowerCase().includes(normalized) ||
      item.serviceAddress.toLowerCase().includes(normalized)
    );
  });

  const totalMeterPages = Math.max(1, Math.ceil(filteredMetersData.length / meterRecordsPerPage));

  const visibleMeterRows = filteredMetersData.slice(
    (meterPage - 1) * meterRecordsPerPage,
    meterPage * meterRecordsPerPage
  );

  const handleExportMetersCSV = () => {
    const headers = ["Meter ID", "UAN", "LDC", "Utility", "Service Address", "Status", "Start Date", "Stop Date", "Annual Usage"];
    const rows = metersData.map((item) => [
      item.meterId, item.uan, item.ldc, item.utility, item.serviceAddress,
      item.status, item.startDate, item.stopDate, item.annualUsage,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "meters.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="details-page">
      <div className="breadcrumb"><Link href="/contracts" className="breadcrumb-link">Contract</Link> &gt; #{contract.id}</div>
      <h1 className="title">#{contract.id}</h1>

      <div className="tabs">
        <button className={`tab ${activeTab === "info" ? "active" : ""}`} onClick={() => setActiveTab("info")}>Contract Information</button>
        <button className={`tab ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}>Contract History</button>
        <button className={`tab ${activeTab === "invoices" ? "active" : ""}`} onClick={() => setActiveTab("invoices")}>Invoices</button>
        <button className={`tab ${activeTab === "meters" ? "active" : ""}`} onClick={() => setActiveTab("meters")}>Meters</button>
      </div>

      {activeTab === "info" ? (
        <>
          <div className="info-card">
            <div>
              <p>Contract status</p>
              <b>{contract.status}</b>
            </div>

            <div>
              <p>Product type</p>
              <b>{contract.type}</b>
            </div>

            <div>
              <p>Contract term</p>
              <b>{contract.term}</b>
            </div>

            <div>
              <p>Start date</p>
              <b>{contract.startDate}</b>
            </div>

            <div>
              <p>End date</p>
              <b>{contract.endDate}</b>
            </div>

            <div>
              <p>Days remaining</p>
              <b>{contract.daysRemaining} Days</b>
            </div>

            <div>
              <p>Utility</p>
              <b>{contract.utility}</b>
            </div>

            <div>
              <p>Number of meters</p>
              <b>{contract.meterCount}</b>
            </div>
          </div>

          <div className="chart-header">
            <h3 className="section-title usage-trend-title">USAGE TREND</h3>

            <div className="chart-filters">
              <div className="filter-group">
                <label className="filter-label" htmlFor="meter-select">
                  Meter
                </label>
                <select id="meter-select" value={meter} onChange={(event) => setMeter(event.target.value)}>
                  {meterOptions.map((meterNumber) => (
                    <option key={meterNumber} value={meterNumber}>
                      {meterNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label" htmlFor="start-date">
                  Start date
                </label>
                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </div>

              <div className="filter-group">
                <label className="filter-label" htmlFor="end-date">
                  End date
                </label>
                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="usage-meter-layout">
            <div className="chart-wrapper">
              <div className="chart-legends">
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Actual usage"
                  onClick={() => setShowActualUsage((prev) => !prev)}
                  className={`trend-toggle ${showActualUsage ? "is-on trend-toggle-actual" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Actual usage (MWh)
                <span className="legend-color-box usage" />
              </div>
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Contracted and blocked volume"
                  onClick={() => setShowContractedVolume((prev) => !prev)}
                  className={`trend-toggle ${showContractedVolume ? "is-on trend-toggle-blocked" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Contracted / Blocked volume (MWh)
                <span className="legend-color-box blocked" />
              </div>
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Market and index volume"
                  onClick={() => setShowMarketVolume((prev) => !prev)}
                  className={`trend-toggle ${showMarketVolume ? "is-on trend-toggle-market" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Market / Index volume (MWh)
                <span className="legend-color-box market" />
              </div>
              <div className="chart-legend-item">
                <button
                  type="button"
                  aria-label="Toggle Average temperature"
                  onClick={() => setShowTemperature((prev) => !prev)}
                  className={`trend-toggle ${showTemperature ? "is-on trend-toggle-temp" : ""}`}
                >
                  <span className="trend-toggle-thumb" />
                </button>
                Average temperature (°F)
                <span className="legend-color-box temp" />
              </div>
              </div>

              <div className="usage-trend-plot-area">
                <ResponsiveContainer width="100%" height={chartHeight}>
                  <ComposedChart data={displayData} margin={{ top: 10, right: 20, left: 6, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#52525b", fontSize: 12 }}
                    />
                  <YAxis
                    yAxisId="left"
                    tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#71717a", fontSize: 12 }}
                    tickFormatter={(value) => `${value}MWh`}
                    domain={[0, "dataMax + 4"]}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#8b5cf6", fontSize: 12 }}
                    tickFormatter={(value) => `${value}°F`}
                    domain={["dataMin - 4", "dataMax + 4"]}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", backgroundColor: "#ffffff" }}
                    labelStyle={{ color: "#111827", fontWeight: 700 }}
                    itemStyle={{ color: "#111827" }}
                    formatter={(value, name) => {
                      if (name === "Avg temperature") return [`${value}°F`, name];
                      if (name === "Market / Index volume") return [`${value} MWh`, name];
                      if (name === "Contracted / Blocked volume") return [`${value} MWh`, name];
                      return [`${value} MWh`, name];
                    }}
                  />
                  {showContractedVolume ? (
                    <ReferenceLine
                      yAxisId="left"
                      y={contractedDailyVolume}
                      stroke="#38bdf8"
                      strokeWidth={2}
                      strokeDasharray="6 6"
                      ifOverflow="visible"
                    />
                  ) : null}
                  {showActualUsage ? (
                    <Bar
                      yAxisId="left"
                      dataKey="usage"
                      name="Actual usage"
                      fill="#16a34a"
                      radius={[0, 0, 0, 0]}
                      barSize={18}
                    />
                  ) : null}
                  {showMarketVolume ? (
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="market"
                      name="Market / Index volume"
                      stroke="#f97316"
                      strokeWidth={2}
                      dot={false}
                    />
                  ) : null}
                    {showTemperature ? (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="temperature"
                        name="Avg temperature"
                        stroke="#8b5cf6"
                        strokeWidth={2.5}
                        dot={{ r: 4.5, stroke: "#8b5cf6", strokeWidth: 2, fill: "#ffffff" }}
                        strokeDasharray="4 4"
                      />
                    ) : null}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="summary">
              <div className="summary-card usage-card">
                <p>Total usage</p>
                <b>{totalUsage.toFixed(1)} <span>MWh</span></b>
              </div>

              <div className="summary-card blocked-card">
                <p>Contracted / Blocked volume</p>
                <b>{blockedVolume.toFixed(1)} <span>MWh</span></b>
              </div>

              <div className="summary-card market-card">
                <p>Market / Index volume</p>
                <b>{marketVolume.toFixed(1)} <span>MWh</span></b>
              </div>

              <div className="summary-card coverage-card">
                <p>Contract coverage</p>
                <b className={coverage > 75 ? "coverage-positive" : "coverage-negative"}>
                  {coverage.toFixed(1)}<span>%</span>
                </b>
              </div>
            </div>
          </div>
        </>
      ) : activeTab === "history" ? (
        <div className="history-page">
          <div className="history-heading-row">
            <h3 className="section-title">CONTRACT HISTORY</h3>
            <button type="button" className="export-button" onClick={handleExportHistoryCSV}>Export</button>
          </div>
          <div className="history-table-section">
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {historyData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="records-per-page">Show records</label>
                  <select
                    id="records-per-page"
                    value={recordsPerPage}
                    onChange={(event) => {
                      setRecordsPerPage(Number(event.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    {[5, 10, 20].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="history-action-item search-box contract-search-box">
                  <input
                    type="search"
                    placeholder="Search here..."
                    value={searchQuery}
                    onChange={(event) => {
                      setSearchQuery(event.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  <span className="search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            <div className="table-container history-table-container contract-history-table-container">
              <table className="table history-table contract-history-table">
                <thead>
                  <tr>
                    <th>EFFECTIVE DATE</th>
                    <th>
                      EVENT TYPE <span className="sort-marker" aria-hidden="true">↕</span>
                    </th>
                    <th>DESCRIPTION</th>
                    <th>DOCUMENT</th>
                    <th className="download-head">DOWNLOAD</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleHistoryRows.map((item) => (
                    <tr key={`${item.date}-${item.type}`}>
                      <td>{item.date}</td>
                      <td>{item.type}</td>
                      <td>{item.description}</td>
                      <td>{item.document}</td>
                      <td className="download-cell">
                        <button type="button" className="download-icon" aria-label={`Download ${item.document}`}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 4V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <path d="M8.5 10.5L12 14L15.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M5 19H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-pagination contract-history-pagination">
              <button
                className="page-btn nav prev"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="nav-label">Previous</span>
              </button>

              {(() => {
                const range = (start: number, end: number) =>
                  Array.from({ length: end - start + 1 }, (_, i) => start + i);

                const getPageItems = (total: number, current: number) => {
                  if (total <= 7) return range(1, total);
                  const items: (number | string)[] = [];
                  items.push(1);
                  if (current > 4) items.push("left-ellipsis");
                  const startPage = Math.max(2, current - 1);
                  const endPage = Math.min(total - 1, current + 1);
                  for (let p = startPage; p <= endPage; p++) items.push(p);
                  if (current < total - 3) items.push("right-ellipsis");
                  items.push(total);
                  return items.filter((v, i, a) => a.indexOf(v) === i);
                };

                return getPageItems(totalHistoryPages, currentPage).map((item) =>
                  typeof item === "number" ? (
                    <button
                      key={item}
                      className={`page-btn number ${currentPage === item ? "active" : ""}`}
                      onClick={() => setCurrentPage(item)}
                    >
                      {item}
                    </button>
                  ) : (
                    <span key={String(item)} className="ellipsis">
                      ...
                    </span>
                  )
                );
              })()}

              <button
                className="page-btn nav next"
                aria-label="Next page"
                disabled={currentPage === totalHistoryPages}
                onClick={() => setCurrentPage((page) => Math.min(totalHistoryPages, page + 1))}
              >
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ) : activeTab === "invoices" ? (
        <div className="invoice-page">

          {/* ── OUTSTANDING INVOICES ── */}
          <h3 className="invoice-section-title">OUTSTANDING INVOICES</h3>
          <div className="history-table-section">
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {filteredInvoiceData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="invoice-records-per-page">Show records</label>
                  <select
                    id="invoice-records-per-page"
                    value={invoiceRecordsPerPage}
                    onChange={(event) => { setInvoiceRecordsPerPage(Number(event.target.value)); setInvoicePage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box">
                  <input
                    type="search"
                    placeholder="Search by invoice ID"
                    value={invoiceSearchQuery}
                    onChange={(event) => { setInvoiceSearchQuery(event.target.value); setInvoicePage(1); }}
                  />
                  <span className="search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            <div className="contract-history-table-container">
              <table className="contract-history-table invoice-outstanding-table">
                <thead>
                  <tr>
                    <th>INVOICE ID</th>
                    <th>TOTAL DUE</th>
                    <th>DUE DATE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                    <th>PAY</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleInvoiceRows.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.totalDue}</td>
                      <td>{item.date}</td>
                      <td>
                        <span className={`invoice-status-badge ${item.status === "OVERDUE" ? "invoice-overdue-badge" : "invoice-due-badge"}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div className="invoice-action-cell">
                          <button type="button" className="invoice-icon-btn" aria-label="View invoice">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </button>
                          <button type="button" className="invoice-icon-btn" aria-label="Download invoice">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12 4V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                              <path d="M8.5 10.5L12 14L15.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5 19H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      </td>
                      <td className="invoice-pay-cell">
                        <button type="button" className="pay-btn">Pay</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={invoicePage === 1} onClick={() => setInvoicePage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
              </button>
              {(() => {
                const range = (s: number, e: number) => Array.from({ length: e - s + 1 }, (_, i) => s + i);
                const getPageItems = (total: number, current: number) => {
                  if (total <= 7) return range(1, total);
                  const items: (number | string)[] = [1];
                  if (current > 4) items.push("le");
                  const sp = Math.max(2, current - 1), ep = Math.min(total - 1, current + 1);
                  for (let p = sp; p <= ep; p++) items.push(p);
                  if (current < total - 3) items.push("re");
                  items.push(total);
                  return items.filter((v, i, a) => a.indexOf(v) === i);
                };
                return getPageItems(totalInvoicePages, invoicePage).map((item) =>
                  typeof item === "number" ? (
                    <button key={item} className={`page-btn number ${invoicePage === item ? "active" : ""}`} onClick={() => setInvoicePage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={invoicePage === totalInvoicePages} onClick={() => setInvoicePage((p) => Math.min(totalInvoicePages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>

          {/* ── INVOICE HISTORY ── */}
          <h3 className="invoice-section-title">INVOICE HISTORY</h3>
          <div className="history-table-section">
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {filteredInvoiceHistoryData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="invoice-history-records-per-page">Show records</label>
                  <select
                    id="invoice-history-records-per-page"
                    value={invoiceHistoryRecordsPerPage}
                    onChange={(event) => { setInvoiceHistoryRecordsPerPage(Number(event.target.value)); setInvoiceHistoryPage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box">
                  <input
                    type="search"
                    placeholder="Search by invoice ID"
                    value={invoiceHistorySearchQuery}
                    onChange={(event) => { setInvoiceHistorySearchQuery(event.target.value); setInvoiceHistoryPage(1); }}
                  />
                  <span className="search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            <div className="contract-history-table-container">
              <table className="contract-history-table invoice-history-table">
                <thead>
                  <tr>
                    <th>INVOICE ID</th>
                    <th>DATE</th>
                    <th>TOTAL DUE</th>
                    <th>PAST DUE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleInvoiceHistoryRows.map((item) => (
                    <tr key={`${item.id}-history`}>
                      <td>{item.id}</td>
                      <td>{item.date}</td>
                      <td>{item.totalDue}</td>
                      <td>{item.pastDue}</td>
                      <td>
                        <div className="invoice-action-cell">
                          <button type="button" className="invoice-icon-btn" aria-label="View invoice">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </button>
                          <button type="button" className="invoice-icon-btn" aria-label="Download invoice">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12 4V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                              <path d="M8.5 10.5L12 14L15.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5 19H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={invoiceHistoryPage === 1} onClick={() => setInvoiceHistoryPage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
              </button>
              {(() => {
                const range = (s: number, e: number) => Array.from({ length: e - s + 1 }, (_, i) => s + i);
                const getPageItems = (total: number, current: number) => {
                  if (total <= 7) return range(1, total);
                  const items: (number | string)[] = [1];
                  if (current > 4) items.push("le");
                  const sp = Math.max(2, current - 1), ep = Math.min(total - 1, current + 1);
                  for (let p = sp; p <= ep; p++) items.push(p);
                  if (current < total - 3) items.push("re");
                  items.push(total);
                  return items.filter((v, i, a) => a.indexOf(v) === i);
                };
                return getPageItems(totalInvoiceHistoryPages, invoiceHistoryPage).map((item) =>
                  typeof item === "number" ? (
                    <button key={`ih-${item}`} className={`page-btn number ${invoiceHistoryPage === item ? "active" : ""}`} onClick={() => setInvoiceHistoryPage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={invoiceHistoryPage === totalInvoiceHistoryPages} onClick={() => setInvoiceHistoryPage((p) => Math.min(totalInvoiceHistoryPages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>

          {/* ── PAYMENT HISTORY ── */}
          <h3 className="invoice-section-title">PAYMENT HISTORY</h3>
          <div className="history-table-section">
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {filteredPaymentData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="payment-records-per-page">Show records</label>
                  <select
                    id="payment-records-per-page"
                    value={paymentRecordsPerPage}
                    onChange={(event) => { setPaymentRecordsPerPage(Number(event.target.value)); setPaymentPage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box">
                  <input
                    type="search"
                    placeholder="Search by payment ID"
                    value={paymentSearchQuery}
                    onChange={(event) => { setPaymentSearchQuery(event.target.value); setPaymentPage(1); }}
                  />
                  <span className="search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            <div className="contract-history-table-container">
              <table className="contract-history-table invoice-payment-table">
                <thead>
                  <tr>
                    <th>PAYMENT ID</th>
                    <th>INVOICE ID</th>
                    <th>DATE</th>
                    <th>TYPE</th>
                    <th>AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePaymentRows.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.invoiceId}</td>
                      <td>{item.date}</td>
                      <td>{item.type}</td>
                      <td>{item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={paymentPage === 1} onClick={() => setPaymentPage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
              </button>
              {(() => {
                const range = (s: number, e: number) => Array.from({ length: e - s + 1 }, (_, i) => s + i);
                const getPageItems = (total: number, current: number) => {
                  if (total <= 7) return range(1, total);
                  const items: (number | string)[] = [1];
                  if (current > 4) items.push("le");
                  const sp = Math.max(2, current - 1), ep = Math.min(total - 1, current + 1);
                  for (let p = sp; p <= ep; p++) items.push(p);
                  if (current < total - 3) items.push("re");
                  items.push(total);
                  return items.filter((v, i, a) => a.indexOf(v) === i);
                };
                return getPageItems(totalPaymentPages, paymentPage).map((item) =>
                  typeof item === "number" ? (
                    <button key={`pay-${item}`} className={`page-btn number ${paymentPage === item ? "active" : ""}`} onClick={() => setPaymentPage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={paymentPage === totalPaymentPages} onClick={() => setPaymentPage((p) => Math.min(totalPaymentPages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>

        </div>
      ) : activeTab === "meters" ? (
        <div className="meters-page">
          <div className="history-heading-row">
            <h3 className="section-title">METERS</h3>
            <button type="button" className="export-button" onClick={handleExportMetersCSV}>Export</button>
          </div>
          <div className="history-table-section">
            <div className="history-controls-row contract-history-controls-row">
              <div className="history-summary-text">Total entries: {metersData.length}</div>
              <div className="history-actions contract-history-actions">
                <div className="history-action-item contract-history-action-item records-select-item">
                  <label htmlFor="meter-records-per-page">Show records</label>
                  <select
                    id="meter-records-per-page"
                    value={meterRecordsPerPage}
                    onChange={(event) => { setMeterRecordsPerPage(Number(event.target.value)); setMeterPage(1); }}
                  >
                    {[5, 10, 20].map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </div>
                <div className="history-action-item contract-history-action-item contract-search-box meter-search-box">
                  <input
                    type="search"
                    placeholder="Search by meter ID"
                    value={meterSearchQuery}
                    onChange={(event) => { setMeterSearchQuery(event.target.value); setMeterPage(1); }}
                  />
                  <span className="search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            <div className="contract-history-table-container">
              <table className="contract-history-table meters-table">
                <thead>
                  <tr>
                    <th>METER ID</th>
                    <th>UAN</th>
                    <th>LDC</th>
                    <th>UTILITY</th>
                    <th>SERVICE ADDRESS</th>
                    <th>STATUS</th>
                    <th>START DATE</th>
                    <th>STOP DATE</th>
                    <th>ANNUAL USAGE</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleMeterRows.map((item) => (
                    <tr key={item.meterId}>
                      <td>{item.meterId}</td>
                      <td>{item.uan}</td>
                      <td>{item.ldc}</td>
                      <td>{item.utility}</td>
                      <td>{item.serviceAddress}</td>
                      <td>
                        <span className={`meter-status-badge meter-${item.status.toLowerCase()}-badge`}>
                          {item.status}
                        </span>
                      </td>
                      <td>{item.startDate}</td>
                      <td>{item.stopDate}</td>
                      <td>{item.annualUsage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-pagination contract-history-pagination">
              <button className="page-btn nav prev" aria-label="Previous page" disabled={meterPage === 1} onClick={() => setMeterPage((p) => Math.max(1, p - 1))}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="nav-label">Previous</span>
              </button>
              {(() => {
                const range = (s: number, e: number) => Array.from({ length: e - s + 1 }, (_, i) => s + i);
                const getPageItems = (total: number, current: number) => {
                  if (total <= 7) return range(1, total);
                  const items: (number | string)[] = [1];
                  if (current > 4) items.push("le");
                  const sp = Math.max(2, current - 1), ep = Math.min(total - 1, current + 1);
                  for (let p = sp; p <= ep; p++) items.push(p);
                  if (current < total - 3) items.push("re");
                  items.push(total);
                  return items.filter((v, i, a) => a.indexOf(v) === i);
                };
                return getPageItems(totalMeterPages, meterPage).map((item) =>
                  typeof item === "number" ? (
                    <button key={`m-${item}`} className={`page-btn number ${meterPage === item ? "active" : ""}`} onClick={() => setMeterPage(item)}>{item}</button>
                  ) : (
                    <span key={String(item)} className="ellipsis">...</span>
                  )
                );
              })()}
              <button className="page-btn nav next" aria-label="Next page" disabled={meterPage === totalMeterPages} onClick={() => setMeterPage((p) => Math.min(totalMeterPages, p + 1))}>
                <span className="nav-label">Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-placeholder">
          <h3>Invoices</h3>
          <p>Invoices content will appear here.</p>
        </div>
      )}
    </div>
  );
};

export default ContractDetailsPage;
