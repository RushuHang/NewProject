import Link from "next/link";
import React from "react";

interface ButtonProps {
  link: string;
  children: React.ReactNode;
  icon?: string; // Optional icon prop
}


export default function ButtonWithIcon({ link,children, icon }: ButtonProps) {
  return (
    <div className="my-3">
      <Link href={link} className=" inline-flex items-center justify-center gap-2 bg-primary hover:bg-secondary text-white font-semibold px-6 py-3 rounded-md shadow-md transition-all duration-300">
        <span className="text-sm">{children}</span>
        <span className="scale-[0.75]">
          <i className={`pi ${icon}`}></i>
        </span>
      </Link>
    </div>
  );
}
