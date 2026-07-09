import Image from 'next/image';
import styles from '@/styles/homepage.module.css';

export const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <Image
          src="/Images/home/bp-logo 1.svg"
          alt="bp logo"
          width={45}
          height={60}
          className={styles.footerLogo}
        />
        <div className={styles.footerTextBlock}>
          <p className={styles.footerCopyright}>
            BP p.l.c. Copyright © 1996-2026. All rights reserved. Do not reuse text and graphics without prior written permission.
          </p>
          <div className={styles.footerLinks}>
            <a href="#" className={styles.footerLink}>Terms of use</a>
            <span className={styles.footerDivider}>|</span>
            <a href="#" className={styles.footerLink}>
              Privacy notice
              <Image
                src="/Images/home/ArrowUpRight.svg"
                alt=""
                width={18}
                height={18}
                className={styles.arrowIcon}
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};