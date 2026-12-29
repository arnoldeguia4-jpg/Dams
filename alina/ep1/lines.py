# (who, scene, emotion-tagged line) in story order
S=[
('migo','Tabing-dagat, dapithapon. Boses lang ni Migo.',"[sad] [softly] May babaeng minahal ko. At araw-araw... kailangan kong magpakilala ulit sa kanya."),
('migo','Maliit na talyer ng radyo sa tabi ng dagat.',"[calm] Ako si Migo. Tagaayos ng mga sirang radyo. Tahimik ang buhay ko. Mas sanay akong makinig kaysa magsalita."),
('migo','Pumasok si Alina, yakap ang lumang radyo.',"[warm] Hanggang isang hapon, may babaeng pumasok sa talyer ko."),
('alina','',"[hopeful] Kuya, maaayos pa ba 'to? Sa nanay ko po 'yan. [sad] Ayaw nang kumanta."),
('migo','',"[shy] Iwan mo muna. Bukas, kakanta na ulit 'yan."),
('alina','',"[excited] Talaga? Ako nga pala si Alina! Ikaw?"),
('migo','',"[shy] [quietly] Migo."),
('alina','',"[laughs] Ang tipid mo namang magsalita, Migo!"),
('migo','Tumawa si Alina. Napatigil si Migo.',"[warm] Tumawa siya. At parang may radyong biglang umandar sa loob ng dibdib ko."),
('migo','Biglang umulan. Naghintay sila sa ilalim ng bubong.',"[softly] Umulan noon, kaya hindi siya nakauwi agad. Habang naghihintay, napahuni ako ng lumang kanta."),
('alina','',"[softly] Ang ganda ng himig na 'yan. [happy] Babalik ako bukas, Migo. Pangako!"),
('migo','Kinabukasan. Tumutugtog na ang radyo.',"[excited] Alina! Ayos na ang radyo mo!"),
('alina','Nakatingin lang si Alina, parang sa estranghero.',"[confused] Pasensya na po... [nervous] kilala ko po ba kayo?"),
('migo','',"[confused] Ako 'to. Si Migo. [worried] Kahapon lang, nandito ka."),
('alina','Umatras si Alina.',"[scared] Kahapon? Hindi ko po alam ang sinasabi ninyo."),
('rosa','Dumating si Ate Rosa.',"[worried] Alina! Mauna ka na sa labas."),
('rosa','',"[sad] Huwag kang magalit sa kanya. Hindi niya kasalanan."),
('migo','',"[confused] Ano po ang ibig ninyong sabihin?"),
('rosa','Alaala: gabi, dagat, tumaob na bangka.',"[sad] [slowly] Dalawang taon na ang nakalipas, naaksidente siya sa dagat. Mula noon, tuwing matutulog siya, nabubura ang buong araw niya."),
('rosa','',"[sad] [quietly] Paggising niya, wala na ang kahapon. Wala ka na rin."),
('rosa','',"[serious] Kaya kung mabuti kang tao... kalimutan mo na rin siya."),
('migo','Gabi. Mag-isa si Migo, katabi ang radyo.',"[sad] Sinubukan ko. Isang gabi. Pero paano mo kakalimutan ang taong nakalimot sa 'yo nang hindi niya gusto?"),
('migo','Umaga. Naghihintay si Migo sa harap ng bahay nila, may hawak na bulaklak.',"[nervous] [warm] Magandang umaga. Ako si Migo. Nag-aayos ako ng radyo."),
('alina','',"[curious] Ako si Alina. Nagkita na ba tayo?"),
('migo','',"[gentle] Oo. Dalawang beses na. Pero ayos lang. Puwede nating ulitin."),
('alina','',"[surprised] Alam mo ang nangyayari sa akin? [softly] At bumalik ka pa rin?"),
('migo','',"[gentle] Bawat sirang radyo, may himig pa rin sa loob. Kailangan lang ng taong matiyagang makikinig."),
('alina','',"[sad] [trembling] Paano kung bukas, hindi na naman kita kilala?"),
('migo','',"[warm] [confident] Eh di magpapakilala ulit ako. Araw-araw, kung kailangan."),
('migo','Inilabas ni Migo ang lumang tape recorder.',"[softly] Kaya bawat gabi, nagre-record ako ng isang tape para sa kanya."),
('migo','Nagsasalita si Migo sa recorder.',"[gentle] Alina, kung naririnig mo ito, ako si Migo. Kahapon, tumawa ka. At iyon ang pinakamagandang narinig ko."),
('migo','Mabilis na mga eksena: pitong umaga, pitong pagpapakilala.',"[sad] Pitong araw. Pitong beses kaming nagkakilala. Pitong beses niya akong nakalimutan."),
('migo','',"[mysterious] Hanggang sa ikawalong umaga."),
('alina','Pumasok si Alina, humuhuni ng kanta ni Migo.',"[happy] Magandang umaga po! Bukas na po ba kayo?"),
('migo','Nabitawan ni Migo ang hawak niya.',"[shocked] Sandali. 'Yang hinuhuni mo... [trembling] saan mo narinig 'yan?"),
('alina','Humawak si Alina sa dibdib.',"[confused] Hindi ko alam. [softly] Paggising ko... nandito na siya."),
('rosa','Nasa pinto si Ate Rosa, namumutla.',"[shocked] Migo... [trembling] kanino mo natutunan ang kantang 'yan?"),
('migo','',"[confused] Sa tatay ko po. Bago siya namatay sa dagat... dalawang taon na ang nakalipas."),
('rosa','Nahulog ang hawak ni Ate Rosa. BITIN.',"[gasps] [crying] Diyos ko... ikaw ang anak niya."),
]
N={'migo':'MIGO (binata, mga 25, mahinahon) -> migo.mp3','alina':'ALINA (dalaga, mga 23, masigla pero may lungkot) -> alina.mp3','rosa':'ATE ROSA (babae, mga 38, pagod at nag-aalala) -> rosa.mp3'}
if __name__=='__main__':
    import re
    o='SA BAWAT UMAGA, IKAW - EPISODE 1: "KILALA KO PO BA KAYO?"\nSCRIPT PARA SA BOSES, hiwalay kada karakter. Ang [ ] ay emotion tags ng ElevenLabs v3.\n'
    for k in N: o+='\n========== '+N[k]+' ==========\n'+'\n[long pause]\n'.join(t for w,_,t in S if w==k)+'\n'
    o+='\n\n========== BUONG KUWENTO, SUNOD-SUNOD (para sa pagbabasa lang) ==========\n'
    for w,s,t in S: o+=(f'\n({s})\n' if s else '')+w.upper()+': '+re.sub(r'\[.*?\] ?','',t)+'\n'
    open('script_boses_ep1.txt','w').write(o); n={k:sum(len(re.sub(r'\[.*?\]','',t).split()) for w,_,t in S if w==k) for k in N}; print(n,sum(n.values()),{k:sum(w==k for w,_,_ in S) for k in N})
