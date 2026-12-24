// One coordinate system for the whole estate (metres). North is -z. Positions follow the approved master plan.
export type V3 = [number, number, number];
export interface Info { at: V3; title: string; text: string }
export interface Place { id:string; n:number; name:string; facility:string; kind:'walk'|'view'; interior?:boolean;
  map:[number,number]; w:number; d:number; start:{x:number;z:number;yaw:number}; views?:{label:string;x:number;y:number;z:number;yaw:number;pitch:number}[];
  links:string[]; info:Info[] }
const P = (id:string,n:number,name:string,facility:string,map:[number,number],w:number,d:number,links:string[],info:Info[],extra:Partial<Place>={}):Place =>
  ({ id,n,name,facility,map,w,d,links,info,kind:n<=12?'walk':'view', start:{x:0,z:d/2-2,yaw:0}, ...extra });
const i = (x:number,y:number,z:number,title:string,text:string):Info => ({at:[x,y,z],title,text});
const V = (label:string,x:number,y:number,z:number,yaw:number,pitch=0)=>({label,x,y,z,yaw,pitch});
export const places: Place[] = [
 P('sal',1,'Sal Gate','Entrance',[400,520],30,30,['hall'],[i(0,8,-8,'The gate','One tall cusped arch and two domed pavilions frame the arrival.'),i(0,.6,3,'Reflecting pool','The first water of the palace mirrors the gate.'),i(-12,3,0,'Sal trees','Tall sal trees line the forecourt.')],{start:{x:5,z:13,yaw:.2}}),
 P('hall',2,'Hall of Canopies','Grand lobby',[400,440],22,26,['sal','neem','gulmohar','ektara','canopy'],[i(0,5.2,-2,'The canopies','Lengths of forest-green fabric soften the height of the hall.'),i(-7,3,-6,'Carved columns','Warm sandstone columns set the rhythm of the room.'),i(5,1,4,'Arrival lounge','Low brass tables where guests are received.')],{interior:true}),
 P('neem',3,'Neem Court','Royal courtyard',[400,340],30,30,['hall','teak','champa','cardamom','amber'],[i(0,1.2,0,'The basin','Four water channels meet at the heart of the palace.'),i(-9,4,-9,'Neem trees','Shade for the court through the day.'),i(14,3,0,'Arcades','Cusped arches run on all four sides.')],{start:{x:4,z:12,yaw:.3}}),
 P('teak',4,'Teak Wing','Palace Deluxe Room',[190,340],9,7,['neem'],[i(-2,1.2,-1.5,'King bed','Ivory linen on a teak frame.'),i(3.8,1.3,-.5,'Window seat','A carved seat over the garden.')],{interior:true}),
 P('champa',5,'Champa Court','Heritage Courtyard Suite',[610,340],14,9,['neem','tamarind'],[i(3,1.2,-2,'Bedroom','Set to one side of the living room.'),i(0,2.2,-4.3,'Veranda doors','They open on to a private court.'),i(-3,1,0,'Living room','Terracotta textiles and teak.')],{interior:true}),
 P('tamarind',6,'Tamarind Wing','Royal Executive Suite',[610,240],17,11,['champa'],[i(-6,1.3,-3,'Study','A desk that faces the terrace.'),i(0,1,0,'Drawing room','Deep green silk and dark wood.'),i(5.5,1.2,-2,'Bedroom','Beyond the drawing room.')],{interior:true}),
 P('vana',7,'Vana Villa','Presidential Palace Villa',[610,60],30,24,['charbagh'],[i(5,.8,-3,'Private pool','Water inside the walls.'),i(-8,3,-4,'Majlis lounge','An open-sided sitting room.'),i(9,3,5,'Walled garden','Entirely private.')],{start:{x:-2,z:10,yaw:0}}),
 P('cardamom',8,'Cardamom Hall','Signature Indian restaurant',[300,250],18,18,['neem','lotus'],[i(0,1.4,0,'The long table','Set for shared regional dishes.'),i(0,3,-8,'Clay oven wall','Breads arrive straight from the oven.')],{interior:true}),
 P('amber',9,'The Amber Room','Fine dining',[500,250],12,14,['neem','lotus'],[i(0,1.3,-1,'The table','One seating each evening.'),i(-5.6,2,-3,'Lamp niches','The room is lit almost entirely by flame.')],{interior:true}),
 P('lotus',10,'Lotus Table','Courtyard dining',[400,170],26,22,['cardamom','amber','longwater'],[i(0,4.5,-1,'The pavilion','Open on all sides above the water.'),i(8,.5,4,'Floating lamps','Lit as dinner begins.')],{start:{x:0,z:9.5,yaw:0}}),
 P('longwater',11,'Long Water','Swimming pool',[400,85],30,40,['lotus','vanam','charbagh'],[i(0,.5,0,'The Long Water','Thirty metres of still water.'),i(9,1.6,-6,'Daybeds','Shaded along both sides.')],{start:{x:10,z:18,yaw:.35}}),
 P('vanam',12,'Vanam Spa','Spa and wellness',[190,85],24,22,['longwater'],[i(0,.6,0,'Plunge pool','Cool water between treatments.'),i(-7,3,-5,'Treatment pavilions','Open to the trees.')],{start:{x:0,z:9.5,yaw:0}}),
 P('charbagh',13,'The Charbagh','Landscaped gardens',[400,0],40,40,['longwater','vana'],[i(0,1,0,'Four quarters','A garden divided by water.')],{views:[V('South walk',0,2.2,19,0),V('Above the gardens',0,16,28,0,-.5),V('East quarter',17,2.2,6,1.3)]}),
 P('gulmohar',14,'Gulmohar Hall','Banquet hall and lawn',[150,440],34,30,['hall'],[i(0,4,-8,'Banquet hall','Colonnaded and open to the lawn.'),i(0,1,5,'Celebration lawn','Room for a long wedding table.')],{views:[V('The lawn',0,2.4,15,0),V('Head table',0,2,-1,3.14),V('From above',14,11,14,.75,-.45)]}),
 P('ektara',15,'Ektara Pavilion','Cultural pavilion',[650,440],24,24,['hall'],[i(0,3,0,'The pavilion','A round stage for evening recitals.')],{views:[V('Audience',0,1.8,11,0),V('On stage',0,2.2,1,3.14),V('From the side',11,3,2,1.4,-.1)]}),
 P('canopy',16,'Canopy Terrace','Rooftop and afternoon tea',[650,520],22,18,['hall'],[i(0,1.2,0,'Afternoon tea','Served beneath green canopies.')],{views:[V('Tea table',0,1.8,8,0),V('The view north',0,2.4,-7,0,-.12),V('Terrace corner',9,2.2,6,.9,-.15)]}),
];
export const byId = Object.fromEntries(places.map(p=>[p.id,p])) as Record<string,Place>;
export const origin = (p:Place):V3 => [(p.map[0]-400)*0.55, 0, (p.map[1]-300)*0.6];
