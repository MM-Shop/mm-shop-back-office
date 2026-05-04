import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import {
  buildButtonClasses,
  buttonInlineStyle,
  type ButtonSize,
  type ButtonVariant,
} from './Button';

export interface ButtonLinkProps extends Omit<LinkProps, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children?: ReactNode;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={buildButtonClasses(variant, size, className)}
      style={buttonInlineStyle(variant)}
      {...rest}
    >
      {children}
    </Link>
  );
}
