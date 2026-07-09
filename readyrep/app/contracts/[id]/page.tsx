import { ContractDetailsPage } from "../../components/contract/ContractDetailsPage";

export default function Page({ params }: { params: { id: string } }) {
  return <ContractDetailsPage id={params.id} />;
}
