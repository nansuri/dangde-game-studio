# 🛒 Kasir Cilik

Rupiah recognition, adding up prices, and calculating change at a little warung.

| Field | Value |
| --- | --- |
| **Module ID** | `kasir` |
| **Subject** | Matematika |
| **Registry color** | `#06d6a0` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`), money-styled options |
| **Source** | [`public/js/minigames/kasir.js`](../../../public/js/minigames/kasir.js) |

## Learning goal

Recognise Indonesian Rupiah notes/coins, sum item prices, and work out change from a larger payment.

## How it plays

The player acts as the cashier. A prompt describes the purchase and the options are rendered as coloured Rupiah labels (`Rp1.000`, `Rp5.000`, …). Tap the right amount.

## Tier scaling

| Tier | Level | Challenge |
| --- | --- | --- |
| TK A / TK B | 0 | **Recognise money.** "Pilih uang Rp5.000!" — 4 denominations, retry allowed. |
| 1 SD | 1 | **Total price.** Add two priced items and pick the correct total. |
| 2 SD | 2 | **Change.** The buyer pays with a larger bill (Rp10.000 / Rp20.000); pick the exact change. |

## Content bank

- Denominations: Rp500, Rp1.000, Rp2.000, Rp5.000, Rp10.000.
- Items: Buku Tulis (Rp3.000), Pensil (Rp2.000), Penghapus (Rp1.000), Penggaris (Rp2.000), Krayon (Rp5.000), Susu (Rp4.000), Roti (Rp6.000).

## Feedback & audio

- TK recognition allows one retry; SD totals/change are single-attempt.
- Correct answers say the amount aloud, e.g. *"Benar! Totalnya Rp5.000."*

## Implementation notes

- Uses shared `choice()`; options carry a `class` so notes get their currency colour styling.
- Distractor amounts are generated near the correct value so the player must actually compute.
