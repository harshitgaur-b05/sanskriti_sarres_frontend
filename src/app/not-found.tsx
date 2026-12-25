import type { Metadata } from "next";
import NotFoundView from "@/components/NotFoundView";
import MainLayout from "./(main)/layout";

export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <MainLayout>
      <NotFoundView />
    </MainLayout>
  );
}
