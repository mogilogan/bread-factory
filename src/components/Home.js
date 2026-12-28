import Image from "next/image";
import React from "react";
import CakeSlider from "./CakeSlider";
import BrandLockup from "./BrandLockup";

const Home = () => {
  return (
    <div className="w-full flex  flex-col  pt-10 bg-[]">
      <div className="flex flex-col  flex-1  "> 
        {/* Adjust the margin-bottom here to reduce the gap */}
        <div className="hidden sm:block  mx-auto pr-[105px]">
          <Image src={"/assests/logo.png"} width={125} height={125} alt="logo" />
        </div>
        {/* Adjust the margin-top here if needed */}
        <BrandLockup className="mx-auto mt-2 w-full max-w-2xl px-4" />
      </div>

      <CakeSlider />
    </div>
  );
};

export default Home;
