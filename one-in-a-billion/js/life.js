function validAge(age) {
  return Number.isInteger(age) && age >= 0 && age <= 150;
}

function lifeStage(age) {
  if (age < 12) return "童年";
  if (age < 18) return "少年";
  if (age < 35) return "青年";
  if (age < 60) return "成年";
  return "晚年";
}

function advanceYear(year, age) {
  const offset = year + age;
  // The year after 1 BCE is 1 CE. Legacy year zero is displayed as 1 CE.
  return year <= 0 && offset >= 0 ? offset + 1 : offset;
}

export function getLifeSlice(person, ageYears) {
  const age = validAge(ageYears) ? ageYears : 0;
  const hasBirthYear = Number.isSafeInteger(person?.birthYear);
  const birth = hasBirthYear ? person.birthYear : 1;
  const year = advanceYear(birth, age);
  const crossesEra = birth <= 0 && year > 0;
  const approximate = person?.source === "historical" || person?.approximateDates === true ||
    !hasBirthYear || crossesEra;
  const sourceEvents = Array.isArray(person?.events) ? person.events : [];
  const events = sourceEvents.flatMap(event => {
    if (!Array.isArray(event) || !Number.isSafeInteger(event[0]) || typeof event[1] !== "string") {
      return [];
    }
    const eventYear = event[0] === 0 ? 1 : event[0];
    const position = eventYear === year ? "same" : eventYear < year ? "before" : "after";
    return [{ year: eventYear, text: event[1], position }];
  }).sort((a, b) => a.year - b.year);
  return { stage: lifeStage(age), year, approximate, events };
}

export function getAgeVersions(record, cards, personId) {
  const ages = new Map();
  const discoveries = Array.isArray(record?.ageVersions) ? record.ageVersions : [];
  for (const age of [...discoveries, record?.lastAgeYears]) {
    if (validAge(age) && !ages.has(age)) ages.set(age, []);
  }

  for (const card of cards ?? []) {
    if (!card || card.personId !== personId || !validAge(card.ageYears)) continue;
    if (!ages.has(card.ageYears)) ages.set(card.ageYears, []);
    ages.get(card.ageYears).push(card);
  }

  return [...ages].sort(([a], [b]) => a - b).map(([ageYears, cardsAtAge]) => ({
    ageYears,
    cards: cardsAtAge.sort((a, b) => (a.obtainedAt ?? 0) - (b.obtainedAt ?? 0) ||
      String(a.cardId).localeCompare(String(b.cardId))),
  }));
}
