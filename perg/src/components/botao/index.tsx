import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "./botao.module.css";

type ButtonProps = {
  children: ReactNode;
  variant?: "principal" | "texto" | "verde-destaque" | "secundario";
  size?: "pequeno" | "medio" | "grande";
  fullWidth?: boolean;
  onClick?: () => void;
  href?: string;
  target?: "_blank" | "_self";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
};

export default function Button({
  children,
  variant = "principal",
  size = "grande",
  fullWidth = false,
  onClick,
  href,
  target,
  type = "button",
  disabled = false,
  className = "",
  ...rest
}: ButtonProps) {
  const variantClass = {
    principal: styles.principal,
    secundario: styles.secundario,
    texto: styles.texto,
    "verde-destaque": styles.verdeDestaque,
  }[variant];

  const sizeClass = {
    pequeno: styles.pequeno,
    medio: styles.medio,
    grande: styles.grande,
  }[size];

  const classes = [
    styles.button,
    variantClass,
    sizeClass,
    fullWidth ? styles.fullWidth : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    const isExternalOrAnchor =
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("http");

    if (isExternalOrAnchor) {
      return (
        <a
          href={href}
          className={classes}
          onClick={onClick}
          target={target}
          rel={target === "_blank" ? "noopener noreferrer" : undefined}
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
        target={target}
        {...(rest as Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "target">)}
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
      disabled={disabled}
      {...(rest as ComponentPropsWithoutRef<"button">)}
    >
      {children}
    </button>
  );
}