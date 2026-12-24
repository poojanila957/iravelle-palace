export const brand = { name: 'Iravelle Palace', tagline: 'Where Still Water Keeps the Light', notice: 'Iravelle Palace is a fictional property created as a design demonstration. No rooms, services or bookings are real.' };
export const nav = [['The Palace','/palace/'],['Stay','/accommodation/'],['Dine','/dining/'],['Experiences','/experiences/'],['Spa','/spa/'],['Celebrations','/celebrations/'],['Gallery','/gallery/']] as const;

export const rooms = [
 { slug:'deluxe', place:'teak', name:'Palace Deluxe Room', size:48, line:'Teak and ivory lime plaster, with a carved window seat over the garden.', text:'A calm first room in the Teak Wing. Morning comes in low across the garden and settles on the window seat.', amenities:['King bed','Window seat','Rain shower and tub','Tea service'], layout:['Sleeping room','Bath','Dressing and entry','Window seat'] },
 { slug:'courtyard-suite', place:'champa', name:'Heritage Courtyard Suite', size:85, line:'Champa-flower inlay and soft terracotta textiles, opening to a veranda on the court.', text:'Living room and bedroom share one long wall of doors. Open them and the courtyard water is the loudest thing in the room.', amenities:['Living room','Private veranda','Soaking tub','Evening lamp-lighting view'], layout:['Private veranda','Living','Bedroom','Bath'] },
 { slug:'royal-executive-suite', place:'tamarind', name:'Royal Executive Suite', size:130, line:'Deep green silk, brass and dark tamarind wood, made for long working stays.', text:'A study that closes, a drawing room that receives, and a terrace for the hour after work.', amenities:['Study','Drawing room','Terrace','Pantry','Butler call'], layout:['Study','Drawing room','Bedroom','Bath','Terrace','Entry and pantry'] },
 { slug:'presidential-villa', place:'vana', name:'Presidential Palace Villa', size:420, line:'Sandstone courts, hand-worked brass and water at every turn.', text:'A walled house within the estate, with its own arrival court, garden and pool.', amenities:['Two bedrooms','Majlis lounge','Dining room','Private pool','Walled garden'], layout:['Arrival court','Majlis lounge','Dining','Bedroom 1','Bedroom 2','Walled garden and pool'] },
];

export interface Venue { name:string; place:string; line:string; text:string }
export const dining: Venue[] = [
 { name:'Cardamom Hall', place:'cardamom', line:'Signature Indian restaurant', text:'Regional cooking served slowly under a high carved hall: spice ground in the morning, breads from the clay oven at night.' },
 { name:'The Amber Room', place:'amber', line:'Fine dining', text:'A small room lit almost entirely by flame. One seating, a set menu that follows the season.' },
 { name:'Lotus Table', place:'lotus', line:'Courtyard dining', text:'An open pavilion standing on water. Lamps float past between courses.' },
 { name:'Canopy Terrace', place:'canopy', line:'Royal afternoon tea', text:'Tea on the roof above the lobby, with the whole axis of the palace laid out below.' },
];
export const experiences: Venue[] = [
 { name:'Ektara Pavilion', place:'ektara', line:'Music and craft', text:'Evening recitals and unhurried craft sessions in a round pavilion near the arrival court.' },
 { name:'The Charbagh', place:'charbagh', line:'Garden walks', text:'Four garden quarters divided by water, at their best just after the morning watering.' },
 { name:'Long Water', place:'longwater', line:'The pool', text:'A long, still pool with shaded daybeds, facing back toward the domes.' },
];
export const spa: Venue[] = [
 { name:'Vanam Spa', place:'vanam', line:'Among the trees', text:'Treatment pavilions around a quiet plunge pool, kept furthest from the sounds of the house.' },
];
export const rituals = [['Water and Neem','An invented cleansing ritual: a warm herbal bath, then cool stone and silence.'],['Evening Lamp','A slow oil massage that ends as the lamps come on along the water.'],['Morning Stillness','Breathing and gentle movement on the lawn before the house wakes.']];
export const celebrations: Venue[] = [
 { name:'Gulmohar Hall', place:'gulmohar', line:'Banquets and weddings', text:'A colonnaded hall opening onto a celebration lawn, with its own approach so the house stays quiet.' },
 { name:'Neem Court', place:'neem', line:'Ceremonies', text:'Vows beside the central basin, with guests seated along the four channels.' },
 { name:'Lotus Table', place:'lotus', line:'Private dinners', text:'The water pavilion reserved for one family table.' },
];
