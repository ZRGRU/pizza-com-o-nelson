import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

const Input: React.FC<InputProps> = ({ label, id, className, ...props }) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-600 mb-2">
        {label}
      </label>
      <input
        id={id}
        className={`w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-brown-dark placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition ${className}`}
        {...props}
      />
    </div>
  );
};

export default Input;