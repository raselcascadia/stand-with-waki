import type { Metadata } from "next";
import DonateClient from "./DonateClient";

export const metadata: Metadata = {
  title: "সহযোগিতা করুন | Stand with Waki",
  description:
    "Waki As Sami-এর মায়ের ক্যানসার চিকিৎসায় নিরাপদ অনুদান দিন।",
};

export default function DonatePage() {
  return <DonateClient />;
}
