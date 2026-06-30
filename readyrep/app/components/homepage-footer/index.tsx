import Image from 'next/image';
import styles from '@/styles/homepage.module.css';

export const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerTopRow}>
          <Image
            src="/Images/home/bp-logo 1.svg"
            alt="bp logo"
            width={28}
            height={28}
            className={styles.footerLogo}
          />
          <p className={styles.footerCopyright}>
            BP p.l.c. Copyright &copy; 1996-2026. All rights reserved. Do not reuse text and graphics without prior written permission.
          </p>
        </div>
        <div className={styles.footerLinksRow}>
          <a href="#" className={styles.footerLink}>Terms of use</a>
          <span className={styles.footerDivider}>|</span>
          <a href="#" className={styles.footerLink}>Privacy notice ↗</a>
        </div>
      </div>
    </footer>
  );
};
