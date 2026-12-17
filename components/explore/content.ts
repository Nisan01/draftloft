/** Dummy content for the Explore page prototypes. Images are the self-hosted Room photos. */

export type Room = "Tech" | "Travel" | "Creativity" | "Lifestyle" | "Fiction" | "Poetry" | "History" | "Nature" | "Work" | "Learning" | "Food";

/** `photos` are self-hosted in /public/rooms/. The six newer Rooms reuse the existing photos for now. */
export const ROOMS: { name: Room; color: string; photos: string[] }[] = [
  { name: "Tech", color: "#7E8B9A", photos: ["technology-1", "technology-2", "technology-3"] },
  { name: "Travel", color: "#C39A6B", photos: ["travel-1", "travel-2", "travel-3"] },
  { name: "Creativity", color: "#A3563B", photos: ["creativity-1", "creativity-2", "creativity-3"] },
  { name: "Lifestyle", color: "#8B9A6E", photos: ["lifestyle-1", "lifestyle-2", "lifestyle-3"] },
  { name: "Fiction", color: "#37372F", photos: ["fiction-1", "fiction-2", "fiction-3"] },
  { name: "Poetry", color: "#7A5C7E", photos: ["fiction-2", "creativity-3"] },
  { name: "History", color: "#8A6A45", photos: ["fiction-3", "fiction-1"] },
  { name: "Nature", color: "#4F7A5A", photos: ["travel-2", "travel-3"] },
  { name: "Work", color: "#4E5D6C", photos: ["technology-2", "technology-3"] },
  { name: "Learning", color: "#B07D3A", photos: ["technology-3", "lifestyle-2"] },
  { name: "Food", color: "#B5643C", photos: ["lifestyle-3", "lifestyle-1"] },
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

const img = (room: Room, n: number) => {
  const photos = ROOMS.find((r) => r.name === room)!.photos;
  return `/rooms/${photos[(n - 1) % photos.length]}.jpg`;
};
export const roomCover = (room: Room) => img(room, 1);
/** A Room photo for a story with no picture of its own; `n` varies it between neighbours. */
export const roomPhoto = (room: Room, n = 1) => img(room, n);

export const STORIES: Story[] = [
  { slug: "the-quiet-server", title: "The server that never slept", taste: "For eleven years one machine in a basement kept a small town's library online. Then someone finally unplugged it.", author: "Mira Okafor", room: "Tech", minutes: 7, image: img("Tech", 1) },
  { slug: "night-train-to-lviv", title: "Night train to Lviv", taste: "The conductor brought tea at 2am and told me which station his grandmother was born near.", author: "Tomas Reyes", room: "Travel", minutes: 9, image: img("Travel", 1) },
  { slug: "a-blue-i-cannot-buy", title: "A blue I cannot buy", taste: "I spent a winter trying to mix the colour of my father's work jacket. I never got it right.", author: "Ana Lindqvist", room: "Creativity", minutes: 5, image: img("Creativity", 1) },
  { slug: "slow-mornings", title: "Slow mornings, on purpose", taste: "No phone until the kettle boils. It sounds small. It changed how my whole day starts.", author: "Jun Park", room: "Lifestyle", minutes: 4, image: img("Lifestyle", 1) },
  { slug: "the-lighthouse-keepers-daughter", title: "The lighthouse keeper's daughter", taste: "She counted ships the way other children counted sheep, and one night a ship did not come back.", author: "Elena Brandt", room: "Fiction", minutes: 12, image: img("Fiction", 1) },
  { slug: "my-first-pull-request", title: "My first pull request took nine days", taste: "Twelve lines of code, forty comments, one very patient maintainer.", author: "Sam Adeyemi", room: "Tech", minutes: 6 },
  { slug: "salt-roads", title: "Walking the old salt roads", taste: "Three hundred kilometres on foot, following a route traders used for six centuries.", author: "Lucia Moretti", room: "Travel", minutes: 11, image: img("Travel", 2) },
  { slug: "notebooks-i-never-finished", title: "Every notebook I never finished", taste: "Forty-one notebooks, each abandoned around page twenty. I finally read them all.", author: "Priya Nair", room: "Creativity", minutes: 8, image: img("Creativity", 2) },
  { slug: "the-last-letter", title: "The last letter in the drawer", taste: "It was addressed to my mother, and dated the week before she met my father.", author: "Hugo Lambert", room: "Fiction", minutes: 10 },
  { slug: "one-pan-sundays", title: "One pan Sundays", taste: "A small ritual of cooking for neighbours I barely knew, and what it turned into.", author: "Grace Kim", room: "Lifestyle", minutes: 5, image: img("Lifestyle", 2) },
  { slug: "teaching-my-gran-to-code", title: "Teaching my gran to code", taste: "She is 81. Her first program printed a recipe. Her second one fixed my bug.", author: "Leo Fischer", room: "Tech", minutes: 6, image: img("Tech", 2) },
  { slug: "an-island-without-roads", title: "An island without roads", taste: "No cars, one shop, a ferry twice a week. I stayed a month longer than planned.", author: "Noa Shapiro", room: "Travel", minutes: 8, image: img("Travel", 3) },
  { slug: "clay-and-patience", title: "Clay, and the art of patience", taste: "My first hundred bowls cracked in the kiln. Bowl one hundred and one did not.", author: "Isabel Duarte", room: "Creativity", minutes: 6, image: img("Creativity", 3) },
  { slug: "the-clockmaker", title: "The clockmaker of Rue Delage", taste: "Every clock in his shop ran four minutes slow, and no one in the village knew why.", author: "Felix Moreau", room: "Fiction", minutes: 14, image: img("Fiction", 2) },
  { slug: "small-rooms", title: "Living well in small rooms", taste: "Nineteen square metres, two people, one cat, and far fewer things than before.", author: "Hana Sato", room: "Lifestyle", minutes: 7, image: img("Lifestyle", 3) },
  { slug: "the-map-of-forgotten-wifi", title: "A map of forgotten wifi names", taste: "I collected network names on a walk across the city. They read like a diary of strangers.", author: "Omar Haddad", room: "Tech", minutes: 5, image: img("Tech", 3) },
  { slug: "winter-orchard", title: "Winter orchard", taste: "A short story about two brothers, one ladder, and the last apple on the tree.", author: "Clara Novak", room: "Fiction", minutes: 9, image: img("Fiction", 3) },
  { slug: "learning-to-draw-at-40", title: "Learning to draw at forty", taste: "I was told I had no talent at nine. I believed it for thirty-one years.", author: "Daniel Osei", room: "Creativity", minutes: 6 },
];

export const FEATURE = STORIES.find((s) => s.slug === "salt-roads")!;

/* ---------- Rooms ---------- */

export const ROOM_LINES: Record<Room, string> = {
  Tech: "Tools, systems, and the people who keep them running.",
  Travel: "Field notes from roads, rivers and slow towns.",
  Creativity: "Process, craft, and the half-finished things in between.",
  Lifestyle: "Homes, habits, food and the shape of an ordinary day.",
  Fiction: "Short stories, serials and worlds you can step into.",
  Poetry: "Short lines, long thoughts, read slowly.",
  History: "Old letters, lost places and the people behind the dates.",
  Nature: "Forests, weather, animals and the quiet outside.",
  Work: "Careers, craft and what a working day really looks like.",
  Learning: "Studying, teaching and starting again at any age.",
  Food: "Recipes with stories, kitchens and shared tables.",
};

export const roomSlug = (r: Room) => r.toLowerCase();
/** "technology" still resolves, for older links from the landing page. */
export const roomFromSlug = (slug: string) => ROOMS.find((r) => roomSlug(r.name) === (slug === "technology" ? "tech" : slug))?.name;

/** Extra dummy titles so every Room page fills a whole board (18 stories). */
const EXTRA: Record<Room, [string, string][]> = {
  Tech: [
    ["Why I still keep a paper backup", "Two hard drives failed in one week. The notebook did not."],
    ["The kindest code review I ever got", "It started with a question instead of a correction."],
    ["Fixing the printer at my mum's office", "A small war with a machine older than the intern."],
    ["Learning to read a stack trace", "It looked like noise for a year. Then it started talking."],
    ["What a broken bridge taught me about software", "Load, fatigue and the cracks no one wants to inspect."],
    ["Turning off notifications for a month", "The first week was loud. The rest was very quiet."],
    ["A robot that waters my tomatoes", "Forty euros of parts and a lot of wet floors."],
    ["The spreadsheet that ran a festival", "Three thousand guests, one tab, no formulas anyone understood."],
    ["Open source on a Sunday morning", "Small fixes, strangers saying thank you, and coffee."],
    ["Old phones, new uses", "A drawer of retired devices became a weather station."],
    ["How the internet reached our valley", "A cable, a tractor, and a very patient engineer."],
    ["Writing documentation nobody asked for", "It turned out everyone needed it."],
    ["The day the database disappeared", "Backups are a promise. We found out if ours was real."],
    ["Pixels and patience", "Making a tiny game in a weekend, then for a year."],
  ],
  Travel: [
    ["Bread in every border town", "A loaf on each side of seven borders, and how they differ."],
    ["The slowest bus in Portugal", "Nine hours, forty stops, and one goat."],
    ["Lost in Osaka without a phone", "The best dinner of my life came from asking for directions."],
    ["Camping where the ice breaks", "A week on a frozen lake and the sounds it makes at night."],
    ["A map drawn by my grandfather", "We followed it fifty years later. Most of it was still right."],
    ["Rain in Kerala", "The monsoon arrived on the second day and stayed for all of them."],
    ["Postcards I never sent", "Written in eleven cities, finally mailed from home."],
    ["Cycling the Danube with my sister", "Two bikes, one tent, and an argument per country."],
    ["The night market in Taipei", "I went for the food and came back for the people."],
    ["Snowed in at a mountain hut", "Six strangers, one stove, and a deck of cards."],
    ["Walking to work in a new city", "Same route every day for a year, never the same walk."],
    ["A ferry at dawn", "Fog, gulls and a captain who sang the whole way."],
    ["The cheapest room in Marrakech", "It had no window, but the roof had the whole sky."],
    ["Coming home changed", "The streets were the same. I was not."],
    ["A tent on the edge of the desert", "No signal, one lamp, and more stars than I could count."],
  ],
  Creativity: [
    ["One drawing a day for a year", "Most were bad. Day 212 was not."],
    ["Writing in the margins", "My best ideas started as notes beside someone else's words."],
    ["The sound of a sewing machine", "My grandmother's, repaired and running again."],
    ["Painting the same tree every season", "Four canvases, one oak, and a lesson in looking."],
    ["Why I write by hand first", "Slower thinking makes better sentences."],
    ["A song I wrote for my neighbour", "She hums it in the stairwell now."],
    ["Bookbinding at the kitchen table", "Thread, glue and a book that will outlive me."],
    ["The courage to share a first draft", "It was rough. People were kind anyway."],
    ["Photographing strangers' hands", "A hundred portraits without a single face."],
    ["Knitting through a hard winter", "Every row was a small reason to sit still."],
    ["Building a stage from pallets", "Our street theatre needed one, so we made it."],
    ["Calligraphy and patience", "The same letter, a thousand times, until it breathed."],
    ["Making music from kitchen sounds", "Kettles, spoons and a very surprised cat."],
    ["Finishing things", "A short guide to the last ten percent."],
  ],
  Lifestyle: [
    ["A year without buying clothes", "What I missed, and what I did not."],
    ["The ten minute tidy", "A timer, a song, and a calmer flat."],
    ["Bread every Saturday", "Flour on the counter, a habit that holds the week together."],
    ["Walking instead of scrolling", "Same evenings, very different nights."],
    ["Growing herbs on a windowsill", "Basil, mint and a small daily joy."],
    ["Dinner with no screens", "Our family tried it for a month. We kept going."],
    ["Learning to rest", "Doing nothing turned out to be a skill."],
    ["Living with less noise", "Fewer apps, fewer things, fewer plans."],
    ["My grandmother's soup", "The recipe was never written. I finally wrote it."],
    ["Morning swims in cold water", "It is awful for ten seconds and wonderful for the rest."],
    ["A shelf for every season", "Rotating what we own instead of buying more."],
    ["Cooking for one", "Small portions, big flavours, and fewer leftovers."],
    ["Mending instead of replacing", "A needle, some thread, and a favourite coat saved."],
    ["Sunday letters", "One handwritten page to a friend, every week."],
    ["Fresh sheets on a Friday", "A tiny weekly ritual that makes the whole house feel new."],
  ],
  Fiction: [
    ["The cartographer's last map", "It showed a country that did not exist yet."],
    ["A house that remembered", "Every room kept one moment from each family that lived there."],
    ["The girl who collected echoes", "She kept them in jars on the windowsill."],
    ["Night shift at the museum", "The paintings were quiet. The sculptures were not."],
    ["The last bookshop on Mars", "One owner, one cat, and a waiting list for paperbacks."],
    ["Letters from the moon", "Her father wrote every week. The postmark never changed."],
    ["The orchard keeper", "Every tree was planted for someone who left."],
    ["A train that never stops", "Passengers board as children and leave as old friends."],
    ["The tailor's secret pocket", "Each coat held something the owner had forgotten."],
    ["Fog over Harrow Lane", "Nobody saw the stranger arrive. Everyone saw him leave."],
    ["The bridge at the end of summer", "Two friends promised to meet there in twenty years."],
    ["What the river took", "A village, a bell, and one stubborn boat."],
    ["Glass birds", "A glassblower's daughter learns to make things that fly."],
    ["The quiet king", "He ruled for forty years and spoke only once."],
  ],
  Poetry: [
    ["Seven poems for the night bus", "Written between stops, one for each night of a long week."],
    ["What the rain said", "A short sequence about my grandmother's garden."],
    ["Haiku from a hospital window", "Seventeen syllables a day, for forty days."],
    ["The kitchen table psalm", "A poem about every meal my family argued over."],
    ["Learning to read poems aloud", "My voice shook for a year. Then it didn't."],
    ["Small elegies", "For a dog, a house, and a bakery that closed."],
    ["Letters in verse", "My friend and I wrote only in rhyme for a whole summer."],
    ["The shape of a sonnet", "Fourteen lines and why they still hold so much."],
    ["Poems in the margins of maps", "Places I have been, and places I only imagined."],
    ["A love poem in a second language", "Words I did not know I needed until I lost them."],
    ["Morning pages, line breaks", "How a journal habit became a book of poems."],
    ["The tram poet of Lisbon", "He writes one poem per passenger and gives it away."],
    ["Sea glass", "A sequence of short poems found on one beach."],
    ["Reading Neruda at 3am", "On insomnia and the company of old poems."],
    ["Lullabies for grown ups", "Quiet poems for people who cannot sleep."],
    ["Winter, counted in stanzas", "One stanza for every snowfall this year."],
    ["What my father did not say", "A long poem made of silences."],
    ["The last line first", "Why I start every poem at the end."],
  ],
  History: [
    ["The town that moved for a dam", "Every house was carried two kilometres uphill."],
    ["Letters from a lighthouse, 1911", "A keeper's diary found in a junk shop."],
    ["The women who mapped the stars", "A forgotten room of astronomers and their notebooks."],
    ["My street in 1890", "Old photos, census pages and the families who lived here."],
    ["The last tram driver", "He drove the route for forty years, until the final night."],
    ["A recipe older than my country", "Tracing one dish through five centuries."],
    ["The library that survived a fire", "How a town saved four thousand books in one night."],
    ["Postcards from a war", "My great grandfather wrote one every week."],
    ["The silk road, one market at a time", "What traders carried and what they left behind."],
    ["Clocks and the railway", "How trains taught a whole country to agree on the time."],
    ["The village school, 1952", "A class photo and where each child ended up."],
    ["Bridges that are no longer there", "A walk along a river and its missing crossings."],
    ["The forgotten fair", "Once a year the whole valley came to one field."],
    ["Coins in the garden", "A metal detector, a Roman coin and a very excited family."],
    ["The printer's apprentice", "Life in a print shop, told through old receipts."],
    ["Stone walls and who built them", "Every wall in our parish has a name."],
    ["A diary from the plague year", "A merchant's notes on a city that went quiet."],
    ["My grandmother's ration book", "What a family ate in 1947, week by week."],
  ],
  Nature: [
    ["A year watching one tree", "Fifty two visits to the same oak."],
    ["The fox that visits at dusk", "Our garden has a regular guest."],
    ["Learning the names of clouds", "Looking up became my favourite habit."],
    ["Swimming in a mountain lake", "Cold, clear and completely silent."],
    ["Birdsong before work", "Ten minutes of listening changed my mornings."],
    ["The beekeeper next door", "What forty thousand bees taught me about patience."],
    ["Walking the river to the sea", "Seven days following the water downhill."],
    ["Mushrooms after rain", "A slow walk through a wet autumn forest."],
    ["Night sky without lights", "The first time I saw the Milky Way."],
    ["A wild garden on purpose", "We stopped mowing. Everything came back."],
    ["The storm that came in sideways", "A night on a coast when the wind won."],
    ["Seeds from my grandfather", "Beans he saved, still growing fifty years later."],
    ["Counting butterflies", "A summer volunteering for a small survey."],
    ["Snow tracks", "Who walked through the field while we slept."],
    ["The last glacier in the valley", "Visiting before it is gone."],
    ["Owls in the city park", "Two owls, one oak and a crowd of quiet watchers."],
    ["Tidepools at low tide", "A whole world in a puddle of sea water."],
    ["Planting a hedge", "Three hundred little trees and a very sore back."],
  ],
  Work: [
    ["My first day as a nurse", "Twelve hours, one mistake and a lot of kindness."],
    ["Leaving a job I loved", "How I knew it was time."],
    ["The night shift baker", "Bread at 3am and a city that is still asleep."],
    ["Running a tiny bookshop", "Small sales, big conversations."],
    ["What a good manager did for me", "She asked one question every Friday."],
    ["Working from a village", "Slow internet, fast lunches and real neighbours."],
    ["Changing careers at 45", "From banking to carpentry, one plank at a time."],
    ["The first client who said no", "And what I learned from hearing it."],
    ["A day as a bus driver", "Two hundred passengers and one very long route."],
    ["Meetings I wish I had skipped", "And the one that changed everything."],
    ["Learning to ask for a raise", "The script I wrote and the answer I got."],
    ["The craft of a good apology at work", "Short, specific, and without excuses."],
    ["Freelance, year one", "What nobody tells you about the quiet months."],
    ["A teacher's last term", "Thirty two years in one classroom."],
    ["The shop my parents built", "Open every day for thirty years."],
    ["Burnout, slowly", "The small signs I ignored for too long."],
    ["Mentoring my replacement", "Handing over the work I spent ten years building."],
    ["Notes from a hotel front desk", "Every night has a story."],
  ],
  Learning: [
    ["Learning Japanese at sixty", "My teacher is nineteen. We are both patient."],
    ["Going back to school after kids", "A night class, a backpack and a lot of coffee."],
    ["How I finally learned to swim", "At thirty five, in the shallow end."],
    ["Teaching my son to read", "The day the letters turned into words."],
    ["The library card that changed my life", "Free books, every week, for ten years."],
    ["Failing my driving test three times", "And passing on the fourth."],
    ["A year of online courses", "What stuck, and what I forgot by Friday."],
    ["Learning chess from my grandmother", "She never let me win. Not once."],
    ["Notes on note taking", "Paper, apps and the system I kept."],
    ["The teacher who saw me", "One comment in the margin of an essay."],
    ["Learning guitar badly", "Two years, four songs, total joy."],
    ["Studying in a second language", "Every lecture was twice as long in my head."],
    ["Homeschool, one winter", "What we learned when the schools closed."],
    ["Spaced repetition and me", "Flashcards finally worked when I stopped cramming."],
    ["The night I understood fractions", "I was forty. My daughter explained them."],
    ["Learning to cook from videos", "Burnt pans and slow progress."],
    ["My first public talk", "Five minutes, very shaky hands."],
    ["A notebook of questions", "Asking more instead of knowing more."],
  ],
  Food: [
    ["My grandmother's dumplings", "The recipe is in her hands, not on paper."],
    ["A market breakfast in Hanoi", "Pho at dawn on a tiny plastic stool."],
    ["Learning to make sourdough", "Three dead starters and one that lived."],
    ["Cooking for my new neighbours", "A pot of soup and a whole new street."],
    ["The perfect tomato", "A summer spent growing just one variety."],
    ["Lunch boxes, one school year", "What I packed and what came back."],
    ["Spices from my mother's kitchen", "Every jar has a story."],
    ["The cafe that knew my order", "Ten years of the same coffee."],
    ["Eating alone in restaurants", "A small act that made me braver."],
    ["Pickling everything", "Jars on every shelf and a very sour kitchen."],
    ["A wedding cake for my sister", "Four tiers and one very nervous baker."],
    ["Street food of Mexico City", "Tacos, tamales and a lot of walking."],
    ["Fasting and feasting", "A month of Ramadan dinners with friends."],
    ["My worst dinner party", "Everything burned. Everyone stayed."],
    ["Foraging for wild garlic", "A spring walk that ended in pesto."],
    ["The bakery at the end of my street", "Open at 6, sold out by 9."],
    ["Learning to make pasta by hand", "Flour, eggs and a lot of practice."],
    ["Soup for a cold week", "Seven pots, seven recipes, one warm kitchen."],
  ],
};

const AUTHORS = ["Ava Laurent", "Ben Okoro", "Chiara Rossi", "Dev Mehta", "Eva Holm", "Finn Byrne", "Gia Tran", "Hamid Karimi", "Iris Vos", "Jonas Berg"];

/** 18 stories for one Room: its curated stories first, then extras (every other one with a photo). */
export function storiesFor(room: Room): Story[] {
  const own = STORIES.filter((s) => s.room === room);
  const extra: Story[] = EXTRA[room].map(([title, taste], i) => ({
    slug: `${roomSlug(room)}-${i + 1}`,
    title,
    taste,
    author: AUTHORS[i % AUTHORS.length],
    room,
    minutes: 4 + ((i * 3) % 9),
    image: i % 2 === 0 ? img(room, ((i / 2) % 3) + 1) : undefined,
  }));
  return [...own, ...extra].slice(0, 18);
}
