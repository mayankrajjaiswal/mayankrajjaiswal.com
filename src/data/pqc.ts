export interface PqcArea {
  id: string;
  title: string;
  summary: string;
  points: string[];
  /** The verified work this area builds on. Never a claimed PQC delivery. */
  evidence: string;
  /** Blog post that covers this area in depth, linked from the card. */
  postSlug: string;
}

/**
 * Post-quantum cryptography and crypto-agility areas, shown on the homepage.
 * Framed as research and applied practice: each area names the existing work
 * it builds on (see experience.ts) rather than claiming PQC deployments.
 */
export const pqcAreas: PqcArea[] = [
  {
    id: "crypto-agility",
    title: "Crypto-agility by design",
    summary: "Crypto-agility means changing algorithms, key sizes and providers through configuration, not code rewrites. It is the precondition for any migration.",
    points: [
      "Hide the algorithm behind a provider interface, so applications do not hard-code RSA or ECDSA.",
      "Keep algorithm policy in configuration that can be audited and changed.",
      "Plan for larger keys and signatures in protocol message sizes and storage from the start.",
      "Test failover between classical and post-quantum providers before you need it."
    ],
    evidence: "Builds on PKCS#11 HSM integration and PKI certificate lifecycle work on identity platforms at Thales.",
    postSlug: "crypto-agility-architecture"
  },
  {
    id: "migration-roadmap",
    title: "Migration roadmap and inventory",
    summary: "Most organisations cannot yet say where all their cryptography lives. Discovery comes first, then prioritisation by how long the data must stay confidential.",
    points: [
      "Find every place keys and signatures are used: TLS, code signing, tokens and device firmware.",
      "Prioritise by data lifetime, because data captured today may be decrypted later.",
      "Sequence changes by dependency and risk, not by which team asks loudest.",
      "Set target dates against NIST transition guidance, checked against the current final text."
    ],
    evidence: "Builds on FIPS 140-2 and 140-3 HSM integration and Cyber Resilience Act readiness work at Thales.",
    postSlug: "pqc-migration-roadmap"
  },
  {
    id: "code-signing",
    title: "Code signing, HSMs and firmware",
    summary: "Firmware and software updates are long-lived trust decisions. A signing key that is compromised today could sign malicious images for years.",
    points: [
      "Use dual signatures during transition, so verifiers that know only classical algorithms still work.",
      "Generate and store post-quantum keys inside FIPS-validated HSMs where the vendor supports them.",
      "Keep rollback protection and image verification in place during any algorithm change."
    ],
    evidence: "Builds on firmware image signing, rollback protection and hardware-backed key work on Samsung Knox platforms.",
    postSlug: "pqc-code-signing-hsm-firmware"
  },
  {
    id: "hybrid-certificates",
    title: "Hybrid certificates and PKI lifecycle",
    summary: "Certificates are the hardest part of the migration to change, because clients, CAs and automation all depend on their format.",
    points: [
      "Composite certificates pair ML-DSA with a classical algorithm in one X.509 structure (IETF RFC 10073).",
      "Check every client, library and load balancer against the certificate profile before rollout.",
      "Make renewal automation handle the larger keys and signatures."
    ],
    evidence: "Builds on PKI and certificate lifecycle management for identity platforms at Thales.",
    postSlug: "hybrid-certificate-lifecycle-pqc"
  }
];

/** Sequence shown as a strip under the areas. Ordered from first step to last. */
export const pqcMigrationSteps = [
  "Inventory every cryptographic use",
  "Prioritise by how long the data must stay secret",
  "Make algorithms configurable (crypto-agility)",
  "Deploy hybrid, then test at scale",
  "Retire classical-only algorithms on schedule"
];
