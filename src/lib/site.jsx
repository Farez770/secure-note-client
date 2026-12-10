// site: shared site name, navigation and footer links.
export const siteConfig = {
  name: "SecureNote",
  tagline: "Private notes, protected by design.",
  description:
    "A secure note management and sharing application demonstrating practical RSA, Diffie–Hellman and SHA-256 operations.",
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
