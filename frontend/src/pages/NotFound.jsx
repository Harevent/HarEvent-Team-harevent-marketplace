import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const NotFound = () => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FFFDFE] font-poppins text-[#30232B]">
      <Navbar />

      <main className="mx-auto flex min-h-[calc(100vh-180px)] w-full max-w-[1280px] items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
        <section className="relative w-full overflow-hidden rounded-[28px] border border-[#EEE0E6] bg-white px-6 py-14 text-center shadow-[0_16px_44px_rgba(67,38,52,0.07)] sm:px-10 sm:py-16">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-[#FFF0F5] blur-3xl"
          />

          <div className="relative mx-auto max-w-[560px]">
            <p
              aria-label="404 Page not found"
              className="bg-[linear-gradient(135deg,#D4145A,#FF7628)] bg-clip-text text-[92px] font-bold leading-none tracking-[-0.08em] text-transparent sm:text-[112px]"
            >
              404
            </p>
            <h1 className="mt-4 text-[28px] font-bold tracking-[-0.025em] text-[#30232B] sm:text-[34px]">
              Page not found
            </h1>
            <p className="mx-auto mt-3 max-w-[460px] text-[14px] leading-6 text-[#806D76]">
              The page you are looking for may have moved or is no longer available.
              Explore HarEvent to find the right vendors and services.
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#D4145A,#FF7628)] px-6 text-[14px] font-bold text-white shadow-[0_9px_20px_rgba(212,20,90,0.18)] transition hover:-translate-y-0.5"
              >
                <ArrowLeft size={16} />
                Back to home
              </Link>
              <Link
                to="/vendor-categories"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#E8D2DB] bg-white px-6 text-[14px] font-semibold text-[#5B4851] transition hover:border-[#D4145A]/40 hover:text-[#C91453]"
              >
                Explore vendors
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NotFound;
