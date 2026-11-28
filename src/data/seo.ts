export const site = import.meta.env.SITE && import.meta.env.PUBLIC_INDEXABLE !== 'false' && !import.meta.env.DEV
  ? new URL(import.meta.env.SITE)
  : undefined;

export const brandLogo = '/assets/brand/jss-elite-group-logo.webp';
export const socialImage = '/assets/brand/jss-elite-group-social.jpg';
export const socialImageAlt = 'JSS Elite Group India logo for driver and security services';
