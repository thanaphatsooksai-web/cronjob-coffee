/**
 * Menu, written in the packaging-label structure (CI §15):
 * brand band · product block · mono spec list · footer message.
 * Blue band = core range; light-blue band = limited / seasonal.
 *
 * The first three items come straight from the CI. Items marked `draft`
 * are placeholders for the owner to confirm (names, specs, availability).
 */
export type Category = "cold" | "hot" | "beans";

export type MenuItem = {
  id: string;
  category: Category;
  band: "blue" | "deep" | "light";
  code: string;
  kicker: string;
  name: string;
  desc: string;
  specs: [string, string][];
  footer: string;
  size: string;
  draft?: boolean;
};

export const menu: MenuItem[] = [
  {
    id: "saturday-cold-brew",
    category: "cold",
    band: "blue",
    code: '<cold_brew batch="47">',
    kicker: "Cold brew · 250 ml",
    name: "Saturday Cold Brew",
    desc: "Steeped 18 hours. Chocolate, plum, a little orange.",
    specs: [
      ["Origin", "Doi Chang, Chiang Rai"],
      ["Brewed", "0 9 * * 6 · every Sat"],
      ["Best by", "7 days · keep cold"],
    ],
    footer: "[SUCCESS] enjoy cold.",
    size: "250ml",
  },
  {
    id: "hot-latte",
    category: "hot",
    band: "blue",
    code: '<hot_latte temp="65">',
    kicker: "Hot · 12 oz",
    name: "Hot Latte",
    desc: "Double ristretto, steamed milk. Caramel, cocoa, toasted nuts.",
    specs: [
      ["Origin", "Doi Chang, Chiang Rai"],
      ["Pulled", "* * * * * · on order"],
      ["Best by", "30 min · sip warm"],
    ],
    footer: "[SUCCESS] enjoy hot.",
    size: "12oz",
  },
  {
    id: "guji",
    category: "beans",
    band: "deep",
    code: "new_bean.release()",
    kicker: "Whole bean · 200 g",
    name: "Guji v2.1",
    desc: "Light roast. Jasmine, peach, bergamot.",
    specs: [
      ["Origin", "Guji, Ethiopia"],
      ["Process", "Washed"],
      ["Roasted", "0 10 1 * * · monthly"],
    ],
    footer: "// TODO: grind fresh.",
    size: "200g",
  },
  {
    id: "monday-rescue",
    category: "cold",
    band: "light",
    code: '<iced_latte when="monday">',
    kicker: "Iced · 16 oz · limited",
    name: "Monday Rescue Latte",
    desc: "Double shot over ice and cold milk. Built for the first stand-up of the week.",
    specs: [
      ["Origin", "Doi Chang, Chiang Rai"],
      ["Runs", "0 8 * * 1 · Mondays"],
      ["Best by", "1 hour · ice melts"],
    ],
    footer: "[SUCCESS] week unblocked.",
    size: "16oz",
    draft: true,
  },
  {
    id: "dirty",
    category: "hot",
    band: "light",
    code: '<dirty shots="2">',
    kicker: "Hot over cold · 6 oz · limited",
    name: "Dirty, Merged",
    desc: "Hot ristretto merged into ice-cold milk. Drink it before the layers resolve.",
    specs: [
      ["Origin", "Doi Chang, Chiang Rai"],
      ["Pulled", "* * * * * · on order"],
      ["Best by", "5 min · drink now"],
    ],
    footer: "[SUCCESS] merge complete.",
    size: "6oz",
    draft: true,
  },
  {
    id: "house-blend",
    category: "beans",
    band: "blue",
    code: "brew_at_home()",
    kicker: "Whole bean · 250 g",
    name: "Saturday House Blend",
    desc: "Medium roast for milk drinks at home. Dark chocolate, brown sugar.",
    specs: [
      ["Origin", "Chiang Rai blend"],
      ["Process", "Natural + washed"],
      ["Roasted", "0 9 * * 6 · weekly"],
    ],
    footer: "// TODO: Have a good day.",
    size: "250g",
    draft: true,
  },
];

export const categories: { id: "all" | Category; label: string; thai: string }[] = [
  { id: "all", label: "all", thai: "ทั้งหมด" },
  { id: "cold", label: "cold", thai: "เย็น" },
  { id: "hot", label: "hot", thai: "ร้อน" },
  { id: "beans", label: "beans", thai: "เมล็ด" },
];
