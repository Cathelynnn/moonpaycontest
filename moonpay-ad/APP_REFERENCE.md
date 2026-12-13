# MoonPay app UI reference (from the owner's screen recordings, Dec 2026)

## DARK MODE (used in the ad)
- Gradient from the top: `#6500CB` (y 0) → `#5602AE` (6%) → `#3B0475` (19%) → `#2D0555` (25%) → `#1E0736` (31%) → `#100717` (37%) → `#0A0A0A` (43% and below). This is the same gradient as the moonpay.com CSS (`#6602ce` → `#0a0a0a` at 40%).
- Cards and chips: `#171717`. Text: white. Secondary text: about white/55.
- Primary button: **white** pill with black text ("Next", "Buy crypto", "Buy crypto to start swapping"). It is dimmed (grey text) while disabled.
- The active tab pill and the "Pay with card" button use brand purple `#7E01FD`.
- Confirm order: the sheet background is `#0A0A0A` and its rows are `#171717`. Everything else matches the light-mode layout below.
- Swap "You receive" picker: sections "Recently bought", "Popular" (Solana, Ethereum, Tether, Hyperliquid) and "More assets", each asset with price and 24 h change.
- Wallet sheet: "Add wallet" leads to "Add wallet as destination" or "Import with secret phrase".
- Home-screen icon: a purple rounded square with the white moon mark and the label "MoonPay".

## LIGHT MODE

Measurements were taken from a 550×1224 Android recording. Divide by about 1.47 to get a 375-wide logical layout.
Do NOT reuse personal data from the recording in the ad: balances, wallet names, card digits or addresses.

## Theme: light
- Background: lavender gradient from the top, `#D5B0FB` → `#E9D7FE` (y≈250) → `#F3E7FF` (y≈350) → `#FDFDFD` from about y≈550 down. The rest of the screen is white.
- Brand purple: `#7E01FD` (about `#8000FF`). Used for the active tab pill, the "Pay with card" button and the text cursor.
- Primary button: black `#0A0A0A`, full pill shape. Label is "Next"; it is dimmed while the amount is $0.
- Chips and cards: `#F8F8F8`. Bitcoin orange: `#F77628`. Green fee text: about `#1DB37A`.
- Top-bar icon buttons: translucent white circles holding globe, clock and search icons.

## Main screen (Buy tab)
| Area | Contents |
|---|---|
| Header | Purple circle logo, then "MoonPay" with the balance under it. Icons on the right: globe, clock (activity), search. |
| Tab pill | Buy · Sell · Swap · Send. The tab is called **Swap**, not Trade. |
| Amount | Huge "$0" with a purple caret. Below it: swap icon and "0 BTC". |
| Chips | $50 · $100 · $500 · $1,000 |
| Asset card | Bitcoin icon. Left: "Buy" over "Bitcoin". Right: "Price" over the price, then a chevron. |
| Keypad | 1–9, decimal key, 0, back chevron. Black "Next" button below. |

As digits are typed, the line under the amount converts in real time, for example "0.001844 BTC" for $100. The Next button turns white-on-black when active and shows a spinner while loading.

## Confirm order (white sheet)
- Title "Confirm order" with a close X.
- Large BTC coin, then "Buy 0.00188036 BTC".
- Row "Pay with" showing a VISA card. Row "Deliver to" showing MoonPay and a wallet address.
- "Total to pay" with "Tap to see fees" under it, and "$100.00" on the right.
- Purple full-width "Pay with card" button.
- Legal line: "By continuing, you agree to MoonPay's Terms of Use and Privacy Policy. Once executed, this transaction cannot be undone."
- Footer: "Powered by MoonPay".

## Other screens
- **Sell**: $0 with chips 25% / 50% / 75% / Max. Card: "Sell Bitcoin", with "Balance" on the right. Empty state: "Nothing to sell yet".
- **Swap**: card "You pay 0 [BTC ▾] $0.00", a swap button, then "You receive (est.) 0 [SOL ▾]". Keypad below, then a button "Buy crypto to start swapping" (shown when there are no funds).
- **Send**: empty state with a paper-plane icon, "Nothing to send yet", "Buy crypto".
- **Wallet sheet**: "Balance", "$0.00", buttons "Buy" (black) and "Receive crypto". Sections "Your assets" and "Market prices" (Bitcoin, Hyperliquid, Solana, Ethereum).
- **Select account**: "Your wallets", "Destinations", "Add wallet".
- **Sites (DApps)** with tabs All / Trade / Earn / Swap / Bridge. **MoonPay activity** with filters All / Bought / Sold / Sent / Received.
