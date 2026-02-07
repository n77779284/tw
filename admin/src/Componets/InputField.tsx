import React from "react";
import TooltipReusebleinputbox from "./TooltipReusebleinputbox";

interface InputFieldProps {
  label: string;
  value: string;
  placeholder: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  tooltip?: string; // optional tooltip
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  placeholder,
  onChange,
  type = "text",
  tooltip,
}) => {
  return (
    <div className="relative">
      <label className="text-textcolor font-poppins font-semibold text-sm flex items-center gap-1">
        {label}
        {tooltip && (
          <TooltipReusebleinputbox text={tooltip}>
            <span className=" cursor-pointer text-lg group">ℹ️</span>
          </TooltipReusebleinputbox>
        )}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        className="border border-bordercolor rounded-md w-full py-3 my-1 px-4 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-placeholdercolor bg-primary text-textcolor focus:outline-none focus:ring-1 focus:ring-bordercolor"
        value={value}
        onChange={onChange}
      />
    </div>
  );
};

export default InputField;
