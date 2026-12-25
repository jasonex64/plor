// Planted's words and clippings (docs/milestones/M36-planted-live-game.md), written by Claude. 36c added 72 clippings and
// the lines for late players (docs/milestones/M36-36c-more-clippings.md). A new clipping goes at the end: a match keeps
// a clipping by its place in the list. Server only: a page is sent the three words a player is offered and the clippings
// in play.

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
  {
    head: "Missing tortoise found three streets away",
    body: "A tortoise that vanished from a back garden in June has been found alive and well. Its owner, Mrs. Okafor, had put up posters on every lamp post in the neighbourhood. {A} The animal turned up on Thursday outside a bakery, where staff first took it for a rock. A delivery driver noticed it had moved since the morning. {B} A vet says the tortoise is slightly heavier than when it left. {C} It now wears a small tag with a phone number painted on its shell.",
  },
  {
    head: "School bake sale breaks its own record",
    body: "Pupils at Hillside Primary raised more money in one afternoon than in the whole of last year. The bake sale filled the gym and spilled into the corridor. {A} Parents queued for forty minutes for a lemon cake made by the caretaker, which sold out before the doors had officially opened. The head teacher admits she bought two slices herself. {B} The money will pay for new instruments for the music room. {C} A second sale is already planned for the spring.",
  },
  {
    head: "Town clock strikes thirteen, again",
    body: "Residents of the old quarter were woken at midnight by a clock that could not stop. The tower bell rang thirteen times, paused, and then rang twice more. {A} The council says a worn gear is to blame and that a replacement has been ordered from a workshop two hundred miles away. Until it arrives the bell will be tied up at night. {B} Some neighbours say they will miss the noise. {C} The clock has kept poor time since it was installed in 1904.",
  },
  {
    head: "Ferry delayed by sunbathing seal",
    body: "The morning ferry left forty minutes late on Tuesday after a seal refused to leave the ramp. Crew members tried clapping, whistling and a bucket of water. {A} Passengers watched from the deck and took photographs while the animal rolled over and went back to sleep. It finally slid into the harbour when the tide reached it. {B} The ferry company has apologized for the delay. {C} Regular travellers say it is the third time this month.",
  },
  {
    head: "Cheese rolling contest ends in a tie",
    body: "For the first time in its history the village cheese race has two winners. Both runners reached the bottom of the hill at the same moment, according to all three judges. {A} The cheese itself arrived several seconds earlier and was caught by a man at the fence who had not entered. Organizers spent the evening checking the rule book. {B} The two winners have agreed to share the prize. {C} Next year the finish line will have a camera.",
  },
  {
    head: "Mayor loses bet, paints fence pink",
    body: "The mayor spent Sunday morning with a brush in her hand after losing a bet with the local football club. She had promised to paint the town hall fence in the team colours if they won the cup. {A} A small crowd gathered to watch and to point out the spots she had missed. The job took four hours and two tins of paint. {B} The club captain brought her tea at half time. {C} The fence will stay pink until the end of the season.",
  },
  {
    head: "New bus route confuses everyone",
    body: "The number nine bus began its new route on Monday and, by most accounts, nobody knew where it was going. The timetable at the main stop still showed the old one. {A} Drivers were handed their maps that morning, and at least two buses met nose to nose in a lane behind the market. Passengers got off and walked. {B} The bus company says the signs will be fixed this week. {C} One driver described the day as an adventure.",
  },
  {
    head: "Snowman survives until April",
    body: "A snowman built in a shaded yard behind the fire station has outlasted the winter. Firefighters made it during the big freeze in January and gave it a helmet. {A} While every other trace of snow melted weeks ago, the figure has only shrunk to about half its size. Children from the nursery visit it on Fridays. {B} A weather expert says the high walls keep the sun off. {C} The crew plan a small ceremony when it finally goes.",
  },
  {
    head: "Choir sings to empty hall by mistake",
    body: "The community choir gave its full spring concert on Saturday to an audience of one caretaker. The posters had been printed with the wrong date. {A} The singers only realized when they walked on stage, but the conductor decided to carry on anyway. The caretaker put down his mop and listened to all eleven songs. {B} He gave them a standing ovation at the end. {C} The concert will be repeated next week, on the date printed.",
  },
  {
    head: "Goat joins morning commute",
    body: "Commuters on the 7:40 train shared their carriage with a goat on Wednesday. It boarded at a country stop while the doors were open and nobody thought to stop it. {A} The animal stood by the luggage rack for two stations and ate part of a newspaper. A guard led it off with the help of an apple. {B} Its owner collected it before lunch. {C} The railway says the goat did not have a ticket but will not be fined.",
  },
  {
    head: "Lighthouse keeper retires after forty years",
    body: "The last keeper of the Point Hallow light climbed its stairs for the final time on Friday. He has counted every one of the hundred and twelve steps more often than he can say. {A} Ships no longer need him, since the lamp has been automatic for a decade, but he stayed on to paint, polish and show visitors around. Hundreds came to say goodbye. {B} He was given a brass telescope. {C} He plans to move somewhere flat.",
  },
  {
    head: "Giant puddle gets its own name",
    body: "A puddle that has blocked the corner of Mill Lane since autumn now has a name, a sign and a small fan club. Neighbours voted on the name at a street meeting. {A} The winning entry was Lake Inconvenience, which beat forty other suggestions. Someone has since added a toy boat and a plastic duck. {B} The council promises that the drain will be repaired by summer. {C} Several residents say they will be sorry to see it go.",
  },
  {
    head: "Scarecrow festival fools delivery driver",
    body: "This year's scarecrow festival was so convincing that a delivery driver asked one for directions. The village had put out more than ninety figures along the main road. {A} The driver says he waited almost a minute for an answer before he noticed the straw. He then delivered the parcel to the right house on his own. {B} The winning scarecrow was dressed as the vicar. {C} The real vicar says he is flattered.",
  },
  {
    head: "Bakery runs out of bread by eight",
    body: "A small bakery on Canal Street sold every loaf it had in under an hour on Saturday. The rush began after a visitor praised its sourdough on the radio. {A} By seven the queue had passed the bridge, and people at the back were told there was only cake left. Nobody went home. {B} The baker, who works alone, says she has not slept properly since. {C} She has hired her nephew to help at weekends.",
  },
  {
    head: "Museum finds painting behind a cupboard",
    body: "Staff clearing a storeroom at the county museum have found a painting that nobody knew was there. It had slipped behind a heavy cupboard, perhaps sixty years ago. {A} The picture shows the harbour on a windy day and is signed in one corner, though the name is hard to read. Experts will clean it before saying more. {B} The cupboard has been moved to another wall. {C} The museum hopes to hang the painting by autumn.",
  },
  {
    head: "Dog elected honorary station master",
    body: "A sheepdog named Biscuit has been given a cap and a title at Westmoor station. He has met the first train every morning for six years. {A} Passengers started a petition in the spring, and the railway agreed after more than a thousand people signed. The cap had to be made specially. {B} Biscuit's duties are to sit on the platform and be patted. {C} His owner, the ticket clerk, says the dog has not let it go to his head.",
  },
  {
    head: "Fog cancels kite festival, kites fly anyway",
    body: "The annual kite festival was officially cancelled on Sunday because nobody could see the sky. Thick fog rolled in from the sea an hour before the start. {A} Most families stayed, and by noon there were dozens of strings rising into the grey with nothing visible on the end. Judges gave up and handed every child a ribbon. {B} The fog cleared ten minutes after everyone had gone home. {C} Organizers are calling it the most peaceful festival yet.",
  },
  {
    head: "Pensioner knits scarf the length of the high street",
    body: "It took four years and more wool than she likes to think about, but Edna Farrow has finished her scarf. Laid out on Saturday, it reached from the post office to the church gate. {A} Shopkeepers came out to hold it off the ground while a surveyor measured it. The final figure was three hundred and ten metres. {B} The scarf will be cut up and given to shelters. {C} Mrs. Farrow says she is starting on a hat.",
  },
  {
    head: "Power cut turns restaurant into candlelit hit",
    body: "When the lights went out across the east side on Friday, one restaurant decided not to close. The owner sent a waiter to buy every candle in the corner shop. {A} The kitchen cooked on gas, the piano player carried on from memory, and diners stayed long after the power returned. Several asked to book the same thing again. {B} The owner now switches the lights off on purpose once a month. {C} The corner shop has ordered more candles.",
  },
  {
    head: "Swan blocks rowing club for third day",
    body: "Training at the rowing club has stopped while a swan builds its nest on the launch ramp. Members arrived on Monday to find it already surrounded by reeds. {A} Wildlife officers say the bird cannot be moved until its eggs have hatched, which may take six weeks. The rowers have been running along the bank instead. {B} The club captain says morale is surprisingly good. {C} A sign asks visitors not to feed the swan chips.",
  },
  {
    head: "Teacher wins trip, takes whole class",
    body: "A geography teacher who won a holiday in a magazine draw has swapped it for a day out for thirty children. She says a week alone on a beach did not sound like much fun. {A} The travel company agreed to trade the prize for coach tickets to the coast and lunch for everyone. Parents were told the night before. {B} The class spent the day looking for crabs. {C} Nobody was left behind, though one shoe was.",
  },
  {
    head: "Village wakes to find road painted with daisies",
    body: "Somebody painted more than two hundred daisies along the main road of Little Arden during the night. They run down the centre line from the pub to the pond. {A} Nobody has owned up, and the parish council is divided on whether to scrub them off. A vote on Tuesday ended in a draw. {B} Drivers have slowed down to look, which the police say is no bad thing. {C} The paint appears to be the washable kind.",
  },
  {
    head: "Marathon runner stops to finish crossword",
    body: "A runner in Sunday's city marathon surprised spectators by sitting down on a bench at the halfway point. He took a folded newspaper from his belt and a pencil from behind his ear. {A} He told a steward that he had been stuck on one clue since breakfast and could not think while moving. He solved it in nine minutes and set off again. {B} He finished the race in the middle of the field. {C} The answer, he said, was obvious in the end.",
  },
  {
    head: "Ice cream van breaks down outside dentist",
    body: "An ice cream van spent Thursday afternoon parked outside a dental surgery after its engine failed. The driver decided to keep serving while he waited for a tow. {A} Patients leaving their appointments formed a queue, and the dentist herself came out for a cone between check-ups. The van sold out by four. {B} The tow truck arrived an hour later. {C} The dentist says she saw nothing wrong with it, in moderation.",
  },
  {
    head: "Farmer builds maze, gets lost in it",
    body: "A farmer who cut a maze into his corn field for the summer had to be rescued from it on opening day. He had gone in early to check the paths. {A} Visitors heard him calling from somewhere near the middle and sent in two teenagers with a flag on a pole. They found him in twenty minutes. {B} He says the maze is clearly good value. {C} A map is now handed out at the gate, to staff as well.",
  },
  {
    head: "Street piano tuned by mystery visitor",
    body: "The battered piano outside the railway arches has been out of tune for as long as anyone remembers. On Wednesday morning it was suddenly perfect. {A} A cleaner says she saw someone with a small bag of tools working under the lid before dawn but did not think to ask. Players have been queuing to try it. {B} A thank-you note has been taped to the lid. {C} The traders at the arches hope the visitor will come back for the pedals.",
  },
  {
    head: "Hot air balloon lands in supermarket car park",
    body: "Shoppers put down their bags on Saturday to watch a hot air balloon settle between two rows of trolleys. The pilot had run short of wind over the ring road. {A} Staff in yellow vests cleared a space and held the basket steady while the three passengers climbed out. Nobody was hurt, and no car was scratched. {B} The pilot bought everyone a coffee. {C} The supermarket has asked for a photograph for its newsletter.",
  },
  {
    head: "Postman delivers letter forty years late",
    body: "A letter posted in 1986 reached its address this week after turning up inside an old sorting machine. Engineers found it while taking the machine apart. {A} The postman who carried it the last half mile says he rang the bell with some nerves. The woman who answered was the daughter of the person it was meant for. {B} It turned out to be a birthday card. {C} She has put it on the mantelpiece with this year's.",
  },
  {
    head: "Rain stops play, players start chess",
    body: "A cricket match between two village sides was abandoned on Sunday, but nobody went home. With the pitch under water, both teams moved into the pavilion. {A} Somebody found a chess set in a cupboard, and a knockout contest began with the scorer keeping the board. The final lasted longer than the cricket would have. {B} The home side won, three games to two. {C} Both captains want to make it a yearly event, whatever the weather.",
  },
  {
    head: "Bees move into library book drop",
    body: "The returns box outside the branch library has been closed after a swarm of bees settled inside it. A reader noticed a humming when she posted a novel. {A} A beekeeper was called and says the colony is healthy, calm and unlikely to leave by itself. She will move it to a hive on the roof at the weekend. {B} Until then, books go back over the counter. {C} The library plans to sell the honey to pay for new shelves.",
  },
  {
    head: "Twins swap places at school for a week",
    body: "Two brothers at Northgate School managed to attend each other's lessons for five days before anyone noticed. They are identical, apart from a small scar on one elbow. {A} The swap came to light when one of them scored full marks in a subject the other is known to dislike. Their form teacher says she is more impressed than angry. {B} Both have been asked to write an essay about honesty. {C} They are expected to write their own.",
  },
  {
    head: "Old phone box becomes tiny art gallery",
    body: "A red phone box that has not taken a call in years reopened on Friday as what may be the smallest gallery in the country. It holds six pictures and one visitor. {A} Local painters will take turns to fill it, changing the show each month, and the door is never locked. A guest book hangs where the phone used to be. {B} More than two hundred people visited in the first weekend. {C} The queue was longer than the gallery.",
  },
  {
    head: "Fisherman catches his own lost boot",
    body: "A man fishing off the town pier reeled in a boot on Tuesday and recognized it at once. He had lost it over the side of a boat two summers ago. {A} His name was still written inside in marker pen, and a small crab had made a home in the toe. He let the crab go. {B} The other boot has been waiting in his shed ever since. {C} He intends to wear the pair on Saturday, once it has dried.",
  },
  {
    head: "Garden gnome returns with holiday photos",
    body: "A gnome that disappeared from a front garden in March was back on its step this week, along with an envelope. Inside were eleven photographs. {A} They show the gnome beside a lake, on a mountain path, at a café table and in front of what appears to be a castle. There was no note. {B} Its owner says he is not upset, only curious. {C} He has left out a second gnome in case it also wants to travel.",
  },
  {
    head: "Cinema shows wrong film, audience stays",
    body: "Viewers who had booked for a space adventure on Friday night were shown a black and white romance instead. The reels had been mixed up in the projection room. {A} The manager stopped the film after ten minutes to apologize and offer refunds, but the audience voted to keep watching. Only two people left. {B} Several were in tears by the end. {C} The space film will be shown next week, to anyone who still wants it.",
  },
  {
    head: "Allotment society argues over giant marrow",
    body: "Tempers have risen at the Riverside allotments over a marrow that is too big to weigh. It broke the society's scales on Sunday. {A} Its grower wants it entered in the autumn show, while rivals say that without a weight it cannot be judged. A committee meeting ran until eleven at night. {B} A set of farm scales has been borrowed to settle the matter. {C} The marrow is being guarded in shifts until then.",
  },
  {
    head: "Window cleaner spots lost wedding ring",
    body: "A window cleaner working on the third floor of an office block noticed something shining in the gutter. It was a gold ring, wedged under a leaf. {A} He took it to the front desk, where a notice had been pinned up for nearly a year by a woman in accounts. She came down the stairs two at a time. {B} She says it must have come off when she fed the pigeons. {C} He was given a cake and the afternoon off.",
  },
  {
    head: "Pub quiz ends after question about itself",
    body: "The weekly quiz at the Anchor was called off early on Thursday when the final question could not be marked. It asked how many questions the quiz had contained. {A} Teams gave answers between thirty-nine and forty-one, depending on whether the question counted itself and a spoiled one in round two. The quizmaster admitted he did not know. {B} The prize was shared between all six tables. {C} He has promised to count more carefully in future.",
  },
  {
    head: "Sheep halt cycle race for an hour",
    body: "The leading riders in Saturday's hill race came around a bend to find the road full of sheep. A gate had been left open at the top of the pass. {A} The cyclists waited, some of them sitting on the wall, while a farmer and two dogs worked the flock back up the slope. The clock was stopped. {B} The race restarted to cheers from both riders and sheep. {C} The winner said the rest did him good.",
  },
  {
    head: "Statue gets a hat every winter, nobody knows who",
    body: "For the ninth year running the bronze statue in Fountain Square woke up on the first of December wearing a knitted hat. This one is green, with a bobble. {A} The council has never found out who climbs up to fit it, and has stopped trying. A camera put up two years ago recorded only a ladder. {B} The hat will stay on until the first day of spring. {C} Last year's is kept in a glass case at the town hall.",
  },
  {
    head: "Cafe offers free tea for bad jokes",
    body: "A cafe near the station has begun giving a free cup of tea to anyone who can make the owner groan. Laughing does not count. {A} She says the idea came from her father, who told the same three jokes for forty years. More than sixty cups were handed out in the first week. {B} The best so far involved a penguin and a ladder. {C} Staff have asked for ear plugs, though not seriously.",
  },
  {
    head: "Boy finds fossil on school trip",
    body: "A nine-year-old on a class visit to the coast has found a fossil that experts call unusually complete. He spotted it while looking for somewhere to eat his sandwich. {A} The rock, about the size of a dinner plate, holds the curled shell of a sea creature that lived long before the dinosaurs. It took two teachers to carry it. {B} The museum will display it with his name beside it. {C} He says he never did finish the sandwich.",
  },
  {
    head: "Traffic lights stuck on green all night",
    body: "Drivers passing through the Bell Lane junction on Monday night met nothing but green lights. A fault had frozen all four signals at once. {A} Remarkably, there were no accidents, as motorists slowed down and waved each other across in turn. An engineer fixed the fault at dawn. {B} Police say they have rarely seen such good manners. {C} A few residents have asked whether the lights could be left that way.",
  },
  {
    head: "Wedding delayed by runaway cake",
    body: "A wedding at the old mill started forty minutes late after the cake set off without the baker. The van's handbrake had not been pulled on. {A} It rolled gently down the drive, through an open gate and into a hedge, where it stopped with the cake unharmed. Guests helped to push it back. {B} The bride says it was the best part of the day. {C} The baker has since had the handbrake looked at.",
  },
  {
    head: "Hedge trimmed into shape of neighbour's cat",
    body: "A retired gardener has spent three summers clipping his front hedge into a likeness of the cat next door. It sits, tail curled, about two metres tall. {A} The real cat, a grey tom called Mister, often sleeps on the wall beside it and is not thought to have noticed. Passers-by stop to compare the two. {B} The neighbour says she is touched. {C} The gardener is now eyeing the hedge on the other side.",
  },
  {
    head: "Radio host talks for ten minutes with mic off",
    body: "Listeners to the breakfast show heard only silence on Wednesday while its host chatted on, unaware. He had leaned on the wrong switch. {A} In the studio he read the weather, interviewed a guest about bicycles and laughed at his own joke before a producer ran in waving. The station played a song while he recovered. {B} He repeated the interview after the news. {C} The guest was just as polite the second time.",
  },
  {
    head: "Hikers follow wrong signpost for six miles",
    body: "A walking group from the city spent Sunday afternoon heading firmly in the wrong direction. A signpost at a fork had been turned around, probably by the wind. {A} They realized only when the path ended at a farm gate and a puzzled woman asked whether they were lost. She drove them back in two trips. {B} The post has been set in concrete. {C} The group says the views were lovely all the same.",
  },
  {
    head: "Launderette sock mystery solved at last",
    body: "For months customers at the Bubble launderette had complained about vanishing socks. On Friday a repair man found out why. {A} Behind the drum of machine four he discovered a gap just wide enough for one sock at a time, and a pile of more than eighty. They have been laid out on a table by the door. {B} Owners may claim theirs with a matching sock. {C} So far eleven pairs have been reunited.",
  },
  {
    head: "Apple tree drops fruit on same car every year",
    body: "Each September a man on Orchard Close parks under the same apple tree, and each September he regrets it. This week the first apple of the season landed on his bonnet. {A} He says he forgets every summer, when the shade is welcome, and remembers only when he hears the thump. The dent from last year has not been repaired. {B} His neighbours have started a sweepstake on the date. {C} He has been offered a pie as an apology.",
  },
  {
    head: "Night market sells out of umbrellas in sunshine",
    body: "Stallholders at the Friday night market were puzzled when every umbrella on sale was gone by seven, on the driest evening of the month. {A} It emerged that a theatre group nearby needed sixty of them for a dance and had sent its whole cast to buy one each. The dancers performed in the square at nine. {B} It did not rain. {C} One stallholder says he will stock more, just in case there is an encore.",
  },
  {
    head: "Zoo penguin refuses to leave gift shop",
    body: "Keepers at the city zoo had an unusual visitor to deal with on Monday when a penguin walked into the gift shop and stayed. It had slipped out during feeding. {A} The bird stood for some time in front of a shelf of toy penguins and could not be tempted away with fish. Shoppers were asked to step around it. {B} It left by itself at closing time. {C} The shop has put one toy aside, in case it comes back.",
  },
  {
    head: "Grandmother wins skateboard contest",
    body: "The under-eighteens were beaten at their own game on Saturday when a woman of seventy-one took first prize at the skate park. She had entered for a dare. {A} Judges gave her top marks for a smooth run with no falls, while most of the favourites tried harder tricks and landed on the concrete. The crowd chanted her name. {B} She learned to skate at sixty. {C} Her grandson, who came fourth, says he is proud and slightly annoyed.",
  },
  {
    head: "Orchestra plays on as cat crosses stage",
    body: "A concert at the Guildhall carried on without a pause on Thursday while a tabby cat strolled between the violins. It came in through a door left open for the heat. {A} The conductor did not turn around, and the cat sat for a while beside the harp before leaving the way it came. The audience applauded both. {B} Nobody knows who the cat belongs to. {C} The orchestra has added it to the programme as a guest.",
  },
  {
    head: "Toy boat crosses lake after two years",
    body: "A wooden boat launched by a girl of six has reached the far shore of Grey Water, two years and a month after she let it go. It carried her address inside. {A} A man walking his dog found it among the reeds, a little faded but upright, and posted it back with a letter. She is now eight and had nearly forgotten it. {B} The boat has been given a fresh coat of paint. {C} She plans to send it back the other way.",
  },
  {
    head: "Chef forgets salt, wins award",
    body: "A cook at a seaside hotel has won a regional prize for a soup she says she got wrong. She was halfway through service when she noticed the salt was still on the shelf. {A} The judges, eating in secret that night, praised the dish for its delicate flavour and asked for the recipe. She gave it to them as written. {B} The soup is now on the menu every day. {C} She adds the salt for regular guests.",
  },
  {
    head: "Bridge closed while ducklings cross",
    body: "Traffic on the stone bridge at Lower Marsh stopped for a quarter of an hour on Tuesday so that a duck and nine ducklings could walk across. A lorry driver saw them first. {A} He climbed down and stood in the road with his arms out while the family took its time. Nobody sounded a horn. {B} The birds went down the bank on the far side and into the river. {C} The driver says he was late, and did not mind.",
  },
  {
    head: "Tailor finds note in jacket from 1950s",
    body: "A tailor altering a second-hand jacket felt something stiff inside the lining. It was a folded note, written in pencil. {A} It read, in neat handwriting, that whoever found it should treat the jacket kindly, as it had been to three weddings and one very good dance. It was signed only with initials. {B} The customer has decided not to alter the jacket after all. {C} The note has been sewn back where it was.",
  },
  {
    head: "Town votes to keep wonky Christmas tree",
    body: "The fir tree in Market Square leans so far to the left that visitors assume it is falling. Residents have now voted, by a wide margin, to leave it alone. {A} The council had offered to replace it with a straight one from the same forest. More than eight hundred people signed a letter against the idea. {B} A local baker sells biscuits in its shape. {C} The tree will be lit on the first of December, at its usual angle.",
  },
  {
    head: "Parrot repeats password at open day",
    body: "A bank's open day took an awkward turn when a parrot belonging to a member of staff began to speak. It had spent the morning on a perch behind the counter. {A} In front of some thirty visitors the bird clearly recited what turned out to be the password for the office kettle club. Staff laughed, then changed it. {B} The bank stresses that no accounts were ever at risk. {C} The parrot has been moved to the staff room.",
  },
  {
    head: "Coach breaks down, choir sings on roadside",
    body: "Drivers on the coast road slowed down on Sunday to listen to forty voices coming from the verge. A coach carrying a choir home had stopped with a flat tyre. {A} Rather than sit and wait, the singers lined up on the grass and went through their whole programme again. Several cars pulled over and stayed. {B} The mechanic who came says he took his time. {C} A hat was passed around and filled twice.",
  },
  {
    head: "Sandcastle contest won by a hole",
    body: "The prize at this year's beach contest went to an entry that had no castle at all. Two sisters spent three hours digging straight down. {A} By the time the judges arrived the hole was deeper than either of them was tall, with steps cut into one side. The rules ask only for the most impressive work in sand. {B} The runners-up had built a dragon. {C} The hole was filled in before the tide, for safety.",
  },
  {
    head: "Stray shopping trolley travels eight miles",
    body: "A supermarket trolley has been returned to its store after turning up in a village eight miles away. Nobody is sure how it got there. {A} It was found standing neatly outside the church with a single coin still in the lock. A farmer brought it back on a trailer. {B} Staff have given it a name tag and its own space. {C} The coin has been put in the charity box.",
  },
  {
    head: "Astronomy club mistakes street lamp for comet",
    body: "Members of the Eastfield astronomy club spent an excited hour on Friday tracking a bright new object low in the sky. It did not appear on any chart. {A} They took measurements and telephoned an observatory before a latecomer pointed out that a street lamp had been fitted on the hill that week. The observatory was understanding. {B} The club has named the lamp anyway. {C} Their next meeting will be held somewhere darker.",
  },
  {
    head: "Milk float race draws thousands",
    body: "The slowest race in the county was also its most popular event this weekend. Eleven electric milk floats set off from the dairy at walking pace. {A} Crowds lined the two-mile course and had plenty of time to cheer each driver by name. The winner crossed the line after twenty-six minutes, without spilling a bottle. {B} There were no overtakes after the first bend. {C} Bets were paid out in cream.",
  },
  {
    head: "Lost balloon returns with a reply",
    body: "A boy who tied a message to a balloon at his birthday party has had an answer from the other side of the sea. The balloon came down in a field of cabbages. {A} The farmer who found it wrote back in careful English, enclosing a postcard of her village and a pressed flower. The letter took a week to arrive. {B} The two families now plan to meet. {C} The boy has asked for another balloon next year.",
  },
  {
    head: "Hotel guest sleeps through fire drill, twice",
    body: "A guest at the Grand Hotel has become something of a legend among its staff. He slept through the fire alarm on Monday and again on Thursday. {A} Both were drills, and on both occasions the whole building stood outside in dressing gowns while a porter knocked on his door. He came down to breakfast refreshed. {B} The hotel has offered him a room nearer the bell. {C} He says he has always been a good sleeper.",
  },
  {
    head: "Gardener grows carrot shaped like a hand",
    body: "A carrot pulled up on an allotment this week has five clear fingers and what looks very much like a thumb. Its grower nearly dropped it. {A} He has shown it at the pub, at the school and at the doctor's surgery, where it was agreed to be in good health. Offers to buy it have been refused. {B} It is being kept in damp sand. {C} His wife says it waves at her from the shelf.",
  },
  {
    head: "Bookshop cat chooses book of the week",
    body: "Every Monday the cat at Harbour Books is let loose on a table of new titles. Whichever one she sits on becomes the shop's book of the week. {A} The owner says sales of the chosen book usually double, and that the cat has shown a taste for cookery and long novels. She has never once picked a book about dogs. {B} Publishers have begun sending her treats. {C} The owner insists she cannot be bribed.",
  },
  {
    head: "Train announcer wins fans with poetry",
    body: "Passengers at Eastbridge have stopped complaining about delays since a new announcer started work. He delivers them in rhyme. {A} A late train to the coast was explained on Tuesday in eight lines that ended with an apology and the word toast. Commuters on the platform clapped. {B} Recordings have been shared thousands of times. {C} The railway says he may continue, as long as the times are correct.",
  },
  {
    head: "Charity swim cut short by friendly dolphin",
    body: "Thirty swimmers raising money in the bay had to stop on Sunday when a dolphin joined them. It swam alongside for a while and then began to nudge people. {A} Lifeguards called everyone in as a precaution, though the animal seemed only to want to play. It followed the last swimmer almost to the sand. {B} More money was raised than in any previous year. {C} The dolphin has been seen in the bay each morning since.",
  },
  {
    head: "Factory whistle replaced by recording of rooster",
    body: "Workers at the biscuit factory now start their day to the sound of a rooster. The old steam whistle finally gave out last month. {A} The manager says a new whistle would cost more than the factory could spare, while the recording was free. It was made on his brother's farm. {B} Neighbours say they prefer it. {C} The real rooster is said to answer when the wind is right.",
  },
  {
    head: "Village hall clock runs backwards for a month",
    body: "Visitors to the hall in Upper Denton may think they have arrived early. The clock above the stage has been running backwards since it was repaired in May. {A} The man who mended it says he fitted one small wheel the wrong way around and has been too embarrassed to return. Villagers have learned to read it in a mirror. {B} The committee has voted to keep it for now. {C} Meetings still start late, whichever way the hands turn.",
  },
];

// The sentence the server writes for a player with none when the time runs out (docs/milestones/M36-36b-match.md, "How
// it runs", 4): one of these, with the player's words where {w} stands, so it holds them whatever kind of word they
// are. It pays its writer nothing, so it needn't hide them. A clean player has no word, and gets a line without one.
export const FILLS: readonly string[] = [
  "Nobody said {w} out loud, not even once.",
  "For some reason somebody had chalked {w} on the pavement.",
  "A sign nearby just said {w} in fresh paint.",
  "Someone at the back kept shouting {w} until they were asked to stop.",
  "Witnesses could only remember somebody saying {w}.",
  "The reporter wrote {w} in the margin and moved on.",
  "A small child pointed and said {w} very loudly.",
  "Nobody could explain the note that said only {w}.",
];
export const CLEAN_FILLS: readonly string[] = [
  "Nobody mentioned anything else at all.",
  "The rest of the day passed without any fuss.",
  "Nothing more was said about the matter.",
  "Reporters at the scene had little to add.",
];
// n: any whole number, from the match's seed; the same n gives the same line.
export function fill(codes: string[], n: number): string {
  if (codes.length === 0) return CLEAN_FILLS[n % CLEAN_FILLS.length];
  return FILLS[n % FILLS.length].replace("{w}", codes.join(" and "));
}
