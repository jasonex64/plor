// Planted's words and clippings (docs/milestones/M36-planted-live-game.md), written by Claude. 36c moves them to the
// database with an admin page. Server only: a page is sent the three words a player is offered and the clippings in play.

// Three tiers, plain, odd and weird, paying PLANTED_VALUES. Nouns, verbs and adjectives alike at every tier, so a reader
// can't just tap the odd noun (the human, 2026-12-25), and each in its plain form: a player may add an ending.
export const BANK: readonly (readonly string[])[] = [
  [
    "morning", "window", "laugh", "yellow", "garden", "forget", "quiet", "letter", "borrow", "kitchen",
    "slowly", "ticket", "narrow", "bridge", "listen", "sudden", "pocket", "gentle", "answer", "candle",
    "follow", "simple", "corner", "wander", "bright", "button", "gather", "empty", "market", "whisper",
  ],
  [
    "umbrella", "wobble", "pigeon", "grumpy", "mustard", "whistle", "ladder", "soggy", "violin", "tiptoe",
    "lantern", "itchy", "pretzel", "juggle", "velvet", "hiccup", "crooked", "parrot", "sneeze", "pickle",
    "bubbly", "trumpet", "shuffle", "fuzzy", "hammock", "giggle", "cactus", "squeaky", "dangle", "pajamas",
  ],
  [
    "walrus", "yodel", "zeppelin", "glittery", "bagpipes", "moonwalk", "flamingo", "radioactive", "kazoo", "hypnotize",
    "igloo", "haunted", "trampoline", "levitate", "jellyfish", "volcanic", "unicycle", "catapult", "werewolf", "invisible",
    "submarine", "somersault", "tarantula", "gigantic", "accordion", "teleport", "narwhal", "enchanted", "bulldozer", "karate",
  ],
];

// A clipping: a short news story with a gap for each player of its group. {A} and {B} are always filled; {C} only by a
// group of three, and the story reads whole without it.
export type Passage = { head: string; body: string };
export const PASSAGES: readonly Passage[] = [
  {
    head: "Record pumpkin stuns harvest fair",
    body: "The annual harvest fair drew its biggest crowd in years on Saturday. Organizers counted more than two thousand visitors before lunch, and the parking lot was full by ten. {A} The main event, as always, was the giant vegetable contest. Judges spent an hour weighing the entries behind the bandstand while growers paced about and pretended not to care. {B} The winner, a retired bus driver named Colin Marsh, says his only secret is talking to the plants every evening. {C} He plans to turn the pumpkin into soup for the whole street.",
  },
  {
    head: "Library reopens after long winter flood",
    body: "The town library opened its doors again on Monday after four months of repairs. A burst pipe in January had left the ground floor under a foot of water. {A} Staff say most of the collection was saved by volunteers who turned up with wheelbarrows, crates and shopping carts. Around three hundred books could not be rescued and will be replaced over the summer. {B} Late fees have been forgiven until spring. {C} The head librarian has promised cake for anyone who brings a book back this week.",
  },
  {
    head: "Commuters cheer as night bus returns",
    body: "The number 9 night bus is running again after a two year break. The first one left the depot at midnight on Friday to a small round of applause. {A} The council says the route was brought back after hundreds of complaints from shift workers who faced a long walk home. Drivers were hired over the fall and two buses were repainted for the job. {B} Fares stay the same until the end of the year. {C} The service will run every half hour until five in the morning.",
  },
  {
    head: "Bakery burglar leaves empty handed",
    body: "Police are looking for a burglar who broke into Dunmore's Bakery on Tuesday night. The owner, Ruth Dunmore, found the mess when she came in to light the ovens at four. {A} Nothing was taken from the register, she said, and the safe had not been touched. Officers believe the intruder was disturbed, or simply lost their nerve. {B} The shop opened on time the next morning. {C} Regulars were offered a free bun for their trouble.",
  },
  {
    head: "Village wins fight over noisy rooster",
    body: "A three year fight over a rooster named Gerald ended in court on Friday. The case began when a couple who had moved from the city asked for him to be kept indoors until eight. {A} The judge ruled that crowing is part of country life and that Gerald may carry on as before. She added that anyone who buys a house beside a farm should expect to hear one. {B} Neighbors held a small party in the lane that evening. {C} Gerald could not be reached for comment, though he was heard at five the next morning.",
  },
  {
    head: "Lost ring turns up after forty years",
    body: "A wedding ring lost in 1986 has been returned to its owner. Margaret Hale, now 71, had long given up hope of seeing it again. {A} It was found last month by a ten year old with a metal detector, about a foot under the lawn. He noticed the initials inside the band and showed it to his grandmother. {B} The boy turned down a reward and asked for a ride on the family's lawn mower instead. {C} The couple say they will celebrate with fish and chips, the same meal they had on their wedding day.",
  },
  {
    head: "Mystery knitter covers town in scarves",
    body: "Residents woke on Sunday to find every statue in the square wearing a scarf. Lamp posts, railings and both park benches had been wrapped as well. {A} Nobody has claimed the work, and the square's only camera was pointing the wrong way. The wool alone is thought to have cost several hundred dollars. {B} A note pinned to the fountain said only that winter was coming. {C} The council says the scarves can stay until the first frost, after which they will be washed and given away.",
  },
  {
    head: "Ferry stranded by stubborn seal",
    body: "The morning ferry was held up for two hours on Thursday by a seal asleep on the ramp. About ninety passengers and thirty cars were waiting to board when it was spotted. {A} Crew tried several ways to move it without getting too close. A wildlife officer was called but was stuck on the other side of the water. {B} The seal left on its own shortly before noon. {C} Service returned to normal by lunchtime, and the company has apologized to anyone who missed a connection.",
  },
  {
    head: "School lunch vote ends in a tie",
    body: "Pupils at Marsh Lane Elementary voted this week on a new Friday lunch. The old menu, fish sticks and peas, had gone unchanged since 2009. {A} The count was held in the gym under strict rules, with a teacher from another school brought in to watch. Turnout was 98 percent, with only two pupils out sick. {B} Both sides have asked for a recount. {C} The principal will cast the deciding vote on Monday and has refused to say which way she is leaning.",
  },
  {
    head: "Power cut turns street into block party",
    body: "A blackout that lasted six hours on Wednesday ended with most of Alder Street eating dinner together outdoors. The lights went out a little after five, just as people were getting home. {A} With freezers thawing, neighbors carried out whatever would not keep and lit every grill on the block. Someone found a guitar, and someone else found a second one. {B} The power company blamed a squirrel and a very old transformer. {C} Residents have already asked whether the next blackout could be scheduled for a Saturday.",
  },
  {
    head: "Town clock runs backward for a week",
    body: "The clock on the old bank building ran backward for seven days before anyone reported it. A repair crew had been up the tower the Monday before to oil the gears. {A} Most people check the time on their phones, the mayor admitted, and assumed the clock was simply wrong in the usual way. It was a school group on a walking tour that finally noticed the hands going the other direction. {B} The crew has since put the gears back the right way around. {C} The mayor says the town did not, as far as anyone can tell, get any younger.",
  },
  {
    head: "Goat elected honorary mayor again",
    body: "For the third year in a row, the lakeside town of Pinehurst has chosen a goat as its honorary mayor. The vote raises money for the volunteer fire department at a dollar a ballot. {A} This year's race was the closest yet, with a pig and a very old cat also on the ticket. Supporters of the cat have complained that the goat ate several of their signs. {B} The winner was sworn in on the bandstand at noon. {C} Her first act in office was to eat the ribbon.",
  },
  {
    head: "Museum finds painting hung upside down",
    body: "A painting at the county art museum has been upside down since it was first hung in 1998. The mistake was caught last week by a visitor who had seen a photograph of the artist's studio. {A} Staff checked the back of the canvas and found the artist's own arrow, pointing the other way. Nearly a million people have walked past the painting without a word. {B} The museum has decided to leave it as it is until the end of the month. {C} A small sign beside it now reads: we know.",
  },
  {
    head: "Diner serves its millionth pancake",
    body: "Hal's Diner on Route 6 served its one millionth pancake on Sunday morning. The owners have kept count on a chalkboard behind the counter since opening day in 1974. {A} The lucky plate went to a truck driver who had only stopped for coffee. He was given a paper hat, a photograph on the wall and free breakfast for a year. {B} Regulars had been arriving early all week in the hope of being the one. {C} The count started again at one on Monday, and nobody at the counter looked up.",
  },
  {
    head: "Lighthouse keeper retires after 40 years",
    body: "The last keeper of the Gull Point lighthouse climbed its stairs for the final time on Friday. Walter Bray took the job at 22 and has lived beside the tower ever since. {A} The light has run on a timer for the past ten years, he said, but someone still has to clean the glass and chase off the birds. He counted the steps every day and says there are 127. {B} A small crowd gathered at the bottom to clap him down. {C} He plans to move inland, to a house with no stairs at all.",
  },
  {
    head: "Runaway tortoise found two blocks away",
    body: "A pet tortoise missing since April has been found two blocks from home. His owners had put up posters across the neighborhood and checked every garden on the street. {A} He was spotted on Tuesday by a mail carrier, heading steadily west along the sidewalk. A vet says he is in good health and appears to have eaten well on the way. {B} By the family's math he covered about twelve feet a day. {C} His pen now has a higher fence, and a bell.",
  },
  {
    head: "Snow day declared for three snowflakes",
    body: "Schools across the county closed on Thursday for a storm that never came. The forecast had called for a foot of snow by morning, and the buses were kept in the yard. {A} By nine the sun was out, and by ten the superintendent had posted an apology. Parents who had already called in to work were less forgiving. {B} Children, for their part, reported no complaints. {C} The district says the day will be made up in June, when it will almost certainly be sunny.",
  },
  {
    head: "Choir sings on after stage lights fail",
    body: "The community choir's spring concert went ahead in the dark on Saturday after the hall's lights failed in the second song. About two hundred people were in the audience when the stage went black. {A} The conductor asked the crowd to hold up their phones, and the choir carried on by their glow. Several singers admitted afterward that they had been reading the words all along. {B} The last song got a standing ovation, though it was hard to tell. {C} The hall has promised new wiring before the summer show.",
  },
  {
    head: "Cat rides delivery truck across state",
    body: "A cat that climbed into a delivery truck on Monday was found 300 miles away the same night. The driver heard something moving among the boxes when he stopped for gas. {A} A shelter read the cat's microchip and reached her owners within the hour. They had spent the day calling her name around the block. {B} The driver brought her back himself on his return trip. {C} She is said to have slept the whole way home, on the dashboard.",
  },
  {
    head: "Farmers market bans the word artisanal",
    body: "The Saturday farmers market has voted to ban the word artisanal from every sign and label. The rule passed 31 to 4 at a meeting held behind the cheese stall. {A} Stall holders said the word had stopped meaning anything at all. One admitted he had been using it to describe ice. {B} Signs will be checked each week by a retired English teacher with a red pen. {C} Handmade, small batch and rustic are under review.",
  },
  {
    head: "Lifeguards rescue runaway inflatable",
    body: "Lifeguards at Cove Beach spent most of Sunday afternoon chasing an inflatable swan the size of a car. It had slipped its rope in a strong wind with nobody on board. {A} Two swimmers and a paddle board gave up after half a mile. The swan was finally caught by a fishing boat coming back in for the day. {B} Its owner, aged six, watched the whole thing from the sand. {C} The swan was returned without a scratch and has not been allowed back in the water.",
  },
  {
    head: "Local man finishes thousand piece puzzle",
    body: "After eleven years, Dennis Okafor has finished the jigsaw puzzle on his dining room table. It was a birthday present from his sister, who has asked about it at every holiday since. {A} The picture is of a clear blue sky, he said, which did not help. For most of a decade the family has eaten dinner in the kitchen. {B} The last piece turned up inside a shoe. {C} He has ordered a frame, and his sister has already sent another puzzle.",
  },
  {
    head: "Marathon winner took a wrong turn",
    body: "The winner of Sunday's city marathon crossed the line twenty minutes ahead of the field, and from the wrong direction. Officials say she left the course near mile nine. {A} By her own account she followed a man in a yellow shirt who turned out to be jogging to work. She ran close to the full distance anyway, most of it through a shopping district. {B} The medal went to the second runner in. {C} She was given a map, a round of applause and a free entry for next year.",
  },
  {
    head: "Hotel elevator stuck with wedding band",
    body: "A five piece wedding band spent ninety minutes stuck in a hotel elevator on Saturday night. They were on their way up to the ballroom with all of their instruments. {A} Guests on three floors reported hearing music coming from the walls. The band took requests through the door until the fire department arrived. {B} The wedding went ahead with a playlist from the best man's phone. {C} The band played the last hour for free, and the elevator has a new sign.",
  },
];
