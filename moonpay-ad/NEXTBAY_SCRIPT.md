# NEXT Bay: tutorial ad, 2:18 (creator entry, NEXT Bay Content Contest on X)

This is a **creator ad**, not an official NEXT Bay or LINE NEXT ad, and the end card says so.
Every step and number comes from nextbay.games/id: the homepage, the in-site FAQ and transaction guide (read on 15 Dec 2026), and the contest guide.

- **Format:** 1920×1080 (16:9), 24 fps, 2:18.5. That is under X's 2:20 limit for non-Premium accounts.
- **Language:** English narration (ElevenLabs v3, voice "Alan – Deep & Smooth Commercial Narrator"), with burned-in English captions.
- **Structure:**
  1. Hook: fictional rant posts about scams
  2. Meet NEXT Bay
  3. Step 1: **SIGN UP**
  4. Step 2: **BUY**
  5. Step 3: **SELL**
  6. Pro tips
  7. End card
- **Visuals:** mock-ups of the site's flow, redrawn in our own style. They are not screenshots, and the official logo file is not used.

## Narrator script (as recorded, ElevenLabs v3 audio tags)

| File | Section | Text |
|---|---|---|
| vo_0 | Hook | [sighs] Another day... another scam. [pause] [frustrated] Paid up front, and the item never came. [disbelief] Bought an account... and the seller just... took it back. [pause] [serious, slowly] If you don't want to be next... |
| vo_1 | Meet NEXT Bay | [excited] Meet NEXT Bay! A marketplace where gamers buy and sell game items, player to player. [pause] [upbeat] Game currency, items, accounts, even boosting. It's all here. [pause] [confident, slower] And here's the best part: your payment is held safely until the deal is done. [playful] So no seller can run off with your money. |
| vo_2 | Sign up | [energetic] Step one: sign up! [friendly] It's easy, and there's no new password to remember. [pause] [casual] Just log in with an account you already have: Google, LINE, or Apple. [pause] [calm] Accept the terms, then set a recovery password and a passcode. [pleased] That's when your Unifi wallet is created, automatically. [pause] [serious] Last step: confirm your country. [warning] Double-check it, because you can't change it later. [pause] [lighthearted] Want deal alerts on Telegram or Discord? You can turn them on, but it's totally optional. |
| vo_3 | Buy | [excited] Now, let's buy something! [pause] [casual] Find your game and pick the item you want. [curious] Not sure yet? Chat with the seller before you pay. [pause] [confident] Hit Pay. Use USDT with Unifi Pay, or cash and card, depending on your country. [friendly reminder] Just finish within thirty minutes. [pause] [calm] The seller sends your item through chat. [reassuring] Not delivered in three days? The deal is cancelled, and you're refunded automatically. [pause] [happy] Got it? Check it, then tap Confirm purchase. [satisfied] Only then does the money go to the seller. |
| vo_4 | Sell | [enthusiastic] Want to sell? Tap Post listing! [pause] [casual] Choose your game and server, then pick a type: currency, item, account, or boosting. [pause] [steady] Add your price, quantity, title, description, and photos. [pleased] Post it, and your listing stays up until you take it down. [pause] [excited] Got a buyer? Send the item through chat. [pause] [confident] Once the buyer confirms, or three days after you've delivered, just tap Claim settlement. [happy] The funds go straight to your wallet. [pause] [impressed] And right now, seller fees are... zero percent. [grinning] You keep your full sale price. |
| vo_5 | Tips | [helpful] Can't find what you're looking for? Post a buy request, [playful] and let sellers come to you. [pause] [serious, lower voice] One more thing: for boosting, never share your game ID or password with anyone. [firm] Report it right away. |
| vo_6 | Closing | [warm] NEXT Bay. [pause] [proud] Zero percent buyer fees. Zero percent seller fees. [pause] [smiling, confident] Buy and sell game items... worry-free. |

## Facts used, from nextbay.games

- **Sign-up:** you log in with an SNS account through Unifi: Google, LINE, Naver, Kakao or Apple. You set a recovery password and a passcode, and the Unifi Wallet is created and connected at login. Your country is set once and can't be changed. Telegram and Discord alerts are optional.
- **Buying:**
  - You can chat with the seller before paying.
  - You pay with USDT through Unifi Pay, or with cash or card depending on your country. The payment screen expires after 30 minutes.
  - If the seller doesn't deliver within 72 hours, the deal is cancelled and refunded automatically.
  - Confirming the purchase completes the deal. If you don't confirm within 72 hours, the purchase is confirmed automatically.
- **Selling:**
  - A listing needs a game, server, type, price, quantity, title, description and photos. It stays up until the seller takes it down.
  - Settlement can be claimed after the buyer confirms, or 72 hours after delivery.
  - The seller fee is 0% for deals paid on or after 8 Oct 2026.
  - For account sales, settlement is held for 14 days after the purchase is confirmed.
- **Buyer fee:** 0%, per the homepage. Cash and card payments may include a payment fee depending on the country, and this is noted on the end card.
- **Buy requests:** you can post one when no listing matches.
- **Boosting:** never share your ID or password.

## Compliance (contest rules)

- The end card shows **@nextbay_games**, and the post caption must mention it too.
- The end card includes this disclaimer: *"Creator content for the NEXT Bay Content Contest on X · not an official NEXT Bay or LINE NEXT ad."*
- The rant posts in the hook are fictional, with made-up handles, and are labelled "DRAMATIZATION · FICTIONAL POSTS".
- No game logos or art are used. Competitors are not named.

## Post caption (draft)

> Scared of getting scammed when you buy game items? 😅 Here's the full guide to @nextbay_games: sign up, buy and sell.
> ✅ Your payment is held until the deal is done
> ✅ Not delivered in 3 days = automatic refund
> ✅ 0% buyer fees & 0% seller fees
> nextbay.games
> #NEXTBay

## How it's built (moonpay-ad/)

| Step | Command | Output |
|---|---|---|
| Tighten pauses and apply +3% tempo (pitch kept) | `python3 scripts/nextbay_tighten_vo.py` | `public/nextbay/vo_*.wav` |
| Word timings, which needs faster-whisper | see `scripts/nextbay_words.json` | |
| Cue sheet and captions | `python3 scripts/nextbay_cues.py` | `src/nextbay/cues.json` |
| Music, SFX and mix (synthesized, no samples) | `python3 scripts/nextbay_audio.py` | `public/nextbay/mix.wav` |
| Video | `npx remotion render NextBayAd out/nextbay_ad.mp4` | composition `NextBayAd`, code in `src/nextbay/` |
