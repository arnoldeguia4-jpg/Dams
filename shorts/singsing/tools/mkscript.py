# Source of truth for the script: writes script.md, work/lines.json, work/prompts.json, work/groups.json
import json, re
L = [
# HOOK
("H", "Hook (0–10 s): ang masakit na linya muna"),
(1, "and", "[cold, firm] Architect na ako, Ramil. Ikaw, karpintero ka pa rin. Wala ka na sa plano ko."),
(2, "ram", "[quiet, heavy] Iyan ang huling sinabi sa akin ni Andrea. Ang babaeng minahal ko nang anim na taon."),
(3, "ram", "[quiet] Hindi niya alam na ang mga kamay na ikinahiya niya, ang nagsangla ng singsing ng yumao kong tatay, para lang makapag-review siya."),
(4, "ram", "[steady] Labindalawang taon bago niya nalaman ang totoo. At sa asawa ko pa niya narinig."),
("H", "Ang simula"),
(5, "ram", "[warm] Ako si Ramil. Karpintero. Tuwing umaga, martilyo at lagari ang hawak ko sa construction site sa Marikina."),
(6, "ram", "Si Andrea naman, cashier sa isang bakery sa umaga, at estudyante ng architecture sa gabi. Sabay kaming nangarap sa isang maliit na paupahan."),
(7, "and", "[excited, sweet] Ramil, tingnan mo! Ito ang bahay natin balang-araw. May terrace, may maliit na hardin. Ako ang magdidisenyo, ikaw ang gagawa."),
(8, "ram", "[laughing softly] Sige, Arki. Basta ako ang magpapako ng bawat tabla."),
("H", "Ang problema"),
(9, "ram", "Nang maka-graduate siya, isang bagay na lang ang kulang. Ang review para sa board exam."),
(10, "and", "[worried] Trenta mil ang review, Ramil. Saan tayo kukuha niyan? Tatlong araw na lang ang deadline."),
(11, "ram", "[somber] Wala akong ipon. Ang meron lang ako, ang mga gamit ko sa trabaho... at ang singsing ng tatay ko. Iyon lang ang naiwan niya sa akin."),
("H", "Ang sanglaan"),
(12, "ram", "Kinabukasan, pumasok ako sa isang maliit na sanglaan sa kanto."),
(13, "mil", "[polite, gentle] Magandang umaga po. Isasangla po ba ninyo ito? Singsing, at mga gamit sa pagkakarpintero?"),
(14, "ram", "[hesitant] Oo. Lahat na. Kailangan ko ng trenta mil ngayon din."),
(15, "mil", "[concerned] Sir... sigurado po kayo? Pati po ang mga gamit ninyo sa trabaho?"),
(16, "ram", "[soft, firm] Para sa pangarap ng mahal ko. Matutubos ko rin 'yan."),
(17, "ram", "[reflective] Mila ang pangalan ng teller. Hindi ko alam noon, na siya pala ang magiging pinakamahalagang tao sa buhay ko."),
("H", "Ang kasinungalingan"),
(18, "ram", "Pag-uwi ko, iniabot ko kay Andrea ang pera."),
(19, "and", "[shocked, happy] Ramil! Saan galing 'to?"),
(20, "ram", "[smiling] Bonus galing sa contractor. Natapos kasi namin nang maaga ang proyekto."),
(21, "and", "[tearful, happy] Salamat, mahal! Pangako, kapag architect na ako, ipagpapatayo kita ng sarili mong talyer."),
("H", "Ang hirap"),
(22, "ram", "[tired] Wala na akong gamit. Kaya ang tanging trabahong natira sa akin, magbuhat ng hollow blocks at semento, sa ilalim ng init ng araw."),
(23, "ern", "[gruff, surprised] Ramil! Nasaan ang mga gamit mo? Karpintero ka, bakit ka nagbubuhat?"),
(24, "ram", "[tired, polite] Ayos lang po, Boss Ernie. Basta may trabaho."),
(25, "ram", "Gabi-gabi, dumadaan ako sa sanglaan para magbayad ng kaunting tubo. Para hindi maremata ang singsing."),
(26, "mil", "[kind] Kuya Ramil, kumain na po ba kayo? Sobra po ang baon ko. Sa inyo na po itong pandesal."),
(27, "ram", "Hindi alam ni Andrea. At hindi ko rin sinabi."),
("H", "Ang board exam"),
(28, "ram", "Dumating ang araw ng board exam. Naghintay ako sa labas ng gate, mula umaga hanggang hapon."),
(29, "ram", "[emotional] At nang lumabas ang resulta... pumasa siya."),
(30, "and", "[overjoyed, shouting] Ramil! Architect na ako! Architect na ako!"),
("H", "Ang salo-salo"),
(31, "ram", "Nagkaroon ng salo-salo sa isang mamahaling restaurant, kasama ang mga bago niyang kasamahan sa firm."),
(32, "pao", "[mocking] Pare, ikaw ba ang boyfriend? Bakit ganyan ang kamay mo? Puro kalyo. Ano'ng trabaho mo?"),
(33, "ram", "[humble] Karpintero ako."),
(34, "pao", "[laughing, mocking] Karpintero! Andrea, seryoso ka? Ikaw ang magdo-drawing, siya ang magbubuhat?"),
(35, "ram", "[hurt] Tumawa silang lahat. Hindi tumawa si Andrea. Pero hindi rin niya ako ipinagtanggol. Yumuko lang siya."),
("H", "Ang paghihiwalay"),
(36, "ram", "Kinabukasan, nakaimpake na ang mga gamit niya."),
(37, "and", "(ulit ng linya 1, hindi na ire-record) Architect na ako, Ramil. Ikaw, karpintero ka pa rin. Wala ka na sa plano ko."),
(38, "ram", "[pained] Gusto kong sabihin ang totoo. Ang singsing. Ang mga gamit. Ang hollow blocks."),
(39, "ram", "Pero kung sasabihin ko, mananatili siya dahil sa utang na loob. Hindi dahil sa pagmamahal."),
(40, "ram", "[breaking, gentle] Sige, Andrea. Itayo mo ang pangarap mo."),
("H", "Ang pagbangon"),
(41, "ram", "[somber] Lumipas ang tatlong buwan. Hindi ko na nabayaran ang tubo. Naremata ang singsing ng tatay ko, pati ang mga gamit ko."),
(42, "ram", "Pero isang gabi, may kumatok sa paupahan ko. May dala siyang lumang kahon. Ang mga gamit ko."),
(43, "mil", "[shy, kind] Binili ko po sa remata, Kuya. Hindi po bagay sa isang karpintero ang walang martilyo."),
(44, "ram", "[moved] Mila... bakit mo ginawa 'to?"),
(45, "mil", "[warm] Kasi po nakita ko kung paano kayo magmahal. Sayang po kung ang mga kamay na 'yan, hihinto lang."),
(46, "ram", "[warm] Mula noon, gumawa ako ng mga silya at mesa mula sa mga tirang kahoy. Si Mila ang nagbebenta online."),
(47, "ram", "[building up] Isang mesa, naging sampu. Ang sampu, naging isang daan. Pagkalipas ng dalawang taon, ikinasal kami ni Mila."),
(48, "ram", "At sa araw ng kasal namin, may isinuot siya sa daliri ko."),
(49, "mil", "[teary, smiling] Ramil... ito ang singsing ng tatay mo. Hinanap ko sa auction. Matagal ko nang itinatago."),
(50, "ram", "[emotional] Iyon ang unang beses na umiyak ako mula nang umalis si Andrea. Pero ngayon, sa saya na."),
("H", "Labindalawang taon pagkatapos"),
(51, "ram", "[proud, calm] Labindalawang taon ang lumipas. Ang maliit na pwesto, naging Ramil's Woodworks. Tatlong pabrika. Dalawandaang manggagawa."),
(52, "ram", "Si Mila ang humahawak ng pera. At may anak kaming babae, si Ysa."),
(53, "ysa", "[child, cheerful] Papa! May bisita po! Architect daw po!"),
("H", "Ang pagbabalik"),
(54, "ram", "[quiet] Si Andrea. Hawak niya ang plano ng isang malaking hotel. Kailangan nila ng supplier ng lahat ng muwebles, at ang huling pag-asa ng firm nila, ang kumpanya ko."),
(55, "and", "[stunned, small voice] Ramil...? Ikaw... ikaw ang may-ari nito?"),
(56, "and", "[embarrassed] Nalulugi ang firm namin. Iniwan na ako ni Paolo. Kung hindi namin makuha ang supplier, sarado na kami."),
(57, "ram", "[calm] Pag-uusapan natin 'yan, Andrea. Umupo ka."),
("H", "Ang katotohanan"),
(58, "mil", "[calm, firm] Bago kayo mag-usap... may dapat kang makita, Andrea."),
(59, "mil", "[steady] Ito ang tiket ng sanglaan. Petsa, tatlong araw bago ang deadline ng review mo. Singsing ng tatay niya. Lahat ng gamit niya sa trabaho. Trenta mil."),
(60, "and", "[shaking] Hindi... sabi niya, bonus 'yon... galing sa contractor..."),
(61, "mil", "[firm, gentle] Walang bonus, Andrea. Nagbuhat siya ng hollow blocks sa ilalim ng araw, para makatayo ka sa entablado ng mga architect."),
(62, "and", "[crying] Ramil... ako pala ang wala sa plano. Patawarin mo ako."),
(63, "ram", "[gentle, dignified] Wala kang utang sa akin, Andrea. Pinili kong ibigay 'yon. At pumasa ka. Sapat na sa akin 'yon."),
(64, "ram", "[kind, businesslike] Ang hotel mo, gagawin namin. Bayaran mo nang tama, gagawin namin nang tama. Iyon lang."),
(65, "and", "[tearful, grateful] Salamat, Ramil. Salamat, Mila."),
("H", "Ang wakas"),
(66, "ram", "[peaceful] Umalis si Andrea na may kontrata, pero mabigat ang dibdib. Ako naman, umuwi sa bahay na ako mismo ang gumawa. May terrace. May maliit na hardin."),
(67, "ysa", "[child, curious] Papa, ano po ang pinakamahalagang gamit ng karpintero?"),
(68, "ram", "[warm, smiling] Ang puso, anak. Ang martilyo, nabibili. Ang taong handang maghintay sa'yo, hindi."),
(69, "ram", "[reflective] Ang tunay na pagmamahal, hindi laging sinasabi. Minsan, isinasangla nang tahimik. At minsan, ang taong tahimik na tumulong sa'yo, siya pala ang tunay na plano para sa'yo."),
(70, "ram", "[warm] Kung ikaw si Ramil, sasabihin mo ba ang totoo bago umalis si Andrea? I-comment mo sa baba."),
]
SPK = {"ram": "RAMIL", "and": "ANDREA", "mil": "MILA", "pao": "PAOLO", "ern": "BOSS ERNIE", "ysa": "YSA"}
REPLAY = {37: 1}
md = ["# ANG SINGSING NG TATAY", "",
"Original story, ginaya lang ang *estilo* ng reference: first-person narrator, ang masakit na linya sa unang 5 segundo, lihim na sakripisyo, pang-iinsulto, pag-angat, pagbabalik ng ex, at ang pagbubunyag ng katotohanan. Bago ang mga pangalan, trabaho, sakripisyo at lugar.", "",
"## Voices (ElevenLabs, eleven_v4)", "", "| Character | Who | Voice |", "|---|---|---|",
"| RAMIL | bida at narrator, karpintero → may-ari ng Ramil's Woodworks | Kuya Pedro Penduko |",
"| ANDREA | ang ex, cashier/estudyante → architect | Camille |",
"| MILA | teller sa sanglaan → asawa ni Ramil | Janice |",
"| PAOLO | mayabang na kasamahan ni Andrea sa firm | Rey Mark |",
"| BOSS ERNIE | foreman sa construction | Padre Veles |",
"| YSA | anak nina Ramil at Mila | child voice |", "", "## Script", ""]
lines = []; groups = {}
for x in L:
    if x[0] == "H": md += ["", f"### {x[1]}", ""]; continue
    i, s, t = x
    md.append(f"**{i:02d} {SPK[s]}:** {t}")
    clean = re.sub(r"\[[^\]]*\]\s*|\([^)]*\)\s*", "", t).strip()
    lines.append({"id": i, "spk": s, "text": clean})
open("script.md", "w").write("\n".join(md) + "\n")
json.dump(lines, open("work/lines.json", "w"), indent=1, ensure_ascii=False)
# voice prompts; Ramil split into chunks under ~950 chars
chunks = {}
for l, x in zip(lines, [y for y in L if y[0] != "H"]):
    if l["id"] in REPLAY: continue
    s = l["spk"]
    if s == "ram":
        k = "ramA"
        for k2 in ("ramA", "ramB", "ramC", "ramD", "ramE"):
            k = k2
            if sum(len(t) + 2 for t in chunks.get(k2, [])) + len(x[2]) < 950 and (k2 == "ramE" or not chunks.get(chr(ord(k2[-1]) + 1).join(["ram", ""]))): break
    else: k = s
    chunks.setdefault(k, []).append(x[2]); groups.setdefault(k, []).append(l["id"])
json.dump({k: "\n\n".join(v) for k, v in chunks.items()}, open("work/prompts.json", "w"), indent=1, ensure_ascii=False)
json.dump(groups, open("work/groups.json", "w"))
for k, v in chunks.items(): print(k, len("\n\n".join(v)), groups[k])
