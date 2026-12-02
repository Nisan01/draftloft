/** Dummy content for the Explore page prototypes. Images are the self-hosted Room photos. */

export type Room = "Technology" | "Travel" | "Creativity" | "Lifestyle" | "Fiction";

export const ROOMS: { name: Room; color: string }[] = [
  { name: "Technology", color: "#7E8B9A" },
  { name: "Travel", color: "#C39A6B" },
  { name: "Creativity", color: "#A3563B" },
  { name: "Lifestyle", color: "#8B9A6E" },
  { name: "Fiction", color: "#37372F" },
];

export const roomColor = (r: Room) => ROOMS.find((x) => x.name === r)!.color;

export type Story = {
  slug: string;
  title: string;
  taste: string;
  author: string;
  room: Room;
  minutes: number;
  image?: string;
};

const img = (room: Room, n: number) => `/rooms/${room.toLowerCase()}-${n}.jpg`;

export const STORIES: Story[] = [
  { slug: "the-quiet-server", title: "The server that never slept", taste: "For eleven years one machine in a basement kept a small town's library online. Then someone finally unplugged it.", author: "Mira Okafor", room: "Technology", minutes: 7, image: img("Technology", 1) },
  { slug: "night-train-to-lviv", title: "Night train to Lviv", taste: "The conductor brought tea at 2am and told me which station his grandmother was born near.", author: "Tomas Reyes", room: "Travel", minutes: 9, image: img("Travel", 1) },
  { slug: "a-blue-i-cannot-buy", title: "A blue I cannot buy", taste: "I spent a winter trying to mix the colour of my father's work jacket. I never got it right.", author: "Ana Lindqvist", room: "Creativity", minutes: 5, image: img("Creativity", 1) },
  { slug: "slow-mornings", title: "Slow mornings, on purpose", taste: "No phone until the kettle boils. It sounds small. It changed how my whole day starts.", author: "Jun Park", room: "Lifestyle", minutes: 4, image: img("Lifestyle", 1) },
  { slug: "the-lighthouse-keepers-daughter", title: "The lighthouse keeper's daughter", taste: "She counted ships the way other children counted sheep, and one night a ship did not come back.", author: "Elena Brandt", room: "Fiction", minutes: 12, image: img("Fiction", 1) },
  { slug: "my-first-pull-request", title: "My first pull request took nine days", taste: "Twelve lines of code, forty comments, one very patient maintainer.", author: "Sam Adeyemi", room: "Technology", minutes: 6 },
  { slug: "salt-roads", title: "Walking the old salt roads", taste: "Three hundred kilometres on foot, following a route traders used for six centuries.", author: "Lucia Moretti", room: "Travel", minutes: 11, image: img("Travel", 2) },
  { slug: "notebooks-i-never-finished", title: "Every notebook I never finished", taste: "Forty-one notebooks, each abandoned around page twenty. I finally read them all.", author: "Priya Nair", room: "Creativity", minutes: 8, image: img("Creativity", 2) },
  { slug: "the-last-letter", title: "The last letter in the drawer", taste: "It was addressed to my mother, and dated the week before she met my father.", author: "Hugo Lambert", room: "Fiction", minutes: 10 },
  { slug: "one-pan-sundays", title: "One pan Sundays", taste: "A small ritual of cooking for neighbours I barely knew, and what it turned into.", author: "Grace Kim", room: "Lifestyle", minutes: 5, image: img("Lifestyle", 2) },
  { slug: "teaching-my-gran-to-code", title: "Teaching my gran to code", taste: "She is 81. Her first program printed a recipe. Her second one fixed my bug.", author: "Leo Fischer", room: "Technology", minutes: 6, image: img("Technology", 2) },
  { slug: "an-island-without-roads", title: "An island without roads", taste: "No cars, one shop, a ferry twice a week. I stayed a month longer than planned.", author: "Noa Shapiro", room: "Travel", minutes: 8, image: img("Travel", 3) },
  { slug: "clay-and-patience", title: "Clay, and the art of patience", taste: "My first hundred bowls cracked in the kiln. Bowl one hundred and one did not.", author: "Isabel Duarte", room: "Creativity", minutes: 6, image: img("Creativity", 3) },
  { slug: "the-clockmaker", title: "The clockmaker of Rue Delage", taste: "Every clock in his shop ran four minutes slow, and no one in the village knew why.", author: "Felix Moreau", room: "Fiction", minutes: 14, image: img("Fiction", 2) },
  { slug: "small-rooms", title: "Living well in small rooms", taste: "Nineteen square metres, two people, one cat, and far fewer things than before.", author: "Hana Sato", room: "Lifestyle", minutes: 7, image: img("Lifestyle", 3) },
  { slug: "the-map-of-forgotten-wifi", title: "A map of forgotten wifi names", taste: "I collected network names on a walk across the city. They read like a diary of strangers.", author: "Omar Haddad", room: "Technology", minutes: 5, image: img("Technology", 3) },
  { slug: "winter-orchard", title: "Winter orchard", taste: "A short story about two brothers, one ladder, and the last apple on the tree.", author: "Clara Novak", room: "Fiction", minutes: 9, image: img("Fiction", 3) },
  { slug: "learning-to-draw-at-40", title: "Learning to draw at forty", taste: "I was told I had no talent at nine. I believed it for thirty-one years.", author: "Daniel Osei", room: "Creativity", minutes: 6 },
];

export const FEATURE = STORIES.find((s) => s.slug === "salt-roads")!;
