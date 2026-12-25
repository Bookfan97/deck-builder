import { AFFILIATE_DISCLOSURE_LINE } from "@/lib/commerce/tcgplayer";

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-semibold">Affiliate Disclosure</h1>
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          {AFFILIATE_DISCLOSURE_LINE} This means if you click a link to a
          store like TCGplayer and buy something, we may receive a commission
          from the sale — <strong>at no additional cost to you</strong>. Card
          prices you see are the store&apos;s prices; our commission never
          changes what you pay.
        </p>
        <p>
          Deck Builder participates in affiliate programs including the
          TCGplayer affiliate program (via Impact) and may participate in the
          eBay Partner Network. Commissions are one reason this site can stay
          free to use.
        </p>
        <p>
          We only link to products and stores we reference as part of card
          data — affiliate relationships do not influence which cards appear
          in search results, analysis, or validation. Those come from card
          databases (Scryfall, and the Pokémon TCG community databases), not
          from commerce partners.
        </p>
        <p className="text-muted-foreground">
          Questions: open an issue on our{" "}
          <a
            href="https://github.com/Bookfan97/deck-builder/issues"
            className="underline underline-offset-4 hover:text-foreground"
          >
            GitHub repository
          </a>
          .
        </p>
      </div>
    </div>
  );
}
