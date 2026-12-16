// site: shared site name, navigation and footer links.
export const siteConfig = {
  name: "SecureNote",
  tagline: "Learn real security, by doing.",
  description:
    "An educational note app demonstrating bcrypt password hashing, RSA-encrypted sharing and a lab-only Diffie-Hellman exchange.",
  navLinks: [
    { label: "Features", href: "/#features" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Security", href: "/#security" },
  ],
  authLinks: {
    login: "/login",
    signup: "/signup",
  },
  footerGroups: [
    {
      title: "Product",
      links: [
        { label: "Features", href: "/#features" },
        { label: "How it works", href: "/#how-it-works" },
        { label: "Security algorithms", href: "/#security" },
      ],
    },
    {
      title: "Account",
      links: [
        { label: "Log in", href: "/login" },
        { label: "Create account", href: "/signup" },
      ],
    },
  ],
};
