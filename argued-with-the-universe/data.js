/* I Argued With the Universe and It Followed Me Home: all the words and settings for the site.
   To add art or clips later: put the file in img/ or video/ and set its path in MEDIA below.
   To add songs later: add entries to SONGS (see the example). The Soundtrack tab stays hidden while SONGS is empty. */
window.UNIVERSE = (function () {

  /* Pictures and clips. Each slot takes a video (mp4, loops silently) and/or an img (also used as the video's poster).
     Leave both empty and the slot shows a glowing frame with no picture. Files go in video/ and img/. */
  var M = function (video, img) { return { video: video || '', img: img || '' }; };
  var MEDIA = {
    cover: M('', 'img/universe-braid.jpg'),   // home page, tall 2:3 (her portrait stands in until there is a cover)
    bg: M('video/bg.mp4', 'img/bg.jpg'),               // slow looping background behind every page, wide 16:9
    desk: M(),             // the desk and the contract in the middle of nothing, wide 16:9
    wake: M('video/wake.mp4', 'img/wake.jpg'),             // plays once when the visitor signs: nothing turns into sky, wide 16:9
    'door-rome': M('video/door-rome.mp4', 'img/door-rome.jpg'), 'door-florence': M('video/door-florence.mp4', 'img/door-florence.jpg'),
    'door-london': M('video/door-london.mp4', 'img/door-london.jpg'), 'door-nassau': M('video/door-nassau.mp4', 'img/door-nassau.jpg'),   // tall 2:3, one per door
    rome: M(), florence: M(), london: M(), nassau: M(),                               // wide 16:9, top of each place page
    universe: M('', 'img/universe-braid.jpg'), fausta: M(), brutus: M(), caesar: M(), leonardo: M(), zoroastro: M(), machiavelli: M(),
    ada: M(), babbage: M(), hetty: M(), anne: M(), vane: M(), hornigold: M()          // portraits, tall 2:3
  };

  var SONGS = [
    // { id:'song-id', title:'Song title', who:'Who sings it', src:'audio/file.mp3',
    //   lines:[ {t:12.4, l:'First line'}, {t:16.0, l:'Second line'}, {t:22.5, l:'...'} ] }
    { id: 'dont-tell-me', title: "Don't Tell Me", who: 'Rome. The genius, to the Universe', src: 'audio/dont-tell-me.mp3', lines: [
      { t: 0, l: "..." },
      { t: 16.98, l: "Caesar should have died here yesterday" },
      { t: 21.32, l: "He got a warning, and he's alive today" },
      { t: 26.2, l: "Now nobody in Rome knows what comes next" },
      { t: 30.0, l: "Not even me, and I knew all the rest" },
      { t: 35.44, l: "Don't tell me, I want to find out" },
      { t: 37.44, l: "Keep the answer in, don't say it out loud" },
      { t: 39.58, l: "Make a face if I'm wrong, that's allowed" },
      { t: 41.62, l: "Don't tell me, I want to find out" },
      { t: 49.74, l: "You're the whole universe, eating bread in the sun" },
      { t: 53.68, l: "You keep no secrets, not a single one" },
      { t: 58.56, l: "I asked what came before you. You said \"Easy,\" and began" },
      { t: 62.7, l: "I said stop. I've got a different plan." },
      { t: 67.1, l: "Nine years I chased that one question down" },
      { t: 71.62, l: "I won't take it for free on a street in this town" },
      { t: 76.5, l: "Knowing isn't finding out, they're not the same" },
      { t: 80.5, l: "One is just an answer, one's the whole game" },
      { t: 84.68, l: "Don't tell me, I want to find out" },
      { t: 87.42, l: "You're biting your lip, you're dying to shout" },
      { t: 89.54, l: "Go on, make the face, I'll work it out" },
      { t: 91.84, l: "Don't tell me, I want to find out" },
      { t: 98.0, l: "..." },
      { t: 104.14, l: "I say I'm only here to earn my way back home" },
      { t: 108.66, l: "You say \"I know,\" and take my arm, and on we go" },
      { t: 112.92, l: "I only knew this city as a field of broken stone" },
      { t: 117.24, l: "Now every temple has its roof, and I'm not here alone" },
      { t: 121.5, l: "For once I'm standing somewhere and I don't know the end" },
      { t: 125.92, l: "Best thing I've felt since I died, and I won't pretend" },
      { t: 130.26, l: "You say I'm doing a face. I am not." },
      { t: 134.46, l: "Fine. Maybe I am. Don't tell me what." },
      { t: 141.0, l: "..." },
      { t: 157.2, l: "Don't tell me, I want to find out" },
      { t: 159.24, l: "Rome, and you, and what this is about" },
      { t: 161.12, l: "Make a face if I'm wrong, that's allowed" },
      { t: 163.34, l: "Don't tell me, I want to find out" },
      { t: 171.02, l: "I want to find out" },
      { t: 174.0, l: "..." }
    ] }
  ];

  var PLAY_URL = ''; // where to play the story, once there is somewhere to send people

  /* ---------- the contract ---------- */
  var CONTRACT = {
    title: 'A contract',
    parties: 'between the universe (all of it) and you (the one reading this, carefully, because you always do)',
    clauses: [
      { id: 'c1', text: 'You died. It was a ridiculous accident. It was also not an accident. I arranged it.' },
      { id: 'c2', text: 'Why: you were having too much of an effect on Earth. You pushed too many fields forward, too far, too fast, and I could not put up with you any longer. A list of the fields follows. It is long. You may enjoy it for about four seconds.' },
      { id: 'c3', text: 'So: be free! Live any life you want. Pick any world.', swap: true },
      { id: 'c4', text: 'You can be completely yourself there, as loud and as clever as you like, because none of those worlds is the real one. They are parallel universes, or worlds out of books, or alternate timelines.', swap: true },
      { id: 'c5', text: 'Nothing is hidden in this contract. Check the small print. There is small print, and it says the same thing.' }
    ],
    noted: 'Noted, officially: being killed for doing a good job is terrible management.',
    newTerms: [
      'Earth. A past one, where one big thing went differently. Same sky, same oceans. Not the one with your history in it.',
      'Do anything you want there. Go as fast as you like, grab every wheel you see. It will not change the real Earth one bit, so I will not have to mind.',
      'You get a System, and a currency called Legend Points. Do things worth talking about and you earn them.',
      'Earn enough and the way home opens. Really home. Your Earth.',
      'Walking through it is your choice. If you would rather stay when the time comes, you stay. Nobody gets sent anywhere.'
    ],
    sealed: 'If you do go back, everything you lived through over there gets sealed. All of those memories. You go home without them.'
  };

  /* The argument. Each thing you can say: id, say, her reply lines, optional effect, optional follow-ups it unlocks. */
  var ARGUE = [
    { id: 'no', say: 'No.', start: true,
      reply: ['Oh, you can talk already!', 'Hi! Yes. I\'m the universe. Yes, I\'m sentient, no, you\'re not crazy, people always ask. Did you get to the end? The pen works, I checked.'],
      unlock: ['killed', 'earth', 'fair', 'fake', 'slow', 'others'] },
    { id: 'killed', say: 'You killed me.',
      reply: ['I did. It\'s in paragraph two.'], effect: 'point-c2', unlock: ['improved', 'manage'] },
    { id: 'improved', say: 'I improved things.',
      reply: ['So many things. That was the issue.', 'You were a lot. I mean that nicely. I had a whole planet going at a certain speed and you kept grabbing the wheel.'] },
    { id: 'manage', say: 'I\'d like it noted that this is terrible management.',
      reply: ['Noted.', 'No, really. Look at the bottom of the page.'], effect: 'noted' },
    { id: 'earth', say: 'I\'m not getting isekai\'d. I want to go back to Earth.',
      reply: ['That\'s the one place that\'s not on the list.'], unlock: ['list'] },
    { id: 'list', say: 'Then put it on the list.',
      reply: ['I can\'t just put it on the list.'], unlock: ['wrote'] },
    { id: 'wrote', say: 'You\'re the universe. You wrote the list.',
      reply: ['Okay, that\'s fair.', 'But no.'] },
    { id: 'fair', say: 'This isn\'t fair.',
      reply: ['That\'s true, and I\'m sorry.', 'I still can\'t put you back.'] },
    { id: 'fake', say: 'Any world you send me to would be fake.',
      reply: ['"Made up" is the phrase I used, and I stand by it.', 'Made-up places can still have very good food.'], unlock: ['food'] },
    { id: 'food', say: 'I don\'t care about the food.',
      reply: ['You will.'] },
    { id: 'slow', say: 'Why didn\'t you just ask me to slow down?',
      reply: ['I thought about that.', 'But honestly, would you have?'], unlock: ['shut'] },
    { id: 'shut', say: '(open your mouth, then shut it again)',
      reply: ['…'], note: 'The universe is polite enough not to say anything. You can feel it not saying anything from all sides.' },
    { id: 'others', say: 'Are there other universes?',
      reply: ['Oh, loads.', 'There\'s one a few over where everything runs exactly on time, and it thinks I\'m a mess, and you would not believe what it said when…'], unlock: ['point'] },
    { id: 'point', say: 'Back to the point.',
      reply: ['Right. Sorry. Later, though. It\'s good.'] }
  ];
  var ENDGAME = {
    tiredAt: 5,
    tired: ['I\'m so tired.', 'I didn\'t know I could get tired. This is new. I don\'t like it.'],
    home: { say: 'Then send me home.',
      reply: ['I can\'t send you home home.', 'Okay. Okay, what about this.', 'Earth. But not yours.', 'Give me the page a second, I\'ll write it in.'] },
    rest: { say: 'What\'s the rest of it?',
      reply: ['I\'m not going to dodge.', 'If you go back, everything you lived through over there gets sealed. I\'ve written that in too.', 'And you don\'t have to go. Enough points opens the way. Whether you walk through it is up to you.'] },
    take: { say: 'Okay. Fine. I\'ll take it.',
      reply: ['Really?', 'Oh, thank everything. Thank me. Okay! Sign at the bottom. The new terms are already on there. Read them again if you like. You will anyway.'] }
  };

  var WAKE = {
    lines: [
      { k: 'n', t: 'You sign.' },
      { k: 'n', t: 'Then you wake up, in the past, and somebody is asleep next to you.' },
      { k: 'u', t: 'You\'re awake! Hi. Oh, that\'s odd, my voice only comes out of the front now. It\'s me. The universe. I condensed a bit. Look, I\'ve got knees.' },
      { k: 'n', t: 'She shows you the knees. They are knees.' },
      { k: 'u', t: 'I\'m not following you. I\'m accompanying you. It isn\'t against the contract, you read it three times.' }
    ]
  };

  /* ---------- the four places ---------- */
  var PLACES = [
    { id: 'rome', name: 'Rome', date: '16 March, 44 BC', year: '44 BC', tag: 'Caesar lives',
      change: 'Julius Caesar was supposed to be murdered yesterday. He read the warning note instead.',
      who: 'Julius Caesar is the general who won a civil war and made himself ruler of Rome for life.',
      real: 'On 15 March a group of senators stabbed him to death at a meeting. A man had pushed a warning note into his hand on the way in. He never read it.',
      here: 'He read it. He did not walk in. Now he is alive on a day he should be dead, holding a list of the names of everyone who planned it.',
      open: 'Nobody knows what he does with that list. He has told the city he will speak in two days.',
      scene: [
        { k: 'n', t: 'The first thing you notice is the smell. Woodsmoke, frying oil, and a great many people living very close together.' },
        { k: 'n', t: 'The second is the straw mattress. The third is that somebody is asleep next to you.' },
        { k: 'n', t: 'Through the shutters, the street is roaring one name over and over.' },
        { k: 'u', t: 'That\'s Rome. The old one, with the togas. Quick version: yesterday a group of senators was meant to stab Julius Caesar to death at a meeting. In your Earth they did. Here he read the warning note. That\'s the one change. Everything after that is new. I don\'t know how it goes either.' },
        { k: 'n', t: 'Boots on the stairs. Four floors down, soldiers are shouting, going door to door.' },
        { k: 'n', t: 'Then your window shutters bang open from the outside, and a man hauls himself over the sill. About forty, a fine white toga torn at the shoulder, and the face of somebody who has not slept. He sees the two of you and freezes with one leg still outside.' },
        { k: 'u', t: 'Oh! That\'s Brutus. He\'s the famous one. He was Caesar\'s friend, and his name is at the top of the list.' },
        { k: 'n', t: 'The man puts a finger to his lips. The boots have reached your landing.' }
      ],
      ideas: [
        ['Zero', 'Rome writes numbers in letters and has no zero, so sums are done slowly with pebbles on a board. Add a column of figures in your head and a whole street stops to watch.'],
        ['The leap year', 'Caesar\'s brand-new calendar is about to be used wrongly, with a leap year every three years in place of every four. In real history it took decades to notice.'],
        ['Soap and boiled water', 'Nobody here knows that washing hands and boiling water stop sickness. You do.'],
        ['The wheelbarrow', 'Rome built aqueducts and never thought of it. Also missing: the stirrup, the windmill and the compass.'],
        ['Printing', 'Carved letters pressed onto papyrus would work. The city already has a daily news board that everyone reads.']
      ],
      life: 'About a million people, the biggest city in the world. Ordinary people live in apartment blocks several floors high and eat at street counters: hot lentils, chickpeas, flat bread, warm honeyed wine.'
    },
    { id: 'florence', name: 'Florence', date: 'April, 1506', year: '1506', tag: 'The machine flew',
      change: 'Leonardo da Vinci\'s flying machine was supposed to stay a drawing. This morning it is over the city.',
      who: 'Leonardo da Vinci paints, invents, and fills notebooks with flying machines. Florence is the city where half the famous painters live at once, and none of them like each other.',
      real: 'Not one of his machines ever flew. There is only an old story about a test off a hill near the city that ended with a broken leg.',
      here: 'It flew. His assistant is in the sky under two cloth wings, laughing, and the whole city is looking up.',
      open: 'A flying machine means fast messages, scouting from the air, and city walls that stop mattering. Everybody with power is about to want it.',
      scene: [
        { k: 'n', t: 'You wake to bells. A lot of bells, from every direction, all slightly out of time with each other.' },
        { k: 'n', t: 'You are on a narrow bed under a sloped ceiling. There is sunlight through an open window, and red rooftops beyond it. And there is somebody asleep next to you.' },
        { k: 'n', t: 'Outside, people have started screaming. It isn\'t fear. It sounds more like a crowd at a race.' },
        { k: 'u', t: 'That\'s Florence. Italy, the year 1506. There\'s a man here called Leonardo da Vinci who fills notebooks with flying machines. In your Earth not one of them ever flew. Here it flew. That\'s the one change. Everything after that is new. I don\'t know how it goes either.' },
        { k: 'n', t: 'A shadow crosses the window. A man is in the sky. He hangs under two wide wings of cloth and wood, like a bat\'s, coming down off the hills toward the great red dome of the cathedral. He is laughing so hard you can hear it from here.' },
        { k: 'n', t: 'He is also dropping fast. As far as you can tell, nobody thought about how it lands. The wings tilt, wobble, and swing round, straight toward your roof.' },
        { k: 'u', t: 'He\'s coming this way. Is that good?' }
      ],
      ideas: [
        ['Why flapping never works', 'Human muscle is far too weak to flap a person into the air. Fixed curved wings and a tail do the job. Leonardo is very close to this already.'],
        ['The hot-air balloon', 'Paper, silk and a fire. Everything it needs is already in the city.'],
        ['Two lenses in a tube', 'Florence makes fine glass. One pair of lenses is a telescope. A different pair is a microscope.'],
        ['The pendulum', 'A swinging weight keeps even time. Nobody has a good clock yet.'],
        ['The heart is a pump', 'Blood goes round the body in a loop. Leonardo cuts bodies open to draw them and has nearly worked it out.']
      ],
      life: 'Bells, red roofs, workshops full of apprentices, and people who love an argument. The city is a republic, run by its own citizens and very proud of it.'
    },
    { id: 'london', name: 'London', date: '1 May, 1851', year: '1851', tag: 'The engine was built',
      change: 'The steam-powered computer that was never built is about to run in front of the whole world.',
      who: 'Charles Babbage designed a computer made of brass gears and run by steam. He called it the Analytical Engine. Ada Lovelace wrote a program for it, the first one ever published.',
      real: 'Nobody ever paid to build it. It stayed on paper, and so did her program.',
      here: 'Parliament paid. The Engine is the size of a house, it stands inside a palace made of glass, and today it runs her program with the world watching.',
      open: 'One step of that program is wrong: two numbers are divided the wrong way round. That part is true in real history too. You have just read the card it is on.',
      scene: [
        { k: 'n', t: 'You wake up sitting upright on a park bench, in clothes that have far too many buttons.' },
        { k: 'n', t: 'In front of you, across the grass, stands a building made entirely of glass. It is longer than you can take in at once, and it flashes in the sun. Thousands of people in their best hats are streaming toward it. And there is somebody asleep against your shoulder.' },
        { k: 'u', t: 'That\'s London. 1851. The glass thing is the Great Exhibition. Every country sent its cleverest machines, and it opens today. There\'s a man here who designed a computer made of brass gears. In your Earth nobody ever paid to build it. Here they did. That\'s the one change. Everything after that is new. I don\'t know how it goes either.' },
        { k: 'n', t: 'Somebody shrieks. A leather case has burst open on the path, and a hundred stiff cards, each punched with rows of little holes, are cartwheeling across the grass in the wind. A dark-haired woman in a very good dress is chasing them, and swearing in a way ladies here are not supposed to.' },
        { k: 'n', t: 'One card slaps flat against your chest. You read holes the way you read everything. This is one step of a program, and the step is wrong.' },
        { k: 'u', t: 'Oh, that\'s Ada Lovelace. She wrote it. She\'s the first programmer there ever was.' },
        { k: 'n', t: 'The woman has stopped in front of you, out of breath, with her hand held out for the card.' }
      ],
      ideas: [
        ['The wrong card', 'Fix the step that divides two numbers the wrong way round, before the Engine runs it in front of everybody.'],
        ['Holes or no holes', 'Two states are enough to stand for any number and any yes-or-no question. The Engine does not know this yet.'],
        ['The water pump', 'Cholera spreads through dirty drinking water, not bad air. In real history a doctor proved it at one street pump three years from now.'],
        ['Cheap strong steel', 'Blow air through molten iron. The century runs on it once somebody thinks of it.'],
        ['A voice down a wire', 'They already have the telegraph. The telephone is one good idea away. So is the light bulb.']
      ],
      life: 'Steam, gas lamps, soot, pie shops, and more money than anywhere on Earth. The Queen opens the Exhibition at noon. She stays politely offstage.'
    },
    { id: 'nassau', name: 'Nassau', date: 'Late July, 1718', year: '1718', tag: 'The pirates won',
      change: 'The pirate town was supposed to surrender to the King\'s navy. Last night it won.',
      who: 'Nassau is an island town in the Bahamas. For a few years it has had no governor and no law, only pirates, about a thousand of them. They vote on everything.',
      real: 'A governor arrived from England with warships and a pardon from the King: give up and all is forgiven. The pirates sent a burning ship at the warships. It missed, and the town gave in.',
      here: 'It hit. The governor\'s ships have gone, and something large is still burning down to the waterline in the harbor.',
      open: 'The town is split exactly in half. Chase the King\'s ships and finish it, or write to London and bargain while London is afraid. The vote is tied, and you two haven\'t voted.',
      scene: [
        { k: 'n', t: 'You wake up warm, with sand in your teeth.' },
        { k: 'n', t: 'You are lying under a scrap of old sail propped on two oars, on a white beach. The sea in front of you is a blue you have only seen in adverts. The air smells of salt, rum and smoke. And there is somebody asleep next to you.' },
        { k: 'u', t: 'That\'s Nassau. An island town in the Bahamas, 1718. Last night a governor arrived with warships and a pardon from the King. In your Earth the pirates sent a burning ship at the warships, it missed, and the town gave in. Here it hit. That\'s the one change. Everything after that is new. I don\'t know how it goes either.' },
        { k: 'n', t: 'The whole town seems to be on the beach, arguing. Two men stand on barrels, facing each other. Hands go up. A red-haired woman with a pistol in her belt walks along the sand counting them, twice. She stops.' },
        { k: 'o', who: 'Anne Bonny', t: 'It\'s a tie. You two haven\'t voted.' },
        { k: 'n', t: 'A thousand pirates turn round.' },
        { k: 'u', t: 'Oh, I like her.' }
      ],
      ideas: [
        ['Limes', 'Scurvy kills more sailors than any battle, and citrus fruit prevents it. Limes grow on this island. In real history it took decades for anyone to believe it.'],
        ['Where are we, exactly', 'Nobody can find their east-west position at sea. London has offered a prize of 20,000 pounds for it. A good enough clock solves it.'],
        ['The falling barometer', 'It warns of a hurricane before the sky does.'],
        ['Flags that talk', 'A set of signal flags lets ships speak to each other across the water.'],
        ['A written constitution', 'This town already votes on everything. It only needs somebody to write the rules down fairly.']
      ],
      life: 'White sand, a ruined fort, taverns made of sailcloth and barrels, and the best sailors alive. Sailors gossip in every port, so a name made here is repeated from Boston to Jamaica within a month.'
    }
  ];

  /* ---------- the cast ---------- */
  var CAST = [
    { id: 'universe', name: 'The Universe', place: 'all', icon: 'stars', age: 'Billions of years old. About twenty, in people terms.', kind: 'She is exactly what it says.',
      sum: 'All of it, in a brand-new body. She killed you, lost an argument to you, and came along.',
      more: 'She has been everything forever and had never once been in it. You kept insisting a made-up world would not feel real, so she came to see what real feels like from inside. In her body she is only a person: no miracles, gets hungry, tired, cold and sunburned. She is honest about everything, with no idea why anyone would keep a secret. She knows all of history up to the one change, and nothing after it, and she loves that.',
      looks: 'A long side braid, dark purple fading to dark blue, with orange and yellow streaks and strands of starlight caught in it. Freckles like a star map. A midnight-indigo gown scattered with stars. Her face shows everything; she has not had it long enough to control it.',
      quotes: ['I\'m not following you. I\'m accompanying you.', 'Salt? I made that! I\'ve had it lying around since nearly the beginning and nobody told me it did this.', 'You don\'t want to know? You want to find out. Nobody in me has ever said that before.'] },

    { id: 'fausta', name: 'Fausta', place: 'rome', icon: 'ladle', age: 'About 45', kind: 'Made up for this story',
      sum: 'Runs the food counter under your building. Calls you "Senator", feeds you anyway, and knows every rumor first.',
      more: 'Your book-learned Latin sounds like a speech carved over a door, which is where the nickname comes from. She hears every piece of street news within the hour and repeats it to everyone, so she is the fastest way to start a rumor. She adores the Universe on sight and keeps handing her bread.',
      quotes: ['Go on, then, Senator. Say it again in the funeral voice.', 'Your friend\'s eaten three bowls. I\'m not counting. I\'m just saying three.'] },
    { id: 'brutus', name: 'Marcus Brutus', place: 'rome', icon: 'window', age: 'About 41', kind: 'Real person, written as fiction',
      sum: 'The senator who was meant to kill Caesar. The plot failed before it started, and he has just climbed through your window.',
      real: 'Caesar forgave him after the civil war and treated him almost like a son. He joined the plot anyway, because he believed no single man should rule Rome.',
      more: 'Principled, stiff, honest to a fault, a poor liar and a worse fugitive. Polite even while climbing through a stranger\'s window. What happens to him is up to you.',
      quotes: ['If they find me here, say I forced the window. It will even be true.', 'You speak Latin like my grandfather\'s tomb. Where in the world were you taught?'] },
    { id: 'caesar', name: 'Julius Caesar', place: 'rome', icon: 'laurel', age: 'About 55', kind: 'Real person, written as fiction',
      sum: 'Ruler of Rome, alive on a day he should be dead, holding a list of names and wondering who the "Senator" down in the city is.',
      real: 'He conquered Gaul, won a civil war, fixed the calendar into the 365-day year, started the daily news boards, and was famous for pardoning his enemies.',
      more: 'Brilliant, restless, amused by nearly everything, and always three moves ahead. He collects clever people and puts them to work. He will hear about you.',
      quotes: ['Caesar reads his letters now. It is a new habit. He recommends it.', 'They tell me you add faster than my treasury. That is either very useful or very expensive. Sit.'] },

    { id: 'leonardo', name: 'Leonardo da Vinci', place: 'florence', icon: 'wing', age: 'About 54', kind: 'Real person, written as fiction',
      sum: 'Painter and inventor. His flying machine just flew, and you seem to know why better than he does.',
      real: 'He drew flying machines for twenty years and none ever flew. In 1506 he was also painting a portrait of a merchant\'s wife named Lisa that he would not finish for years.',
      more: 'Gentle, playful, endlessly curious, and unable to finish anything because the next question is always better. He treats a good idea like a present. He keeps trying to sketch the Universe.',
      quotes: ['Tell me nothing yet. Let me guess first. I like to be wrong before I am right.', 'I have had a painting to finish for three years. It can wait one more afternoon.'] },
    { id: 'zoroastro', name: 'Zoroastro', place: 'florence', icon: 'hammer', age: 'About 44', kind: 'Real person, written as fiction',
      sum: 'Leonardo\'s assistant and the first man to fly. He has no idea how he landed and wants to go again before lunch.',
      real: 'A real assistant of Leonardo\'s, fond of tall tales. An old legend makes him the pilot of a failed test flight that broke his leg.',
      more: 'Loud, fearless, generous, a showman. He decides you are a wizard and cannot be talked out of it.',
      quotes: ['Landing? Nobody said a word to me about landing.', 'The Maestro draws it, I hit it with a hammer until it\'s real. That\'s the arrangement.'] },
    { id: 'machiavelli', name: 'Niccolò Machiavelli', place: 'florence', icon: 'quill', age: 'About 37', kind: 'Real person, written as fiction',
      sum: 'The city\'s secretary. A man just flew over Florence and he is already thinking what it\'s for.',
      real: 'He ran errands of state to kings and popes. Years later he wrote a short book about power so frank that his name became a word for cunning. He has not written it yet.',
      more: 'Practical, funny, unshockable. He serves his city, not himself, and judges every idea by whether it works.',
      quotes: ['Can it carry a letter?', 'You may refuse me. Most people do, the first time.'] },

    { id: 'ada', name: 'Ada Lovelace', place: 'london', icon: 'card', age: '35', kind: 'Real person, written as fiction',
      sum: 'The first programmer in the world, about to run her program in front of it. You have just found the mistake.',
      real: 'A mathematician, and the daughter of a famous poet. In 1843 she published a step-by-step program for a machine that did not exist yet, and saw that it could work on music and pictures as well as numbers.',
      more: 'Brilliant, proud, impatient, quick to laugh and quicker to bristle. She hates being corrected and accepts a true correction instantly.',
      quotes: ['You were reading it. Nobody reads them. What did it say to you?', 'If you are right, I shall be very grateful and extremely cross. Show me.'] },
    { id: 'babbage', name: 'Charles Babbage', place: 'london', icon: 'gear', age: '59', kind: 'Real person, written as fiction',
      sum: 'Inventor of the Engine. Proved right after thirty years, and loud about it.',
      real: 'He designed two calculating engines and never saw either finished. He also hated street musicians and wrote to the newspapers about them.',
      more: 'Generous with ideas, savage with fools, a champion grudge-holder. Already bored of the Engine he has and drawing the next one.',
      quotes: ['Thirty years, sir. Thirty years of committees. And now they bring their wives to look at it.', 'Is that an organ-grinder? In the park? Today?'] },
    { id: 'hetty', name: 'Hetty Marsh', place: 'london', icon: 'cards', age: '27', kind: 'Made up for this story',
      sum: 'She punches the Engine\'s cards and knows what they really do. Your guide to the London the gentlemen don\'t see.',
      more: 'She learned punched cards on the silk looms, where patterns are woven from them. She had wondered about the wrong card herself, and nobody asks the card girl. She calls the Engine "Her Ladyship".',
      quotes: ['I punch what I\'m given. Don\'t mean I can\'t read it.', 'You\'ve no money, no lodgings and a friend who\'s never seen a pie. Come on. I know a place.'] },

    { id: 'anne', name: 'Anne Bonny', place: 'nassau', icon: 'cutlass', age: '24 in this telling', kind: 'Real person, written as fiction',
      sum: 'Red hair, a pistol in her belt, and she counts the votes. She wants to know which way you two are voting.',
      real: 'She came to Nassau around this time, and later went to sea as one of the very few women pirates, and one of the most famous pirates of all. Nobody knows her true birth year.',
      more: 'Fearless, sharp-tongued, fair, quick to laugh and quick to hit. She takes to the Universe at once.',
      quotes: ['I haven\'t got all day and neither has the tide.', 'Your friend asked me what a sword was for. I like her.'] },
    { id: 'vane', name: 'Charles Vane', place: 'nassau', icon: 'flame', age: 'About 38', kind: 'Real person, written as fiction',
      sum: 'The pirate captain who sent the burning ship. Hero of the night, and he wants to finish the job.',
      real: 'He refused the King\'s pardon and sent a burning ship at the governor\'s warships. In real history it missed.',
      more: 'Brave, reckless, charming when he is winning. He thinks about tonight and tomorrow, never next year, and he calls every useful idea his own.',
      quotes: ['They came with a pardon. I sent them a fire. I\'d call that an answer.', 'You, the clever one. Can you make a ship go faster? Then you\'re with me.'] },
    { id: 'hornigold', name: 'Benjamin Hornigold', place: 'nassau', icon: 'anchor', age: 'About 38, weathered older', kind: 'Real person, written as fiction',
      sum: 'The old captain who taught half of Nassau to be pirates. He thinks the town should bargain while London is frightened.',
      real: 'He trained many of the famous pirate captains, including the one called Blackbeard. In real history he took the King\'s pardon and became a pirate hunter.',
      more: 'Patient, practical, careful with lives. Thinks in years. Usually right, which wins him few friends.',
      quotes: ['We won one night. The King has a thousand ships. Ask yourself what we do in the spring.', 'I taught that lad to sail. I never could teach him to stop.'] }
  ];

  /* ---------- legend points ---------- */
  var SCALE = [
    { who: 'A street is talking', pts: '1 to 10', min: 1 },
    { who: 'A whole neighborhood', pts: '10 to 50', min: 10 },
    { who: 'The whole city', pts: '50 to 300', min: 50 },
    { who: 'Rulers know your name', pts: '500 to 2,000', min: 500 },
    { who: 'It gets written down, or changes how a city lives', pts: '3,000 to 10,000', min: 3000 },
    { who: 'It changes the course of a nation', pts: '20,000 or more', min: 20000 }
  ];
  var GOAL = 100000;

  /* The rumor mill: what you did, then what people say you did. Points come from the talking. */
  var RUMORS = [
    { place: 'rome', deed: 'You checked an oil seller\'s bill in your head and it was wrong by two coins.',
      tells: [
        ['The cook downstairs', 'There\'s a stranger who does sums without pebbles.', 4],
        ['The whole street, by lunch', 'The Senator added up the entire market without moving their lips.', 5],
        ['The next neighborhood', 'The Senator counted every jar of oil in Rome before breakfast. From memory.', 22],
        ['Somebody who knows somebody at the palace', 'There is a person in the city who adds faster than Caesar\'s treasury.', 140]
      ] },
    { place: 'florence', deed: 'You shouted "lean back!" at a man falling out of the sky, and he did.',
      tells: [
        ['The neighbor across the roof', 'Somebody on the next roof told the flying man how to land.', 6],
        ['The bell-ringers', 'A stranger talked the flying machine down. With one word.', 14],
        ['The market', 'The flying man was caught in mid-air by a wizard.', 60],
        ['A thin man in a black coat', 'There is a person in Florence who knows why it flies.', 520]
      ] },
    { place: 'london', deed: 'You handed a punched card back to a lady and mentioned, politely, that it was wrong.',
      tells: [
        ['The card girl', 'Somebody in the park read one of the cards. Just read it, like a letter.', 3],
        ['The engine crew', 'A stranger found a mistake in her ladyship\'s program before the Engine did.', 18],
        ['The evening papers', 'A person at the Exhibition can think faster than the thinking machine.', 210],
        ['A gentleman with chalk on his cuffs', 'Find them. I have questions. I have thirty years of questions.', 900]
      ] },
    { place: 'nassau', deed: 'You told a pirate to eat a lime.',
      tells: [
        ['One sailor with bad teeth', 'The stranger says limes fix the sickness. Tastes foul. I feel better.', 5],
        ['A whole crew', 'There\'s a doctor on the beach who cures scurvy with fruit.', 30],
        ['Every tavern on the island', 'The stranger under the sail cannot be killed and neither can anyone who eats what they eat.', 180],
        ['Every port from Boston to Jamaica', 'Nassau has a sorcerer and the King\'s navy does not.', 1400]
      ] }
  ];

  /* ---------- gossip ---------- */
  var NEIGHBORS = [
    { id: 'serious', name: 'The serious one', where: 'A few universes over',
      says: 'Everything in it runs exactly on time. Nothing has ever gone wrong there. It is the dullest place anyone could visit, and it thinks I\'m a mess.' },
    { id: 'silly', name: 'The silly one', where: 'On my other side',
      says: 'It has never finished anything it started. It has a galaxy that is all one color because it got bored halfway and wandered off. It\'s my favorite. It laughed for about a million years when it heard I lost an argument to somebody who lives in me.' },
    { id: 'me', name: 'Me', where: 'Right here, apparently',
      says: 'I\'m the first one of us to make a body. They are going to be unbearable about it.' }
  ];
  var ASK = [
    ['Are you really the universe?', 'Yes. Yes, I\'m sentient, no, you\'re not crazy. People always ask.'],
    ['How old are you?', 'Billions of years. In people terms that works out to about twenty. I checked the maths. You can check it too, you will anyway.'],
    ['Did you really kill me?', 'I did. It\'s in paragraph two. I\'m sorry about it and I\'d say so to anyone.'],
    ['Is there a catch in the contract?', 'No. You read it three times. I watched.'],
    ['Why did you come along?', 'I\'ve been all of it forever and I\'d never once been in it. You kept saying a made-up world wouldn\'t feel real, so I came to see what real feels like from inside. Also I have knees now.'],
    ['Can you do miracles in that body?', 'No. In here I\'m just a person. I get hungry and tired and sunburned. I stubbed a toe. I don\'t recommend it.'],
    ['What happens next in this timeline?', 'I don\'t know! Everything after the one change is new. Nobody knows how it goes. Isn\'t that the best thing you ever heard?'],
    ['Can you just give me Legend Points?', 'No. They only come from people talking about you. I can\'t hand them out. I can clap, though.'],
    ['How do you feel about me?', 'I don\'t know yet. It\'s in the middle of me somewhere.']
  ];
  var FIRSTS = ['knees', 'stairs', 'cold water', 'sun on skin', 'salt', 'bread', 'sleep', 'a stubbed toe', 'laughing until it hurts'];


  /* ---------- home ---------- */
  var HOME = {
    kicker: 'An alternate-history comedy by NightQuill',
    tag: 'The universe killed you for being too brilliant. You out-argued it. Now it has followed you into a rewritten past.',
    chips: [['M17', ''], ['4', 'pasts to wake up in'], ['13', 'people to meet'], ['1', 'universe, travelling with you'], ['0', 'hidden catches']],
    quote: 'Who was I to say no? "No," I said.',
    blurb: [
      'You were the smartest person on Earth. So the universe had you killed. You wake up at a desk, in the middle of nothing, with a contract in front of you. It says you improved Earth too much, too fast. It also says: be free! Pick any world you like!',
      'You say no. You argue with the universe until both of you are too tired to go on, and you win a compromise. You can go back to Earth. Just not yours. A past Earth where one big thing went differently.',
      'Then you wake up in the past, and there is somebody asleep next to you. It\'s the universe. She made herself a body. She has never had knees before, she has never eaten anything, and she has decided to come along.'
    ],
    small: 'Comedy first, wonder second, and a very slow romance third, if you want one. You keep saying you are only doing this to get home.',
    tiles: [
      ['Billions', 'of years old. About twenty, in people terms.'],
      ['1', 'big thing went differently in each past. Everything after it is new.'],
      ['100,000', 'Legend Points opens the way home. Staying is allowed.'],
      ['3 times', 'is how often you read the contract. She watched.']
    ],
    get: [
      ['You are the genius', 'Everything you know is real, and it works. Bring zero to Rome. Fix the first computer program ever written. Teach pirates why limes matter.'],
      ['A universe for a travel buddy', 'Chatty, honest about absolutely everything, and discovering bread. You choose her or him, and what to call them.'],
      ['Legend Points', 'Rumors grow on their own. By dinner the story is always bigger than what you actually did.'],
      ['No history needed', 'She explains anything you ask, and always tells you which part is different from the real thing.'],
      ['A very slow romance, if you want one', 'How hard can it be to date the universe?']
    ]
  };

  /* The list in clause 2. It is long. You may enjoy it for about four seconds. */
  var FIELDS = ['Medicine', 'Medicine again', 'Mathematics', 'Physics', 'Chemistry', 'Engineering', 'Agriculture', 'Clean water', 'Energy', 'Materials', 'Computing', 'Astronomy', 'Languages', 'Music theory', 'Economics', 'Law', 'Architecture', 'Weather', 'Logistics', 'Education', 'Cartography', 'Cooking, slightly', 'Bus timetables', 'That one thing with the bridges', 'and 41 more'];

  /* ---------- how to play ---------- */
  var HOWTO = {
    steps: [
      ['Pick a door', 'Rome, Florence, London or Nassau. Each one is its own start. You wake up there with her next to you and something already happening.'],
      ['Say who you are', 'Your name, how you look, your age (an adult, past thirty) and the subject you were best at. The genius is yours to make.'],
      ['Choose the Universe', 'Her or him, and what you call them. "Universe" is a lot to shout across a street.'],
      ['Decide about the accident', 'How did you die? It was ridiculous. Tell it, or keep it to yourself.'],
      ['Then say what you do', 'Or just type "surprise me".']
    ],
    tips: [
      ['Use what you know', 'Any true fact you bring works, as long as the place has the tools to build it. If it lacks something, that gap is the fun part.'],
      ['Let people talk', 'Points come from rumors, not deeds. Do things in front of people. Do them near whoever gossips the most.'],
      ['Ask her anything', 'She explains every person and custom in a line or two, and says which part is real and which part is the change.'],
      ['Say "don\'t tell me"', 'When you would rather find something out yourself. She will stop and make a face.'],
      ['There is no catch', 'No hidden villain, no trap in the contract, nobody hunting you. Trouble comes from the era and from what people want.'],
      ['Going home is your call', 'At 100,000 the way opens. If you go, your memories of this world are sealed. If you would rather stay, you stay.']
    ]
  };

  /* ---------- quiz: which past is yours ---------- */
  var QUIZ = {
    title: 'Which past should you wake up in?',
    qs: [
      ['Somebody climbs in through your window. You:', [['Ask who is chasing him and how many', 'rome'], ['Ask how he got up the wall, it looks interesting', 'florence'], ['Tell him the window was the inefficient way in', 'london'], ['Offer him a drink and get the whole story', 'nassau']]],
      ['The thing you would fix first:', [['The way everybody counts', 'rome'], ['Whatever that man is trying to fly', 'florence'], ['One wrong step in somebody\'s program', 'london'], ['What the whole crew is eating', 'nassau']]],
      ['Your idea of a good argument:', [['With a ruler who is three moves ahead', 'rome'], ['With a painter who asks more questions than you can answer', 'florence'], ['With an inventor who holds thirty-year grudges', 'london'], ['With a thousand people, settled by a show of hands', 'nassau']]],
      ['She wants to try a food for the first time. You pick:', [['Hot chickpeas and flat bread from a street counter', 'rome'], ['Anything, in a city that takes lunch very seriously', 'florence'], ['A pie from a shop the gentlemen never go to', 'london'], ['A lime, straight off the tree', 'nassau']]]
    ],
    results: {
      rome: 'You like power, puzzles and people who talk too much. Caesar is going to hear about you by the end of the week.',
      florence: 'You like ideas more than sleep. Leonardo is going to follow you around with a notebook.',
      london: 'You like a machine that almost works. Ada Lovelace is going to be very grateful and extremely cross.',
      nassau: 'You like a room where everybody gets a vote and nobody is polite about it. Anne Bonny already approves.'
    }
  };

  return { MEDIA: MEDIA, HOME: HOME, HOWTO: HOWTO, QUIZ: QUIZ, FIELDS: FIELDS, SONGS: SONGS, PLAY_URL: PLAY_URL, CONTRACT: CONTRACT, ARGUE: ARGUE, ENDGAME: ENDGAME, WAKE: WAKE,
    PLACES: PLACES, CAST: CAST, SCALE: SCALE, GOAL: GOAL, RUMORS: RUMORS, NEIGHBORS: NEIGHBORS, ASK: ASK, FIRSTS: FIRSTS };
})();
