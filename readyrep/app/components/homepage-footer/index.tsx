import styles from '@/styles/homepage.module.css';
import { SERVICES } from '@/utils/constants/constants';
import Image from 'next/image';

type Service = {
  title: string;
  description: string;
  ctaText?: string;
};

interface ServiceItemProps {
  service: Service;
  iconSrc: string;
}

const ServiceItem: React.FC<ServiceItemProps> = ({ service, iconSrc }) => (
  <span className={styles.services}>
    <Image src={iconSrc} alt={`${service.title} Icon`} width={50} height={50} />
    <div>
      <b>{service.title}</b><br />
      {service.description}
    </div>
  </span>
);

export const Footer = () => {
  const iconSources = [
    'Images/Start_or_stop.svg',
    'Images/SolarPanel.svg',
    'Images/Report.svg',
  ];

  return (
    <div className={styles.footer}>
      <span className={styles.subContainerFooter}>
        <div className={styles.topGridFooter}>
          {SERVICES.map((service, index) => (
            <ServiceItem key={service.title} service={service} iconSrc={iconSources[index]} />
          ))}
        </div>
        <div className={styles.bottomGridFooter}>
          {SERVICES.map((service) => (
            <span key={service.title} className={styles.viewDetails}>
              {service.ctaText}
              <Image src="Images/ArrowRight.svg" alt="Arrow right icon" width={20} height={10} />
            </span>
          ))}
        </div>
      </span>
    </div>
  );
};
