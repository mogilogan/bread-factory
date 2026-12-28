import Image from "next/image";
import React from "react";
import CakeSlider from "./CakeSlider";

const Home = () => {
  return (
    <div className="w-full flex  flex-col  pt-10 bg-[]">
      <div className="flex flex-col  flex-1  "> 
        {/* Adjust the margin-bottom here to reduce the gap */}
        <div className="hidden sm:block  mx-auto pr-[140px]">
          <Image src={"/assests/logo.png"} width={165} height={165} alt="logo" />
        </div>
        {/* Adjust the margin-top here if needed */}
        <p className="font-blackadder text-8xl sm:text-[150px] mt-[-20px] text-center text-[#c56517]">
          Bread Factory
        </p>
        <p className=" font-pacifico sm:font-bold text-md sm:text-3xl text-center text-[#1E3A8A]">
          Where Flavours and People Meet
        </p>
      </div>

      <CakeSlider />
    </div>
  );
};

export default Home;
