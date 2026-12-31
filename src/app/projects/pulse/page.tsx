import { permanentRedirect } from "next/navigation";

export default function LegacyPulseRedirectPage() {
  permanentRedirect("/projects/nightwatch");
}
