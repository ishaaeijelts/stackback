# Beveiliging en privacy

## Wat de site zelf al doet

- **Geen server, geen database, geen inlog.** De site bestaat uit vaste bestanden op GitHub Pages. Er is niets om in te breken, en geen klantgegevens om te stelen.
- **Content Security Policy** (in `src/page.mjs`): de browser voert alleen onze eigen scripts uit en praat alleen met onze eigen bezoekersteller. Daarmee is ingevoegde of gekaapte code van anderen kansloos.
- **Geen scripts, lettertypes of trackers van andere bedrijven.** Ook GoatCounter tellen we zonder hun script.
- **Geen cookies**, en de privacyverklaring beschrijft precies wat er gebeurt.
- **Andere sites kunnen stackback.nl niet in een frame tonen** (tegen clickjacking, `public/assets/js/early.js`).
- **Externe links** openen met `noopener noreferrer`.
- **Alle tekst wordt ge-escaped** voordat hij in de HTML komt, en de JSON-LD is beschermd tegen het sluiten van de script-tag.
- **De build controleert de invoer** (`src/validate.mjs`). Een fout in `products.json` kan de live site niet breken.
- **GitHub Actions** draaien met minimale rechten. Acties zijn vastgezet op een vaste versie (commit-SHA), en Dependabot houdt ze up-to-date.
- **`/.well-known/security.txt`** vertelt onderzoekers waar ze een lek kunnen melden.

## Wat jullie zelf moeten aanzetten (belangrijkst eerst)

Het grootste risico zit niet in de code, maar in de accounts. Wie die overneemt, kan de site of het domein overnemen.

1. **Tweestapsverificatie (2FA)** op GitHub, TransIP, Gmail (stackbacknl@gmail.com), Instagram, TikTok, Vinted en straks Stripe en de bank. Gebruik een authenticator-app, geen sms.
2. **GitHub → Settings → Pages:** vink **Enforce HTTPS** aan.
3. **GitHub → Settings → Branches:** voeg een regel toe voor `main` die force-push en verwijderen blokkeert.
4. **TransIP:** zet **DNSSEC** aan voor stackback.nl en controleer of de domeinvergrendeling (transfer lock) aan staat.
5. **TransIP → DNS:** voeg een **CAA-record** toe: `stackback.nl. CAA 0 issue "letsencrypt.org"`. Dan mag alleen Let's Encrypt (dat GitHub Pages gebruikt) certificaten voor jullie domein maken.
6. **GitHub → Settings → Pages → Verified domains:** verifieer stackback.nl. Dan kan niemand anders het domein aan zijn eigen GitHub Pages koppelen.
7. **Wachtwoordmanager** (bijvoorbeeld Bitwarden, gratis) met unieke wachtwoorden per account. Deel inloggegevens met elkaar via de wachtwoordmanager, niet via WhatsApp.
8. **Geen geheime sleutels in de repository.** De repository is openbaar. Stripe-sleutels en dergelijke komen nooit in de code.

## Privacy bij het verkopen

- Adressen van kopers alleen bewaren zolang nodig (zie de privacyverklaring: verwijderen binnen 3 maanden na afronding, alleen de administratie 7 jaar).
- Geen klantgegevens in deze repository of in openbare documenten zetten.
