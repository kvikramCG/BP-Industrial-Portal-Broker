import styles from '@/styles/my-account-footer.module.css';
import Image from 'next/image';

export const MyAccountFooter = () => {
  return (
    <>
        <div className={styles.footerContainer}>
          <div className={styles.subContainer}>
            <div className={styles.linkContainer}>
            <div className={styles.footerLinks}>
              <div>About</div>
              <div>Blog</div>
              <div>Careers</div>
              <div>Press</div>
              <div>Contact</div>
              <div>Terms</div>
              <div>Privacy</div>
            </div>
            </div>
            <div className={styles.footerContacts}>
              <span className={styles.content}>
                <Image src="/Images/email-accoun-services.svg" alt="email" height={16}  width={16} />
                Email Us: support@email.com
              </span>
              <span className={styles.content}>
                <Image src="/Images/phone-new.svg" alt="phone" height={16}  width={16} />
                Call Us: 555-555-555
              </span>
              <div className={styles.socials}>
                Follow us on: 
                <Image src="/Images/Instagram.svg" alt="instagram" height={20} width={20}/>
                <Image src="/Images/Facebook.svg" alt="facebook" height={20} width={20}/>
                <Image src="/Images/X.svg" alt="x" height={20} width={20}/>
                <Image src="/Images/LinkedIn.svg" alt="linkedin" height={20} width={20}/>
              </div>
            </div>
            <hr className={styles.divider} />
            <div className={styles.copyright}>
              Copyright © 2025 Your Company. All right reserved.
            </div>
            </div>
        </div>
    </>
  );
};