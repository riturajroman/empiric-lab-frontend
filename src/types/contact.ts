export type ContactHeroData = {
  eyebrow: string;
  heading: string;
  subtext: string;
  pills: string[];
  image: string;
  imageAlt: string;
  floatingCard: {
    title: string;
    description: string;
  };
};

export type ContactChannel = {
  id: string;
  index: string;
  label: string;
  value: string;
  href: string;
};

export type ContactEnquiryData = {
  form: {
    eyebrow: string;
    heading: string;
    subtext: string;
    firstNameLabel: string;
    firstNamePlaceholder: string;
    lastNameLabel: string;
    lastNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    reasonLabel?: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    disclaimer: string;
  };
  direct: {
    eyebrow: string;
    heading: string;
    subtext: string;
    channels: ContactChannel[];
    org: {
      title: string;
      body: string;
      linkLabel: string;
      linkHref: string;
    };
  };
};

export type ContactPageData = {
  hero: ContactHeroData;
  enquiry: ContactEnquiryData;
};
