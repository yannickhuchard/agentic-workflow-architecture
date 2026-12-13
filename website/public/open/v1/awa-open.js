// AWA: the page that opens a folder of AWA documents. Built from tools/visualization (awa-open-bundle.mjs); Apache-2.0.
window.AWA_OPEN_WORDS = {"en":{"map.customer":"Customer","map.ai_agents":"AI agents","map.people":"People","map.systems":"Systems and robots","map.partners":"Partners","map.milestones":"Milestones","map.ways_out":"Ways out","map.full_size":"Full size","map.map":"Journey map","map.expand":"Expand","open.contents":"Contents","open.files":"Files","open.print":"Print or save as PDF","open.workflows":"Workflows","open.workflows_say":"The work behind the journey: each workflow, its activities in the order they are reached, and who does them.","open.activity":"activity","open.activities":"activities","open.decision":"decision","open.decisions":"decisions","open.close":"Close","open.nothing":"This page holds no journey and no workflow to show.","open.designed":"Designed with Agentic Workflow Architecture. Everything on this page is a design: nothing has been executed.","open.actor.ai_agent":"AI agent","open.actor.human":"Person","open.actor.application":"System","open.actor.robot":"Robot","open.stages":"Stage by stage","open.stages_say":"The map above shows at a glance everything that can happen in each stage. Here the {n} stages read in order: what opens each one, who does what, each decision with the condition of each of its branches (only one branch is taken), the touchpoints the subject lives, and when the stage is complete.","open.legend_activity":"Activity, in the colour of who does it","open.legend_decision":"Decision: only one branch is taken","open.legend_wait":"Waits for an event","open.legend_touchpoint":"Touchpoint","open.legend_moment":"Moment of truth","open.owner":"Owner","open.max_duration":"At most","open.how_starts":"How it starts","open.opens":"The journey opens when the event {event} arrives.","open.launches":"It starts the workflow {name}.","open.enters_on":"The event {event} brings the journey into this stage.","open.after":"When stage {n}, {name}, is complete","open.provided":", provided that {cond}","open.on_enter":"On entering, the workflow {name} starts.","open.starts_on":"The event {event} starts the workflow {name}.","open.workflow":"Workflow","open.not_given":"This workflow is not among the documents of this page.","open.told_at":"Told step by step at stage {n}.","open.start_on":"Starts when the event {event} arrives","open.start_stage":"Starts when the stage opens","open.start":"Starts","open.end":"Ends: {name}","open.wait_time":"Waits {time}","open.publishes":"Publishes the event {event}","open.waits":"Waits for the event {event}","open.same":"Only the event with the same {key} releases it.","open.anyone":"The first event of this type releases it, whoever it is for.","open.timeout":"Without it after {time}, it goes on by the way marked for that.","open.after_timeout":"Nothing after {time}","open.when_arrives":"When it arrives","open.parallel":"At the same time","open.if":"If","open.else_if":"Otherwise, if","open.otherwise":"Otherwise","open.always":"In every case","open.back_to":"Joins {name}, told above","open.decision_title":"Decision","open.ways":"Several ways","open.straight_on":"Nothing more in this branch: straight on.","open.join":"The branches meet again here","open.inbound":"Comes from the subject of the journey","open.outbound":"Goes to the subject of the journey","open.stage_end":"End of the stage","open.done_when":"Complete when {cond}.","open.done_when_work":"Complete when its work is done.","open.milestone":"Milestone: {name}","open.overdue":"Not complete after {time}: the stage is marked stalled.","open.then":"Then stage {n}, {name}","open.ends_here":"The journey is complete here.","open.anytime":"At any moment","open.anytime_say":"These touchpoints belong to no stage: they happen whenever their event arrives.","open.when_event":"When the event {event} arrives.","open.exits_say":"At any stage, these events end the journey.","open.exit":"The event {event} ends the journey: {outcome}.","open.outcome.completed":"completed","open.outcome.abandoned":"abandoned","open.goals_say":"No stage completes with these milestones: they are reached when their condition holds.","open.mood":"Mood","open.mood_say":"From {min} to {max}, starting at {start}. Each rule moves it when its moment comes.","open.mood_at":"At the touchpoint {name}","open.mood_goal":"When {name} is reached","open.mood_waited":"When a wait lasts longer than {time}","open.mood_stalled":"When a stage is stalled","open.mood_stage":"When {name} is complete","open.mood_failed":"When a run fails","open.mood_event":"When the event {event} arrives","open.wait":"wait","open.waits_n":"waits","open.workflows_other":"The workflows among these documents that no stage of a journey names.","open.and":"and","open.or":"or","open.yes":"yes","open.no":"no","open.exists":"is set","open.missing":"is not set","open.unit.year":"year","open.unit.years":"years","open.unit.month":"month","open.unit.months":"months","open.unit.week":"week","open.unit.weeks":"weeks","open.unit.day":"day","open.unit.days":"days","open.unit.hour":"hour","open.unit.hours":"hours","open.unit.minute":"minute","open.unit.minutes":"minutes","open.unit.second":"second","open.unit.seconds":"seconds","open.play.open":"Live the journey","open.play.cta":"Live this journey step by step","open.play.cta_say":"Step into the shoes of who lives the journey, or of someone who moves it on, and follow it one step at a time. At each decision, you choose the branch.","open.play.who":"In whose shoes?","open.play.who_say":"Choose a point of view: the subject who lives the journey, or a person who works in it.","open.play.subject":"the subject","open.play.subject_say":"Lives each stage of the journey","open.play.mine":"Only my moments","open.play.back":"Back","open.play.next":"Next","open.play.auto":"Play","open.play.pause":"Pause","open.play.step":"Step {n}","open.play.you_do":"Your turn","open.play.you_live":"You live this","open.play.meanwhile":"Meanwhile","open.play.you":"you","open.play.waiting":"Waiting","open.play.tells":"Telling others","open.play.ends":"End of the workflow","open.play.choose":"Choose the branch taken","open.play.choose_say":"Only one branch is taken; the others stay on the map.","open.play.stage":"Stage {n} of {of}","open.play.next_stage":"Then stage {n}, {name}","open.play.end":"Journey complete","open.play.end_say":"You followed {n} steps.","open.play.path":"Your path","open.play.no_path":"No choice made yet.","open.play.again":"Play again","open.play.other":"Another point of view","open.play.mood":"Mood of the {name}","open.play.you_are":"You are","open.play.skipped":"{n} steps of others went by"},"fr":{"map.customer":"Client","map.ai_agents":"Agents d’IA","map.people":"Personnes","map.systems":"Systèmes et robots","map.partners":"Partenaires","map.milestones":"Jalons","map.ways_out":"Sorties","map.full_size":"Taille réelle","map.map":"Carte du parcours","map.expand":"Agrandir","open.contents":"Sommaire","open.files":"Fichiers","open.print":"Imprimer ou enregistrer en PDF","open.workflows":"Workflows","open.workflows_say":"Le travail derrière le parcours : chaque workflow, ses activités dans l’ordre où elles sont atteintes, et qui les réalise.","open.activity":"activité","open.activities":"activités","open.decision":"décision","open.decisions":"décisions","open.close":"Fermer","open.nothing":"Cette page ne contient aucun parcours ni aucun workflow à afficher.","open.designed":"Conçu avec Agentic Workflow Architecture. Tout ce que montre cette page est une conception : rien n’a été exécuté.","open.actor.ai_agent":"Agent IA","open.actor.human":"Personne","open.actor.application":"Système","open.actor.robot":"Robot","open.stages":"Étape par étape","open.stages_say":"La carte ci-dessus montre d’un coup d’œil tout ce qui peut arriver à chaque étape. Ici, les {n} étapes se lisent dans l’ordre : ce qui ouvre chacune, qui fait quoi, chaque décision avec la condition de chacune de ses branches (une seule branche est suivie), les points de contact vécus, et quand l’étape est terminée.","open.legend_activity":"Activité, à la couleur de qui la réalise","open.legend_decision":"Décision : une seule branche est suivie","open.legend_wait":"Attend un événement","open.legend_touchpoint":"Point de contact","open.legend_moment":"Moment de vérité","open.owner":"Responsable","open.max_duration":"Durée maximale","open.how_starts":"Comment elle commence","open.opens":"Le parcours s’ouvre quand l’événement {event} arrive.","open.launches":"Il lance le workflow {name}.","open.enters_on":"L’événement {event} fait entrer le parcours dans cette étape.","open.after":"Quand l’étape {n}, {name}, est terminée","open.provided":", à condition que {cond}","open.on_enter":"À l’entrée dans l’étape, le workflow {name} démarre.","open.starts_on":"L’événement {event} lance le workflow {name}.","open.workflow":"Workflow","open.not_given":"Ce workflow ne figure pas parmi les documents de cette page.","open.told_at":"Détaillé pas à pas à l’étape {n}.","open.start_on":"Démarre quand l’événement {event} arrive","open.start_stage":"Démarre à l’ouverture de l’étape","open.start":"Démarre","open.end":"Fin : {name}","open.wait_time":"Attend {time}","open.publishes":"Publie l’événement {event}","open.waits":"Attend l’événement {event}","open.same":"Seul l’événement portant le même {key} le libère.","open.anyone":"Le premier événement de ce type le libère, quel que soit son destinataire.","open.timeout":"Sans lui après {time}, il continue par la branche prévue pour ce cas.","open.after_timeout":"Rien après {time}","open.when_arrives":"Quand il arrive","open.parallel":"En même temps","open.if":"Si","open.else_if":"Sinon, si","open.otherwise":"Sinon","open.always":"Dans tous les cas","open.back_to":"Rejoint {name}, décrit plus haut","open.decision_title":"Décision","open.ways":"Plusieurs voies","open.straight_on":"Rien de plus dans cette branche : on continue.","open.join":"Les branches se rejoignent ici","open.inbound":"Vient du sujet du parcours","open.outbound":"Va vers le sujet du parcours","open.stage_end":"Fin de l’étape","open.done_when":"Terminée quand {cond}.","open.done_when_work":"Terminée quand son travail est fait.","open.milestone":"Jalon : {name}","open.overdue":"Pas terminée après {time} : l’étape est signalée bloquée.","open.then":"Puis l’étape {n}, {name}","open.ends_here":"Le parcours se termine ici.","open.anytime":"À tout moment","open.anytime_say":"Ces points de contact n’appartiennent à aucune étape : ils ont lieu dès que leur événement arrive.","open.when_event":"Quand l’événement {event} arrive.","open.exits_say":"À n’importe quelle étape, ces événements terminent le parcours.","open.exit":"L’événement {event} termine le parcours : {outcome}.","open.outcome.completed":"terminé","open.outcome.abandoned":"abandonné","open.goals_say":"Aucune étape ne se termine sur ces jalons : ils sont atteints quand leur condition est vraie.","open.mood":"Humeur","open.mood_say":"De {min} à {max}, en partant de {start}. Chaque règle la fait varier quand son moment arrive.","open.mood_at":"Au point de contact {name}","open.mood_goal":"Quand {name} est atteint","open.mood_waited":"Quand une attente dépasse {time}","open.mood_stalled":"Quand une étape est bloquée","open.mood_stage":"Quand {name} est terminée","open.mood_failed":"Quand une exécution échoue","open.mood_event":"Quand l’événement {event} arrive","open.wait":"attente","open.waits_n":"attentes","open.workflows_other":"Les workflows de ces documents qu’aucune étape d’un parcours ne nomme.","open.and":"et","open.or":"ou","open.yes":"oui","open.no":"non","open.exists":"est renseigné","open.missing":"n’est pas renseigné","open.unit.year":"an","open.unit.years":"ans","open.unit.month":"mois","open.unit.months":"mois","open.unit.week":"semaine","open.unit.weeks":"semaines","open.unit.day":"jour","open.unit.days":"jours","open.unit.hour":"heure","open.unit.hours":"heures","open.unit.minute":"minute","open.unit.minutes":"minutes","open.unit.second":"seconde","open.unit.seconds":"secondes","open.play.open":"Vivre le parcours","open.play.cta":"Vivre ce parcours pas à pas","open.play.cta_say":"Mettez-vous dans les chaussures de celui qui vit le parcours, ou d’une personne qui le fait avancer, et suivez-le pas à pas. À chaque décision, c’est vous qui choisissez la branche.","open.play.who":"Dans les chaussures de qui ?","open.play.who_say":"Choisissez un point de vue : le sujet qui vit le parcours, ou une personne qui y travaille.","open.play.subject":"le sujet","open.play.subject_say":"Vit chaque étape du parcours","open.play.mine":"Seulement mes moments","open.play.back":"Précédent","open.play.next":"Suivant","open.play.auto":"Lecture","open.play.pause":"Pause","open.play.step":"Pas {n}","open.play.you_do":"À vous","open.play.you_live":"Vous le vivez","open.play.meanwhile":"Pendant ce temps","open.play.you":"vous","open.play.waiting":"On attend","open.play.tells":"On prévient","open.play.ends":"Fin du workflow","open.play.choose":"Choisissez la branche suivie","open.play.choose_say":"Une seule branche est suivie ; les autres restent sur la carte.","open.play.stage":"Étape {n} sur {of}","open.play.next_stage":"Puis l’étape {n}, {name}","open.play.end":"Parcours terminé","open.play.end_say":"Vous avez suivi {n} pas.","open.play.path":"Votre chemin","open.play.no_path":"Aucun choix pour l’instant.","open.play.again":"Rejouer","open.play.other":"Un autre point de vue","open.play.mood":"Humeur du {name}","open.play.you_are":"Vous êtes","open.play.skipped":"{n} pas des autres sont passés"},"de":{"map.customer":"Kunde","map.ai_agents":"KI-Agenten","map.people":"Menschen","map.systems":"Systeme und Roboter","map.partners":"Partner","map.milestones":"Meilensteine","map.ways_out":"Ausstiege","map.full_size":"Originalgröße","map.map":"Karte der Customer Journey","map.expand":"Vergrößern","open.contents":"Inhalt","open.files":"Dateien","open.print":"Drucken oder als PDF speichern","open.workflows":"Workflows","open.workflows_say":"Die Arbeit hinter der Customer Journey: jeder Workflow, seine Aktivitäten in der Reihenfolge, in der sie erreicht werden, und wer sie ausführt.","open.activity":"Aktivität","open.activities":"Aktivitäten","open.decision":"Entscheidung","open.decisions":"Entscheidungen","open.close":"Schließen","open.nothing":"Diese Seite enthält keine Customer Journey und keinen Workflow zum Anzeigen.","open.designed":"Entworfen mit Agentic Workflow Architecture. Alles auf dieser Seite ist ein Entwurf: Nichts wurde ausgeführt.","open.actor.ai_agent":"KI-Agent","open.actor.human":"Person","open.actor.application":"System","open.actor.robot":"Roboter","open.stages":"Phase für Phase","open.stages_say":"Die Karte oben zeigt auf einen Blick alles, was in jeder Phase geschehen kann. Hier lesen sich die {n} Phasen der Reihe nach: was jede eröffnet, wer was tut, jede Entscheidung mit der Bedingung jedes ihrer Zweige (nur ein Zweig wird genommen), die erlebten Kontaktpunkte und wann die Phase abgeschlossen ist.","open.legend_activity":"Aktivität, in der Farbe dessen, der sie ausführt","open.legend_decision":"Entscheidung: nur ein Zweig wird genommen","open.legend_wait":"Wartet auf ein Ereignis","open.legend_touchpoint":"Kontaktpunkt","open.legend_moment":"Moment der Wahrheit","open.owner":"Verantwortlich","open.max_duration":"Höchstens","open.how_starts":"Wie sie beginnt","open.opens":"Die Journey beginnt, wenn das Ereignis {event} eintrifft.","open.launches":"Es startet den Workflow {name}.","open.enters_on":"Das Ereignis {event} bringt die Journey in diese Phase.","open.after":"Wenn Phase {n}, {name}, abgeschlossen ist","open.provided":", sofern {cond}","open.on_enter":"Beim Eintritt startet der Workflow {name}.","open.starts_on":"Das Ereignis {event} startet den Workflow {name}.","open.workflow":"Workflow","open.not_given":"Dieser Workflow ist nicht unter den Dokumenten dieser Seite.","open.told_at":"Schritt für Schritt erzählt in Phase {n}.","open.start_on":"Beginnt, wenn das Ereignis {event} eintrifft","open.start_stage":"Beginnt, wenn die Phase öffnet","open.start":"Beginnt","open.end":"Ende: {name}","open.wait_time":"Wartet {time}","open.publishes":"Veröffentlicht das Ereignis {event}","open.waits":"Wartet auf das Ereignis {event}","open.same":"Nur das Ereignis mit demselben {key} gibt ihn frei.","open.anyone":"Das erste Ereignis dieser Art gibt ihn frei, für wen es auch ist.","open.timeout":"Ohne es nach {time} geht es auf dem dafür vorgesehenen Weg weiter.","open.after_timeout":"Nichts nach {time}","open.when_arrives":"Wenn es eintrifft","open.parallel":"Gleichzeitig","open.if":"Wenn","open.else_if":"Sonst, wenn","open.otherwise":"Sonst","open.always":"In jedem Fall","open.back_to":"Führt zu {name}, oben beschrieben","open.decision_title":"Entscheidung","open.ways":"Mehrere Wege","open.straight_on":"Nichts weiter in diesem Zweig: es geht weiter.","open.join":"Hier treffen sich die Zweige wieder","open.inbound":"Kommt vom Gegenstand der Journey","open.outbound":"Geht an den Gegenstand der Journey","open.stage_end":"Ende der Phase","open.done_when":"Abgeschlossen, wenn {cond}.","open.done_when_work":"Abgeschlossen, wenn ihre Arbeit getan ist.","open.milestone":"Meilenstein: {name}","open.overdue":"Nach {time} nicht abgeschlossen: die Phase gilt als blockiert.","open.then":"Dann Phase {n}, {name}","open.ends_here":"Die Journey endet hier.","open.anytime":"Jederzeit","open.anytime_say":"Diese Kontaktpunkte gehören zu keiner Phase: sie geschehen, sobald ihr Ereignis eintrifft.","open.when_event":"Wenn das Ereignis {event} eintrifft.","open.exits_say":"In jeder Phase beenden diese Ereignisse die Journey.","open.exit":"Das Ereignis {event} beendet die Journey: {outcome}.","open.outcome.completed":"abgeschlossen","open.outcome.abandoned":"abgebrochen","open.goals_say":"Keine Phase schließt mit diesen Meilensteinen ab: sie sind erreicht, wenn ihre Bedingung gilt.","open.mood":"Stimmung","open.mood_say":"Von {min} bis {max}, beginnend bei {start}. Jede Regel verändert sie, wenn ihr Moment kommt.","open.mood_at":"Am Kontaktpunkt {name}","open.mood_goal":"Wenn {name} erreicht ist","open.mood_waited":"Wenn ein Warten länger als {time} dauert","open.mood_stalled":"Wenn eine Phase blockiert ist","open.mood_stage":"Wenn {name} abgeschlossen ist","open.mood_failed":"Wenn eine Ausführung scheitert","open.mood_event":"Wenn das Ereignis {event} eintrifft","open.wait":"Wartepunkt","open.waits_n":"Wartepunkte","open.workflows_other":"Die Workflows dieser Dokumente, die keine Phase einer Journey nennt.","open.and":"und","open.or":"oder","open.yes":"ja","open.no":"nein","open.exists":"ist gesetzt","open.missing":"ist nicht gesetzt","open.unit.year":"Jahr","open.unit.years":"Jahre","open.unit.month":"Monat","open.unit.months":"Monate","open.unit.week":"Woche","open.unit.weeks":"Wochen","open.unit.day":"Tag","open.unit.days":"Tage","open.unit.hour":"Stunde","open.unit.hours":"Stunden","open.unit.minute":"Minute","open.unit.minutes":"Minuten","open.unit.second":"Sekunde","open.unit.seconds":"Sekunden","open.play.open":"Die Journey erleben","open.play.cta":"Diese Journey Schritt für Schritt erleben","open.play.cta_say":"Versetzen Sie sich in die Lage dessen, der die Journey erlebt, oder einer Person, die sie voranbringt, und folgen Sie ihr Schritt für Schritt. Bei jeder Entscheidung wählen Sie den Zweig.","open.play.who":"In wessen Schuhen?","open.play.who_say":"Wählen Sie eine Sicht: den Gegenstand, der die Journey erlebt, oder eine Person, die darin arbeitet.","open.play.subject":"der Gegenstand","open.play.subject_say":"Erlebt jede Phase der Journey","open.play.mine":"Nur meine Momente","open.play.back":"Zurück","open.play.next":"Weiter","open.play.auto":"Abspielen","open.play.pause":"Pause","open.play.step":"Schritt {n}","open.play.you_do":"Sie sind dran","open.play.you_live":"Sie erleben das","open.play.meanwhile":"Währenddessen","open.play.you":"Sie","open.play.waiting":"Es wird gewartet","open.play.tells":"Andere werden benachrichtigt","open.play.ends":"Ende des Workflows","open.play.choose":"Wählen Sie den genommenen Zweig","open.play.choose_say":"Nur ein Zweig wird genommen; die anderen bleiben auf der Karte.","open.play.stage":"Phase {n} von {of}","open.play.next_stage":"Dann Phase {n}, {name}","open.play.end":"Journey abgeschlossen","open.play.end_say":"Sie sind {n} Schritten gefolgt.","open.play.path":"Ihr Weg","open.play.no_path":"Noch keine Wahl getroffen.","open.play.again":"Noch einmal","open.play.other":"Eine andere Sicht","open.play.mood":"Stimmung: {name}","open.play.you_are":"Sie sind","open.play.skipped":"{n} Schritte anderer sind vergangen"},"lb":{"map.customer":"Client","map.ai_agents":"KI-Agenten","map.people":"Leit","map.systems":"Systemer a Roboteren","map.partners":"Partner","map.milestones":"Meilesteng","map.ways_out":"Ausstiger","map.full_size":"Original-Gréisst","map.map":"Kaart vum Parcours","map.expand":"Vergréisseren","open.contents":"Inhalt","open.files":"Fichieren","open.print":"Drécken oder als PDF späicheren","open.workflows":"Workflows","open.workflows_say":"D’Aarbecht hannert dem Parcours: all Workflow, seng Aktivitéiten an der Reiefolleg, an där se erreecht ginn, a wien se mécht.","open.activity":"Aktivitéit","open.activities":"Aktivitéiten","open.decision":"Decisioun","open.decisions":"Decisiounen","open.close":"Zoumaachen","open.nothing":"Op dëser Säit ass kee Parcours a kee Workflow fir ze weisen.","open.designed":"Entworf mat Agentic Workflow Architecture. Alles op dëser Säit ass en Entworf: Näischt gouf ausgefouert.","open.actor.ai_agent":"KI-Agent","open.actor.human":"Persoun","open.actor.application":"System","open.actor.robot":"Roboter","open.stages":"Etapp fir Etapp","open.stages_say":"D'Kaart uewendriwwer weist op ee Bléck alles, wat an all Etapp geschéie kann. Hei liesen sech déi {n} Etappen an der Rei: wat all eng opmécht, wien wat mécht, all Decisioun mat der Konditioun vun all hire Brancher (nëmmen eng Branche gëtt geholl), déi erlieft Kontaktpunkten, a wéini d'Etapp fäerdeg ass.","open.legend_activity":"Aktivitéit, an der Faarf vun deem, deen se mécht","open.legend_decision":"Decisioun: nëmmen eng Branche gëtt geholl","open.legend_wait":"Waart op en Event","open.legend_touchpoint":"Kontaktpunkt","open.legend_moment":"Moment vun der Wourecht","open.owner":"Verantwortlech","open.max_duration":"Héchstens","open.how_starts":"Wéi se ufänkt","open.opens":"De Parcours fänkt un, wann den Event {event} ukënnt.","open.launches":"En start de Workflow {name}.","open.enters_on":"Den Event {event} bréngt de Parcours an dës Etapp.","open.after":"Wann d'Etapp {n}, {name}, fäerdeg ass","open.provided":", virausgesat datt {cond}","open.on_enter":"Beim Erakommen start de Workflow {name}.","open.starts_on":"Den Event {event} start de Workflow {name}.","open.workflow":"Workflow","open.not_given":"Dëse Workflow ass net ënnert den Dokumenter vun dëser Säit.","open.told_at":"Schrëtt fir Schrëtt erzielt an der Etapp {n}.","open.start_on":"Fänkt un, wann den Event {event} ukënnt","open.start_stage":"Fänkt un, wann d'Etapp opgeet","open.start":"Fänkt un","open.end":"Enn: {name}","open.wait_time":"Waart {time}","open.publishes":"Publizéiert den Event {event}","open.waits":"Waart op den Event {event}","open.same":"Nëmmen den Event mam selwechten {key} léist en aus.","open.anyone":"Den éischten Event vun dëser Aart léist en aus, fir wien en och ass.","open.timeout":"Ouni en no {time} geet et iwwer de Wee weider, deen dofir virgesinn ass.","open.after_timeout":"Näischt no {time}","open.when_arrives":"Wann en ukënnt","open.parallel":"Gläichzäiteg","open.if":"Wann","open.else_if":"Soss, wann","open.otherwise":"Soss","open.always":"An all Fall","open.back_to":"Féiert op {name}, uewen erkläert","open.decision_title":"Decisioun","open.ways":"E puer Weeër","open.straight_on":"Näischt méi an dëser Branche: et geet weider.","open.join":"Hei treffen d'Branchen sech erëm","open.inbound":"Kënnt vum Sujet vum Parcours","open.outbound":"Geet un de Sujet vum Parcours","open.stage_end":"Enn vun der Etapp","open.done_when":"Fäerdeg, wann {cond}.","open.done_when_work":"Fäerdeg, wann hir Aarbecht gemaach ass.","open.milestone":"Meilesteen: {name}","open.overdue":"No {time} net fäerdeg: d'Etapp gëtt als blockéiert gemellt.","open.then":"Dann d'Etapp {n}, {name}","open.ends_here":"De Parcours ass hei fäerdeg.","open.anytime":"Zu all Moment","open.anytime_say":"Dës Kontaktpunkten gehéieren zu kenger Etapp: si geschéien, soubal hiren Event ukënnt.","open.when_event":"Wann den Event {event} ukënnt.","open.exits_say":"An all Etapp schléissen dës Eventer de Parcours of.","open.exit":"Den Event {event} schléisst de Parcours of: {outcome}.","open.outcome.completed":"fäerdeg","open.outcome.abandoned":"opginn","open.goals_say":"Keng Etapp schléisst mat dëse Meilesteng of: si sinn erreecht, wann hir Konditioun stëmmt.","open.mood":"Stëmmung","open.mood_say":"Vun {min} bis {max}, ugefaange bei {start}. All Regel ännert se, wann hire Moment kënnt.","open.mood_at":"Um Kontaktpunkt {name}","open.mood_goal":"Wann {name} erreecht ass","open.mood_waited":"Wann eng Waardezäit méi laang wéi {time} dauert","open.mood_stalled":"Wann eng Etapp blockéiert ass","open.mood_stage":"Wann {name} fäerdeg ass","open.mood_failed":"Wann eng Ausféierung feelt","open.mood_event":"Wann den Event {event} ukënnt","open.wait":"Waardepunkt","open.waits_n":"Waardepunkten","open.workflows_other":"D'Workflowe vun dësen Dokumenter, déi keng Etapp vun engem Parcours nennt.","open.and":"an","open.or":"oder","open.yes":"jo","open.no":"neen","open.exists":"ass gesat","open.missing":"ass net gesat","open.unit.year":"Joer","open.unit.years":"Joer","open.unit.month":"Mount","open.unit.months":"Méint","open.unit.week":"Woch","open.unit.weeks":"Wochen","open.unit.day":"Dag","open.unit.days":"Deeg","open.unit.hour":"Stonn","open.unit.hours":"Stonnen","open.unit.minute":"Minutt","open.unit.minutes":"Minutten","open.unit.second":"Sekonn","open.unit.seconds":"Sekonnen","open.play.open":"De Parcours erliewen","open.play.cta":"Dëse Parcours Schrëtt fir Schrëtt erliewen","open.play.cta_say":"Setzt Iech an d'Schong vun deem, deen de Parcours erlieft, oder vun enger Persoun, déi e virubréngt, a verfollegt e Schrëtt fir Schrëtt. Bei all Decisioun wielt Dir d'Branche.","open.play.who":"An de Schong vu wiem?","open.play.who_say":"Wielt e Standpunkt: de Sujet, deen de Parcours erlieft, oder eng Persoun, déi do schafft.","open.play.subject":"de Sujet","open.play.subject_say":"Erlieft all Etapp vum Parcours","open.play.mine":"Nëmme meng Momenter","open.play.back":"Zréck","open.play.next":"Weider","open.play.auto":"Ofspillen","open.play.pause":"Paus","open.play.step":"Schrëtt {n}","open.play.you_do":"Dir sidd drun","open.play.you_live":"Dir erlieft dat","open.play.meanwhile":"Wärenddeem","open.play.you":"Dir","open.play.waiting":"Et gëtt gewaart","open.play.tells":"Anerer ginn informéiert","open.play.ends":"Enn vum Workflow","open.play.choose":"Wielt d'Branche, déi geholl gëtt","open.play.choose_say":"Nëmmen eng Branche gëtt geholl; déi aner bleiwen op der Kaart.","open.play.stage":"Etapp {n} vun {of}","open.play.next_stage":"Dann d'Etapp {n}, {name}","open.play.end":"Parcours fäerdeg","open.play.end_say":"Dir sidd {n} Schrëtt gefollegt.","open.play.path":"Äre Wee","open.play.no_path":"Nach keng Wiel gemaach.","open.play.again":"Nach eng Kéier","open.play.other":"En anere Standpunkt","open.play.mood":"Stëmmung: {name}","open.play.you_are":"Dir sidd","open.play.skipped":"{n} Schrëtt vun aneren sinn erriwwer"}};
// The map of a journey on one page: its stages side by side, who does what in each, its milestones and how it ends.
// The journey climbs: one step up for each stage that reaches a milestone. Below, each actor is a line that starts where they come in.
// No model, no clock, no network: the same map always gives the same page. In a browser: window.AWA_MAP; in Node: require.
//
//   { title, description?, stages: ["Application", ...],
//     phases?:  ["Evaluation", "Evaluation", "Decision", ...]        one per stage; equal neighbours are drawn as one
//     lanes:    [{ name, kind?: "milestone", cells: ["text", null, ...] }]   one cell per stage; a line break starts a new item
//     sections?: [{ title, text }] }                                 below the map; a line that starts with "- " is a list item
//
// from_journey() drafts one from a journey, its workflows and, where there are, its records. html() writes it, mount() shows it.
// The colours and fonts are the custom properties of the page around it (awa-brand.js), else AWA's own.
(function () {
'use strict';
const list = x => (Array.isArray(x) ? x : []), str = x => (typeof x === 'string' ? x : x === undefined || x === null ? '' : String(x));
const esc = s => str(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------------------------------------------------------------- a map from a journey

// The words a drafted map and its frame say; a page or a server in another language gives its own (journey.html, the MCP server)
const WORDS = { customer: 'Customer', ai_agents: 'AI agents', people: 'People', systems: 'Systems and robots', partners: 'Partners', milestones: 'Milestones', ways_out: 'Ways out', full_size: 'Full size', map: 'Journey map', expand: 'Expand' };
const words_of = given => ({ ...WORDS, ...Object.fromEntries(Object.entries(given || {}).filter(([k, v]) => k in WORDS && typeof v === 'string' && v)) });
const sentence = s => { const t = str(s).trim(); return t ? t[0].toUpperCase() + t.slice(1) : t; };

/**
 * @param journey    the journey's definition
 * @param workflows  the definitions of the workflows it refers to
 * @param instances  its records ({ instance, runs }), if any. They say in which stage each moment and activity took place;
 *                   without one, an activity stands in the first stage that lists its workflow.
 */
function from_journey(journey, workflows, instances, words) {
    const W = words_of(words), OF_ACTOR = { ai_agent: W.ai_agents, human: W.people, application: W.systems, robot: W.systems };
    const stages = list(journey.stages), index = new Map(stages.map((s, i) => [s.id, i]));
    const votes = new Map();
    const vote = (key, i) => { if (i === undefined) return; const v = votes.get(key) || votes.set(key, new Map()).get(key); v.set(i, (v.get(i) || 0) + 1); };
    const seen = key => { const v = votes.get(key); return v && [...v].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]; };
    for (const { instance, runs } of list(instances)) {
        for (const e of list(instance && instance.events)) {
            if (e.type === 'journey.touchpoint' && e.data) vote('t:' + e.data.touchpoint_id, index.get(e.stage_id));
            if (e.type === 'journey.goal_reached' && e.data) vote('g:' + (e.data.goal_id || e.data.goal), index.get(e.stage_id));
        }
        // Work belongs to the stage it started in. Work that starts at the instant one stage ends and the next begins
        // belongs to the next one, and a stage left the instant it was entered holds none. Work whose result carried the
        // journey through several stages at once belongs to the stage that result led to
        const history = list(instance && instance.stage_history);
        const at = time => { const s = history.find(h => h.entered_at <= time && (!h.left_at || h.left_at > time)); return s && index.get(s.stage_id); };
        const passed = time => history.filter(h => h.left_at === time).length;
        for (const run of list(runs)) {
            const started = new Map();
            for (const e of list(run.events)) {
                if (e.type === 'activity.started') started.set(e.node_name, e.time);
                if (e.type === 'activity.completed' && started.has(e.node_name)) {
                    const from = started.get(e.node_name), moved = passed(e.time) > 1 && history.some(h => h.left_at === e.time && h.entered_at <= from);
                    vote(`a:${run.workflow_id}:${e.node_name}`, at(moved ? e.time : from)); started.delete(e.node_name);
                }
            }
            for (const [name, time] of started) vote(`a:${run.workflow_id}:${name}`, at(time));          // still running when the record was taken
        }
    }

    const lanes = new Map(), put = (lane, i, text) => {
        const cells = lanes.get(lane) || lanes.set(lane, stages.map(() => [])).get(lane);
        if (text && !cells[i].includes(text)) cells[i].push(text);
    };
    const subject = sentence(journey.subject && journey.subject.name) || W.customer;
    const work = new Map(), waits = new Map();                       // where each activity, and each event waited for, stands
    const placed = [];
    for (const w of list(workflows)) {
        const first = stages.findIndex(s => list(s.workflows).includes(w.id)), trigger = list(journey.triggers).find(t => t.start_workflow === w.id);
        if (first < 0 && !trigger) continue;
        const home = Math.max(first, 0);
        // Work no record shows stands with the work that leads to it
        const before = new Map(), name = new Map(list(w.activities).map(a => [a.id, a.name])), nodes = new Map();
        for (const e of list(w.edges)) before.set(e.target_id, [...(before.get(e.target_id) || []), e.source_id]);
        const stand = id => {
            if (nodes.has(id)) return nodes.get(id);
            nodes.set(id, undefined);
            const found = name.has(id) ? seen(`a:${w.id}:${name.get(id)}`) : undefined, led = found === undefined ? list(before.get(id)).map(stand).filter(i => i !== undefined) : [];
            nodes.set(id, found ?? (led.length ? Math.max(...led) : undefined));
            return nodes.get(id);
        };
        for (const a of in_order(w)) {
            const i = stand(a.id) ?? home;
            work.set(a.name, i); placed.push([OF_ACTOR[a.actor_type] || W.people, i, a.name]);
        }
        for (const e of list(w.events)) if (e.event_definition && e.event_definition.name) waits.set(e.event_definition.name, home);
    }
    for (const t of list(journey.touchpoints)) {
        const on = t.on || {}, i = seen('t:' + t.id) ?? work.get(on.activity) ?? waits.get(on.event) ?? 0;
        put(t.party && t.party !== 'subject' ? W.partners : subject, i, t.party && t.party !== 'subject' ? `${sentence(t.party)}: ${t.name}` : t.name);
    }
    for (const name of [W.ai_agents, W.people, W.systems]) for (const [lane, i, text] of placed) if (lane === name) put(lane, i, text);
    const order = [subject, W.ai_agents, W.people, W.systems, W.partners].filter(name => lanes.has(name));
    for (const g of list(journey.goals)) put(W.milestones, goal_stage(journey, g) ?? seen('g:' + g.id) ?? stages.length - 1, g.name || g.id);
    const exits = list(journey.exits).map(x => `- ${x.reason || x.event}`);
    return {
        title: str(journey.name), description: str(journey.description), stages: stages.map(s => str(s.name || s.id)),
        lanes: [...order.map(name => ({ name, cells: lanes.get(name).map(c => c.join('\n') || null) })),
            ...(lanes.has(W.milestones) ? [{ name: W.milestones, kind: 'milestone', cells: lanes.get(W.milestones).map(c => c.join('\n') || null) }] : [])],
        sections: exits.length ? [{ title: W.ways_out, text: exits.join('\n') }] : [],
    };
}
/**
 * The stage a goal is reached in, from the definition alone: the first stage whose completion condition establishes the
 * whole goal, every condition the goal joins with && among those the stage's condition joins ("delivered == true" is not
 * enough for "delivered == true && veto != true"). Undefined when no stage says; an expression with || is never inferred.
 */
function goal_stage(journey, goal) {
    const parts = text => (/\|\|/.test(text) ? null : text.split('&&').map(p => p.trim().replace(/^\((.*)\)$/, '$1').replace(/\s+/g, ' ').trim()).filter(Boolean));
    const want = parts(str(goal && goal.expression));
    if (!want || !want.length) return undefined;
    const at = list(journey.stages).findIndex(s => { const has = s.complete_when ? parts(str(s.complete_when)) : null; return !!has && want.every(p => has.includes(p)); });
    return at >= 0 ? at : undefined;
}
/** A workflow's activities in the order they are reached from its start */
function in_order(w) {
    const rank = new Map(), queue = list(w.events).filter(e => e.event_type === 'start').map(e => e.id);
    for (let k = 0; k < queue.length; k++) { if (rank.has(queue[k])) continue; rank.set(queue[k], rank.size); for (const e of list(w.edges)) if (e.source_id === queue[k] && !rank.has(e.target_id)) queue.push(e.target_id); }
    return [...list(w.activities)].sort((a, b) => (rank.get(a.id) ?? 1e6) - (rank.get(b.id) ?? 1e6));
}

// ---------------------------------------------------------------- the page

const PAD = 72, STEP = 56, LOW = 44;      // the page's margin, the height of a step, the ground under the first one
const CSS = `.awa-map{--m-ground:var(--bg,light-dark(#f5f6f8,#0b0f19));--m-ink:var(--text,light-dark(#0f172a,#f8fafc));--m-soft:var(--soft,light-dark(#334155,#cbd5e1));
--m-mass:var(--accent-fill,light-dark(#4338ca,#4f46e5));--m-on:var(--on-accent,#fff);--m-edge:color-mix(in srgb,var(--m-on) 62%,var(--m-mass));--m-display:var(--font-display,'Space Grotesk',Inter,system-ui,sans-serif);
position:relative;display:flex;flex-direction:column;min-height:0;background:var(--m-ground);color:var(--m-ink);font-family:var(--font-body,Inter,system-ui,-apple-system,'Segoe UI',sans-serif)}
.awa-map *,.awa-map ::before,.awa-map ::after{box-sizing:border-box}
.am-bar{position:absolute;z-index:1;top:12px;right:22px;display:flex;gap:8px}
.am-bar button{font:600 13px/1 var(--font-body,system-ui,sans-serif);color:var(--m-ink);background:var(--m-ground);border:1px solid color-mix(in srgb,var(--m-ink) 30%,transparent);border-radius:8px;padding:0 12px;min-height:34px;cursor:pointer}
.am-bar button:hover{background:color-mix(in srgb,var(--m-ink) 10%,var(--m-ground))}.am-bar button:focus-visible,.am-sheet:focus-visible{outline:2px solid var(--m-edge);outline-offset:-2px}
.am-sheet{overflow:auto;min-height:0;flex:1}
:where(.am-page) :is(h1,h2,p,ul,ol){margin:0;padding:0}.am-page ol{list-style:none}
.am-page h1,.am-page h2,.am-up{font-family:var(--m-display);font-weight:600}
.am-hero,.am-cols{display:grid}.am-hero>*{grid-area:1/1}
.am-cols{grid-template-columns:repeat(var(--n),minmax(0,1fr));padding:0 ${PAD}px}
.am-say h1{font-size:68px;line-height:1.04;letter-spacing:-.03em;text-wrap:balance;overflow-wrap:anywhere}
.am-say p{margin-top:24px;max-width:740px;font-size:18px;line-height:1.5;color:var(--m-soft);text-wrap:pretty}
.am-climb{position:relative;align-self:end;pointer-events:none}.am-climb svg{position:absolute;inset:0;display:block}
.am-up{position:absolute;color:var(--m-on);font-size:18px;line-height:22px}
.am-heads{background:var(--m-mass);color:var(--m-on);padding:26px 0 34px}
.am-phases{margin-bottom:20px}.am-phases div{margin-right:22px;padding-bottom:8px;border-bottom:1px solid var(--m-edge);font-size:15px;line-height:20px}.am-phases div:empty{border-color:transparent}
.am-heads li{padding-right:22px}.am-heads b{display:block;font:500 52px/52px var(--m-display);letter-spacing:-.03em}.am-heads h2{margin-top:6px;font-size:20px;line-height:24px;text-wrap:balance}
.am-lanes{display:flex;flex-direction:column;gap:44px;padding:52px 0 64px}
.am-lanes h2{grid-column:var(--from)/-1;margin-bottom:8px;font-size:19px;line-height:24px;color:var(--c)}
.am-cell{grid-row:2;position:relative;padding:32px 22px 0 0;min-height:18px;font-size:15px;line-height:21px;text-wrap:pretty}.am-cell p+p{margin-top:8px}
.am-cell.on::after{content:'';position:absolute;left:0;top:0;width:18px;height:18px;border:4px solid var(--c);border-radius:50%;background:var(--m-ground)}
.am-cell.go::before{content:'';position:absolute;left:0;right:-8px;top:7px;height:4px;background:var(--c)}
.am-more{margin:0 ${PAD}px;padding:40px 0 72px;border-top:1px solid color-mix(in srgb,var(--m-ink) 20%,transparent);display:grid;gap:40px 72px;font-size:16px;line-height:24px;color:var(--m-soft)}
.am-more h2{margin-bottom:14px;font-size:26px;line-height:30px;letter-spacing:-.01em;color:var(--m-ink)}.am-more ul{padding-left:18px}.am-more li+li{margin-top:7px}.am-more p+*{margin-top:12px}.am-more p,.am-more li{text-wrap:pretty;overflow-wrap:anywhere}
.am-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
// Colours that differ in lightness as well as in hue, and that are not those of a state
const LANES = ['var(--accent-text,light-dark(#4338ca,#a5b4fc))', 'light-dark(#b4450c,#fb9a4b)', 'light-dark(#0b7285,#45cbe0)', 'light-dark(#a21664,#f58ac4)', 'light-dark(#475569,#b6c2d2)'];

/** The width of a map's page, in pixels: a column holds a short sentence in three or four lines */
const column = n => Math.max(200, Math.floor(1240 / n));
const page_width = map => Math.max(1, list(map.stages).length) * column(Math.max(1, list(map.stages).length)) + 2 * PAD;

function html(map) {
    const stages = list(map.stages), n = Math.max(1, stages.length), col = column(n), w = page_width(map);
    const goals = list(map.lanes).filter(l => l.kind === 'milestone'), lanes = list(map.lanes).filter(l => l.kind !== 'milestone');
    const items = t => str(t).replace(/ (?=[€%:;!?»])|(?<=[0-9]) (?=[0-9]{3})/g, '\u00a0').split('\n').map(x => x.trim()).filter(Boolean);
    const reached = stages.map((_, i) => goals.flatMap(l => items(list(l.cells)[i])));
    let up = 0;
    const level = reached.map(g => (g.length ? ++up : up)), h = LOW + up * STEP + 14, x = i => PAD + i * col, y = i => h - LOW - level[i] * STEP;
    let line = `M0 ${h - LOW}`;
    reached.forEach((g, i) => { if (g.length) line += `L${x(i) - STEP - 12} ${y(i) + STEP}L${x(i) - 12} ${y(i)}`; });      // it rises just before the stage
    line += `H${w}`;
    const dots = reached.map((g, i) => (g.length ? `<circle cx="${x(i) + 11}" cy="${y(i)}" r="11" fill="var(--m-on)" stroke="var(--m-mass)" stroke-width="5"/>` : `<circle cx="${x(i) + 7}" cy="${y(i)}" r="7" fill="var(--m-edge)"/>`)).join('');
    // The title stands on the steps below it
    const under = Math.max(1, Math.round(n * 0.6)), clear = LOW + (level[under - 1] || 0) * STEP + 48;
    const phases = [];
    if (list(map.phases).some(Boolean)) stages.forEach((_, i) => { const p = str(map.phases[i]), last = phases[phases.length - 1]; if (last && last.p === p) last.span++; else phases.push({ p, span: 1 }); });

    const lane = (l, k) => {
        const cells = stages.map((_, i) => items(list(l.cells)[i])), on = cells.map((c, i) => (c.length ? i : -1)).filter(i => i >= 0);
        if (!on.length) return '';
        const from = on[0], to = on[on.length - 1];
        return `<section class="am-cols" style="--c:${LANES[k % LANES.length]};--from:${from + 1}"><h2>${esc(l.name)}</h2>${cells.slice(from, to + 1).map((c, i) => `<div class="am-cell${c.length ? ' on' : ''}${from + i < to ? ' go' : ''}" style="grid-column:${from + i + 1}">${c.length ? `<span class="am-sr">${esc(stages[from + i])}: </span>` : ''}${c.map(p => `<p>${esc(p)}</p>`).join('')}</div>`).join('')}</section>`;
    };
    const prose = text => {
        let out = '', open = false;
        for (const t of items(text)) {
            const item = /^[-*] /.test(t);
            if (item !== open) { out += item ? '<ul>' : '</ul>'; open = item; }
            out += item ? `<li>${esc(t.slice(2))}</li>` : `<p>${esc(t)}</p>`;
        }
        return out + (open ? '</ul>' : '');
    };
    const sections = list(map.sections);
    return `<article class="am-page" style="width:${w}px;--n:${n}">
<header class="am-hero"><div class="am-say" style="width:${PAD + under * col}px;padding:64px 60px ${clear}px ${PAD}px"><h1>${esc(map.title)}</h1>${map.description ? `<p>${esc(map.description)}</p>` : ''}</div>
<div class="am-climb" style="height:${h}px"><svg aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${line}V${h}H0Z" fill="var(--m-mass)"/><path d="${line}" fill="none" stroke="var(--m-edge)" stroke-width="6" stroke-linejoin="round"/>${dots}</svg>${reached.map((g, i) => (g.length ? `<div class="am-up" style="left:${x(i)}px;top:${y(i) + 20}px;width:${col - 22}px"><span class="am-sr">${esc(stages[i])}: </span>${g.map(esc).join('<br>')}</div>` : '')).join('')}</div></header>
<div class="am-heads">${phases.length ? `<div class="am-cols am-phases">${phases.map(p => `<div style="grid-column:span ${p.span}">${esc(p.p)}</div>`).join('')}</div>` : ''}<ol class="am-cols">${stages.map((s, i) => `<li><b>${i + 1}</b><h2>${esc(s)}</h2></li>`).join('')}</ol></div>
<div class="am-lanes">${lanes.map(lane).join('\n')}</div>
${sections.length ? `<div class="am-more" style="grid-template-columns:repeat(${Math.min(3, sections.length)},minmax(0,1fr))">${sections.map(s => `<section><h2>${esc(s.title)}</h2>${prose(s.text)}</section>`).join('')}</div>` : ''}
</article>`;
}

/** Shows the map in an element, as wide as the element; a button, or a click on the map, brings it to its full size and back */
function mount(root, map, words) {
    const W = words_of(words);
    if (!document.getElementById('awa-map-css')) { const s = document.createElement('style'); s.id = 'awa-map-css'; s.textContent = CSS; document.head.append(s); }
    root.classList.add('awa-map');
    root.innerHTML = `<div class="am-bar"><button type="button" class="am-size" aria-pressed="false">${esc(W.full_size)}</button></div><div class="am-sheet" tabindex="0" role="region" aria-label="${esc(W.map)}">${html(map)}</div>`;
    const sheet = root.querySelector('.am-sheet'), page = sheet.firstElementChild, button = root.querySelector('.am-size'), w = page_width(map);
    let full = false, scale = 1;
    const fit = () => {
        const whole = sheet.clientWidth / w;
        button.hidden = whole >= 1; scale = full && whole < 1 ? 1 : whole;
        if (scale > 0) page.style.zoom = scale;
    };
    const turn = (px, py) => {                                     // px, py: the point of the page to keep in view, unscaled
        full = !full; button.setAttribute('aria-pressed', String(full)); fit();
        sheet.scrollTo(px * scale - sheet.clientWidth / 2, py * scale - sheet.clientHeight / 2);
    };
    button.onclick = () => turn(0, 0);
    page.onclick = e => {
        if (button.hidden || String(getSelection())) return;
        const box = page.getBoundingClientRect(); turn((e.clientX - box.left) / box.width * w, (e.clientY - box.top) / box.width * w);
    };
    new ResizeObserver(fit).observe(sheet); fit();
}

const api = { from_journey, html, mount, in_order, goal_stage, WORDS, LANES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.AWA_MAP = api;
})();

// The page that opens a folder of AWA documents: the index.html an assistant puts beside the .journey.json and .awa.json
// files it hands over, so that a double click shows them. The page holds the documents; this script draws them:
// each journey as its map (awa-map.js, the journey map designed in Claude Design), then the same journey stage by stage
// (how each stage starts, who does what, each decision with the condition of each branch, what the subject lives, when
// the stage is complete and where it leads), the workflows no journey tells as cards, the files beside the page, and a
// print layout that saves as PDF. The page moves as it is read, unless the reader asks for less motion.
//
// The page an assistant writes (references/handover.md in the skill says how):
//
//   <script type="application/json" id="awa-data">{ "title"?, "lang"?, "journeys": [...], "workflows": [...], "files"?: [...] }</script>
//   <script src="https://agentic-workflow-architecture.web.app/open/v1/awa-open.js"></script>
//
//   journeys   journey definitions, or { "definition", "instances" } from a portfolio export (the records place the work)
//   workflows  workflow definitions
//   files      the names of the files beside the page, which it links to
//
// The script asks only for its typefaces, beside it. The words come from the views' catalogues (window.AWA_OPEN_WORDS, written by the build:
// awa-open-bundle.mjs), in English, French, German and Luxembourgish. An element #awa-offline, shown when the script
// cannot load, is removed.
(function () {
'use strict';
const list = x => (Array.isArray(x) ? x : []), str = x => (typeof x === 'string' ? x : x === undefined || x === null ? '' : String(x));
const esc = s => str(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LANGS = ['en', 'fr', 'de', 'lb'];
// Where this script was loaded from: its typefaces are beside it (awa-fonts.css). Read while the script runs
const BASE = str(document.currentScript && document.currentScript.src).replace(/[^/]*$/, '');
const OFFSET_PATHS = !!(window.CSS && window.CSS.supports && window.CSS.supports('offset-path', "path('M0 0H1')"));

/** The documents the page holds, as given; a journey is { definition, instances } */
function read(data) {
    const journeys = list(data && data.journeys).filter(j => j && typeof j === 'object').map(j => (j.definition ? { definition: j.definition, instances: list(j.instances) } : { definition: j, instances: [] }))
        .filter(j => list(j.definition.stages).length);
    const workflows = list(data && data.workflows).filter(w => w && typeof w === 'object' && (w.id || w.name));
    const files = list(data && data.files).map(str).filter(f => f && !/^[a-z][a-z0-9+.-]*:/i.test(f) && !f.startsWith('/') && !f.includes('..'));
    return { title: str(data && data.title), lang: str(data && data.lang), journeys, workflows, files };
}

/** The words of a language. W(key) says a message; W.H(key, { name: html }) says it as HTML, its {name} replaced by HTML already escaped */
function words_for(lang) {
    const all = window.AWA_OPEN_WORDS || {}, en = all.en || {}, own = all[lang] || {};
    const W = key => own[key] || en[key] || key;
    W.H = (key, vars = {}) => esc(W(key)).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return W;
}
function lang_of(given) {
    for (const l of [given, document.documentElement.lang, ...(navigator.languages || [navigator.language])]) {
        const short = str(l).toLowerCase().slice(0, 2);
        if (LANGS.includes(short)) return short;
    }
    return 'en';
}

const LOGO = '<svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#36D399"/><g fill="none" stroke="#0A2A20" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 30l7-11.5 7 11.5"/><path d="M22 39.5l5 8.5 5-7.5 5 7.5 5-8.5"/><path d="M40.5 30l7-11.5 7 11.5"/></g></svg>';
// The lane of the map each kind of actor is drawn in; a step's dot takes that lane's colour (awa-map.js, LANES)
const LANE_OF = { ai_agent: 'ai_agents', human: 'people', application: 'systems', robot: 'systems' };
const KNOWN = Object.keys(LANE_OF);
const ICON = {
    star: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M8 .8l2.2 4.6 5 .6-3.7 3.4 1 5L8 12l-4.5 2.4 1-5L.8 6l5-.6z"/></svg>',
    in: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2 8h10M8 4l4 4-4 4"/></svg>',
    out: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14 8H4M8 4L4 8l4 4"/></svg>',
    doc: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M4 1.5h5l3 3v10H4z M9 1.5v3h3"/></svg>',
    flag: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M3 1h1.6v14H3z M4.6 2h8.4l-2 3.2 2 3.3H4.6z"/></svg>',
    next: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 8h10M9 4l4 4-4 4"/></svg>',
    back: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M13 8H3M7 4L3 8l4 4"/></svg>',
    play: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M4 2.2v11.6L13.6 8z"/></svg>',
    pause: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z"/></svg>',
};

const STYLE = `:root{color-scheme:light dark;--o-ground:var(--bg,light-dark(#f5f6f8,#0b0f19));--o-ink:var(--text,light-dark(#0f172a,#f8fafc));--o-soft:var(--soft,light-dark(#475569,#cbd5e1));
--o-line:color-mix(in srgb,var(--o-ink) 14%,transparent);--o-card:light-dark(#ffffff,#121a2b);--o-mass:var(--accent-fill,light-dark(#4338ca,#4f46e5));--o-accent:var(--accent-text,light-dark(#4338ca,#a5b4fc));
--o-up:light-dark(#047857,#34d399);--o-down:light-dark(#b42318,#f97066);
--o-display:var(--font-display,'Space Grotesk',Inter,system-ui,sans-serif);--o-body:var(--font-body,Inter,system-ui,-apple-system,'Segoe UI',sans-serif);--o-mono:ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace;--o-ease:cubic-bezier(.2,.7,.2,1)}
body{margin:0;background:var(--o-ground);color:var(--o-ink);font-family:var(--o-body);-webkit-font-smoothing:antialiased}
#awa-open *,#awa-open ::before,#awa-open ::after{box-sizing:border-box}
.ao-top{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:20px;height:58px;padding:0 28px;background:color-mix(in srgb,var(--o-ground) 86%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--o-line)}
.ao-mark{display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font:700 15px/1 var(--o-display);letter-spacing:.04em}
.ao-mark svg{display:block;border-radius:8px}
.ao-title{min-width:0;flex:1;font:600 15px/1.3 var(--o-display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--o-soft)}
.ao-nav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.ao-nav a{flex:none;padding:8px 12px;border-radius:999px;color:var(--o-soft);text-decoration:none;font:500 13px/1 var(--o-body);white-space:nowrap;transition:background-color .25s,color .25s}
.ao-nav a:hover,.ao-nav a.on{background:color-mix(in srgb,var(--o-ink) 9%,transparent);color:var(--o-ink)}
.ao-act{display:flex;gap:8px}.ao-short{display:none}@media (max-width:760px){.ao-short{display:inline}}
.ao-act button{font:600 13px/1 var(--o-body);color:var(--o-ink);background:transparent;border:1px solid color-mix(in srgb,var(--o-ink) 26%,transparent);border-radius:8px;padding:0 13px;min-height:34px;cursor:pointer;white-space:nowrap;transition:filter .2s,transform .2s}
.ao-act button.ao-primary{background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff)}
.ao-act button:hover{filter:brightness(1.08)}.ao-act button:active{transform:scale(.97)}.ao-act button:focus-visible,.ao-nav a:focus-visible,#awa-open a:focus-visible,.ao-journey [data-s]:focus-visible{outline:2px solid var(--o-mass);outline-offset:2px}
.ao-journey{scroll-margin-top:58px;border-bottom:1px solid var(--o-line)}
.ao-journey .awa-map{background:transparent}
.ao-journey .am-heads li{cursor:pointer;transition:opacity .3s}
.ao-journey .am-heads li h2{transition:transform .3s var(--o-ease)}
.ao-journey .am-heads li:hover h2,.ao-journey .am-heads li.ao-on h2{transform:translateX(4px);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.ao-journey .am-cell{transition:opacity .3s}.ao-journey .am-page.ao-hl .am-cell:not(.ao-on),.ao-journey .am-page.ao-hl .am-heads li:not(.ao-on){opacity:.32}
.ao-token{position:absolute;left:0;top:0;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:var(--on-accent,#fff);box-shadow:0 0 0 6px color-mix(in srgb,var(--on-accent,#fff) 28%,transparent),0 0 26px 6px color-mix(in srgb,var(--on-accent,#fff) 55%,transparent);offset-rotate:0deg;opacity:0;pointer-events:none}
.ao-kick{display:inline-block;font:600 12.5px/1 var(--o-body);letter-spacing:.09em;text-transform:uppercase;color:var(--o-accent)}
.ao-sec-h h2{margin:12px 0 14px;font:600 44px/1.05 var(--o-display);letter-spacing:-.03em;text-wrap:balance}
.ao-sec-h>p{margin:0;max-width:800px;font-size:17px;line-height:1.55;color:var(--o-soft);text-wrap:pretty}
.ao-legend{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px;margin:26px 0 0;padding:0;list-style:none;font-size:13.5px;color:var(--o-soft)}
.ao-legend li{display:flex;align-items:center;gap:8px}.ao-legend .ao-m{width:20px;height:20px}
.ao-stages{position:relative;padding:88px 72px 24px;scroll-margin-top:58px;border-bottom:1px solid var(--o-line)}
.ao-rail{position:sticky;top:58px;z-index:4;margin:40px -72px 0;padding:0 72px;background:color-mix(in srgb,var(--o-ground) 88%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--o-line)}
.ao-rail ol{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));margin:0;padding:0;list-style:none}
.ao-rail a{display:flex;align-items:baseline;gap:10px;padding:15px 14px 15px 0;color:var(--o-soft);text-decoration:none;font:500 14px/1.2 var(--o-body);transition:color .3s}
.ao-rail a b{font:600 19px/1 var(--o-display);transition:color .3s,transform .35s var(--o-ease)}.ao-rail a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ao-rail a:hover,.ao-rail a.on{color:var(--o-ink)}.ao-rail a.on b{color:var(--o-accent);transform:scale(1.18)}
.ao-fill{position:absolute;left:0;right:0;bottom:-1px;height:3px;background:var(--o-mass);transform-origin:left;transform:scaleX(var(--p,0))}
.ao-stage{display:grid;grid-template-columns:minmax(230px,290px) minmax(0,1fr);gap:56px;padding:64px 0;scroll-margin-top:120px}
.ao-stage+.ao-stage{border-top:1px solid var(--o-line)}
.ao-sid{position:sticky;top:136px;align-self:start}
.ao-num{display:block;font:500 104px/.86 var(--o-display);letter-spacing:-.05em;color:var(--o-accent)}
.ao-sid h3{margin:14px 0 10px;font:600 32px/1.08 var(--o-display);letter-spacing:-.02em;text-wrap:balance}
.ao-sid>p{margin:0;color:var(--o-soft);font-size:15.5px;line-height:1.5;text-wrap:pretty}
.ao-sid dl{display:grid;grid-template-columns:auto 1fr;gap:7px 12px;margin:20px 0 0;font-size:14px;line-height:1.35}.ao-sid dt{color:var(--o-soft)}.ao-sid dd{margin:0;font-weight:600}
.ao-blk{margin-top:22px;padding:16px 18px;border-radius:14px;background:var(--o-card);border:1px solid var(--o-line)}
.ao-blk h4,.ao-done h4{margin:0 0 10px;font:600 12px/1 var(--o-body);letter-spacing:.09em;text-transform:uppercase;color:var(--o-soft)}
.ao-blk p{margin:0;font-size:14.5px;line-height:1.5;text-wrap:pretty}.ao-blk p+p{margin-top:9px}
code.ao-x{font:500 .9em/1.5 var(--o-mono);padding:1px 6px;border-radius:6px;background:color-mix(in srgb,var(--o-accent) 11%,transparent);color:inherit;overflow-wrap:anywhere}
.ao-main{min-width:0}
.ao-wfl{background:var(--o-card);border:1px solid var(--o-line);border-radius:18px;padding:26px 28px 16px;box-shadow:0 1px 2px rgb(15 23 42/.04),0 10px 30px -16px rgb(15 23 42/.16)}
.ao-wfl+.ao-wfl{margin-top:20px}
.ao-wfl>header h3{margin:8px 0 6px;font:600 25px/1.15 var(--o-display);letter-spacing:-.015em;text-wrap:balance}
.ao-wfl>header p{margin:0;color:var(--o-soft);font-size:15px;line-height:1.5;text-wrap:pretty}
.ao-facts{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 0;padding:0;list-style:none}
.ao-facts li{font:600 12px/1 var(--o-body);padding:6px 9px;border-radius:999px;background:color-mix(in srgb,var(--o-ink) 7%,transparent);color:var(--o-soft)}
.ao-flow{position:relative;margin:14px 0 0;padding:0;list-style:none}
.ao-flow::before{content:'';position:absolute;left:11px;top:16px;bottom:16px;width:2px;border-radius:2px;background:color-mix(in srgb,var(--o-ink) 15%,transparent);transform-origin:top}
.ao-s{position:relative;display:grid;grid-template-columns:24px minmax(0,1fr);gap:14px;padding:10px 0}
.ao-m{position:relative;z-index:1;display:grid;place-items:center;width:24px;height:24px}
.ao-m::before{content:'';display:block;box-sizing:border-box}
.ao-do>.ao-m::before,.ao-legend .ao-do::before{width:16px;height:16px;border-radius:50%;background:var(--o-card);border:4px solid var(--c,var(--o-soft))}
.ao-dec>.ao-m::before,.ao-legend .ao-dec::before{width:14px;height:14px;border-radius:3px;background:var(--o-accent);transform:rotate(45deg)}
.ao-wait>.ao-m::before,.ao-legend .ao-wait::before{width:18px;height:18px;border-radius:50%;border:2.5px dashed var(--o-soft);background:var(--o-card)}
.ao-start>.ao-m::before{width:16px;height:16px;border-radius:50%;border:2.5px solid var(--o-ink);background:var(--o-card)}
.ao-end>.ao-m::before{width:14px;height:14px;border-radius:3px;background:var(--o-ink)}
.ao-join>.ao-m::before{width:10px;height:10px;border-radius:50%;background:color-mix(in srgb,var(--o-ink) 30%,transparent)}
.ao-b{min-width:0;padding-top:1px}
.ao-n{font:600 16px/1.35 var(--o-body);text-wrap:pretty}.ao-start .ao-n,.ao-end .ao-n,.ao-wait .ao-n,.ao-join .ao-n{font-weight:500}.ao-join .ao-n{font-size:14px;color:var(--o-soft)}
.ao-n small{font-weight:500;color:var(--o-soft)}
.ao-who{margin-top:4px;padding-left:16px;text-indent:-16px;font-size:13px;line-height:1.35;color:var(--o-soft)}
.ao-who::before{content:'';display:inline-block;width:9px;height:9px;margin-right:7px;border-radius:50%;background:var(--c);vertical-align:0}
.ao-who span{opacity:.8;white-space:nowrap}
.ao-d{margin:5px 0 0;font-size:14px;line-height:1.5;color:var(--o-soft);text-wrap:pretty}
.ao-tps{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
.ao-tp{--t:var(--o-accent);display:inline-block;max-width:100%;padding:5px 11px 5px 9px;border-radius:13px;font-size:12.5px;line-height:1.25;background:color-mix(in srgb,var(--t) 9%,var(--o-card));border:1px solid color-mix(in srgb,var(--t) 32%,transparent);color:var(--o-ink)}
.ao-tp svg{color:var(--t);vertical-align:-1px;margin-right:5px}.ao-tp small{color:var(--o-soft);margin-left:6px}.ao-tp small+svg{margin-left:8px;margin-right:0}.ao-tp .ao-mood{margin-left:6px}
.ao-tp.ao-mot{background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff)}.ao-tp.ao-mot svg,.ao-tp.ao-mot small{color:inherit;opacity:.92}
.ao-mood{font:700 11.5px/1 var(--o-body);padding:3px 6px;border-radius:6px;background:color-mix(in srgb,currentColor 12%,transparent)}.ao-mood.up{color:var(--o-up)}.ao-mood.down{color:var(--o-down)}
.ao-tp.ao-mot .ao-mood{color:inherit;background:rgb(255 255 255/.18)}
.ao-q{display:block;font:600 11.5px/1 var(--o-body);letter-spacing:.08em;text-transform:uppercase;color:var(--o-accent);margin-bottom:5px}
.ao-branches{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));align-items:start;gap:12px;margin-top:12px}
.ao-br{min-width:0;border:1px solid var(--o-line);border-top:3px solid var(--o-accent);border-radius:12px;padding:12px 14px 4px;background:color-mix(in srgb,var(--o-ground) 50%,var(--o-card));transition:border-color .25s,box-shadow .25s,transform .25s var(--o-ease)}
.ao-br:hover{transform:translateY(-2px);box-shadow:0 12px 28px -18px rgb(15 23 42/.35);border-color:color-mix(in srgb,var(--o-accent) 45%,transparent)}
.ao-if{font-size:13.5px;line-height:1.45}.ao-if b{font-weight:600}.ao-if .ao-k{font-weight:700;color:var(--o-accent)}
.ao-if>strong{display:block;margin-top:3px;font:600 15px/1.3 var(--o-display)}
.ao-alt{display:block;margin-top:2px}.ao-or{display:block;margin:3px 0 1px;font:700 11px/1.2 var(--o-body);letter-spacing:.08em;text-transform:uppercase;color:var(--o-accent)}
.ao-br>.ao-flow{margin-top:4px}
.ao-br:has(.ao-dec){grid-column:1/-1}
.ao-none-more{margin:8px 0 10px;font-size:13.5px;color:var(--o-soft);font-style:italic}
.ao-done{margin-top:20px;padding:22px 24px;border-radius:18px;background:var(--o-mass);color:var(--on-accent,#fff);display:grid;gap:12px;font-size:15px;line-height:1.5}
.ao-done h4{color:inherit;opacity:.8;margin:0}.ao-done p{margin:0}.ao-done code.ao-x{background:rgb(255 255 255/.16)}
.ao-done ul{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.ao-ms{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;background:rgb(255 255 255/.14);font-weight:600}
.ao-ms small{font-weight:400;opacity:.9}
.ao-next{display:flex;align-items:center;gap:8px;font-weight:600}.ao-next a{color:inherit;text-underline-offset:3px}
.ao-blk a{color:var(--o-accent);font-weight:600;text-underline-offset:3px}
#awa-open q{quotes:'“' '”'}#awa-open:lang(fr) q{quotes:'«\\00a0' '\\00a0»'}#awa-open:lang(de) q,#awa-open:lang(lb) q{quotes:'„' '“'}
.ao-after{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:20px;padding:56px 0 64px}
.ao-after>section{background:var(--o-card);border:1px solid var(--o-line);border-radius:18px;padding:24px 26px}
.ao-after h3{margin:0 0 6px;font:600 22px/1.2 var(--o-display)}.ao-after>section>p{margin:0 0 14px;font-size:14.5px;line-height:1.5;color:var(--o-soft)}
.ao-after ul{margin:0;padding:0;list-style:none}.ao-after li{padding:12px 0;border-top:1px solid var(--o-line);font-size:14.5px;line-height:1.45}
.ao-rule{display:grid;grid-template-columns:minmax(0,1fr) 120px;gap:14px;align-items:center}
.ao-rule small{display:block;color:var(--o-soft);font-size:13px}
.ao-bar{position:relative;height:10px;margin-top:14px;border-radius:5px;background:color-mix(in srgb,var(--o-ink) 7%,transparent)}
.ao-bar::before{content:'';position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:color-mix(in srgb,var(--o-ink) 30%,transparent)}
.ao-bar i{position:absolute;top:0;bottom:0;border-radius:5px}.ao-bar i.up{left:50%;background:var(--o-up);transform-origin:left}.ao-bar i.down{right:50%;background:var(--o-down);transform-origin:right}
.ao-bar b{position:absolute;top:-17px;font:700 11.5px/1 var(--o-body)}.ao-bar b.up{left:52%;color:var(--o-up)}.ao-bar b.down{right:52%;color:var(--o-down)}
.ao-wf{padding:72px 72px 80px;scroll-margin-top:58px}
.ao-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:20px;margin-top:36px}
.ao-card{display:flex;flex-direction:column}.ao-card>header h3{margin-top:0}.ao-wfl.ao-card+.ao-wfl{margin-top:0}
.ao-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding:28px 72px 40px;border-top:1px solid var(--o-line);font-size:13px;line-height:1.5;color:var(--o-soft)}
.ao-foot a{color:inherit}
.ao-files{border:1px solid var(--o-line);border-radius:16px;padding:0;background:var(--o-card);color:var(--o-ink);width:min(520px,92vw);box-shadow:0 30px 80px -20px rgb(0 0 0/.45)}
.ao-files::backdrop{background:rgb(11 15 25/.45);backdrop-filter:blur(3px)}
.ao-files h2{margin:0;padding:22px 24px 6px;font:600 22px/1.2 var(--o-display)}
.ao-files ul{margin:0;padding:8px 12px 12px;list-style:none}
.ao-files a{display:flex;justify-content:space-between;gap:12px;padding:11px 12px;border-radius:10px;color:inherit;text-decoration:none;font-size:14.5px}
.ao-files a:hover{background:color-mix(in srgb,var(--o-ink) 7%,transparent)}
.ao-files a span{color:var(--o-soft);font-size:12px;text-transform:uppercase;letter-spacing:.06em}
.ao-files form{display:flex;justify-content:flex-end;padding:0 18px 18px}
.ao-none{padding:72px;font-size:17px;color:var(--o-soft)}
@media (max-width:980px){.ao-stage{grid-template-columns:1fr;gap:28px}.ao-sid{position:static}.ao-num{font-size:72px}}
@media (max-width:760px){.ao-top{padding:0 16px;gap:12px}.ao-title,.ao-nav,.ao-long{display:none}.ao-mark{margin-right:auto}.ao-wf,.ao-stages{padding:48px 20px 24px}.ao-rail{margin:28px -20px 0;padding:0 20px}.ao-rail a span{display:none}
.ao-foot{padding:24px 20px}.ao-sec-h h2{font-size:34px}.ao-wfl{padding:20px 18px 12px}.ao-grid{grid-template-columns:1fr}.ao-rule{grid-template-columns:1fr}}
@keyframes ao-rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes ao-slide{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
@keyframes ao-pop{0%{opacity:0;transform:scale(.2)}65%{opacity:1;transform:scale(1.18)}100%{opacity:1;transform:scale(1)}}
@keyframes ao-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes ao-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes ao-growy{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes ao-travel{0%{offset-distance:0%;opacity:0}5%{opacity:1}92%{opacity:1}100%{offset-distance:100%;opacity:0}}
@keyframes ao-glow{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--o-mass) 0%,transparent)}50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--o-mass) 24%,transparent)}}
@media (prefers-reduced-motion:no-preference){
html:has(#awa-open.ao-motion){scroll-behavior:smooth}
.ao-motion .am-say h1{animation:ao-rise .9s var(--o-ease) both}.ao-motion .am-say p{animation:ao-rise .9s .12s var(--o-ease) both}
.ao-motion .am-climb svg{animation:ao-wipe 1.8s .3s cubic-bezier(.55,.1,.35,1) both}
.ao-motion .am-climb circle{transform-box:fill-box;transform-origin:center;animation:ao-pop .55s calc(.35s + var(--x,0) * 1.8s) var(--o-ease) both}
.ao-motion .am-up{animation:ao-rise .6s calc(.5s + var(--x,0) * 1.8s) var(--o-ease) both}
.ao-motion .ao-token{animation:ao-travel 1.9s .3s cubic-bezier(.55,.1,.35,1) both}
.ao-motion .am-heads li{animation:ao-rise .7s calc(.15s + var(--i,0) * .09s) var(--o-ease) both}
.ao-motion .am-lanes>section>h2{animation:ao-slide .6s var(--o-ease) both}
.ao-motion .am-cell.go::before{transform-origin:left;animation:ao-grow .55s calc(.1s + var(--i,0) * .13s) cubic-bezier(.5,0,.3,1) both}
.ao-motion .am-cell.on::after{animation:ao-pop .45s calc(.08s + var(--i,0) * .13s) var(--o-ease) both}
.ao-motion .am-cell p{animation:ao-rise .55s calc(.18s + var(--i,0) * .13s) var(--o-ease) both}
.ao-motion .am-more>section{animation:ao-rise .7s var(--o-ease) both}
.ao-motion .ao-sec-h>*{animation:ao-rise .8s calc(var(--i,0) * .1s) var(--o-ease) both}
.ao-motion .ao-sid>*{animation:ao-rise .7s calc(var(--i,0) * .08s) var(--o-ease) both}
.ao-motion .ao-wfl,.ao-motion .ao-after>section{animation:ao-rise .75s var(--o-ease) both}
.ao-motion .ao-flow::before{animation:ao-growy 1s .2s cubic-bezier(.5,0,.3,1) both}
.ao-motion .ao-s{animation:ao-rise .55s calc(.25s + var(--i,0) * .07s) var(--o-ease) both}
.ao-motion .ao-s>.ao-m::before{animation:ao-pop .45s calc(.25s + var(--i,0) * .07s) var(--o-ease) both}
.ao-motion .ao-br{animation:ao-slide .6s calc(.3s + var(--k,0) * .12s) var(--o-ease) both}
.ao-motion .ao-done{animation:ao-rise .7s .15s var(--o-ease) both}
.ao-motion .ao-done .ao-ms{animation:ao-pop .5s calc(.45s + var(--k,0) * .12s) var(--o-ease) both}
.ao-motion .ao-bar i{animation:ao-grow .9s calc(.2s + var(--k,0) * .08s) cubic-bezier(.5,0,.3,1) both}
.ao-motion .ao-tp.ao-mot{animation:ao-glow 2.4s 1.2s ease-in-out 2}
.ao-motion .ao-fill{transition:transform .18s linear}
.ao-motion .ao-sec:not(.ao-play),.ao-motion .ao-sec:not(.ao-play) *,.ao-motion .ao-sec:not(.ao-play) ::before,.ao-motion .ao-sec:not(.ao-play) ::after{animation-play-state:paused!important}}
.ao-cta-row{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;margin-top:28px}
.ao-cta-row p{margin:0;max-width:560px;font-size:15px;line-height:1.5;color:var(--o-soft);text-wrap:pretty}
.ao-cta{display:inline-flex;align-items:center;gap:12px;padding:12px 24px 12px 12px;border:0;border-radius:999px;background:var(--o-mass);color:var(--on-accent,#fff);font:600 16px/1 var(--o-body);cursor:pointer;box-shadow:0 16px 32px -16px var(--o-mass);transition:transform .25s var(--o-ease),box-shadow .25s}
.ao-cta svg{box-sizing:content-box;width:16px;height:16px;padding:10px;border-radius:50%;background:rgb(255 255 255/.18)}
.ao-cta:hover{transform:translateY(-2px);box-shadow:0 22px 40px -18px var(--o-mass)}.ao-cta:active{transform:scale(.98)}
.ao-cta:focus-visible,.ao-player button:focus-visible,.ao-player input:focus-visible{outline:2px solid var(--o-accent);outline-offset:3px}
.ao-act .ao-play-open{display:inline-flex;align-items:center;gap:7px}
.ao-player{position:fixed;inset:0;margin:auto;width:min(1220px,96vw);height:min(880px,94vh);max-width:none;max-height:none;padding:0;border:0;border-radius:26px;background:var(--o-ground);color:var(--o-ink);font-family:var(--o-body);box-shadow:0 40px 120px -30px rgb(0 0 0/.55);overflow:hidden}
.ao-player::backdrop{background:rgb(11 15 25/.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.ap-shell{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;height:100%}
.ap-head{display:flex;align-items:center;gap:18px;padding:16px 22px 14px 28px;border-bottom:1px solid var(--o-line)}
.ap-title{flex:1;min-width:0;display:grid;gap:6px}.ap-jn{font:600 18px/1.2 var(--o-display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ap-k{display:block;font:600 12.5px/1.2 var(--o-body);letter-spacing:.09em;text-transform:uppercase;color:var(--o-accent)}
.ap-mine{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--o-soft);cursor:pointer;white-space:nowrap}.ap-mine input{width:18px;height:18px;accent-color:var(--o-mass)}
.ap-x{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--o-line);background:var(--o-card);color:var(--o-ink);font:400 24px/1 var(--o-body);cursor:pointer}
.ap-track{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;margin:0;padding:14px 28px 0;list-style:none}
.ap-track li{position:relative;display:flex;align-items:baseline;gap:8px;padding-top:14px;font-size:13px;color:var(--o-soft);min-width:0;transition:color .3s}
.ap-track li b{font:600 15px/1 var(--o-display)}.ap-track li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ap-track li::before,.ap-track li::after{content:'';position:absolute;left:0;right:0;top:0;height:5px;border-radius:3px;background:color-mix(in srgb,var(--o-ink) 10%,transparent)}
.ap-track li::after{background:var(--o-mass);transform:scaleX(0);transform-origin:left}
.ap-track li.done::after{transform:scaleX(1)}.ap-track li.on::after{transform:scaleX(1);background:var(--o-accent);box-shadow:0 0 14px var(--o-accent)}
.ap-track li.on,.ap-track li.done{color:var(--o-ink)}.ap-track li.on b{color:var(--o-accent)}
.ap-body{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:26px;padding:26px 28px;min-height:0;overflow:auto}
.ap-stagebox{display:grid;align-items:safe center;justify-items:center;min-height:0}
.ap-body.ap-wide{grid-template-columns:1fr}.ap-wide .ap-side{display:none}.ap-wide .ap-frame{max-width:1040px}
.ap-frame{width:100%;max-width:800px;border-radius:26px;padding:38px 42px 40px;background:var(--o-card);border:1px solid var(--o-line);box-shadow:0 30px 70px -36px rgb(15 23 42/.4)}
.ap-h{margin:14px 0 10px;font:600 clamp(26px,3.3vw,40px)/1.1 var(--o-display);letter-spacing:-.02em;text-wrap:balance}
.ap-h small{font:500 .48em/1.3 var(--o-body);letter-spacing:0;opacity:.75}
.ap-p{margin:10px 0 0;font-size:16.5px;line-height:1.55;color:var(--o-soft);text-wrap:pretty}
.ap-who{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:4px 0 0;font-size:15px;color:var(--o-soft)}
.ap-who::before{content:'';width:11px;height:11px;border-radius:50%;background:var(--c)}
.ap-who b,.ap-dl b{padding:4px 9px;border-radius:999px;background:var(--o-mass);color:var(--on-accent,#fff);font:700 11.5px/1 var(--o-body);letter-spacing:.06em;text-transform:uppercase}
.ap-tps{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.ap-tps .ao-tp{font-size:14px;padding:8px 14px 8px 11px}
.ap-frame.ap-you{background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff);box-shadow:0 34px 80px -34px var(--o-mass)}
.ap-you .ap-k,.ap-you .ap-p,.ap-you .ap-who{color:inherit;opacity:.88}.ap-you .ap-who b{background:rgb(255 255 255/.2)}
.ap-you .ao-tp{background:rgb(255 255 255/.13);border-color:rgb(255 255 255/.32);color:inherit}.ap-you .ao-tp svg,.ap-you .ao-tp small{color:inherit}.ap-you .ao-tp .ao-mood{color:inherit;background:rgb(255 255 255/.2)}
.ap-you code.ao-x,.ap-stage code.ao-x,.ap-end code.ao-x{background:rgb(255 255 255/.16)}
.ap-frame.ap-other{background:color-mix(in srgb,var(--o-card) 70%,var(--o-ground))}
.ap-frame.ap-wait{border:2px dashed color-mix(in srgb,var(--o-ink) 30%,transparent)}
.ap-frame.ap-dec{border-top:6px solid var(--o-accent)}
.ap-frame.ap-stage,.ap-frame.ap-end{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--o-mass),color-mix(in srgb,var(--o-mass) 70%,#0b0f19));border:0;color:var(--on-accent,#fff)}
.ap-stage .ap-k,.ap-stage .ap-p,.ap-end .ap-k,.ap-end .ap-p{color:inherit;opacity:.88}
.ap-big{position:absolute;right:28px;top:-6px;font:500 220px/1 var(--o-display);letter-spacing:-.06em;opacity:.14;pointer-events:none}
.ap-dl{display:grid;grid-template-columns:auto 1fr;gap:8px 16px;margin:22px 0 0;font-size:15px}.ap-dl dt{opacity:.8}.ap-dl dd{margin:0;font-weight:600}.ap-dl b{background:rgb(255 255 255/.2)}
.ap-frame.ap-close{border-left:6px solid var(--o-mass)}
.ap-ms{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding:0;list-style:none}
.ap-ms li{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:12px;background:var(--o-mass);color:var(--on-accent,#fff);font-weight:600}
.ap-then{display:flex;align-items:center;gap:10px;margin:22px 0 0;font:600 17px/1.4 var(--o-body)}
.ap-choices{display:grid;gap:10px;margin-top:26px}
.ap-ask{margin:0 0 4px;font:600 15px/1.4 var(--o-body)}.ap-ask small{display:block;font-weight:400;color:var(--o-soft);font-size:13.5px}
.ap-you .ap-ask small{color:inherit;opacity:.85}
.ap-choice{display:flex;align-items:flex-start;gap:14px;width:100%;text-align:left;padding:14px 18px 14px 14px;border-radius:16px;border:1px solid var(--o-line);border-left:5px solid var(--o-accent);background:color-mix(in srgb,var(--o-ground) 45%,var(--o-card));color:var(--o-ink);font:inherit;font-size:15px;line-height:1.45;cursor:pointer;transition:transform .25s var(--o-ease),box-shadow .25s,border-color .25s}
.ap-choice:hover{transform:translateX(6px);box-shadow:0 14px 30px -18px rgb(15 23 42/.4);border-color:color-mix(in srgb,var(--o-accent) 50%,transparent)}
.ap-choice kbd{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:color-mix(in srgb,var(--o-accent) 14%,transparent);color:var(--o-accent);font:700 13px/1 var(--o-body)}
.ap-choice .ao-if>strong{font-size:16.5px}
.ap-people{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:24px}
.ap-person{display:flex;align-items:center;gap:14px;text-align:left;padding:14px 16px;border-radius:18px;border:1px solid var(--o-line);background:var(--o-card);color:var(--o-ink);font:inherit;cursor:pointer;transition:transform .25s var(--o-ease),box-shadow .25s,border-color .25s}
.ap-person:hover{transform:translateY(-3px);box-shadow:0 18px 34px -20px rgb(15 23 42/.45);border-color:var(--c)}
.ap-person b{display:block;font:600 15.5px/1.3 var(--o-body)}.ap-person small{display:block;margin-top:3px;font-size:13px;line-height:1.35;color:var(--o-soft)}
.ap-person.ap-subject{grid-column:1/-1;padding:20px 22px;background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff)}
.ap-person.ap-subject b{font:600 21px/1.2 var(--o-display)}.ap-person.ap-subject small{color:inherit;opacity:.85}.ap-person.ap-subject .ap-av{background:rgb(255 255 255/.22);width:54px;height:54px;font-size:18px}
.ap-av{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--c);color:#fff;font:700 15px/1 var(--o-display);letter-spacing:.02em}
.ap-side{display:grid;align-content:start;gap:14px;min-width:0}
.ap-side section{background:var(--o-card);border:1px solid var(--o-line);border-radius:18px;padding:16px 18px}
.ap-side h4{margin:0;font:600 12px/1.2 var(--o-body);letter-spacing:.09em;text-transform:uppercase;color:var(--o-soft)}
.ap-me p{display:flex;align-items:center;gap:12px;margin:12px 0 0;font-weight:600;line-height:1.3}.ap-me small{display:block;font-weight:400;font-size:12.5px;color:var(--o-soft)}.ap-me .ap-av{width:38px;height:38px;font-size:13px}
.ap-me .ap-skip{display:block;margin-top:10px;font-weight:400;font-size:13px;color:var(--o-soft)}
.ap-meter{position:relative;height:12px;margin:18px 4px 10px;border-radius:6px;background:linear-gradient(90deg,var(--o-down),color-mix(in srgb,var(--o-ink) 14%,transparent) 50%,var(--o-up))}
.ap-meter i{position:absolute;top:50%;left:50%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:var(--o-card);border:4px solid var(--o-ink);box-shadow:0 4px 12px rgb(0 0 0/.25)}
.ap-scale{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;color:var(--o-soft)}.ap-scale b{font:600 22px/1 var(--o-display);color:var(--o-ink)}
.ap-delta{margin:10px 0 0;font:700 15px/1.3 var(--o-body)}.ap-delta.up{color:var(--o-up)}.ap-delta.down{color:var(--o-down)}.ap-delta small{display:block;margin-top:3px;font-weight:400;font-size:13px;color:var(--o-soft)}
.ap-path ol{margin:12px 0 0;padding:0;list-style:none;counter-reset:ap}.ap-path li{counter-increment:ap;position:relative;padding:8px 0 8px 30px;border-top:1px solid var(--o-line);font-size:14px;line-height:1.35}
.ap-path li::before{content:counter(ap);position:absolute;left:0;top:9px;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:color-mix(in srgb,var(--o-accent) 14%,transparent);color:var(--o-accent);font:700 11px/1 var(--o-body)}
.ap-path li small{display:block;color:var(--o-soft);font-size:12.5px}.ap-path li span{font-weight:600}.ap-path p{margin:10px 0 0;font-size:13.5px;color:var(--o-soft)}
.ap-again{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.ap-foot{display:flex;align-items:center;gap:12px;padding:14px 22px;border-top:1px solid var(--o-line);background:color-mix(in srgb,var(--o-card) 60%,var(--o-ground))}
.ap-count{flex:1;text-align:center;font-size:13.5px;color:var(--o-soft)}
.ap-btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:12px;border:1px solid color-mix(in srgb,var(--o-ink) 22%,transparent);background:var(--o-card);color:var(--o-ink);font:600 14.5px/1 var(--o-body);cursor:pointer;transition:filter .2s,transform .2s,opacity .2s}
.ap-btn.ap-primary{background:var(--o-mass);border-color:var(--o-mass);color:var(--on-accent,#fff)}
.ap-end .ap-btn{border-color:rgb(255 255 255/.4);background:rgb(255 255 255/.12);color:inherit}.ap-end .ap-btn.ap-primary{background:#fff;color:var(--o-mass)}
.ap-btn:hover{filter:brightness(1.07)}.ap-btn:active{transform:scale(.97)}.ap-btn:disabled{opacity:.38;cursor:default;filter:none;transform:none}
.ap-auto[aria-pressed="true"]{border-color:var(--o-accent);color:var(--o-accent)}
@media (max-width:860px){.ap-body{grid-template-columns:1fr;align-content:start;padding:16px}.ap-stagebox{min-height:auto}.ap-frame{padding:26px 22px 28px}.ap-track{padding:12px 16px 0}.ap-track li span{display:none}.ap-head{padding:12px 12px 12px 18px;gap:10px}.ap-mine span{font-size:12.5px;white-space:normal}.ap-foot{padding:10px 12px;gap:8px}.ap-btn{padding:0 12px}.ap-auto span,.ap-back span{display:none}.ap-big{font-size:150px}}
@media (max-width:760px){.ao-player{width:100vw;height:100dvh;border-radius:0}.ao-cta-row p{font-size:14px}}
@keyframes ap-in-next{from{opacity:0;transform:translateX(56px) scale(.98)}to{opacity:1;transform:none}}
@keyframes ap-in-back{from{opacity:0;transform:translateX(-56px) scale(.98)}to{opacity:1;transform:none}}
@keyframes ap-nudge{0%,100%{transform:none}50%{transform:translateX(6px)}}
@keyframes ao-ring{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--o-mass) 50%,transparent)}100%{box-shadow:0 0 0 18px color-mix(in srgb,var(--o-mass) 0%,transparent)}}
@media (prefers-reduced-motion:no-preference){
.ao-player[open]{animation:ao-rise .45s var(--o-ease)}
.ap-frame.ap-in-next{animation:ap-in-next .55s var(--o-ease) both}.ap-frame.ap-in-back{animation:ap-in-back .55s var(--o-ease) both}
.ap-in-next .ap-h,.ap-in-back .ap-h{animation:ao-rise .6s .08s var(--o-ease) both}
.ap-in-next .ap-choice,.ap-in-next .ap-person,.ap-in-back .ap-choice,.ap-in-back .ap-person{animation:ao-rise .5s calc(.22s + var(--k,0) * .08s) var(--o-ease) both}
.ap-in-next .ap-tps .ao-tp,.ap-in-next .ap-ms li{animation:ao-pop .5s calc(.3s + var(--k,0) * .1s) var(--o-ease) both}
.ap-in-next .ap-big{animation:ao-pop .8s .1s var(--o-ease) both}
.ap-delta{animation:ao-pop .5s .35s var(--o-ease) both}
.ap-meter i{transition:left .9s var(--o-ease)}
.ap-track li::after{transition:transform .7s var(--o-ease),background-color .3s}
.ap-choices.ap-waiting .ap-choice{animation:ap-nudge 1.8s ease-in-out infinite}
.ao-motion .ao-cta{animation:ao-ring 2.4s 1.6s 3}}
@page{size:A4 landscape;margin:10mm}
@media print{:root{color-scheme:light}body{background:#fff}.ao-top{position:static;backdrop-filter:none;background:none}.ao-act,.ao-nav,.am-bar,.ao-rail,.ao-token,.ao-cta-row,.ao-player{display:none!important}
#awa-open *,#awa-open ::before,#awa-open ::after{animation:none!important;transition:none!important}
.ao-journey{break-after:page;border:0}.am-lanes>*,.am-more{break-inside:avoid}.ao-stages,.ao-wf{padding:0 0 24px;break-before:page}.ao-stage{grid-template-columns:220px 1fr;gap:28px;padding:24px 0}.ao-sid{position:static}
.ao-s:not(.ao-dec),.ao-br:not(:has(.ao-dec)),.ao-done,.ao-blk,.ao-after li{break-inside:avoid}.ao-dec>.ao-b>.ao-q{break-after:avoid}.ao-wfl,.ao-after>section{box-shadow:none}.ao-foot{padding:16px 0}}`;

// ---------------------------------------------------------------- what the documents say, said plainly

const ISO = /^P(?:([\d.,]+)Y)?(?:([\d.,]+)M)?(?:([\d.,]+)W)?(?:([\d.,]+)D)?(?:T(?:([\d.,]+)H)?(?:([\d.,]+)M)?(?:([\d.,]+)S)?)?$/;
const UNITS = ['year', 'month', 'week', 'day', 'hour', 'minute', 'second'];
/** An ISO 8601 duration in words: P14D is "14 days"; anything else is shown as written */
function duration(text, W) {
    const m = ISO.exec(str(text).trim());
    if (!m || !m.slice(1).some(Boolean)) return str(text);
    return UNITS.map((u, i) => {
        if (!m[i + 1]) return '';
        const n = Number(m[i + 1].replace(',', '.'));
        return `${n} ${n === 1 ? W(`open.unit.${u}`) : W(`open.unit.${u}s`)}`;
    }).filter(Boolean).join(' ');
}
/** An expression of the documents, its operators in words; the expression as written is its tooltip */
function expression(text, W) {
    const said = str(text).replace(/\s*&&\s*/g, ` ${W('open.and')} `).replace(/\s*\|\|\s*/g, ` ${W('open.or')} `).replace(/\s*!=\s*/g, ' ≠ ')
        .replace(/\s*==\s*/g, ' = ').replace(/\s*>=\s*/g, ' ≥ ').replace(/\s*<=\s*/g, ' ≤ ').replace(/\btrue\b/g, W('open.yes')).replace(/\bfalse\b/g, W('open.no'))
        .replace(/\bnot exists\b/g, W('open.missing')).replace(/\bexists\b/g, W('open.exists'));
    return `<code class="ao-x" title="${esc(text)}">${esc(said)}</code>`;
}
const quoted = s => `<q>${esc(s)}</q>`;
const event_code = name => `<code class="ao-x">${esc(name)}</code>`;

/** The condition of one rule of a decision table, as the inputs it tests: "Strategic flag = yes and …" */
function rule_condition(table, rule, W) {
    const inputs = list(table && table.inputs);
    return list(rule.input_entries).map((entry, i) => {
        const e = str(entry).trim(), input = inputs[i] || {}, name = esc(input.label || input.name || `#${i + 1}`);
        if (!e || e === '-') return '';
        if (e === 'true' || e === 'false') return `<b>${name}</b> = ${esc(W(e === 'true' ? 'open.yes' : 'open.no'))}`;
        if (/^"[^"]*"$/.test(e)) return `<b>${name}</b> = ${quoted(e.slice(1, -1))}`;
        if (/^-?[\d.]+$/.test(e)) return `<b>${name}</b> = ${esc(e)}`;
        if (/^"[^"]*"(\s*,\s*"[^"]*")+$/.test(e)) return `<b>${name}</b> ∈ ${e.split(',').map(x => quoted(x.trim().slice(1, -1))).join(', ')}`;
        return `<b>${name}</b> ${esc(e.replace(/^(<=|>=|!=)/, m => ({ '<=': '≤', '>=': '≥', '!=': '≠' })[m]))}`;
    }).filter(Boolean).join(` ${esc(W('open.and'))} `);
}

/**
 * The branches out of a node with several ways on, each with what it takes: { id (the target), head (HTML), text }; .parallel
 * when all are taken. A decision table's branches come in the order the table is evaluated, the branch of no rule last; a
 * branch that several rules lead to says each of their conditions.
 */
function branch_heads(entry, edges, W) {
    const d = entry.kind === 'decision' ? entry.node : null, table = d && d.decision_table;
    const rules = list(table && table.rules), first = !table || !table.hit_policy || table.hit_policy === 'first' || table.hit_policy === 'priority';
    const def = (entry.kind === 'event' && entry.node.event_definition) || {};
    const parallel = !d && edges.every(e => !e.condition && !e.is_default && e.id !== def.timeout_edge_id);
    const order = edges.map((e, k) => ({ e, k, rules: rules.map((r, i) => ({ r, i })).filter(x => x.r.output_edge_id === e.id) }));
    if (rules.length) order.sort((a, b) => (a.rules.length ? a.rules[0].i : 1e9) - (b.rules.length ? b.rules[0].i : 1e9) || a.k - b.k);
    const key = (k, w) => `<span class="ao-k">${esc(W(w || (k && first ? 'open.else_if' : 'open.if')))}</span>`;
    const ways = order.map(({ e, rules: own }, k) => {
        let cond;
        if (parallel) cond = key(k, 'open.parallel');
        else if (e.id === def.timeout_edge_id) cond = `<span class="ao-k">${W.H('open.after_timeout', { time: esc(duration(def.timeout, W)) })}</span>`;
        else if (own.length) {
            const said = own.map(x => rule_condition(table, x.r, W));
            cond = said.every(Boolean) ? `${key(k)} ${said.length > 1 ? said.map(c => `<span class="ao-alt">${c}</span>`).join(`<span class="ao-or">${esc(W('open.or'))}</span>`) : said[0]}` : key(k, k ? 'open.otherwise' : 'open.always');
        }
        else if (e.condition) cond = `${key(k)} ${expression(e.condition, W)}`;
        else if (e.is_default || (d && d.default_output_edge_id === e.id) || (table && rules.length)) cond = key(k, 'open.otherwise');
        else cond = key(k, entry.kind === 'event' ? 'open.when_arrives' : 'open.otherwise');
        const title = str(e.label || (own[0] && own[0].r.description));
        return { id: e.target_id, head: `${cond}${title ? `<strong>${esc(title)}</strong>` : ''}`, text: title || text_of(cond) };
    });
    ways.parallel = parallel;
    return ways;
}
/** The text of a piece of HTML */
function text_of(html) { const t = document.createElement('template'); t.innerHTML = html; return t.content.textContent.replace(/\s+/g, ' ').trim(); }

// ---------------------------------------------------------------- a workflow, told step by step

/**
 * A workflow as the reader follows it: from its start, each activity with who does it, each wait, and each decision
 * with the condition of each branch; the branches meet again where every one of them leads. Touchpoints of the journey
 * are shown at the activity or the event they happen at, with their effect on the subject's mood.
 */
function told(w, ctx) {
    const { W, colour } = ctx;
    const nodes = new Map(), out = new Map();
    for (const a of list(w.activities)) nodes.set(a.id, { kind: 'activity', node: a });
    for (const e of list(w.events)) nodes.set(e.id, { kind: 'event', node: e });
    for (const d of list(w.decision_nodes || w.decisions)) nodes.set(d.id, { kind: 'decision', node: d });
    for (const e of list(w.edges)) (out.get(e.source_id) || out.set(e.source_id, []).get(e.source_id)).push(e);
    const roles = new Map(list(w.roles).map(r => [r.id, r]));
    const reach = from => {
        const dist = new Map([[from, 0]]), queue = [from];
        for (let k = 0; k < queue.length; k++) for (const e of list(out.get(queue[k]))) if (!dist.has(e.target_id)) { dist.set(e.target_id, dist.get(queue[k]) + 1); queue.push(e.target_id); }
        return dist;
    };
    // Where branches meet: the nearest node every branch reaches
    const meet = targets => {
        const ds = targets.map(reach);
        let best = null, score = Infinity;
        for (const [id] of ds[0]) {
            if (!ds.every(d => d.has(id))) continue;
            const far = Math.max(...ds.map(d => d.get(id))), sum = ds.reduce((t, d) => t + d.get(id), 0);
            if (far * 1000 + sum < score) { score = far * 1000 + sum; best = id; }
        }
        return best;
    };
    const done = new Set();
    let order = 0;
    const li = (cls, body, style = '') => `<li class="ao-s ${cls}" style="--i:${Math.min(order++, 16)}${style}"><span class="ao-m" aria-hidden="true"></span><div class="ao-b">${body}</div></li>`;
    const touchpoints = (where, name) => {
        const tps = list(ctx.touchpoints).filter(t => t.on && t.on[where] === name);
        tps.forEach(t => ctx.placed.add(t.id));
        return tps.length ? `<div class="ao-tps">${tps.map(t => touchpoint(t, ctx)).join('')}</div>` : '';
    };

    const activity = a => {
        const role = roles.get(a.role_id), given = a.actor_type || (role && role.actor_type), type = KNOWN.includes(given) ? given : 'human';
        const who = role && role.name ? `${esc(role.name)} <span>· ${esc(W(`open.actor.${type}`))}</span>` : esc(W(`open.actor.${type}`));
        return li('ao-do', `<div class="ao-n">${esc(a.name || a.id)}</div><div class="ao-who" style="--c:${colour(type)}">${who}</div>${a.description ? `<p class="ao-d">${esc(a.description)}</p>` : ''}${touchpoints('activity', a.name)}`, `;--c:${colour(type)}`);
    };
    const event = (e, first) => {
        const def = e.event_definition || {}, name = str(def.name), type = e.event_type;
        const tps = name ? touchpoints('event', name) : '';
        const desc = e.description ? `<p class="ao-d">${esc(e.description)}</p>` : '';
        const label = e.name ? ` <small>· ${esc(e.name)}</small>` : '';
        if (type === 'start') return li('ao-start', `<div class="ao-n">${name ? W.H('open.start_on', { event: event_code(name) }) : esc(W(first ? 'open.start_stage' : 'open.start'))}${label}</div>${desc}${tps}`);
        if (type === 'end') return li('ao-end', `<div class="ao-n">${W.H('open.end', { name: quoted(e.name || '') })}</div>${desc}${tps}`);
        if (type === 'timer') return li('ao-wait', `<div class="ao-n">${W.H('open.wait_time', { time: esc(duration(def.duration || def.date || '', W)) })}${label}</div>${desc}${tps}`);
        if ((type === 'message' || type === 'signal') && def.mode === 'publish') return li('ao-start', `<div class="ao-n">${W.H('open.publishes', { event: event_code(name) })}${label}</div>${desc}${tps}`);
        if (type === 'message' || type === 'signal') {
            const whose = def.correlation_key ? W.H('open.same', { key: event_code(def.correlation_key) }) : esc(W('open.anyone'));
            return li('ao-wait', `<div class="ao-n">${W.H('open.waits', { event: event_code(name) })}${label}</div><p class="ao-d">${whose}${def.timeout ? ` ${W.H('open.timeout', { time: esc(duration(def.timeout, W)) })}` : ''}</p>${desc}${tps}`);
        }
        return li('ao-wait', `<div class="ao-n">${esc(e.name || e.id)}</div>${desc}${tps}`);
    };
    const branches = (entry, edges) => branch_heads(entry, edges, W);
    const sequence = (from, stop, first) => {
        let html = '', id = from;
        while (id && id !== stop) {
            const entry = nodes.get(id);
            if (!entry) break;
            if (done.has(id)) { html += li('ao-join', `<div class="ao-n">${W.H('open.back_to', { name: quoted(entry.node.name || id) })}</div>`); break; }
            done.add(id);
            const edges = list(out.get(id));
            if (entry.kind === 'activity') html += activity(entry.node);
            else if (entry.kind === 'event') html += event(entry.node, first);
            first = false;
            if (edges.length > 1 || entry.kind === 'decision') {
                const ways = branches(entry, edges), join = edges.length > 1 ? meet(edges.map(e => e.target_id)) : null;
                const d = entry.kind === 'decision' ? entry.node : null;
                const head = d ? `<span class="ao-q">${esc(W('open.decision_title'))}</span><div class="ao-n">${esc(d.name || d.id)}</div>${d.description ? `<p class="ao-d">${esc(d.description)}</p>` : ''}` : `<span class="ao-q">${esc(W('open.ways'))}</span>`;
                const body = ways.map((b, k) => {
                    const inner = sequence(b.id, join, false);
                    return `<div class="ao-br" style="--k:${k}"><div class="ao-if">${b.head}</div>${inner ? `<ol class="ao-flow">${inner}</ol>` : `<p class="ao-none-more">${esc(W('open.straight_on'))}</p>`}</div>`;
                }).join('');
                html += li(d ? 'ao-dec' : 'ao-dec ao-fork', `${head}<div class="ao-branches">${body}</div>`);
                if (join && ways.length > 1 && nodes.has(join) && !done.has(join)) html += li('ao-join', `<div class="ao-n">${esc(W('open.join'))}</div>`);
                id = join;
                continue;
            }
            id = edges[0] && edges[0].target_id;
        }
        return html;
    };
    const starts = list(w.events).filter(e => e.event_type === 'start').map(e => e.id);
    const roots = starts.length ? starts : [list(w.activities)[0] && w.activities[0].id].filter(Boolean);
    let html = roots.map(id => sequence(id, null, true)).join('');
    // What the walk from the start does not reach is told after it
    for (const a of list(w.activities)) if (!done.has(a.id)) html += sequence(a.id, null, false);
    return `<ol class="ao-flow">${html}</ol>`;
}

/** A moment the subject lives, as a chip: where it comes from or goes to, its channel, what is exchanged, its effect on the mood */
function touchpoint(t, ctx) {
    const { W, journey } = ctx;
    const mood = list(journey.sentiment && journey.sentiment.rules).filter(r => r.on === 'touchpoint' && r.touchpoint === t.id).map(r => ctx.signed(r.change));
    const artefacts = new Map(list(journey.artefacts).map(a => [a.id, a]));
    const things = list(t.exchanges).map(x => artefacts.get(x.artefact)).filter(Boolean);
    const party = t.party && t.party !== 'subject' ? `${esc(t.party)} · ` : '';
    const says = `${W(t.direction === 'inbound' ? 'open.inbound' : 'open.outbound')}${t.moment_of_truth ? ` · ${W('open.legend_moment')}` : ''}`;
    return `<span class="ao-tp${t.moment_of_truth ? ' ao-mot' : ''}" title="${esc(says)}">${t.moment_of_truth ? ICON.star : t.direction === 'inbound' ? ICON.in : ICON.out}<span>${party}${esc(t.name || t.id)}</span>${t.channel ? `<small>${esc(t.channel)}</small>` : ''}${things.map(a => `${ICON.doc}<small>${esc(a.name || a.id)}</small>`).join('')}${mood.map(m => `<span class="ao-mood ${m.up ? 'up' : 'down'}">${m.text}</span>`).join('')}</span>`;
}

// ---------------------------------------------------------------- a journey, stage by stage

function stage_by_stage(j, at, doc, ctx) {
    const { W } = ctx, journey = j.definition, stages = list(journey.stages), id = `awa-stages-${at}`;
    const by_id = new Map(doc.workflows.map(w => [w.id, w])), name_of = wid => (by_id.get(wid) || {}).name || wid;
    const goals = list(journey.goals), MAP = window.AWA_MAP, goal_at = g => (MAP && MAP.goal_stage ? MAP.goal_stage(journey, g) : undefined);
    const triggers = list(journey.triggers), told_in = new Map();
    const c = { ...ctx, journey, touchpoints: list(journey.touchpoints), placed: new Set() };
    const stage_link = (k, s) => `<a href="#${id}-${k + 1}">${quoted(s.name || s.id)}</a>`;
    const stage = (s, i) => {
        // How the stage starts
        const enter = [];
        if (i === 0) for (const t of triggers.filter(t => t.starts_journey)) enter.push(W.H('open.opens', { event: event_code(t.event) }) + (t.start_workflow ? ` ${W.H('open.launches', { name: quoted(name_of(t.start_workflow)) })}` : ''));
        for (const t of triggers.filter(t => t.enter_stage === s.id)) enter.push(W.H('open.enters_on', { event: event_code(t.event) }));
        stages.forEach((p, k) => {
            const via = list(p.transitions).find(x => x.to === s.id);
            if ((k === i - 1 && p.transitions === undefined) || via) enter.push(W.H('open.after', { n: String(k + 1), name: stage_link(k, p) }) + (via && via.condition ? W.H('open.provided', { cond: expression(via.condition, W) }) : '') + '.');
        });
        if (s.on_enter && s.on_enter.start_workflow) enter.push(W.H('open.on_enter', { name: quoted(name_of(s.on_enter.start_workflow)) }));
        const here = list(s.workflows);
        for (const t of triggers.filter(t => !t.starts_journey && !t.enter_stage && t.start_workflow && here.includes(t.start_workflow))) enter.push(W.H('open.starts_on', { event: event_code(t.event), name: quoted(name_of(t.start_workflow)) }));
        // Its work
        const work = here.map(wid => {
            const w = by_id.get(wid);
            if (!w) return `<section class="ao-wfl ao-sec"><header><span class="ao-kick">${esc(W('open.workflow'))}</span><h3>${esc(wid)}</h3><p>${esc(W('open.not_given'))}</p></header></section>`;
            if (told_in.has(wid)) return `<section class="ao-wfl ao-sec"><header><span class="ao-kick">${esc(W('open.workflow'))}</span><h3>${esc(w.name || w.id)}</h3><p>${W.H('open.told_at', { n: String(told_in.get(wid) + 1) })}</p></header></section>`;
            told_in.set(wid, i);
            return workflow_block(w, c);
        }).join('');
        // How it ends
        const reached = goals.filter(g => goal_at(g) === i);
        const next = s.transitions === undefined
            ? (i < stages.length - 1 ? [W.H('open.then', { n: String(i + 2), name: stage_link(i + 1, stages[i + 1]) })] : [esc(W('open.ends_here'))])
            : !list(s.transitions).length ? [esc(W('open.ends_here'))]
                : list(s.transitions).map((x, k) => {
                    const to = stages.findIndex(t => t.id === x.to), target = to >= 0 ? stage_link(to, stages[to]) : quoted(x.to);
                    const cond = x.condition ? `<b>${esc(W(k ? 'open.else_if' : 'open.if'))}</b> ${expression(x.condition, W)} — ` : x.is_default ? `<b>${esc(W('open.otherwise'))}</b> — ` : '';
                    return `${cond}${W.H('open.then', { n: String(to + 1), name: target })}`;
                });
        const sid = [
            `<span class="ao-num">${i + 1}</span>`, `<h3>${esc(s.name || s.id)}</h3>`, s.description ? `<p>${esc(s.description)}</p>` : '',
            s.owner || s.max_duration ? `<dl>${s.owner ? `<dt>${esc(W('open.owner'))}</dt><dd>${esc(s.owner)}</dd>` : ''}${s.max_duration ? `<dt>${esc(W('open.max_duration'))}</dt><dd>${esc(duration(s.max_duration, W))}</dd>` : ''}</dl>` : '',
            enter.length ? `<div class="ao-blk"><h4>${esc(W('open.how_starts'))}</h4>${enter.map(p => `<p>${p}</p>`).join('')}</div>` : '',
        ].filter(Boolean).map((x, k) => x.replace(/^<(\w+)/, `<$1 style="--i:${k}"`)).join('');
        const end = `<footer class="ao-done ao-sec"><h4>${esc(W('open.stage_end'))}</h4>
${s.complete_when ? `<p>${W.H('open.done_when', { cond: expression(s.complete_when, W) })}</p>` : `<p>${esc(W('open.done_when_work'))}</p>`}
${reached.length ? `<ul>${reached.map((g, k) => `<li class="ao-ms" style="--k:${k}">${ICON.flag}<span>${W.H('open.milestone', { name: esc(g.name || g.id) })}</span>${g.expression && g.expression !== s.complete_when ? `<small>${expression(g.expression, W)}</small>` : ''}</li>`).join('')}</ul>` : ''}
${s.max_duration ? `<p>${W.H('open.overdue', { time: esc(duration(s.max_duration, W)) })}</p>` : ''}
${next.map(n => `<p class="ao-next">${ICON.next}<span>${n}</span></p>`).join('')}</footer>`;
        return `<article class="ao-stage" id="${id}-${i + 1}" data-s="${i}"><aside class="ao-sid ao-sec">${sid}</aside><div class="ao-main">${work}${end}</div></article>`;
    };
    const body = stages.map(stage).join('');
    // What belongs to no stage: moments that come with an event no workflow waits for, ways out, goals no stage reaches, the mood
    const loose = c.touchpoints.filter(t => !c.placed.has(t.id));
    const unplaced = goals.filter(g => goal_at(g) === undefined);
    const sentiment = journey.sentiment, rules = list(sentiment && sentiment.rules);
    const span = Math.max(0.5, ...rules.map(r => Math.abs(Number(r.change) || 0)));
    const tp_name = new Map(c.touchpoints.map(t => [t.id, t.name || t.id])), goal_name = new Map(goals.map(g => [g.id, g.name || g.id])), stage_name = new Map(stages.map(s => [s.id, s.name || s.id]));
    const when = r => (r.on === 'touchpoint' ? W.H('open.mood_at', { name: quoted(tp_name.get(r.touchpoint) || r.touchpoint) })
        : r.on === 'goal_reached' ? W.H('open.mood_goal', { name: quoted(goal_name.get(r.goal) || r.goal) })
            : r.on === 'waited' ? W.H('open.mood_waited', { time: esc(duration(r.longer_than, W)) })
                : r.on === 'stalled' ? esc(W('open.mood_stalled'))
                    : r.on === 'stage_completed' ? W.H('open.mood_stage', { name: quoted(stage_name.get(r.stage) || r.stage || '') })
                        : r.on === 'run_failed' ? esc(W('open.mood_failed'))
                            : r.on === 'event' ? W.H('open.mood_event', { event: event_code(r.event) }) : esc(r.on));
    const after = [
        loose.length ? `<section class="ao-sec"><h3>${esc(W('open.anytime'))}</h3><p>${esc(W('open.anytime_say'))}</p><ul>${loose.map(t => `<li>${touchpoint(t, c)}${t.on && t.on.event ? `<p class="ao-d">${W.H('open.when_event', { event: event_code(t.on.event) })}</p>` : ''}</li>`).join('')}</ul></section>` : '',
        list(journey.exits).length ? `<section class="ao-sec"><h3>${esc(W('map.ways_out'))}</h3><p>${esc(W('open.exits_say'))}</p><ul>${list(journey.exits).map(x => `<li>${W.H('open.exit', { event: event_code(x.event), outcome: `<b>${esc(W(`open.outcome.${x.outcome === 'completed' ? 'completed' : 'abandoned'}`))}</b>` })}${x.reason ? `<p class="ao-d">${esc(x.reason)}</p>` : ''}</li>`).join('')}</ul></section>` : '',
        unplaced.length ? `<section class="ao-sec"><h3>${esc(W('map.milestones'))}</h3><p>${esc(W('open.goals_say'))}</p><ul>${unplaced.map(g => `<li>${ICON.flag} <b>${esc(g.name || g.id)}</b><p class="ao-d">${expression(g.expression, W)}</p></li>`).join('')}</ul></section>` : '',
        rules.length ? `<section class="ao-sec"><h3>${esc(W('open.mood'))}</h3><p>${W.H('open.mood_say', { min: esc(ctx.number(sentiment.min ?? -2)), max: esc(ctx.number(sentiment.max ?? 2)), start: esc(ctx.number(sentiment.initial ?? 0)) })}</p><ul>${rules.map((r, k) => {
            const n = Number(r.change) || 0, up = n >= 0, width = Math.min(50, Math.abs(n) / span * 50), said = ctx.signed(n).text;
            return `<li class="ao-rule"><span>${when(r)}${r.reason ? `<small>${esc(r.reason)}</small>` : ''}</span><span class="ao-bar" role="img" aria-label="${esc(said)}"><i class="${up ? 'up' : 'down'}" style="width:${width}%;--k:${k}"></i><b class="${up ? 'up' : 'down'}">${esc(said)}</b></span></li>`;
        }).join('')}</ul></section>` : '',
    ].filter(Boolean).join('');
    const legend = `<ul class="ao-legend"><li><span class="ao-m ao-do" style="--c:${ctx.colour('human')}"></span>${esc(W('open.legend_activity'))}</li><li><span class="ao-m ao-dec"></span>${esc(W('open.legend_decision'))}</li><li><span class="ao-m ao-wait"></span>${esc(W('open.legend_wait'))}</li><li><span class="ao-tp">${ICON.out}<span>${esc(W('open.legend_touchpoint'))}</span></span></li><li><span class="ao-tp ao-mot">${ICON.star}<span>${esc(W('open.legend_moment'))}</span></span></li></ul>`;
    return `<section class="ao-stages" id="${id}" aria-label="${esc(W('open.stages'))}">
<header class="ao-sec-h ao-sec"><span class="ao-kick" style="--i:0">${esc(W('open.stages'))}</span><h2 style="--i:1">${esc(journey.name || journey.id)}</h2><p style="--i:2">${W.H('open.stages_say', { n: String(stages.length) })}</p><div class="ao-cta-row" style="--i:3"><button type="button" class="ao-cta" data-play="${at - 1}">${ICON.play}<span>${esc(W('open.play.cta'))}</span></button><p>${esc(W('open.play.cta_say'))}</p></div><div style="--i:4">${legend}</div></header>
<nav class="ao-rail" aria-label="${esc(W('open.stages'))}" style="--n:${stages.length}"><ol>${stages.map((s, i) => `<li><a href="#${id}-${i + 1}"><b>${i + 1}</b><span>${esc(s.name || s.id)}</span></a></li>`).join('')}</ol><span class="ao-fill"></span></nav>
<div class="ao-list">${body}</div>${after ? `<div class="ao-after">${after}</div>` : ''}</section>`;
}

/** A workflow in a stage, or as a card of its own: what it is for, then its steps */
function workflow_block(w, ctx, card) {
    const { W } = ctx, roles = new Map(list(w.roles).map(r => [r.id, r]));
    const decisions = list(w.decision_nodes || w.decisions).length, waits = list(w.events).filter(e => ['message', 'signal', 'timer'].includes(e.event_type) && !(e.event_definition && e.event_definition.mode === 'publish')).length;
    const kinds = [...new Set(list(w.activities).map(a => a.actor_type || (roles.get(a.role_id) || {}).actor_type).filter(t => KNOWN.includes(t)))];
    const count = (n, one, many) => `${n} ${W(n === 1 ? one : many)}`;
    const facts = [count(list(w.activities).length, 'open.activity', 'open.activities'), ...(decisions ? [count(decisions, 'open.decision', 'open.decisions')] : []), ...(waits ? [count(waits, 'open.wait', 'open.waits_n')] : []), ...kinds.map(t => W(`open.actor.${t}`))];
    return `<section class="ao-wfl ao-sec${card ? ' ao-card' : ''}"><header>${card ? '' : `<span class="ao-kick">${esc(W('open.workflow'))}</span>`}<h3>${esc(w.name || w.id)}</h3>${w.description ? `<p>${esc(w.description)}</p>` : ''}<ul class="ao-facts">${facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></header>${told(w, ctx)}</section>`;
}

// ---------------------------------------------------------------- the map, alive

/** Marks the map's columns with their stage, so that a stage is lit across the lanes and its head leads to its story */
function decorate(el, stages_id, motion) {
    const page = el.querySelector('.am-page');
    if (!page) return;
    const width = parseFloat(page.style.width) || page.scrollWidth || 1;
    page.querySelectorAll('.am-heads ol.am-cols > li').forEach((li, i) => {
        li.dataset.s = i; li.style.setProperty('--i', i); li.tabIndex = 0; li.setAttribute('role', 'link');
        const go = e => { e.stopPropagation(); const to = document.getElementById(`${stages_id}-${i + 1}`); if (to) to.scrollIntoView({ behavior: motion ? 'smooth' : 'auto' }); };
        li.onclick = go; li.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } };
    });
    for (const lane of page.querySelectorAll('.am-lanes > section')) {
        const from = Number(lane.style.getPropertyValue('--from')) || 1;
        for (const cell of lane.querySelectorAll('.am-cell')) {
            const i = (Number((/grid-column:\s*(\d+)/.exec(cell.getAttribute('style') || '') || [])[1]) || 1) - 1;
            cell.dataset.s = i; cell.style.setProperty('--i', i - from + 1);
        }
    }
    for (const c of page.querySelectorAll('.am-climb circle')) c.style.setProperty('--x', (Number(c.getAttribute('cx')) / width).toFixed(3));
    for (const u of page.querySelectorAll('.am-up')) u.style.setProperty('--x', (parseFloat(u.style.left) / width).toFixed(3));
    const climb = page.querySelector('.am-climb'), line = page.querySelectorAll('.am-climb path')[1];
    if (motion && climb && line && OFFSET_PATHS) {
        const token = document.createElement('i'); token.className = 'ao-token'; token.setAttribute('aria-hidden', 'true'); token.style.offsetPath = `path('${line.getAttribute('d')}')`; climb.append(token);
    }
    const light = i => {
        page.classList.toggle('ao-hl', i !== null);
        for (const n of page.querySelectorAll('[data-s]')) n.classList.toggle('ao-on', i !== null && n.dataset.s === i);
    };
    page.addEventListener('pointerover', e => { const t = e.target.closest('[data-s]'); light(t ? t.dataset.s : null); });
    page.addEventListener('pointerleave', () => light(null));
    page.addEventListener('focusin', e => { const t = e.target.closest('[data-s]'); light(t ? t.dataset.s : null); });
    page.addEventListener('focusout', () => light(null));
    // Each part of the map moves when it comes into view
    for (const part of page.querySelectorAll('.am-hero, .am-heads, .am-lanes > section, .am-more')) part.classList.add('ao-sec');
}

// ---------------------------------------------------------------- the journey, lived step by step

/** A workflow as the player walks it: its nodes, the edges out of each, its roles, where it starts */
function compile(w) {
    const nodes = new Map(), out = new Map();
    for (const a of list(w.activities)) nodes.set(a.id, { kind: 'activity', node: a });
    for (const e of list(w.events)) nodes.set(e.id, { kind: 'event', node: e });
    for (const d of list(w.decision_nodes || w.decisions)) nodes.set(d.id, { kind: 'decision', node: d });
    for (const e of list(w.edges)) (out.get(e.source_id) || out.set(e.source_id, []).get(e.source_id)).push(e);
    const starts = list(w.events).filter(e => e.event_type === 'start').map(e => e.id);
    return { w, nodes, out, roles: new Map(list(w.roles).map(r => [r.id, r])), starts: starts.length ? starts : [list(w.activities)[0] && w.activities[0].id].filter(Boolean) };
}
/** A party of a touchpoint names a person: "Head of EA" is "Head of EA, Technology & IT Strategy" */
const party_is = (party, name) => { const p = str(party).trim().toLowerCase(), n = str(name).trim().toLowerCase(); return !!p && !!n && (p === n || n.startsWith(p) || p.startsWith(n)); };
const initials = name => str(name).split(/[\s/,'’-]+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '•';

/**
 * A journey as one person lives it, one step at a time. A position says where the reader is: a stage that opens, a step of
 * a workflow, the end of a stage, the end of the journey. From a position, step() goes to the next one; at a decision, or a
 * stage with several ways on, the reader chooses the branch. The mood of the subject moves as its rules say.
 */
function player(j, doc, ctx) {
    const { W, colour } = ctx, journey = j.definition, stages = list(journey.stages);
    const flows = new Map(doc.workflows.map(w => [w.id, compile(w)]));
    const tps = list(journey.touchpoints), sentiment = journey.sentiment || {}, rules = list(sentiment.rules), goals = list(journey.goals);
    const MAP = window.AWA_MAP, goal_at = g => (MAP && MAP.goal_stage ? MAP.goal_stage(journey, g) : undefined);
    const lo = Number(sentiment.min ?? -2), hi = Number(sentiment.max ?? 2), start_mood = Number(sentiment.initial ?? 0);
    const c = { ...ctx, journey, touchpoints: tps, placed: new Set() };

    // Whose shoes: the subject of the journey, then each person or agent who works in it, the busiest first
    const subject = { kind: 'subject', name: str(journey.subject && (journey.subject.name || journey.subject.id)) || W('open.play.subject'), type: 'subject' };
    const people = new Map();
    for (const id of new Set(stages.flatMap(s => list(s.workflows)))) {
        const f = flows.get(id);
        if (!f) continue;
        for (const a of list(f.w.activities)) {
            const r = f.roles.get(a.role_id), given = a.actor_type || (r && r.actor_type);
            if (!r || !r.name || given === 'application' || given === 'robot') continue;
            const p = people.get(r.name) || people.set(r.name, { kind: 'role', name: r.name, type: KNOWN.includes(given) ? given : 'human', count: 0 }).get(r.name);
            p.count++;
        }
    }
    const personas = [subject, ...[...people.values()].sort((a, b) => b.count - a.count)];

    // What a step holds
    const at_node = (f, id) => {
        const e = f.nodes.get(id), n = e.node;
        const where = e.kind === 'activity' ? ['activity', n.name] : e.kind === 'event' && n.event_definition && n.event_definition.name ? ['event', n.event_definition.name] : null;
        return where ? tps.filter(t => t.on && t.on[where[0]] === where[1]) : [];
    };
    const ways_at = (f, id) => { const edges = list(f.out.get(id)); return edges.length > 1 ? branch_heads(f.nodes.get(id), edges, W) : null; };
    const shows = (f, id) => {
        const e = f.nodes.get(id);
        if (e.kind !== 'event' || at_node(f, id).length || list(f.out.get(id)).length > 1) return true;
        return e.node.event_type !== 'start' && e.node.event_type !== 'end';
    };
    const lives = (t, p) => (p.kind === 'subject' ? !t.party || t.party === 'subject' || party_is(t.party, p.name) : party_is(t.party, p.name));
    const involves = (st, p) => {
        if (st.phase !== 'node') return true;
        const f = flows.get(st.w), e = f.nodes.get(st.node), r = e.kind === 'activity' && f.roles.get(e.node.role_id);
        return (p.kind === 'role' && r && r.name === p.name) || at_node(f, st.node).some(t => lives(t, p));
    };
    const choices = st => {
        if (st.phase === 'node') { const ways = ways_at(flows.get(st.w), st.node); return ways && !ways.parallel ? ways.length : 0; }
        if (st.phase === 'stage_end') { const tr = stages[st.s].transitions; return Array.isArray(tr) && tr.length > 1 ? tr.length : 0; }
        return 0;
    };

    // The walk
    const stage_at = (st, s) => ({ ...st, phase: 'stage', s, w: null, node: null, queue: [], pending: [], played: s <= st.s && st.phase !== 'who' ? [] : st.played });
    const next_flow = st => {
        let queue = st.queue;
        while (queue.length) {
            const id = queue[0], f = flows.get(id);
            queue = queue.slice(1);
            if (f && !st.played.includes(id) && f.starts.length) return walk({ ...st, queue, w: id, played: [...st.played, id], pending: f.starts.slice(1), visits: {} }, f.starts[0]);
        }
        return { ...st, queue, phase: 'stage_end', w: null, node: null, pending: [] };
    };
    const walk = (st, id) => {
        const f = flows.get(st.w);
        for (let guard = 0; guard < 400; guard++) {
            // A branch that has done its part, or that reaches what another branch walked already, hands over to the next one
            if (!id || !f.nodes.has(id) || (st.visits[id] && st.pending.length)) {
                if (!st.pending.length) return next_flow(st);
                id = st.pending[0]; st = { ...st, pending: st.pending.slice(1) };
                continue;
            }
            st = { ...st, phase: 'node', node: id, visits: { ...st.visits, [id]: (st.visits[id] || 0) + 1 } };
            if (shows(f, id)) return st;
            const edges = list(f.out.get(id));
            id = edges[0] && edges[0].target_id;
        }
        return next_flow(st);
    };
    const go = (st, pick) => {
        if (st.phase === 'who') return stage_at(st, 0);
        if (st.phase === 'stage') return next_flow({ ...st, queue: list(stages[st.s].workflows) });
        if (st.phase === 'node') {
            const f = flows.get(st.w), edges = list(f.out.get(st.node)), ways = ways_at(f, st.node);
            if (ways && ways.parallel) return walk({ ...st, pending: [...edges.slice(1).map(e => e.target_id), ...st.pending] }, edges[0].target_id);
            if (ways) {
                if (!(pick >= 0 && pick < ways.length)) return null;
                const e = f.nodes.get(st.node);
                return walk({ ...st, path: [...st.path, { s: st.s, at: e.node.name || e.node.id, took: ways[pick].text }] }, ways[pick].id);
            }
            return walk(st, edges[0] && edges[0].target_id);
        }
        if (st.phase === 'stage_end') {
            const s = stages[st.s], tr = s.transitions;
            if (tr === undefined) return st.s < stages.length - 1 ? stage_at(st, st.s + 1) : { ...st, phase: 'end' };
            const ways = list(tr);
            if (!ways.length) return { ...st, phase: 'end' };
            const k = ways.length === 1 ? 0 : pick;
            if (!(k >= 0 && k < ways.length)) return null;
            const to = stages.findIndex(x => x.id === ways[k].to);
            const chose = ways.length > 1 ? { ...st, path: [...st.path, { s: st.s, at: s.name || s.id, took: to >= 0 ? stages[to].name || stages[to].id : str(ways[k].to) }] } : st;
            return to >= 0 ? stage_at(chose, to) : { ...chose, phase: 'end' };
        }
        return null;
    };
    // The rules of the mood that a position sets off
    const moved = st => {
        const fire = [];
        if (st.phase === 'node') {
            const f = flows.get(st.w), e = f.nodes.get(st.node), name = e.kind === 'event' && e.node.event_definition && e.node.event_definition.name;
            const here = at_node(f, st.node).map(t => t.id);
            for (const r of rules) if ((r.on === 'touchpoint' && here.includes(r.touchpoint)) || (r.on === 'event' && name && r.event === name)) fire.push(r);
        } else if (st.phase === 'stage_end') {
            const s = stages[st.s], reached = goals.filter(g => goal_at(g) === st.s).map(g => g.id);
            for (const r of rules) if ((r.on === 'goal_reached' && reached.includes(r.goal)) || (r.on === 'stage_completed' && r.stage === s.id)) fire.push(r);
        }
        return fire;
    };
    const settle = (from, to) => {
        if (!to) return null;
        const fire = moved(to), delta = fire.reduce((t, r) => t + (Number(r.change) || 0), 0);
        return { ...to, mood: Math.min(hi, Math.max(lo, from.mood + delta)), delta, why: fire.map(r => r.reason).filter(Boolean), count: from.count + 1, skipped: 0 };
    };
    /** The next position; with `mine`, the steps where the person has no part go by, their effect on the mood kept */
    const step = (st, pick, mine, p) => {
        let ns = settle(st, go(st, pick));
        while (ns && mine && ns.phase === 'node' && !choices(ns) && !involves(ns, p)) {
            const nx = settle(ns, go(ns));
            if (!nx) break;
            ns = { ...nx, delta: nx.delta + ns.delta, why: [...ns.why, ...nx.why], count: ns.count, skipped: ns.skipped + 1 };
        }
        return ns;
    };
    const begin = () => ({ phase: 'who', s: 0, w: null, node: null, queue: [], pending: [], played: [], visits: {}, path: [], mood: start_mood, delta: 0, why: [], count: 0, skipped: 0 });

    // ---- what the reader sees at a position
    const choose = heads => `<div class="ap-choices" role="group" aria-label="${esc(W('open.play.choose'))}"><p class="ap-ask">${esc(W('open.play.choose'))}<small>${esc(W('open.play.choose_say'))}</small></p>${heads.map((h, k) => `<button type="button" class="ap-choice" data-k="${k}" style="--k:${k}"><kbd>${k + 1}</kbd><span class="ao-if">${h}</span></button>`).join('')}</div>`;
    const chips = list_ => (list_.length ? `<div class="ap-tps">${list_.map(t => touchpoint(t, c)).join('')}</div>` : '');
    const node_frame = (st, p) => {
        const f = flows.get(st.w), e = f.nodes.get(st.node), n = e.node, here = at_node(f, st.node), ways = ways_at(f, st.node);
        const mine_tps = here.filter(t => lives(t, p));
        let kick, head, cls, more = '';
        if (e.kind === 'activity') {
            const r = f.roles.get(n.role_id), given = n.actor_type || (r && r.actor_type), type = KNOWN.includes(given) ? given : 'human';
            const mine = p.kind === 'role' && r && r.name === p.name;
            kick = W(mine ? 'open.play.you_do' : mine_tps.length ? 'open.play.you_live' : 'open.play.meanwhile');
            cls = mine || mine_tps.length ? 'ap-you' : 'ap-other';
            head = esc(n.name || n.id);
            more = `<p class="ap-who" style="--c:${colour(type)}">${r && r.name ? `${esc(r.name)} ` : ''}<span>· ${esc(W(`open.actor.${type}`))}</span>${mine ? `<b>${esc(W('open.play.you'))}</b>` : ''}</p>`;
        } else if (e.kind === 'decision') {
            kick = W('open.decision_title'); head = esc(n.name || n.id); cls = 'ap-dec';
        } else {
            const def = n.event_definition || {}, name = str(def.name), t = n.event_type, wait = !['start', 'end'].includes(t) && def.mode !== 'publish';
            kick = W(mine_tps.length ? 'open.play.you_live' : t === 'start' ? 'open.start' : t === 'end' ? 'open.play.ends' : def.mode === 'publish' ? 'open.play.tells' : 'open.play.waiting');
            cls = mine_tps.length ? 'ap-you' : wait ? 'ap-wait' : 'ap-other';
            head = t === 'start' ? (name ? W.H('open.start_on', { event: event_code(name) }) : esc(W('open.start')))
                : t === 'end' ? W.H('open.end', { name: quoted(n.name || '') })
                    : t === 'timer' ? W.H('open.wait_time', { time: esc(duration(def.duration || def.date || '', W)) })
                        : def.mode === 'publish' ? W.H('open.publishes', { event: event_code(name) })
                            : name ? W.H('open.waits', { event: event_code(name) }) : esc(n.name || n.id);
            if (n.name && t !== 'end') head += ` <small>· ${esc(n.name)}</small>`;
            if ((t === 'message' || t === 'signal') && def.mode !== 'publish' && name) more = `<p class="ap-p">${def.correlation_key ? W.H('open.same', { key: event_code(def.correlation_key) }) : esc(W('open.anyone'))}${def.timeout ? ` ${W.H('open.timeout', { time: esc(duration(def.timeout, W)) })}` : ''}</p>`;
        }
        const choice = ways && !ways.parallel;
        return { cls, html: `<span class="ap-k">${esc(kick)}</span><h3 class="ap-h">${head}</h3>${more}${n.description ? `<p class="ap-p">${esc(n.description)}</p>` : ''}${chips(here)}${choice ? choose(ways.map(w => w.head)) : ''}` };
    };
    const stage_link = k => quoted(stages[k].name || stages[k].id);
    const frame = (st, p) => {
        if (st.phase === 'who') {
            return { cls: 'ap-pick', html: `<span class="ap-k">${esc(W('open.play.open'))}</span><h3 class="ap-h">${esc(W('open.play.who'))}</h3><p class="ap-p">${esc(W('open.play.who_say'))}</p>
<div class="ap-people">${personas.map((q, k) => `<button type="button" class="ap-person${q.kind === 'subject' ? ' ap-subject' : ''}" data-p="${k}" style="--c:${q.kind === 'subject' ? 'var(--o-mass)' : colour(q.type)};--k:${k}"><span class="ap-av" aria-hidden="true">${esc(initials(q.name))}</span><span><b>${esc(q.name)}</b><small>${q.kind === 'subject' ? esc(W('open.play.subject_say')) : `${esc(W(`open.actor.${q.type}`))} · ${q.count} ${esc(W(q.count === 1 ? 'open.activity' : 'open.activities'))}`}</small></span></button>`).join('')}</div>` };
        }
        if (st.phase === 'stage') {
            const s = stages[st.s], owner = p.kind === 'role' && party_is(s.owner, p.name);
            return { cls: 'ap-stage', html: `<span class="ap-k">${W.H('open.play.stage', { n: String(st.s + 1), of: String(stages.length) })}</span><div class="ap-big" aria-hidden="true">${st.s + 1}</div><h3 class="ap-h">${esc(s.name || s.id)}</h3>${s.description ? `<p class="ap-p">${esc(s.description)}</p>` : ''}
${s.owner || s.max_duration ? `<dl class="ap-dl">${s.owner ? `<dt>${esc(W('open.owner'))}</dt><dd>${esc(s.owner)}${owner ? ` <b>${esc(W('open.play.you'))}</b>` : ''}</dd>` : ''}${s.max_duration ? `<dt>${esc(W('open.max_duration'))}</dt><dd>${esc(duration(s.max_duration, W))}</dd>` : ''}</dl>` : ''}` };
        }
        if (st.phase === 'node') return node_frame(st, p);
        if (st.phase === 'stage_end') {
            const s = stages[st.s], reached = goals.filter(g => goal_at(g) === st.s), tr = s.transitions, ways = list(tr);
            let next;
            if (tr === undefined) next = st.s < stages.length - 1 ? W.H('open.play.next_stage', { n: String(st.s + 2), name: stage_link(st.s + 1) }) : esc(W('open.ends_here'));
            else if (!ways.length) next = esc(W('open.ends_here'));
            else if (ways.length === 1) { const to = stages.findIndex(x => x.id === ways[0].to); next = to >= 0 ? W.H('open.play.next_stage', { n: String(to + 1), name: stage_link(to) }) : esc(W('open.ends_here')); }
            const heads = !next ? ways.map((x, k) => {
                const to = stages.findIndex(t => t.id === x.to);
                const cond = x.condition ? `<span class="ao-k">${esc(W(k ? 'open.else_if' : 'open.if'))}</span> ${expression(x.condition, W)}` : x.is_default ? `<span class="ao-k">${esc(W('open.otherwise'))}</span>` : '';
                return `${cond}<strong>${to >= 0 ? W.H('open.play.next_stage', { n: String(to + 1), name: stage_link(to) }) : quoted(x.to)}</strong>`;
            }) : [];
            return { cls: 'ap-close', html: `<span class="ap-k">${esc(W('open.stage_end'))}</span><h3 class="ap-h">${esc(s.name || s.id)}</h3>
${s.complete_when ? `<p class="ap-p">${W.H('open.done_when', { cond: expression(s.complete_when, W) })}</p>` : `<p class="ap-p">${esc(W('open.done_when_work'))}</p>`}
${reached.length ? `<ul class="ap-ms">${reached.map((g, k) => `<li style="--k:${k}">${ICON.flag}<span>${W.H('open.milestone', { name: esc(g.name || g.id) })}</span></li>`).join('')}</ul>` : ''}
${next ? `<p class="ap-then">${ICON.next}<span>${next}</span></p>` : choose(heads)}` };
        }
        return { cls: 'ap-end', html: `<span class="ap-k">${esc(W('open.play.end'))}</span><h3 class="ap-h">${esc(journey.name || journey.id)}</h3><p class="ap-p">${W.H('open.play.end_say', { n: String(st.count) })}</p>
<div class="ap-again"><button type="button" class="ap-btn ap-primary" data-act="again">${esc(W('open.play.again'))}</button><button type="button" class="ap-btn" data-act="who">${esc(W('open.play.other'))}</button></div>` };
    };
    const side = (st, p) => {
        const pct = v => (hi > lo ? ((v - lo) / (hi - lo)) * 100 : 50).toFixed(1);
        const me = st.phase === 'who' ? '' : `<section class="ap-me"><h4>${esc(W('open.play.you_are'))}</h4><p style="--c:${p.kind === 'subject' ? 'var(--o-mass)' : colour(p.type)}"><span class="ap-av" aria-hidden="true">${esc(initials(p.name))}</span><span>${esc(p.name)}<small>${esc(p.kind === 'subject' ? W('open.play.subject_say') : W(`open.actor.${p.type}`))}</small></span></p>${st.skipped ? `<p class="ap-skip">${W.H('open.play.skipped', { n: String(st.skipped) })}</p>` : ''}</section>`;
        const mood = rules.length ? `<section class="ap-mood"><h4>${W.H('open.play.mood', { name: esc(subject.name) })}</h4><div class="ap-meter" role="img" aria-label="${esc(ctx.number(st.mood))}"><i data-to="${pct(st.mood)}"></i></div><div class="ap-scale"><span>${esc(ctx.number(lo))}</span><b>${esc(ctx.number(st.mood))}</b><span>${esc(ctx.number(hi))}</span></div>${st.delta ? `<p class="ap-delta ${st.delta > 0 ? 'up' : 'down'}">${esc(ctx.signed(st.delta).text)}${st.why.length ? `<small>${esc(st.why.join(' · '))}</small>` : ''}</p>` : ''}</section>` : '';
        const path = st.phase === 'who' ? '' : `<section class="ap-path"><h4>${esc(W('open.play.path'))}</h4>${st.path.length ? `<ol>${st.path.map(x => `<li><small>${x.s + 1} · ${esc(x.at)}</small><span>${esc(x.took)}</span></li>`).join('')}</ol>` : `<p>${esc(W('open.play.no_path'))}</p>`}</section>`;
        return { html: me + mood + path, mood: pct(st.mood) };
    };
    return { journey, stages, personas, begin, step, frame, side, choices };
}

/** The player's window: one for the page, given a journey's player when it opens */
function player_window(root, W, motion) {
    const dialog = document.createElement('dialog');
    dialog.className = 'ao-player';
    dialog.setAttribute('aria-label', W('open.play.open'));
    dialog.innerHTML = `<div class="ap-shell"><header class="ap-head"><div class="ap-title"><span class="ap-k">${esc(W('open.play.open'))}</span><b class="ap-jn"></b></div>
<label class="ap-mine"><input type="checkbox"><span>${esc(W('open.play.mine'))}</span></label><button type="button" class="ap-x" aria-label="${esc(W('open.close'))}">×</button></header>
<ol class="ap-track"></ol><div class="ap-body"><div class="ap-stagebox"><section class="ap-frame" aria-live="polite"></section></div><aside class="ap-side"></aside></div>
<footer class="ap-foot"><button type="button" class="ap-btn ap-back">${ICON.back}<span>${esc(W('open.play.back'))}</span></button><span class="ap-count"></span><button type="button" class="ap-btn ap-auto" aria-pressed="false">${ICON.play}<span>${esc(W('open.play.auto'))}</span></button><button type="button" class="ap-btn ap-primary ap-next"><span>${esc(W('open.play.next'))}</span>${ICON.next}</button></footer></div>`;
    root.append(dialog);
    const $ = s => dialog.querySelector(s), view = $('.ap-frame'), aside = $('.ap-side'), track = $('.ap-track'), mine_box = $('.ap-mine input');
    const next_btn = $('.ap-next'), back_btn = $('.ap-back'), auto_btn = $('.ap-auto'), count = $('.ap-count');
    let P = null, st = null, p = null, history = [], timer = null, auto = false, mood_at = 50;

    const stop_timer = () => { clearTimeout(timer); timer = null; };
    const set_auto = on => { auto = on; auto_btn.setAttribute('aria-pressed', String(on)); auto_btn.querySelector('span').textContent = W(on ? 'open.play.pause' : 'open.play.auto'); auto_btn.firstElementChild.outerHTML = on ? ICON.pause : ICON.play; stop_timer(); if (on) plan(); };
    const plan = () => { stop_timer(); if (auto && st && st.phase !== 'who' && st.phase !== 'end' && !P.choices(st)) timer = setTimeout(() => forward(), motion ? 3400 : 2600); if (st && st.phase === 'end') set_auto(false); };
    const draw = dir => {
        const f = P.frame(st, p || P.personas[0]), s = P.side(st, p || P.personas[0]), n = P.choices(st);
        view.className = `ap-frame ${f.cls}`;
        $('.ap-body').classList.toggle('ap-wide', st.phase === 'who');
        view.innerHTML = f.html;
        if (motion) { void view.offsetWidth; view.classList.add(dir === 'back' ? 'ap-in-back' : 'ap-in-next'); }
        aside.innerHTML = s.html;
        const needle = aside.querySelector('.ap-meter i');
        if (needle) { needle.style.left = mood_at + '%'; requestAnimationFrame(() => requestAnimationFrame(() => { needle.style.left = s.mood + '%'; })); mood_at = s.mood; }
        [...track.children].forEach((li, i) => { li.classList.toggle('done', st.phase !== 'who' && (i < st.s || (i === st.s && st.phase === 'end'))); li.classList.toggle('on', st.phase !== 'who' && st.phase !== 'end' && i === st.s); });
        count.textContent = st.count ? W('open.play.step').replace('{n}', st.count) : '';
        next_btn.disabled = !!n || st.phase === 'who' || st.phase === 'end';
        back_btn.disabled = !history.length;
        view.querySelector('.ap-choices')?.classList.toggle('ap-waiting', auto);
        for (const b of view.querySelectorAll('[data-k]')) b.onclick = () => forward(Number(b.dataset.k));
        for (const b of view.querySelectorAll('[data-p]')) b.onclick = () => { p = P.personas[Number(b.dataset.p)]; forward(); };
        const again = view.querySelector('[data-act="again"]'), other = view.querySelector('[data-act="who"]');
        if (again) again.onclick = () => { history = []; st = P.begin(); forward(); };
        if (other) other.onclick = () => { history = []; st = P.begin(); draw('back'); };
        const first = view.querySelector('.ap-choice, .ap-person, [data-act]');
        (first && !auto ? first : dialog.contains(document.activeElement) && !document.activeElement.disabled ? document.activeElement : next_btn).focus({ preventScroll: true });
        plan();
    };
    const forward = pick => {
        if (!P || st.phase === 'end') return;
        const ns = P.step(st, pick, mine_box.checked, p || P.personas[0]);
        if (!ns) return;
        history.push(st); st = ns; draw('next');
    };
    const back = () => { if (!history.length) return; stop_timer(); st = history.pop(); draw('back'); };
    next_btn.onclick = () => forward();
    back_btn.onclick = back;
    auto_btn.onclick = () => set_auto(!auto);
    $('.ap-x').onclick = () => dialog.close();
    dialog.addEventListener('close', () => set_auto(false));
    dialog.addEventListener('keydown', e => {
        if (e.target.matches('input, select, textarea')) return;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); forward(); }
        else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); back(); }
        else if (/^[1-9]$/.test(e.key)) { const b = view.querySelector(`[data-k="${e.key - 1}"], [data-p="${e.key - 1}"]`); if (b) { e.preventDefault(); b.click(); } }
        else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); set_auto(!auto); }
    });
    return {
        open(given) {
            P = given; p = null; history = []; st = P.begin(); mood_at = 50;
            $('.ap-jn').textContent = P.journey.name || P.journey.id || '';
            track.style.setProperty('--n', P.stages.length);
            track.innerHTML = P.stages.map((s, i) => `<li><b>${i + 1}</b><span>${esc(s.name || s.id)}</span></li>`).join('');
            if (!dialog.open) dialog.showModal();
            draw('next');
        },
        dialog,
    };
}

// ---------------------------------------------------------------- the page

/** Draws the page in the body, from the documents it holds */
function open(data) {
    const doc = read(data), lang = lang_of(doc.lang), W = words_for(lang), MAP = window.AWA_MAP;
    const motion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: no-preference)').matches);
    if (!document.documentElement.lang) document.documentElement.lang = lang;
    const map_words = Object.fromEntries(Object.keys((MAP && MAP.WORDS) || {}).map(k => [k, W('map.' + k)]));
    const title = doc.title || (doc.journeys[0] && doc.journeys[0].definition.name) || (doc.workflows[0] && doc.workflows[0].name) || 'AWA';
    if (!document.title) document.title = title;
    if (BASE && !document.getElementById('awa-open-fonts')) {
        const fonts = document.createElement('link'); fonts.id = 'awa-open-fonts'; fonts.rel = 'stylesheet'; fonts.href = BASE + 'awa-fonts.css'; document.head.append(fonts);
    }
    const style = document.createElement('style'); style.id = 'awa-open-css'; style.textContent = STYLE; document.head.append(style);
    for (const old of document.querySelectorAll('#awa-offline, noscript')) old.remove();

    // The colour of each kind of actor: that of its lane on the first map; without a journey, the order the map would give them
    const maps_of = doc.journeys.map(j => (MAP ? MAP.from_journey(j.definition, doc.workflows, j.instances, map_words) : null));
    const first = maps_of.find(Boolean), names = first ? first.lanes.map(l => l.name) : [];
    const colour = type => {
        const lanes = (MAP && MAP.LANES) || [], at = names.indexOf(map_words[LANE_OF[type]]);
        return lanes[at >= 0 ? at : { ai_agents: 1, people: 2, systems: 3 }[LANE_OF[type]]] || 'currentColor';
    };
    const fmt = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }), sfmt = new Intl.NumberFormat(lang, { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
    const ctx = { W, colour, number: n => fmt.format(Number(n) || 0), signed: n => ({ up: Number(n) >= 0, text: sfmt.format(Number(n) || 0) }), journey: {}, touchpoints: [], placed: new Set() };

    // The workflows a journey tells stage by stage are not told again as cards
    const in_journeys = new Set(doc.journeys.flatMap(j => list(j.definition.stages).flatMap(s => list(s.workflows))));
    const cards = doc.workflows.filter(w => !in_journeys.has(w.id));

    const root = document.createElement('div'); root.id = 'awa-open';
    if (motion) root.classList.add('ao-motion');
    const nav = [...doc.journeys.flatMap((j, i) => [[`awa-journey-${i + 1}`, j.definition.name || j.definition.id], [`awa-stages-${i + 1}`, W('open.stages')]]), ...(cards.length ? [['awa-workflows', W('open.workflows')]] : [])];
    root.innerHTML = `<header class="ao-top"><a class="ao-mark" href="https://agentic-workflow-architecture.web.app/" target="_blank" rel="noopener">${LOGO}<span>AWA</span></a>
<div class="ao-title">${esc(title)}</div>
${nav.length > 1 ? `<nav class="ao-nav" aria-label="${esc(W('open.contents'))}">${nav.map(([id, name]) => `<a href="#${id}">${esc(name)}</a>`).join('')}</nav>` : ''}
<div class="ao-act">${doc.journeys.length ? `<button type="button" class="ao-play-open" aria-label="${esc(W('open.play.open'))}">${ICON.play}<span class="ao-long">${esc(W('open.play.open'))}</span></button>` : ''}${doc.files.length ? `<button type="button" class="ao-show-files">${esc(W('open.files'))}</button>` : ''}<button type="button" class="ao-primary ao-print" aria-label="${esc(W('open.print'))}"><span class="ao-long">${esc(W('open.print'))}</span><span class="ao-short">PDF</span></button></div></header>
<main>${doc.journeys.map((j, i) => `<section class="ao-journey" id="awa-journey-${i + 1}" aria-label="${esc(j.definition.name || '')}"><div class="ao-map"></div></section>${stage_by_stage(j, i + 1, doc, ctx)}`).join('')}
${cards.length ? `<section class="ao-wf" id="awa-workflows"><header class="ao-sec-h ao-sec"><h2 style="--i:0">${esc(W('open.workflows'))}</h2><p style="--i:1">${esc(W(doc.journeys.length ? 'open.workflows_other' : 'open.workflows_say'))}</p></header><div class="ao-grid">${cards.map(w => workflow_block(w, ctx, true)).join('')}</div></section>` : ''}
${!doc.journeys.length && !doc.workflows.length ? `<p class="ao-none">${esc(W('open.nothing'))}</p>` : ''}</main>
<footer class="ao-foot"><span>${esc(W('open.designed'))}</span><a href="https://agentic-workflow-architecture.web.app/" target="_blank" rel="noopener">agentic-workflow-architecture.web.app</a></footer>
${doc.files.length ? `<dialog class="ao-files"><h2>${esc(W('open.files'))}</h2><ul>${doc.files.map(f => `<li><a href="${esc(encodeURI(f))}" target="_blank" rel="noopener">${esc(f)}<span>${esc((f.match(/\.([a-z0-9]+)$/i) || [, ''])[1])}</span></a></li>`).join('')}</ul><form method="dialog"><div class="ao-act"><button type="submit">${esc(W('open.close'))}</button></div></form></dialog>` : ''}`;
    document.body.append(root);

    // Each part moves once, when it comes into view
    const seen = motion && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        for (const e of entries) if (e.isIntersecting) { e.target.classList.add('ao-play'); seen.unobserve(e.target); }
    }, { rootMargin: '0px 0px -6% 0px' }) : null;
    const watch = within => { for (const s of within.querySelectorAll('.ao-sec:not(.ao-play)')) if (seen) seen.observe(s); else s.classList.add('ao-play'); };

    // Each journey as its map. Printing draws the maps at the width of the paper, then back at the width of the window
    const els = root.querySelectorAll('.ao-map');
    const maps = doc.journeys.map((j, i) => ({ el: els[i], map: maps_of[i], stages: `awa-stages-${i + 1}` }));
    const mount = again => {
        for (const m of maps) if (m.map) {
            MAP.mount(m.el, m.map, map_words); decorate(m.el, m.stages, motion && !again);
            if (again) for (const s of m.el.querySelectorAll('.ao-sec')) s.classList.add('ao-play');
        }
    };
    mount(false);
    watch(root);
    addEventListener('beforeprint', () => { for (const m of maps) m.el.style.width = '1050px'; mount(true); });
    addEventListener('afterprint', () => { for (const m of maps) m.el.style.width = ''; mount(true); });
    root.querySelector('.ao-print').onclick = () => print();
    // Each journey lived step by step, in the shoes of who lives it or works in it
    const players = doc.journeys.map(j => player(j, doc, ctx)), stage_player = players.length ? player_window(root, W, motion) : null;
    for (const b of root.querySelectorAll('[data-play]')) b.onclick = () => stage_player.open(players[Number(b.dataset.play)]);
    const play_open = root.querySelector('.ao-play-open');
    if (play_open) play_open.onclick = () => stage_player.open(players[0]);
    const files = root.querySelector('.ao-files'), show = root.querySelector('.ao-show-files');
    if (files && show) show.onclick = () => files.showModal();

    // The section in view is marked in the bar; the stage in view is marked in its rail, which fills as the stages are read
    const links = [...root.querySelectorAll('.ao-nav a')];
    if (links.length && 'IntersectionObserver' in window) {
        const here = new IntersectionObserver(entries => {
            for (const e of entries) if (e.isIntersecting) for (const a of links) a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id);
        }, { rootMargin: '-45% 0px -50% 0px' });
        for (const s of root.querySelectorAll('main > section')) here.observe(s);
    }
    const rails = [...root.querySelectorAll('.ao-stages')].map(section => ({ section, list: section.querySelector('.ao-list'), fill: section.querySelector('.ao-fill'), links: [...section.querySelectorAll('.ao-rail a')], stages: [...section.querySelectorAll('.ao-stage')] }));
    let queued = false;
    const follow = () => {
        queued = false;
        // At the foot of the page, what is in view has been read: the line is the bottom of the window
        const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2, mid = end ? innerHeight : innerHeight * 0.45;
        for (const r of rails) {
            const box = r.list.getBoundingClientRect();
            r.fill.style.setProperty('--p', Math.min(1, Math.max(0, (mid - box.top) / Math.max(1, box.height))).toFixed(4));
            let on = -1;
            r.stages.forEach((s, i) => { if (s.getBoundingClientRect().top < mid - (end ? 120 : 0)) on = i; });
            r.links.forEach((a, i) => a.classList.toggle('on', i === on));
        }
    };
    if (rails.length) { addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true }); addEventListener('resize', follow); follow(); }
    return { lang, journeys: doc.journeys.length, workflows: doc.workflows.length, files: doc.files.length, motion };
}

function start() {
    const holder = document.getElementById('awa-data');
    let data = {};
    try { data = holder ? JSON.parse(holder.textContent) : {}; } catch (error) { data = { error: error.message }; }
    window.AWA_open_result = open(data);
}
window.AWA_open = open;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
