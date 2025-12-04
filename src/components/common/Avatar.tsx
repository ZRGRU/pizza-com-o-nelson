import React from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const getInitials = (name: string) => {
  if (!name) return '?';
  const names = name.split(' ');
  const firstInitial = names[0]?.[0] || '';
  const lastInitial = names.length > 1 ? names[names.length - 1]?.[0] : '';
  return `${firstInitial}${lastInitial}`.toUpperCase();
};

const Avatar: React.FC<AvatarProps> = ({ src, name, size = 'md', className }) => {
  const sizeStyles = {
    xs: 'h-6 w-6 text-xs',
    sm: 'h-8 w-8 text-sm',
    md: 'h-12 w-12 text-base',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  const baseStyles = 'rounded-full flex items-center justify-center font-bold text-white bg-brand-yellow/80 object-cover';

  if (src) {
    return (
      <img
        src={src}
        alt={`Avatar de ${name}`}
        className={`${baseStyles} ${sizeStyles[size]} ${className}`}
      />
    );
  }

  return (
    <div className={`${baseStyles} ${sizeStyles[size]} ${className}`}>
      <span>{getInitials(name)}</span>
    </div>
  );
};

export default Avatar;
