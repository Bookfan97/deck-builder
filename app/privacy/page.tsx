import type { Metadata } from "next";
import {
  ContactLine,
  LegalLink,
  LegalPage,
  LegalSection,
  OPERATOR,
} from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy Policy — Decklint" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This policy explains what {OPERATOR} (the deck builder at decklint.com)
        collects, why, and who else handles it.
      </p>
      <LegalSection heading="What we store">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Decks you save:</strong> name, format, card list and dates.
            You can save without an account; anyone with the link can view that
            deck.
          </li>
          <li>
            <strong>Accounts:</strong> if you sign up, our sign-in provider holds
            your email address and profile details, and we link your decks to
            your account ID. Saved versions and card collections are stored the
            same way where those features are offered.
          </li>
          <li>
            <strong>Published decks:</strong> decks you publish to the community
            list are visible to everyone, along with your username if you have set
            one.
          </li>
          <li>
            <strong>Payments:</strong> if you buy a paid plan, we store your
            billing email, customer and transaction IDs and subscription status.
            We never receive or store your card number.
          </li>
        </ul>
      </LegalSection>
      <LegalSection heading="Cookies and browser storage">
        <p>
          Signing in uses cookies needed to keep you signed in. Your browser also
          stores your theme and card search filters on your device. We do not use
          advertising or analytics cookies.
        </p>
      </LegalSection>
      <LegalSection heading="Who else handles data">
        <ul className="list-disc space-y-1 pl-5">
          <li>Vercel hosts the site and keeps technical logs, including IP addresses.</li>
          <li>Neon hosts our database.</li>
          <li>Clerk provides sign-up and sign-in.</li>
          <li>Paddle sells paid plans as merchant of record and processes payments.</li>
          <li>
            Card images load directly from Scryfall and TCGdex, so they see your
            IP address. Card searches are sent to them to get results.
          </li>
          <li>
            Links to stores such as TCGplayer take you to their sites, under
            their policies. See our{" "}
            <LegalLink href="/affiliate-disclosure">affiliate disclosure</LegalLink>.
          </li>
          <li>We may use security and error-monitoring services to protect and fix the site.</li>
        </ul>
        <p>We do not sell your personal information.</p>
      </LegalSection>
      <LegalSection heading="Keeping and deleting data">
        <p>
          We keep saved decks and account data until you delete them or ask us
          to. You can delete your decks while signed in. To get a copy of your
          data, correct it or delete your account, contact us. Payment records
          may be kept where the law requires.
        </p>
      </LegalSection>
      <LegalSection heading="Children">
        <p>Accounts are not meant for children under 13.</p>
      </LegalSection>
      <LegalSection heading="Changes and contact">
        <p>We will update the date above when this policy changes.</p>
        <p>
          To contact us, <ContactLine />
        </p>
      </LegalSection>
    </LegalPage>
  );
}
