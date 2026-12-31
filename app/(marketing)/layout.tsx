import Navbar from "@/components/marketing/Navbar";
import Footer from "@/components/marketing/Footer";

const MarketingLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Navbar />
    <main className="pt-32 md:pt-40">{children}</main>
    <Footer />
  </>
);

export default MarketingLayout;
