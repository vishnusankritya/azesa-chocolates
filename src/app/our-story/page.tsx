import { redirect } from "next/navigation";

/** Legacy route — the new storefront serves the story at /story. */
export default function OurStoryRedirect() {
  redirect("/story");
}
