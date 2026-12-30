import type { Metadata } from "next";
import {
  CONTACT_PLACEHOLDER,
  LegalPage,
  LegalSection,
} from "@/components/legal-page";

export const metadata: Metadata = { title: "Refund Policy — Deck Builder" };

export default function RefundPage() {
  return (
    <LegalPage title="Refund Policy">
      <LegalSection heading="14-day refunds">
        <p>
          You can get a full refund of any charge for a paid plan if you ask
          within 14 days of that charge. This covers first payments and renewals.
        </p>
      </LegalSection>
      <LegalSection heading="How to ask">
        <p>
          Paddle, our merchant of record, handles payments. Use the link in your
          Paddle receipt, visit{" "}
          <a href="https://paddle.net" className="underline underline-offset-4">
            paddle.net
          </a>
          , or contact us: {CONTACT_PLACEHOLDER}.
        </p>
      </LegalSection>
      <LegalSection heading="Cancelling">
        <p>
          Cancelling stops future charges, and access continues to the end of the
          paid period. Cancelling alone does not refund a past charge. Any rights
          you have under consumer law are unaffected.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
