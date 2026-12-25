/** Without a database the site shows the content in /content and the CMS is switched off. */
export const hasDb = !!process.env.DATABASE_URL;
