import { redirect } from "next/navigation";

/** Legacy route — the new storefront serves B2B gifting at /b2b-gifting. */
export default function ForBusinessRedirect() {
  redirect("/b2b-gifting");
}
