export interface MobileSecurityArea {
  id: string;
  title: string;
  company: string;
  years: string;
  summary: string;
  points: string[];
  /** Platforms the work covered. Shown as tags on the card. */
  platforms?: string[];
  /** Case-study route this area links to, when one exists. */
  caseStudySlug?: string;
}

/**
 * Public mobile-security areas. Wording stays at the level of architecture and
 * principles: no internal APIs, detection logic, thresholds, or check ordering.
 */
export const mobileSecurityAreas: MobileSecurityArea[] = [
  {
    id: "knox-platform",
    title: "Samsung Knox Platform Security",
    company: "Samsung Research",
    years: "2011 – 2017",
    summary: "Security work across the Knox platform: the SDK surface that MDM partners consume, the framework layer beneath it, and the review and tooling that kept it safe to ship.",
    points: [
      "Built device-management features on the Knox Standard and Premium SDKs.",
      "Worked in platform and framework code, where hardware-backed key protection and container isolation are enforced.",
      "Reviewed and fixed security issues in mobile platform components.",
      "Built test and automation tooling for security verification."
    ],
    platforms: ["Android"]
  },
  {
    id: "firmware-upgrade",
    title: "Firmware Upgrade Security",
    company: "Samsung Research",
    years: "2011 – 2017",
    summary: "Keeping a device trustworthy across over-the-air updates. An image is only as trustworthy as the checks it passes at install time and after reboot.",
    points: [
      "Owned parts of the FOTA / OTA delivery and install path.",
      "Image verification and signing checks before an update is applied.",
      "Rollback and downgrade protection, so an older, vulnerable image cannot replace a newer one.",
      "Post-update validation, confirming the device is in the expected state after an update."
    ],
    platforms: ["Android"],
    caseStudySlug: "knox-firmware-upgrade-security"
  },
  {
    id: "ezio-sdk",
    title: "Mobile SDK Security (Ezio / OATH OTP)",
    company: "Thales",
    years: "2017 – Present",
    summary: "The Ezio Mobile SDK embeds OATH one-time-password authentication inside third-party banking and enterprise apps. Because the SDK runs on handsets the issuer does not control, its defaults have to be safe.",
    points: [
      "Token provisioning and storage on the device, so credentials are bound to the app and the platform's secure storage.",
      "SDK API design and hardening: secure defaults and guards against common integration mistakes.",
      "Security review and threat modelling of the SDK across its life cycle.",
      "Runtime protections integrated into the SDK itself, not left to each integrating app."
    ],
    platforms: ["Android", "iOS", "Windows"],
    caseStudySlug: "ezio-mobile-sdk-security"
  },
  {
    id: "rasp",
    title: "Runtime Application Self-Protection (RASP)",
    company: "Thales",
    years: "2017 – Present",
    summary: "RASP adds runtime defences to a mobile app so that tampering and hostile instrumentation are detected rather than silently trusted. It is one layer of a wider design, not a replacement for one.",
    points: [
      "Anti-debugging and anti-hooking, so attached tools that alter app behaviour are noticed.",
      "Anti-tampering and integrity checks on the app and its environment.",
      "Environment checks for rooted, jailbroken, or emulated devices.",
      "A response policy that is decided by the server and the app's risk model, not by the client alone."
    ],
    platforms: ["Android", "iOS"]
  }
];

/** Layers of the defence, shown as a strip on the section. Ordered outside in. */
export const defenceLayers = [
  "Secure design and minimal trust in the client",
  "Obfuscation and hardening of the binary",
  "RASP signals from the runtime",
  "Server-side verification of every sensitive decision",
  "Attestation of the device and its firmware"
];
