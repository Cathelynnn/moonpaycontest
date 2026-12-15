"""Build the NEXT Bay ad timeline from the voiceover word timings.

In:  scripts/nextbay_words.json  (word timings of public/nextbay/vo_*.wav, from faster-whisper)
Out: src/nextbay/cues.json       (section offsets, named cue times, captions; all in seconds)

Both the video (src/nextbay/*) and the audio mix (scripts/nextbay_audio.py) read cues.json,
so picture, sound effects and voice stay in sync.
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS = json.load(open(os.path.join(ROOT, "scripts", "nextbay_words.json")))

# Where each voiceover file starts in the video (s).
OFFSETS = [0.4, 13.4, 30.8, 57.2, 85.0, 115.0, 127.4]
DURATION = 138.5

# name: (section, word prefix, occurrence)
SPEC = {
    "post1": (0, "another", 1), "post2": (0, "another", 2), "post3": (0, "paid", 1), "post4": (0, "bought", 1),
    "post5": (0, "seller", 1), "flood": (0, "took", 1), "freeze": (0, "if", 1), "next": (0, "next", 1),
    "meet": (1, "meet", 1), "market": (1, "marketplace", 1), "player": (1, "player", 1),
    "cat1": (1, "currency", 1), "cat2": (1, "items", 2), "cat3": (1, "accounts", 1), "cat4": (1, "boosting", 1),
    "allhere": (1, "it's", 1), "best": (1, "and", 2), "held": (1, "held", 1), "done": (1, "done", 1),
    "runoff": (1, "run", 1), "money1": (1, "money", 1),
    "step1": (2, "step", 1), "easy": (2, "easy", 1), "login": (2, "log", 1), "google": (2, "google", 1),
    "line": (2, "line", 1), "apple": (2, "apple", 1), "accept": (2, "accept", 1), "recovery": (2, "recovery", 1),
    "passcode": (2, "passcode", 1), "wallet": (2, "unify", 1), "country": (2, "confirm", 1), "double": (2, "double", 1),
    "alerts": (2, "want", 1), "telegram": (2, "telegram", 1), "discord": (2, "discord", 1), "optional": (2, "optional", 1),
    "step2": (3, "now", 1), "find": (3, "find", 1), "pick": (3, "pick", 1), "notsure": (3, "not", 1), "chat": (3, "chat", 1),
    "pay": (3, "hit", 1), "usdt": (3, "usdt", 1), "cash": (3, "cash", 1), "finish": (3, "finish", 1),
    "sends": (3, "sends", 1), "notdel": (3, "not", 2), "refund": (3, "refunded", 1), "gotit": (3, "got", 1),
    "confirm": (3, "confirm", 1), "only": (3, "only", 1), "toseller": (3, "money", 1),
    "step3": (4, "want", 1), "postlisting": (4, "post", 1), "choose": (4, "choose", 1), "server": (4, "server", 1),
    "type": (4, "type", 1), "s_cur": (4, "currency", 1), "s_item": (4, "item", 1), "s_acc": (4, "account", 1),
    "s_boost": (4, "boosting", 1), "add": (4, "add", 1), "price": (4, "price", 1), "quantity": (4, "quantity", 1),
    "title": (4, "title", 1), "description": (4, "description", 1), "photos": (4, "photos", 1), "postit": (4, "post", 2),
    "buyer": (4, "got", 1), "send": (4, "send", 1), "once": (4, "once", 1), "three": (4, "three", 1),
    "claim": (4, "claim", 1), "funds": (4, "funds", 1), "sellzero": (4, "zero", 1), "keep": (4, "keep", 1),
    "cantfind": (5, "can't", 1), "request": (5, "request", 1), "come": (5, "come", 1), "onemore": (5, "one", 1),
    "never": (5, "never", 1), "report": (5, "report", 1),
    "endname": (6, "next", 1), "zero1": (6, "0", 1), "zero2": (6, "0", 2), "tagline": (6, "buy", 1), "worry": (6, "worry", 1),
}


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))


def find(sec, prefix, occ):
    k = 0
    for w in WORDS[f"vo_{sec}"]:
        if norm(w[2]).startswith(prefix):
            k += 1
            if k == occ:
                return round(OFFSETS[sec] + w[0], 3)
    raise SystemExit(f"cue not found: {sec} {prefix} {occ}")


cues = {name: find(*spec) for name, spec in SPEC.items()}
for s in range(7):
    ws = WORDS[f"vo_{s}"]
    cues[f"sec{s}"] = OFFSETS[s]
    cues[f"sec{s}_end"] = round(OFFSETS[s] + ws[-1][1], 3)

# Captions: one sentence at a time; long sentences split at the comma nearest the
# middle, or evenly, so no caption has more than 7 words or a lone word.
# Section 6 (closing) has no captions: the end card shows the same words.
FIX = [(r"\bNextBay\b", "NEXT Bay"), (r"\bUnify\b", "Unifi"), (r"\bLine\b", "LINE"),
       (r"\bpost listing\b", "Post listing"), (r"\bclaim settlement\b", "Claim settlement"),
       (r"\bConfirm Purchase\b", "Confirm purchase"), (r"\bHit pay\b", "Hit Pay")]


def split(ws):
    if len(ws) <= 7:
        return [ws]
    mid = len(ws) / 2
    commas = [i + 1 for i, w in enumerate(ws[:-2]) if w[2].endswith(",") and i >= 1]
    if commas:
        k = min(commas, key=lambda i: abs(i - mid))
    else:
        # don't break inside a name or a noun pair ("Unifi Pay", "Unifi Wallet", "game ID")
        glue = ("pay", "wallet", "id", "password", "the", "a", "an", "your")
        ks = sorted(range(2, len(ws) - 1), key=lambda i: abs(i - mid))
        k = next((i for i in ks if norm(ws[i][2]) not in glue and norm(ws[i - 1][2]) not in ("the", "a", "an", "your", "and")), int(round(mid)))
    return split(ws[:k]) + split(ws[k:])


caps = []
for s in range(6):
    sent = []
    for w in WORDS[f"vo_{s}"]:
        sent.append(w)
        if re.search(r"[.!?]$", w[2]):
            for ch in split(sent):
                text = " ".join(x[2] for x in ch)
                for a_, b_ in FIX:
                    text = re.sub(a_, b_, text)
                caps.append({"from": round(OFFSETS[s] + ch[0][0], 3), "to": round(OFFSETS[s] + ch[-1][1] + 0.2, 3), "text": text})
            sent = []
    assert not sent, sent
for a_, b_ in zip(caps, caps[1:]):
    if b_["from"] - a_["to"] < 0.6:
        a_["to"] = b_["from"]

out = {"duration": DURATION, "offsets": OFFSETS, "cues": cues, "captions": caps}
json.dump(out, open(os.path.join(ROOT, "src", "nextbay", "cues.json"), "w"), indent=1)
print(len(cues), "cues,", len(caps), "captions")
for c in caps:
    print(c)
