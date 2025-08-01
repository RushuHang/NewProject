type InputProps = {
  type : string
  label : string
  name : string
  value : string | number
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function Input({type,label,name,value,onChange}: InputProps) {
  return (
    <><label className="block mb-2 text-sm font-medium text-gray-700" htmlFor={name.toLowerCase()}>
              {label} 
            </label>
            <input
              type={type}
              id={name.toLowerCase()}
              name={name.toLowerCase()}
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
              value={value}
              onChange={onChange}
            />
    </>
    
  );
}

