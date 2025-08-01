type SelectProps = {
  label : string
  name : string
  value : string
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
  className?: string;
}
export default function Select({label,name,value,onChange,options,className}: SelectProps ) {
  return (<>
   <label className="block mb-2 text-sm font-medium text-gray-700" htmlFor={name.toLowerCase()}>
            {label}
          </label>
            <select
            id={name.toLowerCase()}
            name={name.toLowerCase()}
            className={"w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" + className}
            required
            value={value}
            onChange={onChange}
          >
            {options.map(opt => (
              <option key={opt.value} value={opt.value} className="dark:bg-gray-900">{opt.label}</option>
            ))}
          </select>
</>);
}


