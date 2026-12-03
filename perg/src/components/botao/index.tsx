import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "./botao.module.css";

type ButtonProps = {
  children: ReactNode;
  variant?: "principal" | "texto" | "verde-destaque";
  size?: "medio"; 
  className?: string;
  onClick?: () => void;
  href?: string;
} & Omit<ComponentPropsWithoutRef<"button">, "children" | "onClick" | "className">;

export default function Button({
  children,
  variant = "principal",
  size = "medio",
  className = "",
  onClick,
  href,
  type = "button",
  ...rest
}: ButtonProps) {
  const variantClass = {
    principal: styles.principal,
    texto: styles.texto,
    "verde-destaque": styles.verdeDestaque,
  }[variant];

  const classes = `${styles.button} ${variantClass} ${className}`.trim();

  if (href) {
    if (href.startsWith("#") || href.startsWith("mailto:")) {
      return (
        <a
          href={href}
          className={classes}
          onClick={onClick}
          {...(rest as ComponentPropsWithoutRef<"a">)}
        >
          {children}
        </a>
      );
    }

    return (
      <Link
        href={href}
        className={classes}
        onClick={onClick}
        {...(rest as Omit<ComponentPropsWithoutRef<typeof Link>, "href">)}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}