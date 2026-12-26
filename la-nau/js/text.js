// Textos bilingües (català primer)
export const T = {
 ca:{doc:'La Nau del Clot en 3D',load:'Carregant el Clot',map:'Mapa',hint0:'Clava la xinxeta al Clot',hintNo:'Una mica més enllà: el Clot és la zona marcada en vermell.',veins:'Qui tens a prop',surt:'Surt del 3D',torna:'Torna al mapa',ant:'Edifici anterior',seg:'Edifici següent',how:'Com s’hi arriba',near:'Acosta’t a la Nau',scroll:'Llisca per entrar',free:'Passeig lliure',tour:'Tornar al recorregut',shoot:'Tirar a cistella',light:'Llum',day:'Dia',night:'Focus',nit:'Nit',help:'Arrossega per mirar. W A S D o fletxes per caminar. Espai per tirar.',helpT:'Arrossega per mirar. Palanca per caminar.',err:'No s’ha pogut carregar la nau. Torna a obrir la pàgina; si passa sovint, prova-ho amb un altre navegador.',nogl:'Aquest navegador no pot mostrar 3D (WebGL 2). Prova-ho amb Chrome, Safari o Firefox actualitzats.',close:'Tancar',credits:'Fonts',src:'Mapa i ortofoto: © Institut Cartogràfic i Geològic de Catalunya, CC BY 4.0. Edificis: © OpenStreetMap contributors, ODbL. Límit del barri: Ajuntament de Barcelona, CC BY. Motor: three.js, MIT.'},
 es:{doc:'La Nau del Clot en 3D',load:'Cargando el Clot',map:'Mapa',hint0:'Clava la chincheta en el Clot',hintNo:'Un poco más allá: el Clot es la zona marcada en rojo.',veins:'Qué hay cerca',surt:'Salir del 3D',torna:'Volver al mapa',ant:'Edificio anterior',seg:'Edificio siguiente',how:'Cómo llegar',near:'Acércate a la Nau',scroll:'Desliza para entrar',free:'Paseo libre',tour:'Volver al recorrido',shoot:'Tirar a canasta',light:'Luz',day:'Día',night:'Focos',nit:'Noche',help:'Arrastra para mirar. W A S D o flechas para caminar. Espacio para tirar.',helpT:'Arrastra para mirar. Palanca para caminar.',err:'No se ha podido cargar la nave. Vuelve a abrir la página; si pasa a menudo, prueba con otro navegador.',nogl:'Este navegador no puede mostrar 3D (WebGL 2). Prueba con Chrome, Safari o Firefox actualizados.',close:'Cerrar',credits:'Fuentes',src:'Mapa y ortofoto: © Institut Cartogràfic i Geològic de Catalunya, CC BY 4.0. Edificios: © OpenStreetMap contributors, ODbL. Límite del barrio: Ajuntament de Barcelona, CC BY. Motor: three.js, MIT.'}};
// parades del recorregut: t = posició al recorregut
export const STOPS = [
 {t:0,  ca:['Barcelona',''],es:['Barcelona','']},
 {t:1,  ca:['El Clot','La Nau és al sud del barri, entre el Parc del Clot i la Gran Via.'],es:['El Clot','La Nau está al sur del barrio, entre el Parc del Clot y la Gran Via.']},
 {t:1.25,ca:['Els veïns de la Nau','Toca un edifici per veure’l de prop.'],es:['Los vecinos de la Nau','Toca un edificio para verlo de cerca.']},
 {t:1.5,ca:['Com s’hi arriba','A peu des de l’estació del Clot: metro L1 i L2, i Rodalies.'],es:['Cómo llegar','A pie desde la estación de Clot: metro L1 y L2, y Rodalies.']},
 {t:2.02,ca:['La Nau','Carrer de la Llacuna, 172. Al costat del Parc del Clot.'],es:['La Nau','Carrer de la Llacuna, 172. Junto al Parc del Clot.']},
 {t:2.62,ca:['Per fora','Façana de totxo, plaça i xiprers, amb la planta real de l’edifici.'],es:['Por fuera','Fachada de ladrillo, plaza y cipreses, con la planta real del edificio.']},
 {t:3.1,ca:['L’entrada','La porta vermella, al final del passeig de xiprers.'],es:['La entrada','La puerta roja, al final del paseo de cipreses.']},
 {t:4.6,ca:['La pista','28 × 15 metres de parquet, sota encavallades blanques.'],es:['La pista','28 × 15 metros de parquet, bajo cerchas blancas.']},
 {t:5.6,ca:['El marcador','Local i visitant, damunt la lona del club.'],es:['El marcador','Local y visitante, sobre la lona del club.']},
 {t:6.6,ca:['La cistella','L’anella, a 3,05 metres. Com a tot arreu.'],es:['La canasta','El aro, a 3,05 metros. Como en todas partes.']},
 {t:7.6,ca:['La grada','Quatre files vermelles al fons.'],es:['La grada','Cuatro filas rojas al fondo.']},
 {t:8.6,ca:['Les banquetes','C.B. Grup Barna, des del 1965.'],es:['Los banquillos','C.B. Grup Barna, desde 1965.']},
 {t:9.6,ca:['El cercle central','Ara, la pilota és teva.'],es:['El círculo central','Ahora, el balón es tuyo.']}];
export const SPOTS = [
 {p:[2.5,6.5,-9.3],f:[5.0,6.2],ca:['Marcador','Es posa al dia quan encistelles en mode lliure.'],es:['Marcador','Se actualiza cuando encestas en modo libre.']},
 {p:[-12.7,3.45,0],f:[4.2,7.2],ca:['Cistella nord','Penja del sostre, amb vidre i marcador de possessió al darrere.'],es:['Canasta norte','Cuelga del techo, con cristal y reloj de posesión detrás.']},
 {p:[-17.6,1.8,2.2],f:[4.2,7.9],ca:['Grada nord','Quatre files de seients vermells i escala lateral.'],es:['Grada norte','Cuatro filas de asientos rojos y escalera lateral.']},
 {p:[-8.3,2.4,9.4],f:[7.9,9.9],ca:['Paret de banquetes','La claraboia de sobre és la llum natural de la nau.'],es:['Pared de banquillos','La claraboya de encima es la luz natural de la nave.']},
 {p:[-20.4,3.4,-3],f:[6.4,7.9],ca:['Fotos dels equips','Desenfocades expressament: hi surten menors.'],es:['Fotos de los equipos','Desenfocadas a propósito: aparecen menores.']}];
// rètols sobre el mapa: p = metres (est, nord) des de la nau
export const LLOCS = [
 {k:'nau',p:[0,0],t:[.8,2.14],ca:['La Nau','Carrer de la Llacuna, 172'],es:['La Nau','Carrer de la Llacuna, 172']},
 {k:'est',p:[-320,191],dy:-24,t:[1.38,1.85],ca:['Estació del Clot'],es:['Estación de Clot']},
 {k:'temps',p:[-245,55],dy:22,t:[1.36,1.8],ca:['{m} min a peu · {d} m'],es:['{m} min a pie · {d} m']},
 {k:'ref',p:[100,-25],t:[1.3,2.14],ca:['Gran Via'],es:['Gran Via']}];
