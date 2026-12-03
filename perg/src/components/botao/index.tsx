import Link from "next/link";
import styles from "./botao.module.css";

type ButtonProps = {
  children: React.ReactNode;
  variant?: "principal" | "texto" | "verde-destaque";
  onClick?: () => void;
  // Com href vira um link com a mesma aparência (página do site, âncora "#planos" ou "mailto:")
  href?: string;
};

export default function Button({
  children,
  variant = "principal",
  onClick,
  href,
}: ButtonProps) {
  const variantClass = {
    principal: styles.principal,
    texto: styles.texto,
    "verde-destaque": styles.verdeDestaque,
  }[variant];
  const classes = `${styles.button} ${variantClass}`;

  if (href) {
    // Âncora e e-mail não passam pelo roteador do Next
    if (href.startsWith("#") || href.startsWith("mailto:")) {
      return (
        <a href={href} className={classes} onClick={onClick}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
