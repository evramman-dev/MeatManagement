/* Rehla study source registry.
 * Registry metadata only. Long source text is never copied into the app.
 */

export const REHLA_SOURCE_REGISTRY = [
  {
    id: "tadros-yacoub-malty",
    name: "تفسير تادرس يعقوب ملطي",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "antonios-fikry",
    name: "تفسير القمص أنطونيوس فكري",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "st-mark-new-cairo",
    name: "تفسير كنيسة مارمرقس مصر الجديدة",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "william-macdonald",
    name: "تفسير وليم ماكدونالد",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "charles-mackintosh",
    name: "تفسير تشارلز ماكنتوش",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "william-marsh",
    name: "تفسير وليم مارش",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "william-eddy",
    name: "تفسير وليم إدي",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "david-guzik",
    name: "تفسير ديفيد كوزيك",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "henry-iron-side",
    name: "تفسير هنري أيرونسايد",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "benjamin-pinkerton",
    name: "تفسير بنيامين بنكرتن",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "applied-commentary",
    name: "التفسير التطبيقي للكتاب المقدس",
    type: "commentary",
    language: "ar",
    scope: "Bible books and verse commentary",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "study-bible",
    name: "الكتاب المقدس الدراسي",
    type: "study-bible",
    language: "ar",
    scope: "Introductions, notes and study references",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "joseph-nathan-overview",
    name: "نظرة عامة على الكتاب المقدس — يوسف ناثان",
    type: "overview",
    language: "ar",
    scope: "Bible book overviews",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "bible-encyclopedia-circle",
    name: "دائرة المعارف الكتابية",
    type: "encyclopedia",
    language: "ar",
    scope: "Historical, cultural, geographical and biblical background",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "bible-dictionary",
    name: "قاموس الكتاب المقدس",
    type: "dictionary",
    language: "ar",
    scope: "Word and subject background",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "comprehensive-bible-encyclopedia",
    name: "المحيط الجامع للكتاب المقدس",
    type: "encyclopedia",
    language: "ar",
    scope: "Word, subject and Bible background",
    access: "research",
    reuse: "synthesis-only"
  },
  {
    id: "injeel-promises",
    name: "موضوعات وآيات الوعود",
    type: "topic-reference",
    language: "ar",
    url: "https://injeel.com/promises",
    scope: "Topics and emotional-state references",
    access: "web-reference",
    reuse: "research-and-synthesis"
  }
];

export function getRehlaSource(id) {
  return REHLA_SOURCE_REGISTRY.find(source => source.id === id) || null;
}
