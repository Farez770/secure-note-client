// content: text and icons for the landing page sections.
import {
  ArrowLeftRight,
  DatabaseZap,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Share2,
  ShieldCheck,
  SquarePen,
  UserRoundPlus,
  UsersRound,
} from "lucide-react";

export const features = [
  {
    icon: LockKeyhole,
    title: "Client-side encryption",
    description:
      "Notes are encrypted before they leave your browser. The server only ever receives ciphertext.",
  },
  {
    icon: KeyRound,
    title: "Keys you control",
    description:
      "Your RSA key pair is generated on your device. The private key never leaves your hands.",
  },
  {
    icon: ArrowLeftRight,
    title: "Session key exchange",
    description:
      "Diffie–Hellman establishes a shared session key without ever sending the secret over the wire.",
  },
  {
    icon: ShieldCheck,
    title: "Integrity verification",
    description:
      "SHA-256 digests reveal tampering and confirm that every note is exactly as it was written.",
  },
  {
    icon: UsersRound,
    title: "Controlled sharing",
    description:
      "Share individual notes with the people you choose, and keep everything else private.",
  },
  {
    icon: DatabaseZap,
    title: "No plaintext storage",
    description:
      "Notes are stored encrypted at rest, so a database leak never exposes your content.",
  },
];

export const steps = [
  {
    number: "01",
    icon: UserRoundPlus,
    title: "Create your account",
    description:
      "Set up your profile and generate a personal RSA key pair directly in your browser.",
  },
  {
    number: "02",
    icon: SquarePen,
    title: "Write your notes",
    description:
      "Capture and organize your notes in a clean, private workspace built for focus.",
  },
  {
    number: "03",
    icon: LockKeyhole,
    title: "Encrypt and sign",
    description:
      "Each note is encrypted with a session key and sealed with a SHA-256 integrity digest.",
  },
  {
    number: "04",
    icon: Share2,
    title: "Share with confidence",
    description:
      "Exchange a session key with Diffie–Hellman and share only the notes you intend to.",
  },
];

export const algorithms = [
  {
    name: "RSA",
    spec: "RSA-2048",
    icon: KeyRound,
    role: "Asymmetric encryption",
    description:
      "A public/private key pair makes it possible to encrypt notes for a specific person and verify who wrote them.",
    points: [
      "Per-user public and private keys",
      "Note encryption and digital signatures",
      "Private keys stay on the client",
    ],
  },
  {
    name: "Diffie–Hellman",
    spec: "DH-2048",
    icon: ArrowLeftRight,
    role: "Key exchange",
    description:
      "Two parties derive a shared secret over an untrusted channel, then use it to protect a note-sharing session.",
    points: [
      "Shared session keys without transmission",
      "Fresh keys for every sharing session",
      "Safe key agreement between recipients",
    ],
  },
  {
    name: "SHA-256",
    spec: "256-bit",
    icon: Fingerprint,
    role: "Hashing and integrity",
    description:
      "A one-way hash function turns note content and passwords into fixed-length digests that are impractical to reverse.",
    points: [
      "Tamper detection for every note",
      "Deterministic content verification",
      "Password hashing for account security",
    ],
  },
];
