export const documents = ['privacy', 'terms', 'data-deletion'] as const
export type StudioDocument = (typeof documents)[number]
export type Locale = 'lt' | 'en'

type DocumentText = {
  title: string
  intro: string
  sections: { title: string; paragraphs: string[] }[]
}

export const copy = {
  en: {
    privacy: {
      title: 'Privacy policy',
      intro: 'Holistic Humanism Studio is a private publishing tool. Raimundas Banevičius, based in Lithuania, operates it and is responsible for the personal data it processes.',
      sections: [
        {
          title: 'What Studio does',
          paragraphs: [
            'The editor uses Studio on a local computer to prepare bilingual messages and images, schedule them on the two Holistic Humanism Facebook Pages and check their publication status. Reading a post does not create a Studio account.',
            'Studio does not import follower lists, comments or private conversations. If you send a privacy request by Messenger, the editor handles it in Facebook, outside Studio.',
          ],
        },
        {
          title: 'Data used for publishing',
          paragraphs: [
            'When the editor connects a Page, Studio asks Meta for its name, identifier and category. It saves the name, identifier, Page access token and preferred posting times. Windows encrypts the connection details for the editor’s account.',
            'Studio sends Meta the selected image, descriptive text, optional caption and scheduling details. It keeps local copies of editorial content and publication records, including post and photo identifiers, links, times and visibility information. These records help the editor check earlier submissions and avoid duplicates.',
          ],
        },
        {
          title: 'Why data is used and for how long',
          paragraphs: [
            'The editor relies on a legitimate interest in managing the Pages, protecting access and keeping an accurate publication history. Personal information in a request is used to verify and answer it and to meet applicable legal obligations.',
            'Saved connection details remain on the computer until replaced or disconnected. Editorial records are kept while needed to manage or document publications. Older copies can remain in backups until those backups are replaced or deleted. Request correspondence is kept only as needed to handle the request and document the outcome.',
          ],
        },
        {
          title: 'Facebook and this website',
          paragraphs: [
            'Meta processes Facebook posts and messages under its own privacy policy. Public posts can be viewed, shared or copied by others. Disconnecting Studio does not remove a post or cancel a schedule already accepted by Meta.',
            'GitHub Pages hosts this website and logs visitors’ IP addresses for security. These information pages do not load a Facebook widget or use analytics cookies. Meta and GitHub may process data outside the European Economic Area. Their privacy statements explain their safeguards.',
          ],
        },
        {
          title: 'Your choices and rights',
          paragraphs: [
            'You can ask what information is held about you, request a copy, correction, erasure or restriction, object to processing based on legitimate interests, or request data portability where applicable. Use either private contact below. You may also complain to the Lithuanian State Data Protection Inspectorate or your local supervisory authority.',
          ],
        },
      ],
    },
    terms: {
      title: 'Terms of service',
      intro: 'Raimundas Banevičius operates Holistic Humanism Studio in Lithuania to manage the English and Lithuanian Holistic Humanism Facebook Pages.',
      sections: [
        {
          title: 'Access to Studio',
          paragraphs: [
            'Studio is an internal editorial tool. Only the operator and people explicitly authorised to manage the relevant Page may use its publishing features. The public can read these information pages and follow the Facebook Pages without registering with Studio.',
          ],
        },
        {
          title: 'Publishing responsibilities',
          paragraphs: [
            'Editors must use their authorised Page access, keep credentials private and check the language, rights to the material, destination and timing before sending a post. Editors must follow applicable law and Meta’s terms.',
            'Facebook controls delivery, visibility and availability after submission. If a submission is uncertain, check the existing post in Facebook before trying again. Removing a local record does not remove a Facebook post.',
          ],
        },
        {
          title: 'Using the material',
          paragraphs: [
            'Unless a different licence is stated, original written material on this website is available under CC BY-NC-ND 4.0. You may share unchanged copies for noncommercial purposes with credit and a link to the licence. Third-party material remains subject to its own terms.',
          ],
        },
        {
          title: 'Changes and questions',
          paragraphs: [
            'The operator may update these terms as Studio changes. The date above identifies the current version. For questions about the material or to report an issue, send a private message using either link below.',
          ],
        },
      ],
    },
    'data-deletion': {
      title: 'Data deletion',
      intro: 'To ask Raimundas Banevičius to delete personal data connected with Holistic Humanism Studio, send a private message to either Facebook Page. You can write in English or Lithuanian.',
      sections: [
        {
          title: 'What to send',
          paragraphs: [
            'Start with “Studio data deletion request”. Identify the information you want removed. If it concerns a post, include its public link or the Page name and approximate date. You can also ask whether Studio holds any information about you.',
            'Keep your request out of public comments. Never send passwords, access tokens, login codes or identity documents.',
          ],
        },
        {
          title: 'What happens next',
          paragraphs: [
            'The editor will review your message and may ask for the minimum information needed to identify the record or verify your connection to it. The editor will reply privately, normally within one month, explaining what was deleted or why any information must be retained. If more time is needed, you will be told within that first month.',
            'The editor will remove eligible data from active records. Earlier backups may contain copies until replaced or deleted. If a backup is restored, the editor will reapply any deletion that affects it.',
          ],
        },
        {
          title: 'Posts, messages and Page access',
          paragraphs: [
            'If you also want a Facebook post removed, say so in your request. Deleting a Studio record has no effect on Facebook posts, Messenger conversations or copies shared by others. Use Facebook’s own controls for information held in your Facebook account.',
            'A Page editor can remove the locally saved connection in Publishing under “Pages and default times” by choosing “Disconnect locally”. To revoke the app’s access as well, remove Holistic Humanism Studio from the connected apps or business integrations in Facebook settings.',
          ],
        },
      ],
    },
  },
  lt: {
    privacy: {
      title: 'Privatumo politika',
      intro: '„Holistic Humanism Studio“ yra vidinė turinio skelbimo programa. Ją prižiūri ir už joje tvarkomus asmens duomenis atsako duomenų valdytojas Raimundas Banevičius (Lietuva).',
      sections: [
        {
          title: 'Kam skirta programa',
          paragraphs: [
            'Redaktorius savo kompiuteryje rengia tekstus ir iliustracijas lietuvių bei anglų kalbomis, planuoja įrašus abiejuose holistinio humanizmo „Facebook“ puslapiuose ir tikrina, ar jie paskelbti. Skaitant įrašus programoje nesukuriama jokia skaitytojo paskyra.',
            'Programa neimportuoja sekėjų sąrašų, komentarų ar privačių pokalbių. Per „Messenger“ atsiųstus prašymus dėl privatumo redaktorius nagrinėja pačiame „Facebook“.',
          ],
        },
        {
          title: 'Kokie duomenys naudojami skelbiant įrašus',
          paragraphs: [
            'Kai redaktorius prijungia puslapį, programa iš „Meta“ gauna jo pavadinimą, identifikatorių ir kategoriją. Kompiuteryje išsaugomas puslapio pavadinimas, identifikatorius, prieigos raktas ir pasirinktas skelbimo laikas. „Windows“ užšifruoja ryšio duomenis ir susieja juos su redaktoriaus paskyra.',
            'Programa perduoda „Meta“ pasirinktą paveikslėlį, jo aprašą, įrašo tekstą, jei jis pridedamas, ir skelbimo laiką. Kompiuteryje lieka parengtas turinys ir skelbimo istorija, įskaitant įrašų ir nuotraukų identifikatorius, nuorodas, laiką bei matomumo duomenis. Tai padeda patikrinti ankstesnius įrašus ir išvengti pasikartojimų.',
          ],
        },
        {
          title: 'Kodėl ir kiek laiko saugomi duomenys',
          paragraphs: [
            'Duomenys tvarkomi siekiant teisėto intereso administruoti puslapius, apsaugoti prieigą ir išsaugoti tikslią skelbimo istoriją. Prašyme pateikti asmens duomenys naudojami prašymui patikrinti, atsakymui pateikti ir taikomoms teisinėms prievolėms vykdyti.',
            'Ryšio duomenys saugomi, kol redaktorius juos pakeičia arba atjungia puslapius. Turinys ir skelbimo istorija saugomi tol, kol jų reikia įrašams tvarkyti ar skelbimo faktui patvirtinti. Senesni duomenys gali išlikti atsarginėse kopijose, kol jos pakeičiamos ar ištrinamos. Susirašinėjimas dėl prašymo saugomas tiek, kiek reikia jam išnagrinėti ir rezultatui pagrįsti.',
          ],
        },
        {
          title: '„Facebook“ ir ši svetainė',
          paragraphs: [
            '„Meta“ tvarko įrašus ir žinutes pagal savo privatumo politiką. Kiti žmonės gali matyti ir kopijuoti viešus įrašus bei jais dalytis. Atjungus programą, anksčiau paskelbti įrašai lieka „Facebook“, o „Meta“ jau priimti skelbimo planai neatšaukiami.',
            'Svetainę talpina „GitHub Pages“. Saugumo sumetimais ji registruoja lankytojų IP adresus. Šiuose informaciniuose puslapiuose nėra „Facebook“ valdiklių ar analitinių slapukų. „Meta“ ir „GitHub“ gali tvarkyti duomenis už Europos ekonominės erdvės ribų. Taikomas apsaugos priemones jos aprašo savo privatumo dokumentuose.',
          ],
        },
        {
          title: 'Jūsų teisės',
          paragraphs: [
            'Galite sužinoti, kokie jūsų duomenys saugomi, gauti jų kopiją, prašyti duomenis ištaisyti, ištrinti ar apriboti jų tvarkymą, nesutikti, kad jie būtų tvarkomi teisėto intereso pagrindu, ir, kai taikoma, prašyti juos perkelti. Rašykite privačiai vienu iš žemiau nurodytų būdų. Taip pat galite pateikti skundą Valstybinei duomenų apsaugos inspekcijai arba savo šalies priežiūros institucijai.',
          ],
        },
      ],
    },
    terms: {
      title: 'Naudojimo sąlygos',
      intro: 'Raimundas Banevičius Lietuvoje naudoja „Holistic Humanism Studio“ holistinio humanizmo „Facebook“ puslapiams lietuvių ir anglų kalbomis administruoti.',
      sections: [
        {
          title: 'Kas gali naudotis programa',
          paragraphs: [
            'Turinį per šią vidinę redakcijos programą gali skelbti tik jos valdytojas ir asmenys, kuriems aiškiai suteikta teisė administruoti atitinkamą puslapį. Norint skaityti šią svetainę ar sekti „Facebook“ puslapius, programoje registruotis nereikia.',
          ],
        },
        {
          title: 'Redaktoriaus atsakomybė',
          paragraphs: [
            'Redaktorius gali naudotis tik jam suteikta prieiga. Jis privalo saugoti prisijungimo duomenis ir prieš skelbdamas patikrinti kalbą, teises į turinį, pasirinktą puslapį ir laiką. Redaktorius turi laikytis teisės aktų ir „Meta“ sąlygų.',
            'Pateikto įrašo paskelbimą, matomumą ir prieinamumą valdo „Facebook“. Jei neaišku, ar įrašas paskelbtas, prieš siunčiant dar kartą reikia jį patikrinti „Facebook“. Ištrynus vietinį įrašo istorijos duomenį, pats įrašas iš „Facebook“ nepašalinamas.',
          ],
        },
        {
          title: 'Kaip galima naudoti turinį',
          paragraphs: [
            'Jei nenurodyta kitaip, originaliems šios svetainės tekstams taikoma CC BY-NC-ND 4.0 licencija. Nepakeistomis kopijomis galima dalytis nekomerciniais tikslais, nurodžius autorių ir pateikus nuorodą į licenciją. Trečiųjų šalių turiniui taikomos jų nustatytos sąlygos.',
          ],
        },
        {
          title: 'Pakeitimai ir klausimai',
          paragraphs: [
            'Keičiantis programai, jos valdytojas gali atnaujinti šias sąlygas. Viršuje nurodyta šios redakcijos data. Jei turite klausimų ar pastebėjote problemą, parašykite privačią žinutę vienam iš žemiau nurodytų puslapių.',
          ],
        },
      ],
    },
    'data-deletion': {
      title: 'Duomenų ištrynimas',
      intro: 'Jei norite, kad Raimundas Banevičius ištrintų su „Holistic Humanism Studio“ susijusius jūsų asmens duomenis, parašykite privačią žinutę vienam iš dviejų „Facebook“ puslapių. Galite rašyti lietuviškai arba angliškai.',
      sections: [
        {
          title: 'Ką parašyti',
          paragraphs: [
            'Žinutę pradėkite žodžiais „Prašymas ištrinti duomenis iš Studio“. Nurodykite, kokius duomenis norite ištrinti. Jei prašymas susijęs su konkrečiu įrašu, pridėkite jo viešą nuorodą arba nurodykite puslapio pavadinimą ir apytikslę datą. Taip pat galite paklausti, ar programoje yra jūsų duomenų.',
            'Prašymo nerašykite viešame komentare. Nesiųskite slaptažodžių, prieigos raktų, prisijungimo kodų ar asmens dokumentų.',
          ],
        },
        {
          title: 'Kaip nagrinėjamas prašymas',
          paragraphs: [
            'Redaktorius peržiūrės žinutę ir prireikus paprašys tik tiek informacijos, kiek būtina duomenims rasti ar jų sąsajai su jumis patikrinti. Atsakymą paprastai gausite privačia žinute per vieną mėnesį. Jame bus nurodyta, kas ištrinta ir kodėl kai kuriuos duomenis gali tekti išsaugoti. Jei reikės daugiau laiko, apie tai sužinosite per pirmąjį mėnesį.',
            'Redaktorius ištrins šalintinus duomenis iš naudojamų įrašų. Ankstesnėse atsarginėse kopijose duomenys gali išlikti, kol kopijos pakeičiamos arba ištrinamos. Atkūręs duomenis iš kopijos, redaktorius dar kartą pašalins tuos duomenis, kuriuos jau buvo ištrynęs pagal jūsų prašymą.',
          ],
        },
        {
          title: 'Įrašai, žinutės ir prieiga prie puslapių',
          paragraphs: [
            'Jei norite, kad būtų pašalintas ir „Facebook“ įrašas, nurodykite tai prašyme. Ištrynus vietinius duomenis, „Facebook“ įrašai, „Messenger“ pokalbiai ir kitų žmonių pasidalytos kopijos išlieka. Savo „Facebook“ paskyros duomenis galite tvarkyti pačiame „Facebook“.',
            'Puslapio redaktorius gali pašalinti kompiuteryje išsaugotus ryšio duomenis. Programos skiltyje „Publishing“ atverkite „Pages and default times“ ir pasirinkite „Disconnect locally“. Norėdami atšaukti ir programai suteiktą prieigą, „Facebook“ nustatymuose pašalinkite „Holistic Humanism Studio“ iš prijungtų programų arba verslo integracijų.',
          ],
        },
      ],
    },
  },
} satisfies Record<Locale, Record<StudioDocument, DocumentText>>
