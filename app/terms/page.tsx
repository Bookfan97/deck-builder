import type { Metadata } from "next";
import {
  CONTACT_PLACEHOLDER,
  GOVERNING_LAW_PLACEHOLDER,
  LegalLink,
  LegalPage,
  LegalSection,
  OPERATOR,
} from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms of Service — Deck Builder" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        By using {OPERATOR} at decklint.com, you agree to these terms. If you do
        not agree, do not use the site.
      </p>
      <LegalSection heading="Accounts and your content">
        <p>
          You need to be at least 13 to make an account, and you are responsible
          for what happens under it. Your deck lists stay yours. You let us
          store and show them so the site works, including to others when you
          share or publish a deck.
        </p>
      </LegalSection>
      <LegalSection heading="Acceptable use">
        <p>
          Do not break the law, post abusive or infringing content, attack or
          overload the site, or scrape it in bulk. We may remove content or close
          accounts that do.
        </p>
      </LegalSection>
      <LegalSection heading="Card data and prices">
        <p>
          Card information and prices come from third parties and may be wrong or
          out of date. Deck legality checks are a guide; official tournament
          rules and judges decide.
        </p>
        <p>
          {OPERATOR} is an unofficial fan site. It is not affiliated with or
          endorsed by Wizards of the Coast, The Pokémon Company, Nintendo,
          Scryfall or TCGdex. Card names, images and trademarks belong to their
          owners.
        </p>
      </LegalSection>
      <LegalSection heading="Paid plans">
        <p>
          When paid plans are offered, they are sold by Paddle, our merchant of
          record, and renew each billing period until cancelled. Prices and taxes
          are shown at checkout. You can cancel from your account page; access
          continues to the end of the period you paid for. See our{" "}
          <LegalLink href="/refund">refund policy</LegalLink>.
        </p>
      </LegalSection>
      <LegalSection heading="No warranty and limits">
        <p>
          The site is provided as is, without warranties. We may change or stop
          features. As far as the law allows, we are not liable for indirect or
          consequential losses, and our total liability is limited to what you
          paid us in the previous 12 months. Nothing here removes rights you have
          by law.
        </p>
      </LegalSection>
      <LegalSection heading="Law and contact">
        <p>These terms are governed by the law of {GOVERNING_LAW_PLACEHOLDER}.</p>
        <p>
          We will update the date above when these terms change. Contact:{" "}
          {CONTACT_PLACEHOLDER}. See also our{" "}
          <LegalLink href="/privacy">privacy policy</LegalLink>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
