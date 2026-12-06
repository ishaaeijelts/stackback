# Shop: zo werkt het

De hele voorraad van de webshop staat in **`src/products.json`**. Elke wijziging die op `main` komt, staat binnen een paar minuten live op stackback.nl.

De makkelijkste manier: stuur Claude de foto's en het setnummer. Claude maakt dan in één keer de Vinted-advertentie én de productpagina. Zelf doen kan ook, zie hieronder.

## Een set toevoegen

Voeg een blok toe aan `items` in `src/products.json`:

```json
{ "slug": "21056-taj-mahal", "set": "21056", "name": "Taj Mahal", "theme": "Architecture",
  "price": 76, "status": "available", "complete": true, "built": true, "manual": true, "box": false,
  "condition": "veryGood", "photos": ["1.jpg", "2.jpg"], "vinted": "", "checkout": "" }
```

| Veld | Wat |
|---|---|
| `slug` | Deel van de link: setnummer + naam, kleine letters, streepjes. Nooit meer veranderen als de set online staat. |
| `set`, `name`, `theme` | Setnummer, naam (Nederlands) en thema. `nameEn` is optioneel voor de Engelse pagina. |
| `price` | Prijs in euro's (zelfde als de vraagprijs op Vinted). |
| `status` | `available` (te koop), `reserved` (gereserveerd), `sold` (verkocht), `hidden` (nog niet online). |
| `complete`, `built`, `manual`, `box` | `true` of `false`: compleet, opgebouwd, met boekje, met doos. |
| `condition` | `new`, `veryGood`, `good` of `fair`. |
| `photos` | Bestandsnamen in `public/assets/products/<slug>/`. De eerste is de hoofdfoto. |
| `note` | Optioneel: een extra zin, `{ "nl": "...", "en": "..." }`. |
| `vinted` | Optioneel: link naar de Vinted-advertentie. Dan wordt de knop "Koop veilig via Vinted". |
| `checkout` | Optioneel: Stripe-betaallink. Dan wordt de knop "Nu kopen" (online afrekenen). |

## Foto's

- Liefst liggend (4:3), op de witte foam, met daglicht.
- Maximaal ongeveer 1600 pixels breed en kleiner dan 400 KB per foto. Stuur ze naar Claude, dan worden ze verkleind en goed benoemd.

## Verkocht of gereserveerd

Zet `status` op `sold` of `reserved`. De pagina blijft bestaan (goed voor Google), maar de koopknop verdwijnt.
Verkocht op Vinted? Dan meteen hier op `sold` zetten, zodat niemand op de site iets koopt wat al weg is.

## Online afrekenen met Stripe (zodra er een KvK-nummer is)

1. Maak een Stripe-account aan op naam van de VOF en zet iDEAL en kaarten aan.
2. Maak per set een **Payment Link** met:
   - het bedrag van de set,
   - **Limit the number of payments: 1** (de link stopt na één verkoop),
   - adres verzamelen (bezorgadres, alleen Nederland),
   - een verzendtarief van € 7 (PostNL) en eventueel "Ophalen in Amsterdam" voor € 0,
   - na betaling doorsturen naar `https://stackback.nl/shop/`.
3. Plak de link in `checkout` bij die set. Klaar.

Een Stripe-geheime sleutel hoort nooit in deze repository (die is openbaar).

## Controle

`node build.mjs` controleert alles: dubbele slugs, verkeerde status, prijs die geen getal is, foto's die niet bestaan. Klopt er iets niet, dan stopt de build met een duidelijke melding en blijft de oude site gewoon online.
