export type LanguageId = "fr" | "es" | "sw" | "tw" | "yo" | "ny" | "pt" | "it";
export type Category = "Greetings" | "Everyday life" | "People & feelings" | "Travel & discovery" | "Nature";
export type WordLevel = "Beginner" | "Intermediate";
export type PartOfSpeech = "Noun" | "Verb" | "Expression";

export interface DictionaryEntry {
  id: string;
  word: string;
  language: LanguageId;
  pronunciation?: string;
  translation: string;
  partOfSpeech: PartOfSpeech;
  level: WordLevel;
  category: Category;
  definition: string;
  example: string;
  exampleTranslation: string;
  related: string[];
  note?: string;
}

export const languages: { id: LanguageId; name: string; flag: string; speechTag: string }[] = [
  { id: "fr", name: "French", flag: "🇫🇷", speechTag: "fr-FR" },
  { id: "es", name: "Spanish", flag: "🇪🇸", speechTag: "es-ES" },
  { id: "tw", name: "Twi", flag: "🇬🇭", speechTag: "tw-GH" },
  { id: "yo", name: "Yoruba", flag: "🇳🇬", speechTag: "yo-NG" },
  { id: "sw", name: "Swahili", flag: "🇹🇿", speechTag: "sw-TZ" },
  { id: "ny", name: "Chichewa", flag: "🇲🇼", speechTag: "ny-MW" },
  { id: "pt", name: "Portuguese", flag: "🇵🇹", speechTag: "pt-PT" },
  { id: "it", name: "Italian", flag: "🇮🇹", speechTag: "it-IT" },
];

export const categories: Category[] = ["Greetings", "Everyday life", "People & feelings", "Travel & discovery", "Nature"];

// Demonstration content. Replace this array with reviewed records from your database.
// Beginner / Intermediate are editorial labels, not official CEFR ratings.
export const dictionaryEntries: DictionaryEntry[] = [
  { id: "fr-bonjour", word: "bonjour", language: "fr", pronunciation: "/bɔ̃.ʒuʁ/", translation: "hello; good morning", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "A friendly greeting used during the day when you meet or speak to someone.", example: "Bonjour ! Comment ça va ?", exampleTranslation: "Hello! How are you?", related: ["salut", "bonsoir", "bonne journée"], note: "A little word that opens a lot of doors. Use bonjour when entering a shop or starting a conversation in French." },
  { id: "es-correr", word: "correr", language: "es", pronunciation: "/koˈreɾ/", translation: "to run", partOfSpeech: "Verb", level: "Beginner", category: "Everyday life", definition: "To move quickly on foot, with moments when both feet are off the ground.", example: "Me gusta correr por el parque.", exampleTranslation: "I like to run through the park.", related: ["caminar", "saltar", "carrera"], note: "Correr is an -er verb. In the present tense, I run is yo corro." },
  { id: "sw-rafiki", word: "rafiki", language: "sw", pronunciation: "/raˈfi.ki/", translation: "friend", partOfSpeech: "Noun", level: "Beginner", category: "People & feelings", definition: "Someone you know, like, and share a bond of friendship with.", example: "Yeye ni rafiki yangu.", exampleTranslation: "They are my friend.", related: ["urafiki", "familia", "pamoja"], note: "The plural is marafiki. The word urafiki means friendship." },
  { id: "tw-akwaaba", word: "akwaaba", language: "tw", translation: "welcome", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "A warm greeting used to welcome someone to a place.", example: "Akwaaba!", exampleTranslation: "Welcome!", related: ["medaase", "maakye"], note: "You will often see akwaaba on signs welcoming visitors to Ghana." },
  { id: "pt-saudade", word: "saudade", language: "pt", pronunciation: "/sɐwˈða.ðɨ/", translation: "longing; a feeling of missing someone", partOfSpeech: "Noun", level: "Intermediate", category: "People & feelings", definition: "A feeling of longing for a person, place, or experience that is absent.", example: "Tenho saudades de casa.", exampleTranslation: "I miss home.", related: ["lembrança", "nostalgia", "sentir"], note: "Saudade can hold affection and sadness at the same time. Its meaning depends on the context." },
  { id: "yo-omi", word: "omi", language: "yo", translation: "water", partOfSpeech: "Noun", level: "Beginner", category: "Nature", definition: "The clear liquid we drink and use for washing, cooking, and growing plants.", example: "Mo fẹ́ omi.", exampleTranslation: "I want water.", related: ["òjò", "odò"], note: "Yoruba is a tonal language. Tone marks are meaningful and should be preserved in your learning materials." },
  { id: "ny-zikomo", word: "zikomo", language: "ny", translation: "thank you", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "An expression used to show thanks and appreciation.", example: "Zikomo kwambiri.", exampleTranslation: "Thank you very much.", related: ["moni", "chonde"], note: "Add kwambiri to express extra appreciation: zikomo kwambiri means thank you very much." },
  { id: "it-meraviglia", word: "meraviglia", language: "it", pronunciation: "/meraˈviʎʎa/", translation: "wonder; amazement", partOfSpeech: "Noun", level: "Intermediate", category: "People & feelings", definition: "A feeling of surprise and admiration, or something that inspires it.", example: "Che meraviglia!", exampleTranslation: "How wonderful!", related: ["stupore", "bellezza", "meraviglioso"] },
  { id: "fr-papillon", word: "papillon", language: "fr", pronunciation: "/pa.pi.jɔ̃/", translation: "butterfly", partOfSpeech: "Noun", level: "Beginner", category: "Nature", definition: "An insect with large, often colourful wings that develops from a caterpillar.", example: "Un papillon se pose sur une fleur.", exampleTranslation: "A butterfly lands on a flower.", related: ["fleur", "jardin", "chenille"] },
  { id: "es-gracias", word: "gracias", language: "es", pronunciation: "/ˈɡɾa.θjas/", translation: "thank you", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "An expression of gratitude when someone does something kind or helpful.", example: "¡Muchas gracias por tu ayuda!", exampleTranslation: "Thank you very much for your help!", related: ["por favor", "de nada", "agradecer"], note: "Pronunciation varies: the c sound in gracias is pronounced like s in most of Latin America." },
  { id: "sw-safari", word: "safari", language: "sw", pronunciation: "/saˈfa.ri/", translation: "journey; trip", partOfSpeech: "Noun", level: "Beginner", category: "Travel & discovery", definition: "A journey or trip from one place to another.", example: "Safari njema!", exampleTranslation: "Have a good journey!", related: ["kusafiri", "njia", "mbali"], note: "In Swahili, safari can refer to any journey, not only a trip to see wildlife." },
  { id: "tw-medaase", word: "medaase", language: "tw", translation: "thank you", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "An expression of thanks and appreciation in Twi.", example: "Medaase pii.", exampleTranslation: "Thank you very much.", related: ["akwaaba", "maakye"] },
  { id: "pt-aprender", word: "aprender", language: "pt", translation: "to learn", partOfSpeech: "Verb", level: "Beginner", category: "Everyday life", definition: "To gain knowledge or a new skill through study, practice, or experience.", example: "Quero aprender português.", exampleTranslation: "I want to learn Portuguese.", related: ["estudar", "ensinar", "conhecer"] },
  { id: "yo-ore", word: "ọ̀rẹ́", language: "yo", translation: "friend", partOfSpeech: "Noun", level: "Beginner", category: "People & feelings", definition: "A person you have a close and friendly relationship with.", example: "Ọ̀rẹ́ mi.", exampleTranslation: "My friend.", related: ["ìfẹ́", "ẹbí"] },
  { id: "ny-madzi", word: "madzi", language: "ny", translation: "water", partOfSpeech: "Noun", level: "Beginner", category: "Nature", definition: "The liquid that we drink and that fills rivers, lakes, and seas.", example: "Ndikufuna madzi.", exampleTranslation: "I want water.", related: ["mvula", "nyanja"] },
  { id: "it-ciao", word: "ciao", language: "it", pronunciation: "/ˈtʃa.o/", translation: "hello; goodbye", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "An informal greeting used both when meeting someone and when leaving.", example: "Ciao, come stai?", exampleTranslation: "Hello, how are you?", related: ["buongiorno", "arrivederci", "salve"], note: "Use ciao with friends and people you know. Buongiorno is a more formal daytime greeting." },
  { id: "fr-apprendre", word: "apprendre", language: "fr", pronunciation: "/a.pʁɑ̃dʁ/", translation: "to learn", partOfSpeech: "Verb", level: "Beginner", category: "Everyday life", definition: "To acquire knowledge or a skill through study or experience.", example: "J’aime apprendre de nouveaux mots.", exampleTranslation: "I like learning new words.", related: ["étudier", "comprendre", "enseigner"] },
  { id: "es-aventura", word: "aventura", language: "es", pronunciation: "/a.βenˈtu.ɾa/", translation: "adventure", partOfSpeech: "Noun", level: "Beginner", category: "Travel & discovery", definition: "An exciting or unusual experience, sometimes involving uncertainty or risk.", example: "Cada día es una nueva aventura.", exampleTranslation: "Every day is a new adventure.", related: ["viaje", "descubrir", "explorar"] },
  { id: "sw-asante", word: "asante", language: "sw", pronunciation: "/aˈsan.te/", translation: "thank you", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "An expression of appreciation or gratitude.", example: "Asante sana!", exampleTranslation: "Thank you very much!", related: ["karibu", "tafadhali"] },
  { id: "tw-akoma", word: "akoma", language: "tw", translation: "heart", partOfSpeech: "Noun", level: "Beginner", category: "People & feelings", definition: "The organ that pumps blood; also used when speaking about feelings and affection.", example: "M’akoma.", exampleTranslation: "My heart.", related: ["ɔdɔ", "anigye"] },
  { id: "yo-ekaaaro", word: "ẹ káàárọ̀", language: "yo", translation: "good morning", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "A polite greeting used to wish someone a good morning.", example: "Ẹ káàárọ̀!", exampleTranslation: "Good morning!", related: ["ẹ káàsán", "ẹ kúùrọ̀lẹ́"] },
  { id: "ny-moni", word: "moni", language: "ny", translation: "hello", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "A greeting used to acknowledge someone or start a conversation.", example: "Moni! Muli bwanji?", exampleTranslation: "Hello! How are you?", related: ["zikomo", "chabwino"] },
  { id: "pt-obrigado", word: "obrigado", language: "pt", translation: "thank you", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "An expression used to thank someone.", example: "Muito obrigado!", exampleTranslation: "Thank you very much!", related: ["obrigada", "de nada", "por favor"], note: "Traditionally, a male speaker says obrigado and a female speaker says obrigada." },
  { id: "it-grazie", word: "grazie", language: "it", pronunciation: "/ˈɡrat.tsje/", translation: "thank you", partOfSpeech: "Expression", level: "Beginner", category: "Greetings", definition: "An expression of gratitude or appreciation.", example: "Grazie di cuore!", exampleTranslation: "Thank you from the heart!", related: ["prego", "per favore", "ringraziare"] },
];

export function getLanguage(id: LanguageId) {
  return languages.find((language) => language.id === id)!;
}

export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
}
