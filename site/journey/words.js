/* Every word of the game that is longer than a button. Written by words.py.
   WHAT IS TRUE, and is said nowhere in one piece.
   A hand under the ground holds Ostrelle up, as it held ten cities before. For years its fingers came up through the sand in the south, warm, and the surveyor wrote it down.
   About fifty years ago, in one night, something long and dark fell on it, wound itself round the wrist and bit. The lady in the church window kept a light against it. A piece of that light broke off and fell far away, beside a road; that is where the fox picks it up.
   The hand began to close and to sink with the pain. So came the tides: the clerk's chair was raised eleven times in two years. What the dark thing sheds crawled up from the south at night and drank the lamps, street by street. In the second winter the boats left.
   One stayed to keep the lamps, and gave her place to a boy with a dog. She wrote a letter that was never sent, and left a candle in a window of the Nave.
   Others have come since, in blue, one at a time, with a lantern or a sword, and gone south. None came back.
   WHO IS WHO. Pilchard: the boy of the last boat (toy boat, star); back for four winters. Maud: kept the library, turned the hourglass. Bram: the one the letter and the candle were for; he came too late, and has tried the church every autumn. Marrow: a child then, and the only one who looked down that night. Hesper: the gardener, who locked up and left. Corvin: the boy who helped the surveyor, and still looks for the log.
   The lady is no enemy: she gives her light to whoever can stand before her. He carries it south.
   Nobody asks him to, and nobody tells him this. They talk of their lamps, the cold, a bad night. If a line explains, take it out. A name is only a name: no "so-and-so, who does this". Few relative clauses (who, which, where, that): say the thing and stop. Quiet, and never a joke at the cost of the place. */
const T0={fins:['Waxed fins','Somebody’s initials, nearly worn away. You swim faster.',1],reed:['Diver’s reed','Cut for a smaller arm. Five more seconds under water.',1],jar:['Glow jar','Shake it and the algae wake.',1],
 oldlamp:['Somebody’s lantern',''],hilt:['A broken sword',''],scarf:['Half of a scarf',''],
 key:['Orchard key',''],mug:['Mended mug',''],mask:['Player’s mask',''],candle:['Last candle',''],musicbox:['Music box',''],letter:['A letter, sealed','The wax has kept a thumbprint. It was never sent.'],toyboat:['Pine boat',''],book_closed:['A Short History of the Tide',''],hourglass:['Slow hourglass',''],teapot:['Teapot',''],compass:['Stubborn compass','It points south, wherever you stand, and trembles.'],knight:['White knight',''],crystal:['Warm crystal',''],gem:['Fountain stone',''],vane:['Weathervane',''],map:['Harbour map',''],telescope:['Brass telescope',''],ellipsoid:['Glass ellipsoid',''],
 playbook:['The prompter’s book',''],star:['A tin star',''],hymnal:['Hymn for four frogs',''],moon:['What the moon left',''],herbarium:['The pressed garden',''],tonic:['Gardener’s tonic',''],log:['The surveyor’s log',''],needle:['A needle, or a mast','']};
const PLACES=[['hill','Lantern Hill','',-63,50,30,['fins','key']],['nave','The Long Nave','',1,58,22,['reed','candle']],['rope','Ropewalk','',38,38,19,['musicbox','letter']],['wood','The Standing Wood','',74,56,22,['toyboat']],['square','Mosaic Square','',-6,2,23,['mug','mask']],['library','The Round Library','',-65,3,19,['book_closed','oldlamp','hourglass']],['weir','Weirside','',-66,-24,20,['jar','teapot']],['rows','The Lower Rows','',38,-6,20,['compass','knight']],['deep','The Deep','',72,-1,25,['crystal']],['walks','The Queen’s Walks','',-61,-62,26,['gem']],['quays','The Fish Quays','',20,-58,22,['vane','map']],['rock','The Listening Rock','',61,-42,21,['telescope','ellipsoid']],
 ['marsh','Frogmere','',-139,16,38,['hymnal','moon']],['low','The Low Theatre','',140,2,34,['playbook','scarf','star']],['glass','The Glasshouse','',-26,104,28,['herbarium','hilt','tonic']],['hand','The Open Hand','',26,-108,34,['log','needle']]].map(([id,name,line,x,y,r,has])=>({id,name,line,x,y,r,has}));
/* what can be read, page by page */
const READ={
book_closed:['A Short History of the Tide',
 ['One morning the south steps were wet. Everybody took it for a mistake.'],
 ['The water reached the clerk’s chair. They raised the chair. Eleven times, in two years.','Every noon he measured the sea. The surveyor’s boy asked him, once, to measure the quay.'],
 ['Second winter. In the southern streets the lamps were lit twice a night, then three times. There was no wind.'],
 ['The last chapter is wet. Along the edge, a few words:','“… will not let go. Look how white the …”']],
letter:['A letter, sealed',
 ['Held against the lantern:','“I had a place in the last boat. There was a boy, and a dog. You know I never liked boats.”'],
 ['“Come by day. If it must be night, go from lamp to lamp, and hold yours up to the dead ones. There is a candle in the window.”']],
map:['Harbour map',
 ['The quays, every step drawn, and crossed out, one by one.','West, past the last house: reeds, frogs, a church. Do not ask the way. Listen.'],
 ['South, past the gardens: five rocks.','Beside them, in a child’s writing: not rocks.']],
playbook:['The prompter’s book',
 ['THE LADY IN THE WINDOW. Prompt copy.','Act one. Rain. A traveller, asking for a light. And can you hold it? she says.'],
 ['Act two. They fight until morning. (Laughter.)','In the margin: third lamp from the left, out again. I had filled it myself.'],
 ['Act three. Her own face, in his shield. She stops.','In the margin: do not tell them how it ends.']],
hymnal:['Hymn for four frogs',
 ['For the late ones. To be sung in the water, round the church, in this order.','First, the end of the day.'],
 ['Then the beginning of it, after a long night.','Then the cold side of the sky. Nobody comes from there.'],
 ['Last, the door. Leave it open.']],
herbarium:['The pressed garden',
 ['Plate 4. Water fern. Breathes out at noon.','Plate 11. Lamp mushroom. From under a reading chair.'],
 ['Plate 31. Rose, from the queen’s walks. Cut on the last dry day.'],
 ['Plate 40. No leaf, only its print, as big as the page. Moss, from the south, off the thumb. Warm when picked.'],
 ['Plate 41. Same thumb, a year later. The paper is black.']],
tonic:['The label on the bottle',
 ['GARDENER’S TONIC. For roses, for beans, for too long in the dark. One spoon a week.'],
 ['On the back: after tonight they will have to manage.','Below, in another ink, shakier: they managed.']],
log:['The surveyor’s log',
 ['First spring. South of the gardens, four rocks above the sand.','Sixth spring. Five. They are not rocks.'],
 ['Twelfth spring. The boy and I sat in the palm of it and ate our bread. Warm as a stable.'],
 ['Nineteenth spring. Cold. A mark round the wrist. The fingers have begun to bend.','The south steps were wet this morning.'],
 ['Twenty-first spring. The ground is lower again, by the breadth of a hand. I stayed until dusk. One of the shadows moved.','I am going back tonight. I have told the boy it looks like rain.']]};
/* who else is out here. s: what has been done so far, has(k): what has been found. last: what they say when it is over; after: what they say from then on */
const free_=(s,k)=>!!(s.q&&s.q.wards&&s.q.wards.includes(k)),light_=s=>!!(s.q&&s.q.light);
const FOLK=[
{id:'cat',last:'I saw it from my tub, and I rowed all night.',after:'I slept with the lamp out. First time since I came back.',name:'Pilchard',lines:[()=>'Oh! Is that a sword? A real one? Four winters I’ve been out here, and nobody ever came with a sword.',()=>'There’s nothing to use it on, mind. Not while the sun’s up.',s=>light_(s)?'It wasn’t shining like that before. I’d have said.':s.song?'I heard it, out here in the dark, and stopped rowing. For a moment I thought it was meant for me.':'Do you hear humming, over by the church? It isn’t me.']},
{id:'owl',last:'Like a window, Hesper, late at night, with somebody still awake behind it.',after:'You may sit. I have kept a place dry.',name:'Maud',lines:[s=>free_(s,'library')?'You are still here. Hm.':'The library is closed.',s=>free_(s,'library')?'I could hear a page turn in there this morning. I had forgotten the sound.':'If it is gold you want, the last one looked already. And we are not alone in there.',(s,has)=>!has('book_closed')?'Do not touch the books. You have wet hands.':'You read that one? To the end? What is the last word? I have tried them all.']},
{id:'toad',last:'All those churches, and I always brought the light myself.',after:'One lamp is enough to read the hymn by. I think this is where I stop walking.',name:'Bram',lines:[()=>'Good evening. You startled me. I come for the church, every autumn, and then I go again.',s=>light_(s)?'She has never done that for anyone. May I walk behind you, as far as the step?':s.song?'The door is open. I took one step in, and she asked me something, and I had no answer.':'It will not take a flame. I have brought it one every year. Good night, then.',(s,has)=>light_(s)?'I shall leave my own lamp here, I think. Yours will do for both of us.':has('oldlamp')?'That lantern. It is not yours. We shared bread, one evening. Then south, like the rest.':has('hymnal')?'Begin where the day goes down.':'You have a kind face. Do not stay for the dark.']},
{id:'turt',last:'I counted the lights going out, when I was small. I never thought I’d count one coming on.',after:'Stay a little, if you have the time.',name:'Marrow',lines:[()=>'I don’t know you.',s=>free_(s,'low')?'You went down there. And you came up. I’ll have to get used to you.':'They all ask. Then they go through the houses for spoons. Ask me when it’s quiet. All of it, mind.',(s,has)=>has('scarf')?'Blue. They all wore blue. After the fifth I stopped asking names.':free_(s,'low')?'I sat in our old seats this morning. The water was quite clear.':'You’re in my water.']},
{id:'mole',last:'I followed the others by the sound of the oars. Is it very bright? Tell me what it looks like.',after:'I have a pocket full of their seeds. In spring we’ll see which of them remember.',name:'Hesper',lines:[()=>'Who’s that? I don’t know those oars. Come closer, I don’t see well. Are you hungry?',s=>free_(s,'glass')?'They’ve turned round, all of them. I felt the leaves. Was that you?':'Take care at the glasshouse, dear. The leaves have all turned north. There’s no sun in the north.',(s,has)=>has('hilt')?'Give me your hand. No, the other. No, it’s not you. We planted the south bed together, one spring. It flowered late.':'There are persimmons on the islands. Take them, they only fall.']},
{id:'pie',last:'It is higher. By the breadth of a hand. I measured twice.',after:'I have put the rule away. I come for the view.',name:'Corvin',lines:[()=>'You are standing in my measurement.',s=>light_(s)?'It went under when it saw you coming. I ought to write that down. My hand is not steady enough.':'The map stops here. Eleven years, and not one line more.',(s,has)=>!has('log')?'You have not come across a log? A surveyor’s. I carried the chain.':'So you have read it. It did not rain, that night.']}];
/* what they say when he holds out a thing that was theirs. Nobody thanks him in so many words */
const GIVE={
toyboat:'It had a sail, cut from my brother’s shirt. I wouldn’t get in without the dog. And then a lady got out.',
star:'That was the sky, when I was small. I was cross when they showed me the other one.',
teapot:'You carried that all the way from Weirside? With the lid on? Sit down.',
hourglass:'Once for every reader. The last time, I did not wait for the sand.',
candle:'In the window? All the way down? I was only one spring late.',
musicbox:'There are five notes. She always hummed the last one.',
mask:'Third row. He took it off at the end, and it was the baker.',
mug:'I broke it. My mother mended it. After that it lived on the high shelf.',
tonic:'Oh, my own writing. Both times. One spoon a week! I was so sure of myself.',
key:'The orchard. So I did lock it. Fifty years I’ve lain awake over that.',
knight:'It was my move. It has been my move for fifty years.',
telescope:'I counted the south lamps for him, every evening. You have miscounted, he said. Count again.'};
/* what the old diver tells, when all of them are quiet, and not before. TOLD: what there is to say after it. LEGEND: the words laid on the picture */
const TALE=[()=>'You’ve been busy. It’s so quiet I can hear my own oars.',()=>'I’ll say it now, then. I didn’t like to while they were listening.',()=>'Everyone was looking up, that night. I was looking down. Put your lamp out a moment.'],
 TOLD=[()=>'You have it, haven’t you? In the cloth. I saw it shine when you bent over.',()=>'There’s a window in the church. I always wondered about the gap.'],
 /* from which beat to which */LEGEND=[
  [1.2,4,'It held us up. All of us.'],[4.6,7,'We never asked it why.'],
  [8.2,11,'Seven chains. Nobody ever saw the top of them.'],
  [12,14.6,'Dig deep enough, my mother said, and you’ll hear breathing.'],
  [16.2,18.9,'Then, one night, something else held on.'],[19.8,22.3,'The fingers went one at a time.'],[23.4,26.2,'I counted.'],
  [29.5,31.3,'Morning never came. The water did.'],
  [32.3,34.7,'One light got away.'],[35.3,37.9,'I saw it fall, past the last of the roads.']];
/* Old nets, left when the boats went up, that have gone on fishing for nobody. Who is caught, where, and what is said when the sword has let them go. */
const NETS=[['goldfish',-95,95,5.6,''],['turtle',2,-66,.6,''],['carp',-74,-34,2.1,''],['perch',28,35,.6,''],['ray',79,-11,-11.4,'']],
 NET_={see:'An old net, still fishing.',last:'That was the last net.'};
