
import type { CharacterOptions } from './types';

// SFW options available in both modes
export const commonSfwOptions: CharacterOptions = {
  "skin color": [
    "Ebony skin", "Dark skin", "Pale skin", "brown skin", "Tan", "light skin"
  ],
  "Shoulders": [
    "bare shoulders", "armoured shoulders pads", "shoulder pads", "epaulettes", "insignia", "plain epaulettes", "towel on one shoulder", "shawl"
  ],
  "Arms": [
    "arm guards", "bracer", "elbow pads", "Gauntlets", "arm belt", "arm holster", "arm warmers", "arm wrap", "armband", "armlet", "detached sleeves", "wide sleeves"
  ],
  "Hands": [
    "bag", "baseball mitt", "boxing gloves", "Cuffs", "duffel bag", "fingernails", "handbag", "multiple rings", "pouch", "ring", "satchel", "school bag", "shoulder bag", "stopwatch", "watch", "wristwatch", "zipper", "bracelet", "elbow gloves", "fingerless gloves", "gloves", "hand wraps", "mittens", "mma gloves", "oven mitts", "paw gloves", "partially fingerless gloves", "rubber gloves", "single elbow glove", "single fingerless glove", "Sleeve Cuffs", "spiked gloves", "wrist cuffs", "wrist scrunchie", "wrist wrap", "wristband"
  ],
  "Neck": [
    "collar chain", "headphones around neck", "goggles around neck", "towel around neck"
  ],
  "Face": [
    "visor (armor)", "armor mask", "blindfold", "carnival mask", "character mask", "diving mask", "domino mask", "eye mask", "eyepatch", "fox mask", "half mask", "mouth mask", "mouth veil", "ninja mask", "noh mask", "plague doctor mask", "rabbit mask", "respirator", "sleep mask", "surgical mask", "wolf mask", "oxygen mask"
  ],
  "Head": [
    "helmet", "pith helmet", "spiked helmet", "stormtrooper armor", "Viking armor", "winged helmet", "Bell earrings", "Cherry earrings", "Cross earrings", "Dangle earrings", "Drop earrings", "earclip", "earrings", "hair beads", "hair bobbles", "hair scrunchie", "hair stick", "hairclip", "hairpin", "Heart earrings", "pentacle earring", "Single earring", "Strawberry earrings", "Tassel earrings", "towel on head", "diving mask on head", "mask on head"
  ],
  "Waist": [
    "ammunition belt", "belt", "belly chain", "belt pouch", "buckle", "harness", "utility belt", "sweater around waist", "towel around waist"
  ],
  "Legs": [
    "leg armor", "ankle garter", "ankle holster", "ankle scrunchie", "ankle strap", "leg belt", "leg holster", "leg ribbon", "leg wrap", "thigh bow", "thigh holster", "thigh pouch", "thigh ribbon", "thigh strap", "thighlet", "american flag legwear", "ankle socks", "armored legwear", "bobby socks", "frilled kneehighs", "frilled legwear", "frilled socks", "frilled thighhighs", "kneehighs", "knit legwear", "lace-up legwear", "lace-up thighhighs", "layered legwear", "leggings", "legwear", "loose socks", "loose thighhigh", "mismatched legwear", "mismatched_legwear socks", "over-kneehighs", "socks over pantyhose", "socks", "stirrup legwear", "studded legwear", "tabi", "thighhighs", "toeless legwear", "toeless_legwear kneehighs", "toeless_legwear thighhighs", "tube socks"
  ],
  "Feet": [
    "animal slippers", "ankle boots", "ankle lace-up", "boots", "footwear", "combat boots", "converse", "cowboy boots", "crocs", "cross-laced footwear", "cross-laced sandals", "flats", "flip-flops", "footwear ribbon", "gladiator sandals", "high heel boots", "high heel sneakers", "high heels", "kiltie loafers", "kitten heels", "knee boots", "lace-up boots", "loafers", "mary janes", "platform boots", "platform footwear", "rubber boots", "sandals", "slippers", "sneakers", "snow boots", "spiked boots", "stiletto heels", "strappy heels", "thigh boots", "toeless footwear", "wedge heels", "work boots"
  ],
  "Hair Style": [
    "bangs pinned back", "hair up", "asymmetrical hair", "sidecut", "ahoge", "huge ahoge", "antenna hair", "hair slicked back", "mohawk", "blunt bangs", "crossed bangs", "choppy bangs", "hair over eyes", "hair over one eye", "long bangs", "wispy bangs", "short bangs", "swept bangs", "hair between eyes", "hair intakes", "single hair intake", "asymmetrical sidelocks", "drill sidelocks", "low-tied sidelocks", "sidelocks tied back", "single sidelock", "very short hair", "short hair", "medium hair", "long hair", "very long hair", "absurdly long hair", "big hair", "bald", "bob cut", "bowl cut", "buzz cut", "pixie cut", "undercut", "crew cut", "cornrows", "dreadlocks", "hime cut", "braid", "braided bangs", "front braid", "side braid", "french braid", "single braid", "multiple braids", "twin braids", "low twin braids", "russian braid", "hair bun", "braided bun", "single hair bun", "double bun", "cone hair bun", "hair rings", "half updo hair", "one side up hair", "two side up hair", "low-braided long hair", "low-tied long hair", "multi-tied hair", "ponytail", "folded ponytail", "high ponytail", "short ponytail", "side ponytail", "afro", "huge afro", "crested hair", "curly hair", "drill hair", "twin drills", "hair flaps", "ringlets", "spiked hair", "wavy hair"
  ],
  "Hair Color": [
    "black", "blue", "beige", "green", "red", "white", "brown", "grey", "purple", "orange", "pink", "yellow", "aqua", "rainbow", "maroon", "lavender", "Amber", "Indigo", "Magenta", "Teal", "Turquoise", "Violet"
  ],
  "Enhancer": [
    "frilled", "fur trim", "lace trimed", "sparkling", "torn", "ribbed", "armored", "glowing", "spiked", "shiny", "studded", "lace-trimmed"
  ],
  "Armor": [
    "Berserker Armor", "Gravity Suit", "ornate armor", "chainmail", "full armor", "Japanese armor", "knight armor", "Plate armor", "power armor", "power suit", "Protect Gear", "samurai armor", "soldier armor"
  ]
};

// NSFW options are SFW options + additional ones
export const commonNsfwOptions: CharacterOptions = {
  ...commonSfwOptions,
  "Hands": [
    ...commonSfwOptions["Hands"],
    "Handcuffs"
  ],
  "Face": [
    ...commonSfwOptions["Face"],
    "gimp mask"
  ],
  "Waist": [
    ...commonSfwOptions["Waist"],
    "chastity belt",
    "condom belt",
    "garter belt",
    "o-ring harness",
  ],
  "Legs": [
    ...commonSfwOptions["Legs"],
    "bridal garter",
    "o-ring legwear",
    "o-ring thigh strap",
    "fishnet legwear",
    "fishnets kneehighs",
    "fishnets leggings",
    "fishnets pantyhose",
    "fishnets socks",
    "lowleg pantyhose",
    "pantyhose under shorts",
    "pantyhose",
    "single thighhigh",
  ],
  "Enhancer": [
    ...commonSfwOptions["Enhancer"],
    "armpit cutout", "ass cutout", "back cutout", "cleavage cutout", "crotch cutout", "cutout above navel", "cutout below navel", "navel cutout", "see-through", "stomach cutout", "thigh cutout", "underboob cutout", "wet", "destroyed", "skin tight", "translucent", "transparent", "plunging neckline"
  ],
  "Armor": [
    ...commonSfwOptions["Armor"],
    "High-cut Armor"
  ]
};
