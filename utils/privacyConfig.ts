export function getPrivacyConfig() {
  const controller = process.env.PRIVACY_CONTROLLER?.trim();
  const contact = process.env.PRIVACY_CONTACT?.trim();
  const policyUrl = process.env.PRIVACY_POLICY_URL?.trim();
  if (!controller || !contact || !policyUrl) return null;
  try {
    if (new URL(policyUrl).protocol !== "https:") return null;
  } catch {
    return null;
  }
  return { controller, contact, policyUrl };
}
