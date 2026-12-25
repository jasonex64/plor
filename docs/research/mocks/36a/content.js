// Planted (working name), M36: the mock's clippings, the scripted players' sentences and the word bank.
// Round 1 and 2 sentences hold one word, round 3 sentences two. v is what each word pays.
// Planted words are nouns, verbs and adjectives alike, so a reader can't just tap the odd noun. The bank holds plain forms: a player may add an ending.
globalThis.PlantedContent = {
  bank: [
    ["morning", "window", "laugh", "yellow", "garden", "forget", "quiet", "letter", "borrow", "kitchen", "slowly", "ticket"],
    ["umbrella", "wobble", "pigeon", "grumpy", "mustard", "whistle", "ladder", "soggy", "violin", "tiptoe", "lantern", "itchy"],
    ["walrus", "yodel", "zeppelin", "glittery", "bagpipes", "moonwalk", "flamingo", "radioactive", "kazoo", "hypnotise", "igloo", "haunted"]
  ],
  passages: {
    1: [
      { head: "Record pumpkin stuns harvest fair", body: "The annual harvest fair drew its biggest crowd in years on Saturday. Organisers counted more than two thousand visitors before lunch, and the car park was full by ten. {A} The main event, as always, was the giant vegetable contest. Judges spent an hour weighing the entries behind the bandstand while growers paced about and pretended not to care. {B} The winner, a retired bus driver named Colin Marsh, says his only secret is talking to the plants every evening. He plans to turn the pumpkin into soup for the whole street.",
        gaps: [
          { plants: [
            { t: "Families queued from early morning for cider, pie and a turn on the creaking carousel.", w: ["creaking"], v: [2] },
            { t: "A lone trombone played by the gate while children chased a runaway goat between the stalls.", w: ["trombone"], v: [3] }] },
          { plants: [
            { t: "The scales groaned under one pumpkin so wide it had arrived on a borrowed trailer.", w: ["borrowed"], v: [1] },
            { t: "One gourd shaped like a pelican took the ribbon for strangest vegetable in the tent.", w: ["pelican"], v: [3] }] }
        ] },
      { head: "Library reopens after long winter flood", body: "The town library opened its doors again on Monday after four months of repairs. A burst pipe in January had left the ground floor under a foot of water. {A} Staff say most of the collection was saved by volunteers who turned up with wheelbarrows, crates and shopping trolleys. Around three hundred books could not be rescued and will be replaced over the summer. {B} Late fees have been forgiven until spring, and the head librarian has promised cake for anyone who brings a book back this week.",
        gaps: [
          { plants: [
            { t: "Readers found new carpet, brighter lamps and a reading corner beside the big window.", w: ["brighter"], v: [1] },
            { t: "The first visitor returned an atlas, a cookbook and a slightly damp guide to keeping a ferret.", w: ["ferret"], v: [3] }] },
          { plants: [
            { t: "One man paddled the entire poetry shelf home in a canoe and dried each page by the stove.", w: ["paddled"], v: [3] },
            { t: "The oldest books spent the winter stacked in a dusty attic above the bakery.", w: ["dusty"], v: [2] }] }
        ] },
      { head: "Commuters cheer as night bus returns", body: "The number 9 night bus is running again after a two year break. The first one left the depot at midnight on Friday to a small round of applause. {A} The council says the route was brought back after hundreds of complaints from shift workers who faced a long walk home. Drivers were hired over the autumn and two buses were repainted for the job. {B} Fares stay the same until the end of the year, and the service will run every half hour until five in the morning.",
        gaps: [
          { plants: [
            { t: "Its first passengers were two nurses, a sleepy baker and a student clutching a cold coffee.", w: ["sleepy"], v: [1] },
            { t: "The driver wore a paper crown and handed every rider a slice of lemon cake at the depot.", w: ["crown"], v: [2] }] },
          { plants: [
            { t: "One petition was signed by an entire choir and delivered to the mayor inside a giant shoebox.", w: ["delivered"], v: [2] },
            { t: "A protest last month ended when a man dressed as a lobster chained himself to the old stop.", w: ["lobster"], v: [3] }] }
        ] }
    ],
    2: [
      { head: "Bakery burglar leaves empty handed", body: "Police are looking for a burglar who broke into Dunmore's Bakery on Tuesday night. The owner, Ruth Dunmore, found the mess when she came in to light the ovens at four. {A} Nothing was taken from the till, she said, and the safe had not been touched. Officers believe the intruder was disturbed, or simply lost their nerve. {B} The shop opened on time the next morning, and regulars were offered a free bun for their trouble.",
        gaps: [
          { plants: [
            { t: "The back door was forced some time after the last tray of bread came out of the oven.", w: ["forced"], v: [1] },
            { t: "Officers found floury footprints leading from a broken skylight to the pastry counter.", w: ["floury"], v: [2] },
            { t: "A neighbour heard a crash and saw a figure in a snorkel run off down the alley.", w: ["snorkel"], v: [3] }],
            clean: "The alarm was set off by a startled raccoon, which officers escorted out with a broom." },
          { plants: [
            { t: "The only thing missing was a jar of jam that had been cooling by the sink.", w: ["cooling"], v: [1] },
            { t: "The thief did stop to finish a crossword and left the pencil neatly on the counter.", w: ["crossword"], v: [2] },
            { t: "A half eaten eclair and a single glove were found beside an overturned unicycle.", w: ["overturned"], v: [3] }],
            clean: "The intruder left a polite note, a muddy bootprint and one bite out of a wedding cake." }
        ] },
      { head: "Village wins fight over noisy rooster", body: "A three year row over a rooster named Gerald ended in court on Friday. The case began when a couple who had moved from the city asked for him to be kept indoors until eight. {A} The judge ruled that crowing is part of country life and that Gerald may carry on as before. She added that anyone who buys a house beside a farm should expect to hear one. {B} Gerald could not be reached for comment, though he was heard at five the next morning.",
        gaps: [
          { plants: [
            { t: "Neighbours had complained that he started before sunrise every day of the summer.", w: ["complained"], v: [1] },
            { t: "One couple said they had tried earplugs, thick curtains and finally a mattress against the wall.", w: ["mattress"], v: [2] },
            { t: "Lawyers played a recording of him beside one of a tuba so the court could compare.", w: ["tuba"], v: [3] }],
            clean: "His owner arrived on a tractor and wore a feathered hat for the whole hearing." },
          { plants: [
            { t: "Supporters cheered outside and passed around a basket of boiled eggs.", w: ["boiled"], v: [1] },
            { t: "The losing side must now pay for a new fence and a year of chicken feed.", w: ["fence"], v: [2] },
            { t: "A local brewer toasted the verdict with a beer that has a tiny parachute on the label.", w: ["toasted"], v: [3] }],
            clean: "The village plans a parade with a brass band and a rooster shaped balloon." }
        ] },
      { head: "Lost ring turns up after forty years", body: "A wedding ring lost in 1986 has been returned to its owner. Margaret Hale, now 71, had long given up hope of seeing it again. {A} It was found last month by a ten year old with a metal detector, about a foot under the lawn. He noticed the initials inside the band and showed it to his grandmother. {B} The couple say they will celebrate with fish and chips, the same meal they had on their wedding day.",
        gaps: [
          { plants: [
            { t: "She dropped it while digging potatoes in the garden behind her first house.", w: ["digging"], v: [1] },
            { t: "It slipped off during a picnic and rolled under a blanket, a hedge and then out of sight.", w: ["hedge"], v: [2] },
            { t: "She always blamed a magpie, though her husband quietly suspected the family hamster.", w: ["suspected"], v: [3] }],
            clean: "For years she wore a brass curtain ring instead and told nobody but the vicar." },
          { plants: [
            { t: "He had already dug up nine bottle caps, a spoon and half a rusty key that week.", w: ["rusty"], v: [1] },
            { t: "The boy traced the owner through an engraving and an old photograph at the post office.", w: ["traced"], v: [2] },
            { t: "His reward was a handshake, ten pounds and a ride in a neighbour's sidecar.", w: ["sidecar"], v: [3] }],
            clean: "The detector was a birthday present that his mother had called a waste of batteries." }
        ] }
    ],
    3: [
      { head: "Mystery knitter covers town in scarves", body: "Residents woke on Sunday to find every statue in the square wearing a scarf. Lamp posts, railings and both park benches had been wrapped as well. {A} Nobody has claimed the work, and the square's only camera was pointing the wrong way. The wool alone is thought to have cost several hundred pounds. {B} The council says the scarves can stay until the first frost, after which they will be washed and given away.",
        gaps: [
          { plants: [
            { t: "Even the bronze admiral had a striped one, with a matching hat pulled over his telescope and a mitten on his sword.", w: ["striped", "mitten"], v: [1, 2] },
            { t: "The fountain's stone dolphin wore purple wool, and someone had knotted a small bell to the tail of the war horse.", w: ["dolphin", "knotted"], v: [3, 2] }],
            clean: "The postbox got a tiny cardigan with brass buttons and a pocket holding one boiled sweet." },
          { plants: [
            { t: "A shopkeeper says she saw a hooded figure wheeling a barrow of yarn and a ladder at around four in the morning.", w: ["hooded", "ladder"], v: [2, 2] },
            { t: "The only clues are a dropped needle, a thermos of cold soup and a crumpled receipt from a bowling alley two towns away.", w: ["crumpled", "bowling"], v: [2, 3] }],
            clean: "Suspicion has fallen on the church choir, the chess club and one very quiet dentist." }
        ] },
      { head: "Ferry stranded by stubborn seal", body: "The morning ferry was held up for two hours on Thursday by a seal asleep on the ramp. About ninety passengers and thirty cars were waiting to board when it was spotted. {A} Crew tried several ways to move it without getting too close. A wildlife officer was called but was stuck on the other side of the water. {B} Service returned to normal by lunchtime, and the company has apologised to anyone who missed a connection.",
        gaps: [
          { plants: [
            { t: "Passengers passed the time with card games, a guitar and a queue for the one working kettle.", w: ["guitar", "working"], v: [2, 1] },
            { t: "A wedding party on board danced on deck while the groom, still in his kilt, tossed crisps to the gulls.", w: ["kilt", "tossed"], v: [3, 2] }],
            clean: "One commuter finished an entire jigsaw on the car deck and was applauded by strangers." },
          { plants: [
            { t: "They rang the bell, waved a mop and at last tempted it away with a bucket of sardines.", w: ["waved", "sardines"], v: [1, 3] },
            { t: "A deckhand played it a harmonica while the captain offered half of his sandwich from a safe distance.", w: ["harmonica", "safe"], v: [3, 1] }],
            clean: "Nothing worked until a child on the quay began to sing, and the seal slid off looking offended." }
        ] },
      { head: "School lunch vote ends in a tie", body: "Pupils at Marsh Lane Primary voted this week on a new Friday lunch. The old menu, fish fingers and peas, had gone unchanged since 2009. {A} The count was held in the gym under strict rules, with a teacher from another school brought in to watch. Turnout was 98 per cent, with only two pupils off sick. {B} The head teacher will cast the deciding vote on Monday and has refused to say which way she is leaning.",
        gaps: [
          { plants: [
            { t: "The choice was pizza or curry, and both sides campaigned with posters, badges and one borrowed megaphone.", w: ["campaigned", "megaphone"], v: [2, 3] },
            { t: "Year four ran a stall with free samples, a painted banner and a mascot dressed as a carrot.", w: ["painted", "carrot"], v: [1, 2] }],
            clean: "One class wrote a campaign song that has been stuck in the caretaker's head ever since." },
          { plants: [
            { t: "Ballots went into a biscuit tin guarded by two prefects and the school tortoise.", w: ["guarded", "tortoise"], v: [1, 3] },
            { t: "Three recounts, one with a calculator and one with dried pasta, all gave the same result.", w: ["calculator", "dried"], v: [2, 2] }],
            clean: "A dinner lady watched the count through the hatch with her arms folded the whole time." }
        ] }
    ]
  }
};
