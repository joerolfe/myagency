import { siteUrl, siteName, phone, email } from "@/lib/config";

// Details on the digital business card (/card) and in the contact file it offers.
export const card = {
  name: "Joseph Rolfe",
  firstName: "Joseph",
  lastName: "Rolfe",
  title: "Web Design & AI Automation",
  company: siteName,
  location: "Burton upon Trent",
  phone,
  email,
  whatsapp: "https://wa.me/447857859135",
  instagram: { handle: "@joerolffe", href: "https://instagram.com/joerolffe" },
  website: siteUrl,
};

/** Where the QR code points: the intro video, which then opens the site. */
export const introUrl = `${siteUrl}/intro`;

/** The intro video. Portrait suits phones best. */
export const introVideo = { src: "/videos/intro.mp4", poster: "/videos/intro-poster.jpg" };

/** A vCard (3.0, the version every phone's contacts app reads). */
export function vcard() {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${card.lastName};${card.firstName};;;`,
    `FN:${card.name}`,
    `ORG:${card.company}`,
    `TITLE:${card.title}`,
    // International format, so it dials correctly from any phone's contacts.
    `TEL;TYPE=CELL,VOICE:${card.phone.href.replace("tel:", "").replace(/^0/, "+44")}`,
    `EMAIL;TYPE=WORK,INTERNET:${card.email}`,
    `URL:${card.website}`,
    `X-SOCIALPROFILE;TYPE=instagram:${card.instagram.href}`,
    `ADR;TYPE=WORK:;;;${card.location};;;United Kingdom`,
    "END:VCARD",
  ];
  return lines.join("\r\n") + "\r\n";
}
