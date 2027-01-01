// Profils documentés : le rattachement à une organisation indique une fiche ou une carte importée,
// pas un contrat actif. La catégorie de poids peut varier d'un combat à l'autre.
const ATHLETES = {};
const athlete=(name,country,division,category,org,discipline,source='')=>{ATHLETES[name]={country,division,category,org,discipline,source}};
const ufc=(n,c,d,g='Homme',slug='')=>athlete(n,c,d,g,'UFC','MMA',slug?'https://www.ufc.com/athlete/'+slug:'https://www.ufc.com/athletes');
ufc('Benoît Saint Denis','France','Légers','Homme','benoit-saint-denis');
ufc('Ciryl Gane','France','Lourds','Homme','ciryl-gane');
ufc('Nassourdine Imavov','France','Moyens','Homme','nassourdine-imavov');
ufc('Manon Fiorot','France','Mouches','Femme','manon-fiorot');
ufc('Nora Cornolle','France','Coqs','Femme','nora-cornolle');
ufc('Fares Ziam','France','Légers','Homme','fares-ziam');
ufc('Morgan Charrière','France','Plumes','Homme','morgan-charriere');
ufc('William Gomis','France','Plumes','Homme','william-gomis');
ufc('Axel Sola','France','Légers','Homme','axel-sola');
ufc('Salahdine Parnasse','France','Légers','Homme');
ufc('Noah Gugnon','France','Légers','Homme');
FRENCH.push('Axel Sola','Noah Gugnon');
ufc('Islam Makhachev','Russie','Mi-moyens');ufc('Alexander Volkanovski','Australie','Plumes');ufc('Petr Yan','Russie','Coqs');ufc('Justin Gaethje','États-Unis','Légers');ufc('Ilia Topuria','Espagne','Légers');ufc('Joshua Van','Myanmar','Mouches');ufc('Tom Aspinall','Royaume-Uni','Lourds');ufc('Sean Strickland','États-Unis','Moyens');ufc('Alex Pereira','Brésil','Lourds');
ufc('Yair Rodriguez','Mexique','Plumes','Homme','yair-rodriguez');ufc('Steve Garcia','États-Unis','Plumes');
ufc('Daniel Rodriguez','États-Unis','Mi-moyens');ufc('Roberto Soldić','Croatie','Mi-moyens');ufc('Sean Brady','États-Unis','Mi-moyens');ufc('Gabriel Bonfim','Brésil','Mi-moyens');ufc('Pat Sabatini','États-Unis','Plumes');ufc('Vinicius Oliveira','Brésil','Coqs');ufc('Diego Lopes','Brésil','Plumes');ufc('Charles Oliveira','Brésil','Légers');ufc('Sergei Pavlovich','Russie','Lourds');ufc('Brandon Moreno','Mexique','Mouches');ufc('Charles Johnson','États-Unis','Mouches');ufc('Jared Gordon','États-Unis','Légers');ufc('King Green','États-Unis','Légers');
ufc('Michelle Montague','Nouvelle-Zélande','Coqs','Femme','michelle-montague');ufc('Jacqueline Cavalcanti','Portugal','Coqs','Femme');ufc('Angela Hill','États-Unis','Pailles','Femme');ufc('Shanelle Dyer','Royaume-Uni','Pailles','Femme');ufc('Chase Hooper','États-Unis','Légers');ufc('Kyler Phillips','États-Unis','Coqs');ufc('Chris Gutierrez','États-Unis','Coqs');ufc('Junior Tafa','Australie','Lourds');ufc('Manel Kape','Angola','Mouches');ufc('Quillan Salkilld','Australie','Légers');ufc('Joe Pyfer','États-Unis','Moyens');ufc('Bo Nickal','États-Unis','Moyens');
athlete('Taylor Lapilus','France','Coqs','Homme','PFL','MMA','https://pflmma.com/wt-fighter/taylor-lapilus');
athlete('Mitch McKee','États-Unis','Coqs','Homme','PFL','MMA','https://pflmma.com/all-fighter/mitch-mckee');
athlete('Abdoul Abdouraguimov','France / Russie','Mi-moyens','Homme','PFL','MMA','https://pflmma.com/wt-fighter/Abdoul-Abdouraguimov');
athlete('Mathilde Aschenbrenner','France','Pailles','Femme','PFL','MMA','https://pflmma.com/wt-fighter/mathilde-aschenbrenner');
athlete('Miracle Chipito','','Pailles','Femme','PFL','MMA','https://pflmma.com/wt-fighter/mathilde-aschenbrenner');
athlete('Bryan Battle','États-Unis','Moyens','Homme','PFL','MMA');athlete('Fabian Edwards','Royaume-Uni','Moyens','Homme','PFL','MMA');athlete('Alex Lohoré','France','Mi-moyens','Homme','PFL','MMA');athlete('Jack Cartwright','Royaume-Uni','Coqs','Homme','PFL','MMA');athlete('Ciarán Clarke','Irlande','Coqs','Homme','PFL','MMA');
athlete('Cédric Doumbé','France','','Homme','PFL','MMA');athlete('Jake Paul','États-Unis','','Homme','MVP','Boxe');athlete('Alistair Overeem','Pays-Bas','','Homme','MVP','Boxe');athlete('Jimi Manuwa','Royaume-Uni','','Homme','MVP','Boxe');
athlete('Damien Lapilus','France','Plumes','Homme','Hexagone','MMA');athlete('Jade Jorand','France','Pailles','Femme','ARES','MMA');athlete('Kinga Jendrasik','Pologne','Pailles','Femme','ARES','MMA');athlete('Alina Dalaslan','','','Femme','OKTAGON','MMA');athlete('Niamh Kinehan','','','Femme','OKTAGON','MMA');athlete('Veronika Smolková','','','Femme','OKTAGON','MMA');athlete('Jady Menezes','Brésil','','Femme','OKTAGON','MMA');
athlete('Bampara Kouyate','France','Plumes','Homme','ONE','Muay Thai','https://www.onefc.com/athletes/bampara-kouyate/');athlete('Akram Hamidi','France / Algérie','Atomes','Homme','ONE','Muay Thai','https://www.onefc.com/athletes/akram-hamidi/');athlete('Yu Yau Pui','Hong Kong','Atomes','Femme','ONE','Muay Thai','https://www.onefc.com/athletes/yu-yau-pui/');athlete('Kana Morimoto','Japon','Atomes','Femme','ONE','Muay Thai','https://www.onefc.com/videos/round-two-%E2%9C%8C%EF%B8%8F-is-kana-ready-to-repeat-history-against-yu-yau-pui-at-one-fight-night-50/');
athlete('Buakaw Banchamek','Thaïlande','','Homme','K-1','Kickboxing');athlete('Kouzi','Japon','Légers','Homme','K-1','Kickboxing');athlete('Ariel Machado','Brésil','Lourds','Homme','K-1','Kickboxing');athlete('Krzysztof Jotko','Pologne','Moyens','Homme','OKTAGON','MMA');athlete('Makhmud Muradov','Ouzbékistan','Moyens','Homme','OKTAGON','MMA');athlete('Will Fleury','Irlande','Lourds','Homme','OKTAGON','MMA');athlete('Dan Škvor','Tchéquie','Lourds','Homme','OKTAGON','MMA');athlete('Albert Tumenov','Russie','Mi-moyens','Homme','ACA','MMA');athlete('Eduard Vartanyan','Russie','Mi-moyens','Homme','ACA','MMA');athlete('Alexander Shlemenko','Russie','Moyens','Homme','ACA','MMA');athlete('Ramazan Emeev','Russie','Moyens','Homme','ACA','MMA');
athlete('Devin Haney','États-Unis','Mi-moyens','Homme','Top Rank','Boxe');athlete('Liam Paro','Australie','Mi-moyens','Homme','Top Rank','Boxe');athlete('Ryan Garcia','États-Unis','','Homme','Boxe','Boxe');athlete('Teofimo Lopez','États-Unis','','Homme','Boxe','Boxe');athlete('Erislandy Lara','Cuba','Moyens','Homme','Boxe','Boxe');athlete('Tim Tszyu','Australie','Moyens','Homme','Boxe','Boxe');athlete('Jermell Charlo','États-Unis','Moyens','Homme','Boxe','Boxe');athlete('Brian Norman Jr.','États-Unis','Mi-moyens','Homme','Top Rank','Boxe');athlete('Abel Ramos','États-Unis','Mi-moyens','Homme','Top Rank','Boxe');athlete('Liam Wilson','Australie','Super-plumes','Homme','Boxe','Boxe');
const ROSTER_DIR={
 UFC:'https://www.ufc.com/athletes',PFL:'https://pflmma.com/fighters',ONE:'https://www.onefc.com/athletes/',GLORY:'https://glorykickboxing.com/fighters',ARES:'https://www.aresfighting.com/',Hexagone:'https://hexagonemma.fr/',OKTAGON:'https://oktagonmma.com/en/fighters/',ACA:'https://www.aca-mma.com/',RIZIN:'https://jp.rizinff.com/', 'K-1':'https://www.k-1.co.jp/',RISE:'https://rise-rc.com/'
};
Object.assign(PORTRAITS,{
 'Abdoul Abdouraguimov':'https://pflmma-prod.s3.us-east-1.amazonaws.com/fighters/headshots/7141232b787518b6348388ba40c6db88-1-1.png',
 'Nora Cornolle':'https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-04/CORNOLLE_NORA_L_04-12.png?itok=xP0dwot4',
 'Morgan Charrière':'https://www.ufc.com/images/styles/background_image_sm/s3/2024-04/040424-hero-morgan-charriere_GettyImages-1655468968.jpg?h=d1cb525d&itok=eo01EuQc',
 'Axel Sola':'https://www.ufc.com/images/styles/athlete_bio_full_body/s3/2025-09/SOLA_AXEL_L_09-06.png?itok=zv5OfsFm',
 'Manon Fiorot':'https://www.ufc.com/images/styles/athlete_bio_full_body/s3/2025-10/FIOROT_MANON_L_10-18.png?itok=KocRV_ZT',
 'Fares Ziam':'https://ufc.com/images/styles/inline/s3/2024-02/GettyImages-1563567153.jpg?itok=QlH7Cfbl'
});
