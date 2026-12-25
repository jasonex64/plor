// Planted (working name), M36: the mock's clippings, the scripted players' sentences and the word bank.
// Round 1 and 2 sentences hold one word, round 3 sentences two. v is what each word pays.
globalThis.PlantedContent = {
  bank: [
    ["morning", "window", "garden", "letter", "bridge", "kitchen", "river", "sister", "coffee", "ticket", "summer", "blanket"],
    ["umbrella", "pigeon", "ladder", "mustard", "violin", "lantern", "bicycle", "pepper", "anchor", "pillow", "compass", "walnut"],
    ["walrus", "bagpipes", "zeppelin", "trampoline", "flamingo", "accordion", "igloo", "kazoo", "submarine", "tuxedo", "cactus", "yeti"]
  ],
  passages: {
    1: [
      { head: "Record pumpkin stuns harvest fair", body: "The annual harvest fair drew its biggest crowd in years on Saturday. {A} Judges spent an hour weighing the entries behind the bandstand. {B} The winner, a retired bus driver, says his secret is talking to the plants.",
        gaps: [
          { plants: [
            { t: "Families queued from early morning for cider, pie and a turn on the creaking carousel.", w: ["morning"], v: [1] },
            { t: "A lone trombone played by the gate while children chased a runaway goat between the stalls.", w: ["trombone"], v: [3] }] },
          { plants: [
            { t: "The scales groaned under one pumpkin so wide it had arrived on a borrowed trailer.", w: ["trailer"], v: [2] },
            { t: "One gourd shaped like a pelican took the ribbon for strangest vegetable in the tent.", w: ["pelican"], v: [3] }] }
        ] },
      { head: "Library reopens after long winter flood", body: "The town library opened its doors again on Monday after four months of repairs. {A} Staff say most of the collection was saved by volunteers with wheelbarrows. {B} Late fees have been forgiven until spring.",
        gaps: [
          { plants: [
            { t: "Readers found new carpet, brighter lamps and a reading corner beside the big window.", w: ["window"], v: [1] },
            { t: "The first visitor returned an atlas, a cookbook and a slightly damp guide to keeping a ferret.", w: ["ferret"], v: [3] }] },
          { plants: [
            { t: "One man carried the entire poetry shelf home in a canoe and dried each page by the stove.", w: ["canoe"], v: [3] },
            { t: "The oldest books spent the winter stacked in a dry attic above the bakery.", w: ["attic"], v: [2] }] }
        ] },
      { head: "Commuters cheer as night bus returns", body: "The number 9 night bus is running again after a two year break. {A} The council says the route was brought back after hundreds of complaints. {B} Fares stay the same until the end of the year.",
        gaps: [
          { plants: [
            { t: "Its first passengers were two nurses, a sleepy baker and a student clutching a cold coffee.", w: ["coffee"], v: [1] },
            { t: "The driver wore a paper crown and handed every rider a slice of lemon cake at the depot.", w: ["crown"], v: [2] }] },
          { plants: [
            { t: "One petition was signed by an entire choir and delivered to the mayor inside a giant shoebox.", w: ["choir"], v: [2] },
            { t: "A protest last month ended when a man dressed as a lobster chained himself to the old stop.", w: ["lobster"], v: [3] }] }
        ] }
    ],
    2: [
      { head: "Bakery burglar leaves empty handed", body: "Police are looking for a burglar who broke into Dunmore's Bakery on Tuesday night. {A} Nothing was taken from the till, the owner said. {B} The shop opened on time the next morning.",
        gaps: [
          { plants: [
            { t: "The back door was forced some time after the last tray of bread came out of the oven.", w: ["bread"], v: [1] },
            { t: "Officers found flour footprints leading from a broken skylight to the pastry counter.", w: ["skylight"], v: [2] },
            { t: "A neighbour heard a crash and saw a figure in a snorkel run off down the alley.", w: ["snorkel"], v: [3] }],
            clean: "The alarm was set off by a startled raccoon, which officers escorted out with a broom." },
          { plants: [
            { t: "The only thing missing was a jar of jam that had been cooling by the sink.", w: ["jam"], v: [1] },
            { t: "The thief did stop to finish a crossword and left the pencil neatly on the counter.", w: ["crossword"], v: [2] },
            { t: "A half eaten eclair and a single glove were found beside an overturned unicycle.", w: ["unicycle"], v: [3] }],
            clean: "The intruder left a polite note, a muddy bootprint and one bite out of a wedding cake." }
        ] },
      { head: "Village wins fight over noisy rooster", body: "A three year row over a rooster named Gerald ended in court on Friday. {A} The judge ruled that crowing is part of country life. {B} Gerald could not be reached for comment.",
        gaps: [
          { plants: [
            { t: "Neighbours had complained that he started before sunrise every day of the summer.", w: ["summer"], v: [1] },
            { t: "One couple said they had tried earplugs, thick curtains and finally a mattress against the wall.", w: ["mattress"], v: [2] },
            { t: "Lawyers played a recording of him beside one of a tuba so the court could compare.", w: ["tuba"], v: [3] }],
            clean: "His owner arrived in a tractor and wore a feathered hat for the whole hearing." },
          { plants: [
            { t: "Supporters cheered outside and passed around a basket of boiled eggs.", w: ["basket"], v: [1] },
            { t: "The losing side must now pay for a new fence and a year of chicken feed.", w: ["fence"], v: [2] },
            { t: "A local brewer marked the verdict with a beer that has a tiny parachute on the label.", w: ["parachute"], v: [3] }],
            clean: "The village plans a parade with a brass band and a rooster shaped balloon." }
        ] },
      { head: "Lost ring turns up after forty years", body: "A wedding ring lost in 1986 has been returned to its owner. {A} It was found by a ten year old with a metal detector. {B} The couple say they will celebrate with fish and chips.",
        gaps: [
          { plants: [
            { t: "She dropped it while digging potatoes in the garden behind her first house.", w: ["garden"], v: [1] },
            { t: "It slipped off during a picnic and rolled under a blanket, a hedge and then out of sight.", w: ["hedge"], v: [2] },
            { t: "She always blamed a magpie, though her husband quietly suspected the family hamster.", w: ["hamster"], v: [3] }],
            clean: "For years she wore a brass curtain ring instead and told nobody but the vicar." },
          { plants: [
            { t: "He had already dug up nine bottle caps, a spoon and half a rusty key that week.", w: ["spoon"], v: [1] },
            { t: "The boy traced the owner through an engraving and an old photograph at the post office.", w: ["photograph"], v: [2] },
            { t: "His reward was a handshake, ten pounds and a ride in a neighbour's sidecar.", w: ["sidecar"], v: [3] }],
            clean: "The detector was a birthday present that his mother had called a waste of batteries." }
        ] }
    ],
    3: [
      { head: "Mystery knitter covers town in scarves", body: "Residents woke on Sunday to find every statue in the square wearing a scarf. {A} Nobody has claimed the work. {B} The council says the scarves can stay until the first frost.",
        gaps: [
          { plants: [
            { t: "Even the bronze admiral had a striped one, with a matching hat pulled over his telescope and a mitten on his sword.", w: ["telescope", "mitten"], v: [2, 2] },
            { t: "The fountain's stone dolphin wore purple wool, and someone had tied a small bell to the tail of the war horse.", w: ["dolphin", "bell"], v: [3, 1] }],
            clean: "The postbox got a tiny cardigan with brass buttons and a pocket holding one boiled sweet." },
          { plants: [
            { t: "A shopkeeper says she saw a hooded figure with a wheelbarrow of yarn and a ladder at around four in the morning.", w: ["wheelbarrow", "ladder"], v: [2, 2] },
            { t: "The only clues are a dropped needle, a thermos of cold soup and a receipt from a bowling alley two towns away.", w: ["thermos", "bowling"], v: [2, 3] }],
            clean: "Suspicion has fallen on the church choir, the chess club and one very quiet dentist." }
        ] },
      { head: "Ferry stranded by stubborn seal", body: "The morning ferry was held up for two hours on Thursday by a seal asleep on the ramp. {A} Crew tried several ways to move it. {B} Service returned to normal by lunchtime.",
        gaps: [
          { plants: [
            { t: "Passengers passed the time with card games, a guitar and a queue for the one working kettle.", w: ["guitar", "kettle"], v: [2, 2] },
            { t: "A wedding party on board danced on deck while the groom, still in his kilt, fed crisps to the gulls.", w: ["kilt", "crisps"], v: [3, 2] }],
            clean: "One commuter finished an entire jigsaw on the car deck and was applauded by strangers." },
          { plants: [
            { t: "They rang the bell, waved a mop and at last tempted it away with a bucket of sardines.", w: ["mop", "sardines"], v: [2, 2] },
            { t: "A deckhand played it a harmonica while the captain offered half of his sandwich from a safe distance.", w: ["harmonica", "sandwich"], v: [3, 1] }],
            clean: "Nothing worked until a child on the quay began to sing, and the seal slid off looking offended." }
        ] },
      { head: "School lunch vote ends in a tie", body: "Pupils at Marsh Lane Primary voted this week on a new Friday lunch. {A} The count was held in the gym under strict rules. {B} The head teacher will cast the deciding vote on Monday.",
        gaps: [
          { plants: [
            { t: "The choice was pizza or curry, and both sides campaigned with posters, badges and one borrowed megaphone.", w: ["badges", "megaphone"], v: [2, 3] },
            { t: "Year four ran a stall with free samples, a banner and a mascot dressed as a carrot.", w: ["banner", "carrot"], v: [1, 2] }],
            clean: "One class wrote a campaign song that has been stuck in the caretaker's head ever since." },
          { plants: [
            { t: "Ballots went into a biscuit tin guarded by two prefects and the school tortoise.", w: ["tin", "tortoise"], v: [1, 3] },
            { t: "Three recounts, one with a calculator and one with dried pasta, all gave the same result.", w: ["calculator", "pasta"], v: [2, 2] }],
            clean: "A dinner lady watched the count through the hatch with her arms folded the whole time." }
        ] }
    ]
  }
};
