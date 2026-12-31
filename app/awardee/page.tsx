import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import AwardeeDirectory from "@/components/AwardeeDirectory";
import { getAwardees } from "@/lib/notion";

export const metadata: Metadata = {
  title: "Awardee",
  description: "Direktori awardee PK-236 Bhramara Patria — telusuri berdasarkan nama, kampus, jenjang, hingga kelompok angkatan.",
};

export default async function AwardeePage() {
  const awardees = await getAwardees();

  return (
    <div style={{ background: "#FBF5EA", color: "#2A211E", minHeight: "100vh" }}>
      <PageHero active="/awardee" label="Direktori awardee" title="Kenali 316 Bhramara">
        Pencari ilmu dari seluruh penjuru dunia. Telusuri berdasarkan nama, kampus, jenjang, hingga kelompok angkatan.
      </PageHero>
      <AwardeeDirectory awardees={awardees} />
      <SiteFooter />
    </div>
  );
}
