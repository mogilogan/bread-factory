import Story from "@/components/Story";
import Home from "@/components/Home";
import Image from "next/image";
import Value from "@/components/Value";

export const metadata = {
  title: "Home | Bread Factory",
};

export default function Main() {
  return (
    <div className="">
      <Home />
<Value/>
      <Story />
      

    </div>
  );
}
