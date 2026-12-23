import type { Metadata } from "next";
import DonateClient from "./DonateClient";

export const metadata: Metadata = {
  title: "সহযোগিতা করুন | Stand with Waki",
  description:
    "Waki As Sami-এর মায়ের ব্রেস্ট ক্যানসারের চিকিৎসায় নিরাপদ অনুদান দিন।",
};

export default function DonatePage() {
  return <DonateClient />;
}
