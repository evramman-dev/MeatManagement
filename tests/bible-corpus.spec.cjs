const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

test.use({ serviceWorkers: 'block' });

// Verify the dedicated search screen and its handoff back to the reader.

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173/';

async function chooseReaderOption(page, value) {
  const option = page.locator(`#readerPickerOptions [data-reader-option="${value}"]`);
  if (!(await option.isVisible().catch(() => false))) {
    const language = value.startsWith('AR-') ? 'ar'
      : value.startsWith('HE-') ? 'he'
      : value.startsWith('GRC-') ? 'grc'
      : value.startsWith('COP-') ? 'cop'
      : value.startsWith('EN-') ? 'en' : null;
    if (language) {
      const heading = page.locator(`#readerPickerOptions [data-language-group="${language}"]`);
      if (await heading.count()) await heading.click();
    }
  }
  await expect(option).toBeVisible();
  await option.click();
}

async function openReaderChapter(page, { translation, covenant, section, book, chapter }) {
  await page.locator('#readerChooseButton').click();
  await expect(page.locator('#readerPickerModal')).toBeVisible();

  await page.locator('#readerPickerPath [data-reader-picker-field="translation"]').click();
  await chooseReaderOption(page, translation);
  await chooseReaderOption(page, covenant);
  await chooseReaderOption(page, section);
  await chooseReaderOption(page, book);
  await chooseReaderOption(page, String(chapter));
  await chooseReaderOption(page, 'all');

  await expect(page.locator('#readerPickerModal')).toBeHidden();
  await expect(page.locator('#chapterContent .reader-verse, #chapterContent .reader-verse-unit')).not.toHaveCount(0);
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toBeVisible();
}

async function openReaderBookOptions(page, { translation, covenant, section }) {
  await page.locator('#readerChooseButton').click();
  await expect(page.locator('#readerPickerModal')).toBeVisible();
  await page.locator('#readerPickerPath [data-reader-picker-field="translation"]').click();
  await chooseReaderOption(page, translation);
  await chooseReaderOption(page, covenant);
  await chooseReaderOption(page, section);
}

test('PWA cache and liturgical script versions match the current Today release', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await expect(page.locator('.version')).toContainText('v216');
  const html = await page.content();
  expect(html).toContain('register("./sw.js?v=470")');
  expect(html).toContain('./rehla-liturgical.js?v=20270102-psalm-witnesses-v216');
  const worker = await page.evaluate(async () => {
    const response = await fetch('./sw.js');
    if (!response.ok) throw new Error('Service worker source unavailable');
    return response.text();
  });
  expect(worker).toContain('const CACHE="rehla-v471"');
  expect(worker).toContain('const DATA_CACHE="rehla-data-v2"');
  expect(worker).toContain('"./data/strongs-ar.json?v=35"');
  expect(worker).toContain('"./data/greek-strongs-card-index.json?v=4"');
  expect(worker).toContain('"./data/research/messianic-patterns-and-prophecy-seeds-20261220.json"');
  expect(worker).toContain('Promise.allSettled');
  expect(worker).toContain('if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}');
  expect(worker).toContain('"./rehla-liturgical.js?v=20270102-reading-routing-v215"');
  expect(worker).toContain('"./study/content/chapters/genesis-2.js"');
  expect(worker).toContain('"./study/content/chapters/matthew-1.js"');
  expect(worker).toContain('"./study/content/chapters/matthew-2.js"');
  expect(worker).toContain('"./study/content/chapters/matthew-3.js"');
  expect(worker).toContain('"./study/sources.js"');
  expect(worker).toContain('"./study/psalm23-experience.js?v=1"');
  expect(worker).toContain('"./rehla-study.js?v=622"');
  for (const asset of [
    '"./data/word-study/wlc/GEN.jsonl.gz"',
    '"./data/word-study/wlc/PSA.jsonl.gz"',
    '"./data/word-study/lxx/genesis.jsonl.gz"',
    '"./data/word-study/lxx/psalms-lxx.jsonl.gz"',
    '"./data/word-study/greek-lemma-index.json.gz"',
    '"./data/word-study/rp2018/MAT.csv"',
    '"./data/strongs-verse-index-manifest.json?v=1"',
    '"./data/strongs-verse-index-rp2018-1.json"',
    '"./data/strongs-verse-index-rp2018-2.json"',
    '"./data/strongs-verse-index-rp2018-3.json"'
  ]) expect(worker).toContain(asset);

  expect(worker).toContain('async function precacheWordStudyDatasets(dataCache)');
  expect(worker).toContain('Object.values(manifest.wlc||{})');
  expect(worker).toContain('Object.values(manifest.lxx||{})');
  expect(worker).toContain('Object.values(manifest.rp2018||{})');
  expect(worker).toContain('fetch("./data/word-study/manifest.json",{cache:"no-cache"})');
  expect(worker).toContain('const batchSize=4');
  expect(worker).toContain("SBL_grk.ttf");
  expect(worker).toContain("SBL_Hbrw.ttf");
  expect(worker).toContain("ORIGINAL_LANGUAGE_FONT_URLS");
});


test('original-language fonts are global defaults and apply to future content', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(async () => {
    const sample = document.createElement('section');
    sample.id = 'rehla-global-font-contract-qa';
    sample.innerHTML = '<p>עברית מנוקדת</p><p>Ἑλληνικὴ γλῶσσα</p><p>ⲡⲓⲕⲟⲥⲙⲟⲥ</p>';
    document.body.appendChild(sample);
    await new Promise(resolve => setTimeout(resolve, 40));
    const read = selector => {
      const node = sample.querySelector(selector);
      return node ? { font: getComputedStyle(node).fontFamily, lang: node.lang, wrapped: node.classList.contains('rehla-original-language-run') } : null;
    };
    const initial = {hebrew:read('[lang="he"]'),greek:read('[lang="grc"]'),coptic:read('[lang="cop"]')};
    const future = document.createElement('p');
    future.textContent = 'καινούργιο κείμενο ⲡⲓⲟⲩⲟⲉⲓⲛ';
    sample.appendChild(future);
    await new Promise(resolve => setTimeout(resolve, 50));
    const futureRuns = [...future.querySelectorAll('.rehla-original-language-run')].map(node => ({lang:node.lang,font:getComputedStyle(node).fontFamily}));
    const reading = document.createElement('div');
    reading.className = 'coptic-reading-page';
    reading.innerHTML = '<p class="coptic-script">ⲡⲓⲛⲟⲩϯ</p>';
    document.body.appendChild(reading);
    const readingFont = getComputedStyle(reading.querySelector('.coptic-script')).fontFamily;
    const copticVerse = document.createElement('section');
    copticVerse.className = 'coptic-script';
    copticVerse.innerHTML = '<span class="reader-verse-number">ⲁ</span><span class="reader-verse-text">ⲡⲓⲛⲟⲩϯ</span>';
    document.body.appendChild(copticVerse);
    const copticVerseNumberFont = getComputedStyle(copticVerse.querySelector('.reader-verse-number')).fontFamily;
    const customReader = document.createElement('article');
    customReader.className = 'reader-page reader-font-coptic-noto';
    customReader.innerHTML = '<span class="reader-verse-text">ⲡⲓⲛⲟⲩϯ</span>';
    document.body.appendChild(customReader);
    const customReaderFont = getComputedStyle(customReader.querySelector('.reader-verse-text')).fontFamily;
    sample.remove(); reading.remove(); copticVerse.remove(); customReader.remove();
    return {initial,futureRuns,readingFont,copticVerseNumberFont,customReaderFont};
  });
  expect(result.initial.hebrew.font).toContain('SBL Hebrew');
  expect(result.initial.greek.font).toContain('SBL Greek');
  expect(result.initial.coptic.font).toContain('CS Ava Veni');
  expect(result.initial.hebrew.wrapped).toBe(true);
  expect(result.initial.greek.wrapped).toBe(true);
  expect(result.initial.coptic.wrapped).toBe(true);
  expect(result.futureRuns.some(run => run.lang === 'grc' && run.font.includes('SBL Greek'))).toBe(true);
  expect(result.futureRuns.some(run => run.lang === 'cop' && run.font.includes('CS Ava Veni'))).toBe(true);
  expect(result.readingFont).toContain('CS Ava Veni');
  expect(result.copticVerseNumberFont).toContain('CS Ava Veni');
  expect(result.customReaderFont).toContain('Noto Sans Coptic');
});

test('all liturgical headings and preambles follow the selected reading font and size', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(() => {
    const host = document.getElementById('copticReadingTextSections');
    host.className = 'coptic-reading-text-display reading-font-lateef';
    host.style.setProperty('--reading-size', '23px');
    host.style.setProperty('--reader-size', '23px');
    host.style.setProperty('--reading-line', '2.65');
    host.style.setProperty('--reader-line', '2.65');
    host.style.setProperty('--reading-word', '6px');
    host.style.setProperty('--reader-word', '6px');
    host.innerHTML = "<div class='coptic-reading-group-heading'>مزمور وإنجيل عشية</div><div class='reading-rubric reading-gospel-opening'>قفوا بخوف أمام الله، وأنصتوا لسماع الإنجيل المقدس.</div><article class='liturgical-reading'><h3>إنجيل عشية</h3><div class='reading-rubric'>مبارك الآتي باسم الرب.</div><div class='reading-verse-flow'>نص القراءة</div></article>";
    const selectors = ['.coptic-reading-group-heading', '.reading-gospel-opening', '.liturgical-reading h3', '.liturgical-reading .reading-rubric', '.reading-verse-flow'];
    return Object.fromEntries(selectors.map(selector => {
      const style = getComputedStyle(host.querySelector(selector));
      return [selector, {font:style.fontFamily,size:style.fontSize,line:style.lineHeight,word:style.wordSpacing}];
    }));
  });
  for (const selector of ['.coptic-reading-group-heading', '.reading-gospel-opening', '.liturgical-reading h3', '.liturgical-reading .reading-rubric', '.reading-verse-flow']) {
    expect(result[selector].font).toContain('Lateef');
    expect(result[selector].word).toBe('6px');
  }
  expect(result['.coptic-reading-group-heading'].size).toBe('16px');
  expect(result['.reading-gospel-opening'].size).toBe('13px');
  expect(result['.liturgical-reading h3'].size).toBe('17px');
  expect(result['.liturgical-reading .reading-rubric'].size).toBe('13px');
  expect(result['.reading-verse-flow'].size).toBe('23px');
  expect(Math.abs(parseFloat(result['.reading-verse-flow'].line)-60.95)).toBeLessThan(1);
  const source = await page.content();
  expect(source).toContain('group.title==="القداس الإلهي"');
  expect(source).toContain('reading-rubric reading-gospel-opening');
  expect(source).toContain('rehla-reading-options-typography-v170');
});

test('all bottom navigation buttons switch to their matching screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(new URL('bible/', baseURL).toString());

  for (const view of ['home', 'copticReadings', 'read', 'search', 'translations', 'journeys', 'verses', 'bookmarks', 'me']) {
    const button = page.locator(`.nav button[data-view="${view}"]`);
    await expect(button).toBeVisible();
    await button.click();
    await expect(page.locator(`#${view}.view`)).toHaveClass(/active/);
    await expect(button).toHaveClass(/active/);
  }
});

test('today dashboard quick actions open their matching local sections', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.screenshot({ path: 'test-results/today-dashboard-mobile.png', fullPage: true });
  const homeWidth = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(homeWidth.scroll).toBeLessThanOrEqual(homeWidth.client + 1);
  await expect(page.locator('.home-quick-actions')).toBeHidden();
  await expect(page.locator('.today-journey-card')).toBeHidden();
  await expect(page.locator('#homeJourneyStatus')).toBeVisible();
  await expect(page.locator('#homePersonalGreeting')).toBeVisible();
  await expect(page.locator('#homeNotesCount')).toBeVisible();
  await expect(page.locator('.home-quick-action[data-home-action="journeys"]')).toHaveCount(0);
  await expect(page.locator('.home-quick-action[data-home-action="me"]')).toHaveCount(0);

  await expect(page.locator('.nav button[data-view="read"]')).toBeVisible();
  await expect(page.locator('.nav button[data-view="study"]')).toBeVisible();
  await expect(page.locator('.nav button[data-view="me"]')).toBeVisible();
});

test('Today dashboard presents a focused daily path without duplicated shortcuts', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(new URL('bible/', baseURL).toString());
  await expect(page.locator('#homeTodayDate')).toHaveText(/.+/);
  await expect(page.locator('.today-hero h2')).toContainText('ابدأ من هنا');
  const order = await page.locator('#home .home-stage').evaluate(stage => {
    const children = Array.from(stage.children);
    const index = selector => children.findIndex(node => node.matches(selector));
    return {
      hero: index('.today-hero'),
      readings: index('.today-readings-card'),
      resume: index('.today-resume-card'),
      mood: index('.today-mood-card'),
      shortcuts: index('.today-quick-actions')
    };
  });
  expect(order.hero).toBeLessThan(order.readings);
  expect(order.readings).toBeLessThan(order.resume);
  expect(order.resume).toBeLessThan(order.mood);
  expect(order.mood).toBeLessThan(order.shortcuts);
  await expect(page.locator('.today-quick-actions')).toBeHidden();
  await expect(page.locator('.today-journey-card')).toBeHidden();
  await expect(page.locator('#openReadingsButton')).toBeVisible();
  await expect(page.locator('#openHomeSynaxariumButton')).toBeVisible();
  await expect(page.locator('#homeContinueButton')).toBeVisible();
  await expect(page.locator('#homeStartJourney')).toBeVisible();
  await expect(page.locator('#saveJournalButton')).toBeVisible();
  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  }
});

test('today liturgical shortcuts open readings and synaxarium', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('#openReadingsButton').click();
  await expect(page.locator('#copticReadings.view')).toHaveClass(/active/);
  await page.locator('.nav button[data-view="home"]').click();
  await page.locator('#openHomeSynaxariumButton').click();
  await expect(page.locator('#synaxarium.view')).toHaveClass(/active/);
});

test('liturgical readings navigation stays usable and indicates the active section on mobile', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="copticReadings"]').click();
  const navigation = page.locator('#copticReadings .reading-section-nav');
  await expect(navigation).toBeVisible();
  await expect(navigation.locator('a')).toHaveCount(3);
  await expect(navigation.locator('a[href="#copticReadingsDatePicker"]')).toContainText('التاريخ والتقويم');
  await expect(navigation.locator('a[href="#copticReadingRows"]')).toContainText('مراجع القراءات');
  await expect(navigation.locator('a[href="#copticReadingTextSections"]')).toContainText('نصوص القراءات');
  const textLink = navigation.locator('a[href="#copticReadingTextSections"]');
  const beforeTextJump = await page.evaluate(() => window.scrollY);
  await textLink.click();
  await expect(page.locator('#copticReadingTextSections')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(beforeTextJump);
  await expect(textLink).toHaveAttribute('aria-current', 'location');
  await expect(textLink).toHaveClass(/is-current/);
  const dateLink = navigation.locator('a[href="#copticReadingsDatePicker"]');
  await dateLink.click();
  await expect(page.locator('#copticReadingsDatePicker')).toBeInViewport();
  await expect(dateLink).toHaveAttribute('aria-current', 'location');
  await expect(dateLink).toHaveClass(/is-current/);
  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await navigation.evaluate(el => ({scroll:el.scrollWidth,client:el.clientWidth}));
    expect(dimensions.scroll).toBeGreaterThanOrEqual(dimensions.client);
    const bodyWidth = await page.locator('body').evaluate(el => el.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(width);
  }
});

test('readings restore the local Synaxarium names after visiting the standalone Synaxarium', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const dateKey = await page.locator('#copticReadingsDateInput').inputValue();
  expect(dateKey).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  await page.evaluate(({ dateKey }) => {
    localStorage.setItem('rehla.copticReadings.' + dateKey, JSON.stringify({
      reference: {
        Pauline: 'Romans 1:1',
        Catholic: 'James 1:1',
        Acts: 'Acts 1:1',
        LPsalm: 'Psalms 23:1',
        LGospel: 'John 1:1'
      }
    }));
  }, { dateKey });
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await expect(page.locator('#copticReadings.view')).toHaveClass(/active/);
  const summary = page.locator('#readingSynaxNames');
  await expect(summary).not.toContainText('جاري تحميل التذكارات');
  const firstNames = (await summary.innerText()).trim();
  expect(firstNames.length).toBeGreaterThan(0);

  await page.locator('.nav button[data-view="synaxarium"]').click();
  await expect(page.locator('#synaxarium.view')).toHaveClass(/active/);
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await expect(page.locator('#copticReadings.view')).toHaveClass(/active/);
  await expect(summary).not.toContainText('جاري تحميل التذكارات');
  await expect(summary).not.toBeEmpty();
});

test('local Synaxarium inline rendering handles entries and exposes fullscreen mode', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const html = await page.evaluate(async () => window.renderLocalSynaxariumInline('2026-12-12'));
  expect(html).toContain('السنكسار القبطي');
  expect(html).not.toContain('تعذر قراءة سجل السنكسار المحلي');
  await page.locator('.nav button[data-view="synaxarium"]').click();
  await expect(page.locator('#standaloneSynaxContent [data-liturgical-fullscreen="standaloneSynaxContent"]')).toBeVisible();
  await page.locator('#standaloneSynaxContent [data-liturgical-fullscreen="standaloneSynaxContent"]').click();
  await expect(page.locator('#standaloneSynaxContent')).toHaveClass(/liturgical-fullscreen/);
  await page.locator('#standaloneSynaxContent [data-liturgical-exit="standaloneSynaxContent"]').click();
  await expect(page.locator('#standaloneSynaxContent')).not.toHaveClass(/(?:^|\s)liturgical-fullscreen(?:\s|$)/);
});


test('home church-day panel opens the suggested Agpeya hour', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await expect(page.locator('#homeSuggestedPrayer')).not.toHaveText('جاري تحديد الساعة المناسبة...');
  await page.locator('#openHomeAgpeyaButton').click();
  await expect(page.locator('#agpeya.view')).toHaveClass(/active/);
  await expect(page.locator('#agpeyaReaderHost')).not.toHaveClass(/hidden/);
  await expect(page.locator('#agpeyaReaderHost')).toContainText('صلاة');
});

test('reading reference buttons navigate to their matching in-page reading instead of opening a witness dialog', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.evaluate(() => {
    const host = document.getElementById('copticReadingTextSections');
    host.innerHTML = "<button type='button' data-reading-ref='مزمور 23:1-6' data-reading-key='VPsalm'>مزمور عشية</button><article id='lit-VPsalm' class='liturgical-reading'>نص المزمور</article>";
    window.__readingReferenceScrollObserved = false;
    document.getElementById('lit-VPsalm').scrollIntoView = () => { window.__readingReferenceScrollObserved = true; };
    host.querySelector('[data-reading-ref]').click();
  });
  await expect.poll(() => page.evaluate(() => window.__readingReferenceScrollObserved)).toBe(true);
  await expect(page.locator('#rehlaPatternReferenceDialog')).toHaveCount(0);
  await expect(page.locator('#readingTextModal')).toHaveClass(/hidden/);
});

test('liturgical readings and Synaxarium stay continuous and fullscreen follows reading display settings', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.waitForLoadState('networkidle');
  const bibleDisplayBefore = await page.evaluate(() => {
    const host = document.getElementById('copticReadingTextSections');
    document.body.appendChild(host);
    host.style.display = 'block';
    host.innerHTML = "<div class='liturgical-view-toolbar'><button data-liturgical-fullscreen='copticReadingTextSections'>ملء الشاشة</button></div><button class='liturgical-fullscreen-exit' data-liturgical-exit='copticReadingTextSections'>×</button><div class='coptic-reading-group-heading'>مزمور وإنجيل عشية</div><article class='liturgical-reading'><h3>مزمور عشية</h3><p>نص اختباري</p></article><div class='coptic-reading-group-heading'>مزمور وإنجيل باكر</div><article class='liturgical-reading'><h3>إنجيل باكر</h3><p>نص اختباري آخر</p></article><div class='coptic-reading-group-heading'>مزمور وإنجيل القداس</div><article class='liturgical-reading'><h3>إنجيل القداس</h3><p>نص اختباري ثالث</p></article>";
    readerDisplay = Object.assign({}, readerDisplay, {lineSpacing:'normal',wordSpacing:'normal',fontSize:'normal',paper:'cream'}); copticReadingDisplay = Object.assign({}, copticReadingDisplay, {font:'amiri',lineSpacing:'wide',wordSpacing:'wide',fontSize:'large',paper:'ivory'});
    window.setupLiturgicalReadingView('copticReadingTextSections');
    window.applyCopticReadingDisplay();
    return JSON.stringify(readerDisplay);
  });
  expect(await page.evaluate(() => JSON.stringify(readerDisplay))).toBe(bibleDisplayBefore);
  await expect(page.locator('#copticReadingTextSections')).toHaveAttribute('data-reading-mode', 'continuous');
  await expect(page.locator('#copticReadingTextSections [data-liturgical-mode]')).toHaveCount(0);
  await expect(page.locator('#copticReadingTextSections [data-liturgical-card-prev], #copticReadingTextSections [data-liturgical-card-next]')).toHaveCount(0);
  await expect(page.locator('#copticReadingTextSections .liturgical-reading')).toHaveCount(3);
  await expect(page.locator('#copticReadingTextSections .coptic-reading-group-heading')).toHaveCount(3);
  await expect(page.locator('#copticReadingTextSections .liturgical-reading').nth(1)).toBeVisible();
  const settings = await page.locator('#copticReadingTextSections .liturgical-reading').first().evaluate(el => {
    const style = getComputedStyle(el);
    return {font:style.fontFamily,size:style.fontSize,line:style.lineHeight,word:style.wordSpacing};
  });
  expect(settings.font).toContain('Amiri');
  expect(settings.size).toBe('20px');
  expect(Math.abs(parseFloat(settings.line)-47)).toBeLessThan(1);
  expect(settings.word).toBe('2px');
  await page.locator('#copticReadingTextSections [data-liturgical-fullscreen]').click();
  await expect(page.locator('#copticReadingTextSections')).toHaveClass(/reader-fullscreen/);
  await expect(page.locator('#copticReadingTextSections .liturgical-view-toolbar')).toBeHidden();
  await expect(page.locator('#copticReadingTextSections .liturgical-fullscreen-exit')).toBeVisible();
  await expect(page.locator('#copticReadingTextSections .coptic-reading-group-heading')).toHaveCount(3);
  await expect(page.locator('#copticReadingTextSections .coptic-reading-group-heading').first()).toBeVisible();
  const compactHeight = await page.locator('#copticReadingTextSections .liturgical-reading').first().evaluate(el => getComputedStyle(el).minHeight);
  expect(compactHeight).toBe('0px');
  await expect(page.locator('#copticReadingTextSections button:visible')).toHaveCount(1);
  const fullscreenSettings = await page.locator('#copticReadingTextSections .liturgical-reading').first().evaluate(el => getComputedStyle(el).fontFamily);
  expect(fullscreenSettings).toContain('Amiri');
  await page.locator('#copticReadingTextSections .liturgical-fullscreen-exit').click();
  await expect(page.locator('#copticReadingTextSections')).not.toHaveClass(/reader-fullscreen/);
  await page.evaluate(() => {
    const host = document.getElementById('standaloneSynaxContent');
    document.body.appendChild(host);
    host.innerHTML = "<div class='liturgical-view-toolbar'><button data-liturgical-fullscreen='standaloneSynaxContent'>ملء الشاشة</button></div><button type='button' class='liturgical-fullscreen-exit' data-liturgical-exit='standaloneSynaxContent'>×</button><article class='synaxarium-entry synax-saint-card'>سيرة</article><article class='synaxarium-entry synax-saint-card'>سيرة أخرى</article>";
    window.setupLiturgicalReadingView('standaloneSynaxContent');
    window.applyCopticReadingDisplay();
  });
  await expect(page.locator('#standaloneSynaxContent')).toHaveAttribute('data-reading-mode', 'continuous');
  await expect(page.locator('#standaloneSynaxContent [data-liturgical-mode]')).toHaveCount(0);
  await expect(page.locator('#standaloneSynaxContent .synax-saint-card')).toHaveCount(2);
  await expect(page.locator('#standaloneSynaxContent .synax-saint-card').nth(1)).toBeVisible();
  const synaxSettings = await page.locator('#standaloneSynaxContent .synax-saint-card').first().evaluate(el => {
    const style = getComputedStyle(el);
    return {font:style.fontFamily,size:style.fontSize,line:style.lineHeight,word:style.wordSpacing};
  });
  expect(synaxSettings.font).toContain('Amiri');
  expect(synaxSettings.size).toBe('20px');
  expect(Math.abs(parseFloat(synaxSettings.line)-47)).toBeLessThan(1);
  expect(synaxSettings.word).toBe('2px');
  await page.evaluate(() => {
    const host = document.getElementById('standaloneSynaxContent');
    host.querySelector('.synax-saint-card').innerHTML = "<div class='synaxarium-body'><p>نص السيرة للاختبار</p></div>";
    window.applyCopticReadingDisplay();
  });
  const synaxBodySettings = await page.locator('#standaloneSynaxContent .synaxarium-body p').first().evaluate(el => {
    const style = getComputedStyle(el);
    return {font:style.fontFamily,size:style.fontSize,line:style.lineHeight,word:style.wordSpacing};
  });
  expect(synaxBodySettings.font).toContain('Amiri');
  expect(synaxBodySettings.size).toBe('20px');
  expect(Math.abs(parseFloat(synaxBodySettings.line)-47)).toBeLessThan(1);
  expect(synaxBodySettings.word).toBe('2px');
  await page.locator('#standaloneSynaxContent [data-liturgical-fullscreen]').click();
  await expect(page.locator('#standaloneSynaxContent')).toHaveClass(/reader-fullscreen/);
  const fullscreenSynaxBodySettings = await page.locator('#standaloneSynaxContent .synaxarium-body p').first().evaluate(el => {
    const style = getComputedStyle(el);
    return {font:style.fontFamily,size:style.fontSize,line:style.lineHeight,word:style.wordSpacing};
  });
  expect(fullscreenSynaxBodySettings.font).toContain('Amiri');
  expect(fullscreenSynaxBodySettings.size).toBe('20px');
  expect(Math.abs(parseFloat(fullscreenSynaxBodySettings.line)-47)).toBeLessThan(1);
  expect(fullscreenSynaxBodySettings.word).toBe('2px');
  await page.locator('#standaloneSynaxContent [data-liturgical-exit]').click();
  await expect(page.locator('#standaloneSynaxContent')).not.toHaveClass(/reader-fullscreen/);
});

// A stale date from a previous session must not replace today's Synaxarium date.
test('all Coptic lectionary slots remain visible, including Prophecies and Evening Prayer', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(() => {
    const readings = { reference: {
      VPsalm:'Psalms 23:1-6', VGospel:'Luke 1:1-4',
      Prophecies:'Isaiah 1:1-3', MPsalm:'Psalms 24:1-3', MGospel:'Matthew 1:1-5',
      Pauline:'Romans 1:1-7', Catholic:'1 Peter 1:1-5', Acts:'Acts 1:1-5',
      LPsalm:'Psalms 25:1-3', LGospel:'John 1:1-5',
      EPPsalm:'Psalms 4:1-8', EPGospel:'Luke 2:1-7'
    }};
    const refs = getReadingReferences(readings);
    const html = readingRowsHtml(readings);
    const detailed = getReadingReferences({ VPsalm:[{bookName:'Psalms',chapters:[{chapterNum:23,verses:[{num:1},{num:6}]}]}] });
    return { keys:refs.map(item=>item.key), html, detailed:detailed[0]?.raw };
  });
  expect(result.keys).toEqual(['VPsalm','VGospel','Prophecies','MPsalm','MGospel','Pauline','Catholic','Acts','LPsalm','LGospel','EPPsalm','EPGospel']);
  expect(result.html).toContain('data-reading-ref=\'Psalms 23:1-6\'');
  expect(result.html).toContain('صلاة المساء');
  expect(result.html).toContain('نبوات');
  expect(result.detailed).toBe('Psalms 23:1-6');
});

test('reading and study references open the shared dialog without switching to the Book page', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.evaluate(() => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.readingRef = 'هو 11:1';
    button.textContent = 'هوشع 11:1';
    document.body.appendChild(button);
    button.click();
  });
  await expect(page.locator('#rehlaPatternReferenceDialog')).toBeVisible();
  await expect(page.locator('#rehlaPatternReferenceDialog')).toContainText('هو 11:1');
  await expect(page.locator('#read')).not.toHaveClass(/active/);
  await page.locator('#rehlaPatternReferenceDialog [data-pattern-dialog-close]').click();
  await expect(page.locator('#rehlaPatternReferenceDialog')).not.toBeVisible();
});

test('Psalm witnesses open from Hebrew-numbered, Septuagint-numbered and abbreviated references', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const references = ['مز 23:1-2', 'المزمور 23 (22):1-2', 'Psalms 23:1-2'];
  for (const reference of references) {
    await page.evaluate(ref => window.openRehlaReferenceDialog(ref, 'شاهد المزمور'), reference);
    const dialog = page.locator('#rehlaPatternReferenceDialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('[data-pattern-dialog-text]')).toContainText('الآية 1', { timeout: 30000 });
    await expect(dialog.locator('[data-pattern-dialog-text]')).toContainText('الآية 2', { timeout: 30000 });
    await expect(dialog.locator('[data-pattern-dialog-text]')).not.toContainText('لم نتمكن من تحديد موضع');
    await dialog.locator('[data-pattern-dialog-close]').click();
  }
});

test('reading Psalm reference opens a local witness when the in-page text target is not ready', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.evaluate(() => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.readingRef = 'Psalms 23:1-2';
    button.dataset.readingKey = 'VPsalm';
    button.textContent = 'مزمور عشية';
    document.body.appendChild(button);
    button.click();
  });
  const dialog = page.locator('#rehlaPatternReferenceDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-pattern-dialog-text]')).toContainText('الآية 1', { timeout: 30000 });
  await expect(dialog.locator('[data-pattern-dialog-text]')).toContainText('الآية 2', { timeout: 30000 });
});

test('reading page uses the compact editorial layout without wide outer gutters', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const metrics = await page.locator('#copticReadings').evaluate(host => {
    const page = host.querySelector('.coptic-reading-page');
    const rows = host.querySelector('#copticReadingRows');
    const top = host.querySelector('.reading-top');
    return {
      pagePaddingLeft: parseFloat(getComputedStyle(page).paddingLeft),
      pagePaddingRight: parseFloat(getComputedStyle(page).paddingRight),
      rowsColumns: getComputedStyle(rows).gridTemplateColumns,
      topRadius: getComputedStyle(top).borderBottomLeftRadius
    };
  });
  expect(metrics.pagePaddingLeft).toBeLessThanOrEqual(8);
  expect(metrics.pagePaddingRight).toBeLessThanOrEqual(8);
  expect(metrics.rowsColumns).not.toBe('none');
  expect(metrics.topRadius).not.toBe('0px');
});

test('Synaxarium ignores stale saved dates and stays continuous', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rh_synax_last_day.v1', '2020-01-01'));
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="synaxarium"]').click();
  const today = await page.evaluate(() => {
    const d = new Date();
    if (d.getHours() >= 17) d.setDate(d.getDate() + 1);
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  });
  await expect(page.locator('#synaxDateInput')).toHaveValue(today);
  await expect(page.locator('#standaloneSynaxContent')).toHaveAttribute('data-reading-mode', 'continuous');
  await page.locator('#synaxSearchInput').fill('رئيس الملائكة الجليل ميخائيل.');
  const repeatedCommemoration = page.locator('#synaxSearchResults .synax-search-result').filter({ hasText: '12 Tout' }).first();
  await expect(repeatedCommemoration).toBeVisible();
  await repeatedCommemoration.click();
  await expect(page.locator('#standaloneSynaxContent [data-synax-related-day]').first()).toBeVisible();
  const selectedDay = await page.locator('#synaxDateInput').inputValue();
  await page.locator('#standaloneSynaxContent [data-synax-related-day]').first().click();
  await expect(page.locator('#synaxDateInput')).not.toHaveValue(selectedDay);
  await page.locator('#standaloneSynaxContent [data-liturgical-fullscreen]').click();
  await expect(page.locator('#standaloneSynaxContent button:visible')).toHaveCount(1);
  await expect(page.locator('#standaloneSynaxContent .liturgical-fullscreen-exit')).toBeVisible();
});

test('Bible reader restores the saved book and chapter after reload', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => {
    localStorage.setItem('rehla.readerSelection.v13', JSON.stringify({
      translation: 'AR-SVD-1865', covenant: 'NT', section: 'الأناجيل',
      book: 'JHN', chapter: 1, verse: 'all', mode: 'verses',
      font: 'naskh', fontByScript: { ar: 'naskh', cop: 'coptic-noto', grc: 'greek-sbl', he: 'hebrew-sbl', en: 'english-system' }
    }));
    localStorage.setItem('rh_last_reading.v1', JSON.stringify({
      book: 'JHN', chapter: 1, verse: 'all', translation: 'AR-SVD-1865'
    }));
  });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toBeVisible({ timeout: 60000 });
  await expect(page.locator('#chapterContent')).toContainText('ٱلْبَدْءِ');
});

test('today mood selection starts and resumes the personal journey', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.home-mood-card .choice').first().click();
  await expect(page.locator('#startSelectedJourney')).toBeVisible();
  await page.locator('#startSelectedJourney').click();
  await expect(page.locator('#myJourney.view')).toHaveClass(/active/);
  await expect(page.locator('#journeyTheme')).toContainText('بداية الرحلة');
  await page.locator('.nav button[data-view="home"]').click();
  await expect(page.locator('#homeJourneyStatus')).toContainText('رحلتك بدأت');
  await page.reload();
  await expect(page.locator('#homeJourneyStatus')).toContainText('رحلتك بدأت');
  await page.locator('#homeStartJourney').click();
  await expect(page.locator('#myJourney.view')).toHaveClass(/active/);
  await expect(page.locator('#journeyDay')).toContainText('محطتك الحالية');
});

test('today journal saves locally and updates the home summary', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('#journal').fill('فكرة أريد الاحتفاظ بها من اليوم');
  await page.locator('#saveJournalButton').click();
  await expect(page.locator('#saveStatus')).toContainText('تم الحفظ');
  await expect(page.locator('#homeNotesCount')).toContainText('1 مذكرات محفوظة');
  await page.reload();
  await expect(page.locator('#homeNotesCount')).toContainText('1 مذكرات محفوظة');
  await page.locator('.nav button[data-view="me"]').click();
  await expect(page.locator('#notesList')).toContainText('فكرة أريد الاحتفاظ بها من اليوم');
});

test('journal reports local storage failure and keeps the unsaved text', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('#journal').fill('مذكرة يجب ألا تضيع عند فشل التخزين');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'rh_notes') throw new DOMException('Quota exceeded', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.locator('#saveJournalButton').click();
  await expect(page.locator('#saveStatus')).toContainText('تعذر الحفظ');
  await expect(page.locator('#journal')).toHaveValue('مذكرة يجب ألا تضيع عند فشل التخزين');
  await expect(page.locator('#homeNotesCount')).toContainText('لا توجد مذكرات محفوظة');
});

test('journey reflection reports storage failure without claiming it was saved', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.home-mood-card .choice').first().click();
  await page.locator('#startSelectedJourney').click();
  await page.locator('#journeyReflection').fill('تأمل لم يتم حفظه بعد');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'rh_journey_reflections') throw new DOMException('Quota exceeded', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.locator('#saveJourneyReflection').click();
  await expect(page.locator('#journeyReflectionStatus')).toContainText('تعذر الحفظ');
  await expect(page.locator('#journeyReflection')).toHaveValue('تأمل لم يتم حفظه بعد');
  await expect(page.locator('#journeyReflectionStatus')).not.toContainText('تم حفظ التأمل');
});

test('last activity keeps a stable action label and shows the destination separately', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rh_last_activity.v1', 'myJourney'));
  await page.goto(new URL('bible/', baseURL).toString());
  await expect(page.locator('#homeLastActivityButton')).toContainText('متابعة آخر نشاط');
  await expect(page.locator('#homeLastActivityLabel')).toContainText('آخر مساحة: رحلتي');
  await page.locator('#homeLastActivityButton').click();
  await expect(page.locator('#myJourney.view')).toHaveClass(/active/);
});

test('Agpeya home shortcut retains its custom prayer-book symbol without duplicating navigation', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const symbol = page.locator('.home-quick-action[data-home-action="agpeya"] .home-action-symbol');
  await expect(symbol.locator('svg')).toBeAttached();
  await expect(page.locator('.home-quick-actions')).toBeHidden();
  await expect(symbol).not.toContainText('ص');
});

test('long translation labels stay inside the two mobile reader picker columns', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();
  await page.locator('#readerChooseButton').click();
  await expect(page.locator('#readerPickerModal')).toBeVisible();
  await page.locator('#readerPickerPath [data-reader-picker-field="translation"]').click();
  await chooseReaderOption(page, 'GRC-KOINE-RP-2018');

  const layout = await page.evaluate(() => {
    const path = document.querySelector('#readerPickerPath');
    const fields = [...path.querySelectorAll('.reader-picker-field')];
    const viewportWidth = document.documentElement.clientWidth;
    return {
      viewportWidth,
      pathRight: path.getBoundingClientRect().right,
      pathLeft: path.getBoundingClientRect().left,
      fields: fields.map(field => {
        const label = field.querySelector('strong');
        const rect = field.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          width: rect.width,
          clientWidth: label.clientWidth,
          scrollWidth: label.scrollWidth,
          whiteSpace: getComputedStyle(label).whiteSpace,
          overflow: getComputedStyle(label).overflow,
          textOverflow: getComputedStyle(label).textOverflow
        };
      })
    };
  });
  expect(layout.fields).toHaveLength(6);
  expect(layout.pathLeft).toBeGreaterThanOrEqual(0);
  expect(layout.pathRight).toBeLessThanOrEqual(layout.viewportWidth + 1);
  for (const field of layout.fields) {
    expect(field.left).toBeGreaterThanOrEqual(0);
    expect(field.right).toBeLessThanOrEqual(layout.viewportWidth + 1);
    expect(field.width).toBeLessThanOrEqual((layout.viewportWidth - 40) / 2 + 2);
    expect(field.whiteSpace).toBe('nowrap');
    expect(field.overflow).toBe('hidden');
    expect(field.textOverflow).toBe('ellipsis');
  }
});

test('Bible reader loads local editions and keeps unavailable books and chapters out of their pickers', async ({ page }) => {
  test.setTimeout(180000);
  const pageErrors = [];
  await page.addInitScript(() => { window.addEventListener('error', event => { console.error('GLOBAL_SCRIPT_ERROR', event.message, event.filename, event.lineno, event.colno); }); });
  page.on('pageerror', error => pageErrors.push(error.stack || error.message));
  page.on('console', message => { if (message.type() === 'error') pageErrors.push(message.text() + ' ' + JSON.stringify(message.location())); });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.waitForTimeout(100);
  expect(pageErrors).toEqual([]);

  await page.locator('.nav button[data-view="verses"]').click();
  await page.locator('#verseReference').fill('يوحنا 1:1');
  await page.locator('#verseText').fill('في البدء كان الكلمة');
  await page.locator('#saveVerseButton').click();
  await expect(page.locator('#verseSaveStatus')).toContainText('تم حفظ الآية');
  await expect(page.locator('#savedVerseCount')).toHaveText('1');

  await page.locator('.nav button[data-view="me"]').click();
  await page.locator('#notesJournal').fill('اختبار حفظ المذكرات');
  await page.locator('#notesSaveButton').click();
  await expect(page.locator('#notesSaveStatus')).toContainText('تم الحفظ');
  await expect(page.locator('#notesList')).toContainText('اختبار حفظ المذكرات');

  await page.locator('.nav button[data-view="read"]').click();
  await expect(page.locator('#readerChooseButton')).toBeVisible();
  await expect(page.locator('#bibleSearchCard')).toBeHidden();

  await page.locator('.nav button[data-view="search"]').click();
  await expect(page.locator('#bibleSearchCard')).toBeVisible();
  await page.locator('#bibleSearchTranslation').selectOption('AR-SVD-1865');
  await page.locator('#bibleSearchInput').fill('في البدء');
  await page.locator('#bibleSearchButton').click();
  await expect(page.locator('#bibleSearchStatus')).toContainText('عُثر على');
  await expect(page.locator('#bibleSearchResults')).toContainText('خَلَقَ');
  await page.locator('#bibleSearchResults [data-bible-search-result="0"]').click();
  await expect(page.locator('#readerStatus')).toContainText('تم فتح الآية');
  await expect(page.locator('#chapterContent')).toContainText('خَلَقَ');

  // A broad Arabic search must expose every match in batches, not stop at 100.
  await page.locator('.nav button[data-view="search"]').click();
  await page.locator('#bibleSearchTranslation').selectOption('AR-SVD-1865');
  await page.locator('#bibleSearchInput').fill('يسوع');
  await page.locator('#bibleSearchButton').click();
  await expect(page.locator('#bibleSearchStatus')).toContainText('عُثر على');
  await expect(page.locator('#bibleSearchStatus')).toContainText('نعرض 100 من');
  await expect(page.locator('#bibleSearchResults .result')).toHaveCount(100);
  await expect(page.locator('#bibleSearchLoadMore')).toBeVisible();
  await page.locator('#bibleSearchLoadMore').click();
  await expect(page.locator('#bibleSearchResults .result')).toHaveCount(200);
  await expect(page.locator('#bibleSearchStatus')).toContainText('نعرض 200 من');
  await page.locator('#bibleSearchResults [data-bible-search-result="100"]').click();
  await expect(page.locator('#readerStatus')).toContainText('تم فتح الآية');

  await page.locator('.nav button[data-view="search"]').click();
  await page.locator('#bibleSearchTranslation').selectOption('HE-WLC-2017');
  await page.locator('#bibleSearchInput').fill('בראשית');
  await page.locator('#bibleSearchButton').click();
  await expect(page.locator('#bibleSearchStatus')).toContainText('عُثر على');
  await expect(page.locator('#bibleSearchResults')).toContainText('בְּרֵאשִׁ֖ית');
  await page.locator('#bibleSearchResults [data-bible-search-result="0"]').click();
  await expect(page.locator('#readerStatus')).toContainText('تم فتح الآية');
  await expect(page.locator('#chapterContent')).toContainText('בְּרֵאשִׁ֖ית');

  await page.locator('.nav button[data-view="search"]').click();
  await page.locator('#bibleSearchTranslation').selectOption('GRC-KOINE-RP-2018');
  await page.locator('#bibleSearchInput').fill('λογος');
  await page.locator('#bibleSearchButton').click();
  await expect(page.locator('#bibleSearchStatus')).toContainText('عُثر على');
  await expect(page.locator('#bibleSearchResults')).toContainText('λόγος');
  await page.locator('#bibleSearchResults [data-bible-search-result="0"]').click();
  await expect(page.locator('#readerStatus')).toContainText('تم فتح الآية');
  await expect(page.locator('#chapterContent')).toContainText('λόγος');

  await openReaderChapter(page, {
    translation: 'AR-SVD-1865',
    covenant: 'NT',
    section: 'الأناجيل',
    book: 'JHN',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'ar');

  await openReaderChapter(page, {
    translation: 'AR-KEH-2012',
    covenant: 'NT',
    section: 'الأناجيل',
    book: 'JHN',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'ar');

  await openReaderChapter(page, {
    translation: 'AR-GNA-2025',
    covenant: 'OT',
    section: 'الشريعة',
    book: 'GEN',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'ar');
  await expect(page.locator('#chapterContent')).toContainText('خلَقَ اللهُ');

  await openReaderBookOptions(page, {
    translation: 'AR-GNA-2025',
    covenant: 'OT',
    section: 'التاريخية'
  });
  await expect(page.locator('#readerPickerOptions [data-reader-option="TOB"]')).toHaveCount(0);
  await page.locator('#readerPickerClose').click();
  await expect(page.locator('#readerPickerModal')).toBeHidden();

  await page.locator('.nav button[data-view="search"]').click();
  // Search the original local USX source after runtime parsing, not an external Bible API.
  await page.locator('#bibleSearchTranslation').selectOption('AR-GNA-2025');
  await page.locator('#bibleSearchInput').fill('السماوات');
  await page.locator('#bibleSearchButton').click();
  await expect(page.locator('#bibleSearchStatus')).toContainText('عُثر على');
  await expect(page.locator('#bibleSearchResults')).toContainText('التكوين ١:١');

  await page.locator('.nav button[data-view="read"]').click();
  await openReaderBookOptions(page, {
    translation: 'AR-SVD-1865',
    covenant: 'OT',
    section: 'التاريخية'
  });
  await expect(page.locator('#readerPickerOptions [data-reader-option="TOB"]')).toHaveCount(0);
  await page.locator('#readerPickerClose').click();
  await expect(page.locator('#readerPickerModal')).toBeHidden();

  await openReaderChapter(page, {
    translation: 'HE-WLC-2017',
    covenant: 'OT',
    section: 'الشريعة',
    book: 'GEN',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'he');
  await expect(page.locator('#chapterContent')).toContainText('בְּרֵאשִׁ֖ית');
  expect(await page.locator('#chapterContent .reader-verse-text').first().evaluate(el => getComputedStyle(el).fontFamily)).toContain('SBL Hebrew');

  await openReaderChapter(page, {
    translation: 'HE-WLC-2017',
    covenant: 'OT',
    section: 'التاريخية',
    book: 'EST',
    chapter: 1
  });
  await page.locator('#readerChooseButton').click();
  await page.locator('#readerPickerPath [data-reader-picker-field="chapter"]').click();
  await expect(page.locator('#readerPickerOptions [data-reader-option="11"]')).toHaveCount(0);
  await page.locator('#readerPickerClose').click();

  await openReaderChapter(page, {
    translation: 'GRC-LXX-BRENTON-1851',
    covenant: 'OT',
    section: 'الشريعة',
    book: 'GEN',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'grc');
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('dir', 'ltr');
  expect(await page.locator('#chapterContent .reader-verse-text').first().evaluate(el => getComputedStyle(el).fontFamily)).toContain('SBL Greek');

  await openReaderChapter(page, {
    translation: 'GRC-LXX-BRENTON-1851',
    covenant: 'OT',
    section: 'التاريخية',
    book: 'TOB',
    chapter: 1
  });

  await openReaderChapter(page, {
    translation: 'GRC-LXX-BRENTON-1851',
    covenant: 'OT',
    section: 'إضافات السبعينية',
    book: '3MA',
    chapter: 1
  });

  await openReaderChapter(page, {
    translation: 'GRC-LXX-BRENTON-1851',
    covenant: 'OT',
    section: 'الشعرية والحكمية',
    book: 'ECC',
    chapter: 12
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'grc');
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#chapterContent')).toContainText('Τέλος');
  await expect(page.locator('#chapterStatus')).toContainText('سويتي 1907');

  await openReaderChapter(page, {
    translation: 'GRC-KOINE-RP-2018',
    covenant: 'NT',
    section: 'الأناجيل',
    book: 'JHN',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'grc');
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#chapterContent')).toContainText('λόγος');

  await openReaderChapter(page, {
    translation: 'GRC-KOINE-RP-2018',
    covenant: 'NT',
    section: 'السفر النبوي',
    book: 'REV',
    chapter: 22
  });

  await page.locator('#readerChooseButton').click();
  await page.locator('#readerPickerPath [data-reader-picker-field="translation"]').click();
  await chooseReaderOption(page, 'GRC-KOINE-RP-2018');
  await chooseReaderOption(page, 'OT');
  await expect(page.locator('#readerPickerOptions [data-reader-option="GEN"]')).toHaveCount(0);


  await page.locator('#readerPickerClose').click();
  await expect(page.locator('#readerPickerModal')).toBeHidden();

  // Verify Unicode and all three embedded legacy Coptic fonts against real Bohairic chapter text.
  await openReaderChapter(page, {
    translation: 'COP-BOHAIRIC-UNIFIED',
    covenant: 'NT',
    section: 'الأناجيل',
    book: 'JHN',
    chapter: 1
  });
  const copticVerse = page.locator('#chapterContent .reader-verse-text').first();
  await expect(copticVerse).toHaveAttribute('lang', 'cop');
  await page.locator('#readerOptionsButton').click();
  await expect(page.locator('#readerOptionsModal')).toBeVisible();
  await expect(page.locator('#readerFontCopticGroup')).toBeVisible();
  await expect(page.locator('#readerFontCopticAvaVeni')).toBeVisible();
  const advancedCopticFonts = page.locator('#readerFontCopticGroup details.advanced-fonts');
  await expect(advancedCopticFonts).toBeVisible();
  await advancedCopticFonts.locator('summary').click();
  await expect(page.locator('#readerFontCopticNoto')).toBeVisible();
  await expect(page.locator('#readerFontCopticAntinoou')).toBeVisible();
  await expect(page.locator('#readerFontCopticNewAthena')).toBeVisible();
  await expect(page.locator('#readerFontCopticCopt')).toBeVisible();
  await expect(page.locator('#readerFontCopticNewAthanasius')).toBeVisible();
  await expect(page.locator('#readerFontCopticAthanasiusPlain')).toBeVisible();
  await expect(page.locator('#readerFontCopticAvaVeni')).toHaveClass(/filter-active/);
  const unicodeSample = '̀ⲙ̀ Ⲙⲙ ⲉ︤ⲛ︦ⲧ︥ ⲡ̅ⲛ̅ⲁ̅';
  const originalVerseText = await copticVerse.textContent();
  await copticVerse.evaluate((el, value) => { el.textContent = value; }, unicodeSample);
  const unicodeRender = await copticVerse.evaluate(el => ({
    text: el.textContent,
    family: getComputedStyle(el).fontFamily,
    features: getComputedStyle(el).fontFeatureSettings
  }));
  expect(await page.locator('#readerFontCopticAvaVeni').textContent()).toContain('CS Ava Veni');
  expect(await page.locator('#readerFontCopticAvaVeni').textContent()).toContain('الافتراضي');
  expect(unicodeRender.text).toBe(unicodeSample);
  expect(unicodeRender.family).toContain('CS Ava Veni');
  expect(unicodeRender.features).toContain('mark');
  expect(unicodeRender.features).toContain('mkmk');
  const unicodeFontLoaded = await page.evaluate(async () => {
    await document.fonts.load('20px "CS Ava Veni"');
    return document.fonts.check('20px "CS Ava Veni"');
  });
  expect(unicodeFontLoaded).toBe(true);
  await copticVerse.screenshot({ path: 'test-results/coptic-font-ava-veni-unicode-marks.png' });
  await copticVerse.evaluate((el, value) => { el.textContent = value; }, originalVerseText);
  const sourceText = await copticVerse.textContent();
  expect(sourceText).toMatch(/[Ⲁ-⳿]/);
  const copticFonts = [
    { id: 'noto', button: '#readerFontCopticNoto', className: 'reader-font-coptic-noto', family: 'Noto Sans Coptic', legacy: false },
    { id: 'antinoou', button: '#readerFontCopticAntinoou', className: 'reader-font-coptic-antinoou', family: 'Antinoou', legacy: false },
    { id: 'freeserif', button: '#readerFontCopticFreeSerif', className: 'reader-font-coptic-freeserif', family: 'Rehla FreeSerif', legacy: false },
    { id: 'new-athena', button: '#readerFontCopticNewAthena', className: 'reader-font-coptic-new-athena', family: 'New Athena Unicode', legacy: false },
    { id: 'ava-veni', button: '#readerFontCopticAvaVeni', className: 'reader-font-coptic-ava-veni', family: 'CS Ava Veni', legacy: false },
    { id: 'copt', button: '#readerFontCopticCopt', className: 'reader-font-coptic-copt', family: 'Copt Legacy', legacy: true, fontId: 'coptic-copt', sample: 'Ϧⲉⲛ ⲫ̀ⲣⲁⲛ ⲯ' },
    { id: 'new-athanasius', button: '#readerFontCopticNewAthanasius', className: 'reader-font-coptic-new-athanasius', family: 'New Athanasius Legacy', legacy: true, fontId: 'coptic-new-athanasius', sample: 'Ϧⲉⲛ ⲫ̀ⲣⲁⲛ' },
    { id: 'athanasius-plain', button: '#readerFontCopticAthanasiusPlain', className: 'reader-font-coptic-athanasius-plain', family: 'Athanasius Plain Legacy', legacy: true, fontId: 'coptic-athanasius-plain', sample: 'Ⲁⲃⲅ ⲇⲉⲍ' }
  ];
  const fontScreenshots = [];
  for (let index = 0; index < copticFonts.length; index++) {
    const font = copticFonts[index];
    const fontResponsePromise = font.id === 'antinoou'
      ? page.waitForResponse(response => response.url().includes('antinoou-webfont.woff'), { timeout: 30000 })
      : font.id === 'new-athena'
        ? page.waitForResponse(response => response.url().includes('newathu5_5.woff'), { timeout: 30000 })
        : null;
    await page.locator(font.button).click();
    await expect(page.locator('#readerDisplayPreview')).toHaveClass(new RegExp(font.className));
    const rendered = await copticVerse.evaluate(el => {
      const run = el.querySelector('.coptic-legacy-run');
      return {
        text: el.textContent || '',
        family: getComputedStyle(el).fontFamily,
        run: run ? {
          text: run.textContent || '',
          family: getComputedStyle(run).fontFamily,
          unicode: run.getAttribute('aria-label') || '',
          fontId: run.dataset.copticFont || '',
          decoded: window.RehlaCopticLegacyFonts.decode(run.textContent || '', run.dataset.copticFont)
        } : null
      };
    });
    if (font.legacy) {
      expect(rendered.run).not.toBeNull();
      expect(rendered.run.family).toContain(font.family);
      expect(rendered.run.fontId).toBe(font.fontId);
      expect(rendered.run.decoded).toBe(rendered.run.unicode);
      const roundTrip = await page.evaluate(({ fontId, sample }) => {
        const encoded = window.RehlaCopticLegacyFonts.encode(sample, fontId);
        return { encoded, decoded: window.RehlaCopticLegacyFonts.decode(encoded, fontId) };
      }, { fontId: font.fontId, sample: font.sample });
      expect(roundTrip.encoded).not.toBe(font.sample);
      expect(roundTrip.decoded).toBe(font.sample);
      if (font.id === 'copt') {
        const overline = await page.evaluate(() => {
          const sample = 'ⲛⲓⲙⲓⲛ ⲡ̅ⲛ̅ⲁ̅';
          const encoded = window.RehlaCopticLegacyFonts.encode(sample, 'coptic-copt');
          return window.RehlaCopticLegacyFonts.decode(encoded, 'coptic-copt');
        });
        expect(overline).toBe('ⲛⲓⲙⲓⲛ ⲡ̅ⲛ̅ⲁ̅');
        const psiMapping = await page.evaluate(() => {
          const encoded = window.RehlaCopticLegacyFonts.encode('ⲯ', 'coptic-copt');
          return { encoded, decoded: window.RehlaCopticLegacyFonts.decode(encoded, 'coptic-copt') };
        });
        expect(psiMapping.encoded).toBe('"');
        expect(psiMapping.decoded).toBe('ⲯ');
      }
      const copyResult = await page.evaluate(() => {
        const span = document.querySelector('#chapterContent .coptic-legacy-run');
        const range = document.createRange();
        range.selectNodeContents(span);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        const clipboard = new DataTransfer();
        const event = { clipboardData: clipboard, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
        window.RehlaCopticLegacyFonts.handleCopy(event);
        return { prevented: event.defaultPrevented, text: clipboard.getData('text/plain'), expected: span.getAttribute('aria-label') };
      });
      expect(copyResult.prevented).toBe(true);
      expect(copyResult.text).toBe(copyResult.expected);
    } else {
      expect(rendered.text).toBe(sourceText);
      expect(rendered.family).toContain(font.family);
    }
    const loaded = await page.evaluate(async family => {
      await document.fonts.load('16px "' + family + '"');
      return document.fonts.check('16px "' + family + '"');
    }, font.family);
    expect(loaded).toBe(true);
    if (font.id === 'antinoou' || font.id === 'new-athena') {
      const response = await fontResponsePromise;
      expect(response.ok()).toBe(true);
    }
    await page.locator('#readerOptionsClose').click();
    await expect(page.locator('#readerOptionsModal')).toBeHidden();
    const visualScreenshot = await copticVerse.screenshot({ path: 'test-results/coptic-font-' + font.id + '.png' });
    fontScreenshots.push(visualScreenshot);
    if (index < copticFonts.length - 1) {
      await page.locator('#readerOptionsButton').click();
      await expect(page.locator('#readerOptionsModal')).toBeVisible();
    }
  }
  expect(new Set(fontScreenshots.map(buffer => buffer.toString('base64'))).size).toBe(copticFonts.length);

  // Multilingual comparison groups each available translation under the same verse number.
  await page.locator('[data-view="translations"]').click();
  await expect(page.locator('#translationChoices')).toContainText('WEB');
  await expect(page.locator('#translationChoices')).toContainText('דליץ');
  await page.locator('[data-translation-toggle="EN-WEB"]').check();
  await page.locator('[data-translation-toggle="HE-DELITZSCH-1885"]').check();
  await page.locator('#parallelCovenant').selectOption('NT');
  await page.locator('#parallelSection').selectOption('الأناجيل');
  await page.locator('#parallelBook').selectOption('MAT');
  await page.locator('#parallelChapter').selectOption('1');
  await page.locator('#parallelVerse').selectOption('2');
  await page.locator('#parallelLoadButton').click();
  await expect(page.locator('#parallelTranslations .parallel-verse-card').first()).toBeVisible();
  const parallelFirstVerse = page.locator('#parallelTranslations .parallel-verse-card').first();
  await expect(parallelFirstVerse).toContainText('عربي (فانديك)');
  await expect(parallelFirstVerse).toContainText('WEB');
  await expect(parallelFirstVerse).toContainText('דליץ');

  // The Bohairic Psalter is selectable and renders verse-level source text.
  await page.locator('[data-translation-toggle="COP-BOHAIRIC-UNIFIED"]').check();
  await page.locator('#parallelCovenant').selectOption('OT');
  await page.locator('#parallelSection').selectOption('الشعرية والحكمية');
  await page.locator('#parallelBook').selectOption('PSA');
  await page.locator('#parallelChapter').selectOption('1');
  await page.locator('#parallelVerse').selectOption('1');
  await page.locator('#parallelLoadButton').click();
  await expect(page.locator('#parallelTranslations .parallel-verse-card').first()).toBeVisible();
  await expect(page.locator('#parallelTranslations .parallel-verse-card').first()).toContainText('Ⲙⲉⲧⲣⲉⲙ̀ⲛⲭⲏⲙⲓ · البحيري');
});

test('partial Bohairic Old Testament books are excluded from the practical unified edition', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const registered = await page.evaluate(() =>
    ['GEN','EXO','LEV','AMO','HOS','MIC','ZEC','ZEP','MAL','HAB','JON','OBA'].map(book =>
      translationHasBook('COP-BOHAIRIC-UNIFIED', book)
    )
  );
  expect(registered).toEqual([false, false, false, false, false, false, false, false, false, false, false, false]);
});

test('all 151 Bohairic Psalms load as verse records', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(async () => {
    const rows = await loadLocalBookCorpus('COP-BOHAIRIC-UNIFIED', 'PSA');
    return {
      rows: rows.length,
      sourceKind: rows[0]?.source_kind,
      chapters: [...new Set(rows.map(row => Number(row.chapter)))].sort((a,b) => a-b),
      selected: [1,113,114,115,151].map(chapter => ({
        chapter,
        count: rows.filter(row => Number(row.chapter) === chapter).length,
        first: rows.find(row => Number(row.chapter) === chapter)?.text || ''
      }))
    };
  });
  expect(result.rows).toBe(2458);
  expect(result.sourceKind).toBe('verse');
  expect(result.chapters).toHaveLength(151);
  expect(result.chapters[0]).toBe(1);
  expect(result.chapters[150]).toBe(151);
  for (const psalm of result.selected) {
    expect(psalm.count).toBeGreaterThan(0);
    expect(psalm.first.length).toBeGreaterThan(0);
  }
});

test('local editions load chapter and verse choices from their book files', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();
  const cases = [
    { translation: 'EN-WEB', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1 },
    { translation: 'EN-MSB-2024', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1 },
    { translation: 'EN-MSB-2024', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1 },
    { translation: 'HE-DELITZSCH-1885', covenant: 'NT', section: 'الأناجيل', book: 'MAT', chapter: 1 },
    { translation: 'COP-BOHAIRIC-UNIFIED', covenant: 'OT', section: 'الشعرية والحكمية', book: 'PSA', chapter: 1 },
    { translation: 'COP-BOHAIRIC-UNIFIED', covenant: 'OT', section: 'الشعرية والحكمية', book: 'PSA', chapter: 151 },
    
    
    
    { translation: 'COP-BOHAIRIC-UNIFIED', covenant: 'NT', section: 'الأناجيل', book: 'MAT', chapter: 1 }
  ];
  for (const item of cases) {
    // Opening a chapter may return the app to its home view; re-enter the reader
    // before opening the next translation.
    await page.locator('.nav button[data-view="read"]').click();
    await openReaderChapter(page, item);
    await expect(page.locator('#chapterContent .reader-verse-text').first()).toBeVisible();
    await expect(page.locator('#chapterContent .reader-verse')).not.toHaveCount(0);
  }
});

test('practical Bohairic edition loads marked New Testament text and all 151 Psalms', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const sample = await page.evaluate(async () => {
    const nt = await loadLocalBookCorpus('COP-BOHAIRIC-UNIFIED', 'MAT');
    const psalm151 = await loadTranslationChapter('COP-BOHAIRIC-UNIFIED', 'PSA', 151);
    readerSelection.translation = 'COP-BOHAIRIC-UNIFIED';
    readerSelection.book = 'PSA';
    const chapters = readerChapterNumbers();
    return {
      ntRows: nt.length,
      ntFirst: nt.find(row => Number(row.chapter) === 1 && String(row.verse) === '1')?.text || '',
      psalm151Rows: psalm151.length,
      psalm151First: psalm151[0]?.text || '',
      psalm151SourceRef: psalm151[0]?.source_ref || '',
      psalmChapterAvailable: chapters.includes(151),
      verseNumberDisplay: readerVerseNumberText('1')
    };
  });
  expect(sample.ntRows).toBe(1071);
  expect(sample.ntFirst).toContain('Ⲡϫⲱⲙ');
  expect(sample.ntFirst).toContain('Ⲓⲏ̅ⲥ̅');
  expect(sample.psalm151Rows).toBeGreaterThan(0);
  expect(sample.psalm151First).not.toBe('');
  expect(sample.psalm151SourceRef).toContain('151:1');
  expect(sample.psalmChapterAvailable).toBe(true);
  expect(sample.verseNumberDisplay).toBe('ⲁ︦');
});

test('legacy Swete and Bohairic selections migrate into their combined entries', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('rh_parallel_translations_v2', JSON.stringify([
      'COP-BOHAIRIC-OT',
      'COP-BOHAIRIC-UNIFIED',
      'GRC-LXX-SWETE-1907-ECC'
    ]));
    localStorage.setItem('rehla.readerSelection.v13', JSON.stringify({
      translation: 'GRC-LXX-SWETE-1907-ECC',
      covenant: 'OT',
      section: 'الشعرية والحكمية',
      book: 'ECC',
      chapter: 1,
      verse: 'all'
    }));
  });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('[data-view="translations"]').click();
  await expect(page.locator('[data-translation-toggle="COP-BOHAIRIC-UNIFIED"]')).toBeChecked();
  await expect(page.locator('[data-translation-toggle="GRC-LXX-BRENTON-1851"]')).toBeChecked();
  await expect(page.locator('[data-translation-toggle="COP-BOHAIRIC-OT"]')).toHaveCount(0);
  await expect(page.locator('[data-translation-toggle="GRC-LXX-SWETE-1907-ECC"]')).toHaveCount(0);
  const selected = await page.evaluate(() => selectedTranslations);
  expect(selected).toEqual(['COP-BOHAIRIC-UNIFIED', 'GRC-LXX-BRENTON-1851']);
  const copticCoverage = await page.evaluate(() => {
    const ids = Object.keys(LOCAL_BOOK_CORPUS_PATHS['COP-BOHAIRIC-UNIFIED']);
    return { count: ids.length, unique: new Set(ids).size, noExtraOldTestament: !['GEN','EXO','LEV','AMO','HOS','MIC','ZEC','ZEP','MAL','HAB','JON','OBA'].some(id => translationHasBook('COP-BOHAIRIC-UNIFIED', id)), newTestament: ['MAT','MRK','LUK','JHN','ACT','REV'].every(id => translationHasBook('COP-BOHAIRIC-UNIFIED', id)), psalter: translationHasBook('COP-BOHAIRIC-UNIFIED', 'PSA') };
  });
  expect(copticCoverage).toEqual({ count: 28, unique: 28, noExtraOldTestament: true, newTestament: true, psalter: true });
  const savedReader = await page.evaluate(() => readerSelection.translation);
  expect(savedReader).toBe('GRC-LXX-BRENTON-1851');
});


test('Greek preposition cases normalize accents and keep genitives attached through an article', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(() => {
    const api = window.__REHLA_STUDY_TEST__;
    if (!api) return null;
    const items = [
      { text: 'μετά', morphology: 'R' },
      { text: 'τοῦ', morphology: 'T-GSM' },
      { text: 'πατρός', morphology: 'N-GSM' }
    ];
    const genitiveWord = { ...items[2], token: 'πατρός', lemma: 'πατήρ', lexical: 'الأب', index: 2, lang: 'grc' };
    const genitiveContext = api.studyWordSentenceContext(genitiveWord, items, 'μετά τοῦ πατρός', 'grc');
    const prepositionWord = { ...items[0], token: 'μετά', index: 0, lang: 'grc' };
    const prepositionContext = api.studyWordSentenceContext(prepositionWord, items, 'μετά τοῦ πατρός', 'grc');
    return {
      cases: {
        meta: api.studyWordGreekPrepositionCases('μετά'),
        elidedMeta: api.studyWordGreekPrepositionCases('μετ’'),
        en: api.studyWordGreekPrepositionCases('ἐν'),
        dia: api.studyWordGreekPrepositionCases('διά')
      },
      genitive: {
        head: genitiveContext.genitiveHead,
        preposition: genitiveContext.genitivePreposition,
        article: genitiveContext.genitivePrepositionArticle,
        relation: genitiveContext.relation,
        role: api.studyWordArabicSyntacticRole(genitiveWord, genitiveContext),
        explanation: api.studyWordArabicSentenceExplanation(genitiveWord, genitiveContext)
      },
      prepositionGoverned: prepositionContext.governedWord
    };
  });
  expect(result).not.toBeNull();
  expect(result.cases).toEqual({ meta: ['G', 'A'], elidedMeta: ['G', 'A'], en: ['D'], dia: ['G', 'A'] });
  expect(result.genitive.head).toBe('');
  expect(result.genitive.preposition).toBe('μετά');
  expect(result.genitive.article).toBe(true);
  expect(result.genitive.relation).toContain('أداة التعريف');
  expect(result.genitive.role).toContain('حرف الجر');
  expect(result.genitive.explanation).toContain('μετά');
  expect(result.prepositionGoverned).toBe('πατρός');
});

test('all translation checkboxes remain selectable without an eight-item limit', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('[data-view="translations"]').click();
  const ids = await page.locator('#translationChoices [data-translation-toggle]').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute('data-translation-toggle'))
  );
  for (const id of ids) {
    const checkbox = page.locator(`#translationChoices [data-translation-toggle="${id}"]`);
    const group = checkbox.locator('xpath=ancestor::details');
    if (await group.count()) await group.evaluate(el => { el.open = true; });
    await checkbox.check();
  }
  for (const id of ids) {
    await expect(page.locator(`#translationChoices [data-translation-toggle="${id}"]`)).toBeChecked();
  }
  const selected = await page.evaluate(() => selectedTranslations.length);
  expect(selected).toBe(ids.length);
});

test('Septuagint selection uses Swete 1907 for Ecclesiastes without a separate checkbox', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(async () => {
    const rows = await loadTranslationCorpus('GRC-LXX-BRENTON-1851');
    const ecclesiastes = rows.filter(row => String(row.book_id).toLowerCase() === 'ecc');
    return {
      total: ecclesiastes.length,
      editions: [...new Set(ecclesiastes.map(row => row.edition))],
      sourceIds: [...new Set(ecclesiastes.map(row => row.translation_id))],
      chapterOne: ecclesiastes.filter(row => Number(row.chapter) === 1).length,
      hasGenesis: rows.some(row => String(row.book_id).toLowerCase() === 'gen')
    };
  });
  expect(result.total).toBe(224);
  expect(result.editions).toEqual(['Swete Septuagint Volume II third edition 1907']);
  expect(result.sourceIds).toEqual(['GRC-LXX-SWETE-1907']);
  expect(result.chapterOne).toBe(18);
  expect(result.hasGenesis).toBe(true);
  await page.locator('[data-view="translations"]').click();
  await expect(page.locator('#translationChoices')).toContainText('السبعينية اليونانية');
  await expect(page.locator('[data-translation-toggle="GRC-LXX-BRENTON-1851"]')).toHaveCount(1);
  await expect(page.locator('[data-translation-toggle="GRC-LXX-SWETE-1907-ECC"]')).toHaveCount(0);
});


test('translation editions are grouped under concise language headings on both screens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());

  await page.locator('.nav button[data-view="translations"]').click();
  const englishGroup = page.locator('#translationChoices .translation-language-group').filter({ hasText: 'English' });
  await expect(englishGroup).toBeVisible();
  await englishGroup.locator('summary').click();
  await expect(englishGroup.locator('[data-translation-toggle]')).toHaveCount(10);
  for (const id of ['EN-WEB', 'EN-ASV-1901', 'EN-DBY-1884', 'EN-DRA-1899', 'EN-GNV-1599', 'EN-YLT-1898', 'EN-BSB-2020', 'EN-MSB-2024', 'EN-KJVD-1769', 'EN-WEBBE-2025']) {
    await expect(englishGroup.locator(`[data-translation-toggle="${id}"]`)).toHaveCount(1);
  }

  await page.locator('.nav button[data-view="read"]').click();
  await page.locator('#readerChooseButton').click();
  await page.locator('#readerPickerPath [data-reader-picker-field="translation"]').click();
  const readerEnglish = page.locator('#readerPickerOptions [data-language-group="en"]');
  await expect(readerEnglish).toBeVisible();
  await readerEnglish.click();
  await expect(page.locator('#readerPickerOptions [data-reader-option="EN-DRA-1899"]')).toBeVisible();
});

test('English editions load locally and expose only their source Deuterocanonical coverage', async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();

  await openReaderChapter(page, {
    translation: 'EN-ASV-1901',
    covenant: 'OT',
    section: 'الشريعة',
    book: 'GEN',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toContainText('In the beginning');
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'en');

  await openReaderChapter(page, {
    translation: 'EN-DRA-1899',
    covenant: 'OT',
    section: 'التاريخية',
    book: 'TOB',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse')).not.toHaveCount(0);
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'en');

  await openReaderChapter(page, {
    translation: 'EN-WEBBE-2025',
    covenant: 'OT',
    section: 'إضافات الطبعة',
    book: '1ES',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse')).not.toHaveCount(0);
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'en');
});


test('all nine English compressed editions match their complete coverage audits', async ({ page }) => {
  test.setTimeout(180000);
  await page.goto(new URL('bible/', baseURL).toString());
  const editions = [
    { id: 'EN-ASV-1901', books: 66, chapters: 1189, verses: 31086, extra: [] },
    { id: 'EN-BSB-2020', books: 66, chapters: 1189, verses: 31086, extra: [] },
    { id: 'EN-MSB-2024', books: 66, chapters: 1189, verses: 31098, extra: [] },
    { id: 'EN-DBY-1884', books: 66, chapters: 1189, verses: 31099, extra: [] },
    { id: 'EN-DRA-1899', books: 73, chapters: 1334, verses: 35811, extra: ['1MA','2MA','BAR','JDT','SIR','TOB','WIS'] },
    { id: 'EN-GNV-1599', books: 66, chapters: 1189, verses: 31090, extra: [] },
    { id: 'EN-YLT-1898', books: 66, chapters: 1189, verses: 31102, extra: [] },
    { id: 'EN-KJVD-1769', books: 79, chapters: 1361, verses: 36754, extra: ['1ES','1MA','2ES','2MA','BAR','BEL','ESG','JDT','MAN','SIR','SUS','TOB','WIS'] },
    { id: 'EN-WEBBE-2025', books: 81, chapters: 1402, verses: 38029, extra: ['1ES','1MA','2ES','2MA','3MA','4MA','BAR','DAG','ESG','JDT','MAN','PS2','SIR','TOB','WIS'] }
  ];
  for (const edition of editions) {
    const actual = await page.evaluate(async id => {
      const rows = await loadTranslationCorpus(id);
      const keys = rows.map(row => [row.book_id, row.chapter, row.verse].join('|'));
      const bookIds = [...new Set(rows.map(row => row.book_id))].sort();
      const extra = bookIds.filter(book => !EBIBLE_BOOK_CODES.includes(book));
      return {
        books: bookIds.length,
        chapters: new Set(rows.map(row => row.book_id + '|' + row.chapter)).size,
        verses: rows.length,
        duplicates: keys.length - new Set(keys).size,
        empty: rows.filter(row => !String(row.text || '').trim()).length,
        extra
      };
    }, edition.id);
    expect(actual.books, edition.id + ' book count').toBe(edition.books);
    expect(actual.chapters, edition.id + ' chapter count').toBe(edition.chapters);
    expect(actual.verses, edition.id + ' verse count').toBe(edition.verses);
    expect(actual.duplicates, edition.id + ' duplicate references').toBe(0);
    expect(actual.empty, edition.id + ' empty verse texts').toBe(0);
    expect(actual.extra, edition.id + ' additional source books').toEqual(edition.extra);
  }
});

test('seven Arabic Deuterocanonical books load their complete local reader corpora', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const expected = {
    TOB: { chapters: 14, verses: 297 },
    JDT: { chapters: 16, verses: 346 },
    WIS: { chapters: 19, verses: 439 },
    SIR: { chapters: 51, verses: 1588 },
    BAR: { chapters: 6, verses: 213 },
    '1MA': { chapters: 16, verses: 929 },
    '2MA': { chapters: 15, verses: 558 }
  };
  const actual = await page.evaluate(async expectedBooks => {
    const result = {};
    for (const [book, counts] of Object.entries(expectedBooks)) {
      const rows = await loadLocalBookCorpus('AR-DEUTERO-1877', book);
      const chapters = new Set(rows.map(row => Number(row.chapter)));
      result[book] = {
        chapters: chapters.size,
        verses: rows.length,
        firstVerse: rows.find(row => Number(row.chapter) === 1 && Number(row.verse) === 1)?.text || '',
        registered: translationHasBook('AR-DEUTERO-1877', book)
      };
    }
    return result;
  }, expected);
  for (const [book, counts] of Object.entries(expected)) {
    expect(actual[book].chapters, book + ' chapter count').toBe(counts.chapters);
    expect(actual[book].verses, book + ' verse count').toBe(counts.verses);
    expect(actual[book].firstVerse, book + ' first verse').not.toBe('');
    expect(actual[book].registered, book + ' reader registration').toBe(true);
  }
  await page.locator('.nav button[data-view="read"]').click();
  await openReaderChapter(page, {
    translation: 'AR-DEUTERO-1877',
    covenant: 'OT',
    section: 'إضافات عربية قانونية',
    book: 'TOB',
    chapter: 1
  });
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toHaveAttribute('lang', 'ar');
  await expect(page.locator('#chapterContent .reader-verse-text').first()).not.toHaveText(/^\s*$/);
});

test('remaining English editions open representative local text in the reader', async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();
  // Full-corpus audits above cover every English edition. Exercise the reader UI
  // with WEB, MSB, and a large Apocrypha-bearing KJV corpus.
  const cases = [
    { translation: 'EN-WEB', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1 },
    { translation: 'EN-KJVD-1769', covenant: 'OT', section: 'إضافات الطبعة', book: '2ES', chapter: 1 }
  ];
  for (const item of cases) {
    await openReaderChapter(page, item);
    const verse = page.locator('#chapterContent .reader-verse-text').first();
    await expect(verse).toBeVisible();
    await expect(verse).toHaveAttribute('lang', 'en');
    await expect(verse).not.toHaveText(/^\s*$/);
  }
});


test('Rehla dictionary loads the refreshed Strong entries and supports suffixed IDs', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  const search = page.locator('#dictQ');
  await expect(search).toBeVisible();
  await search.fill('G4733');
  await expect(page.locator('#dictRows .dict-entry-card h3').filter({ hasText: /^G4733$/ })).toBeVisible();
  await expect(page.locator('#dictRows')).toContainText('امتداد');
  await search.fill('H0216');
  await expect(page.locator('#dictRows .dict-entry-card h3').filter({ hasText: /^H0216$/ })).toBeVisible();
  await search.fill('H7287A');
  await expect(page.locator('#dictRows .dict-entry-card h3').filter({ hasText: /^H7287A$/ })).toBeVisible();
});

test('word study opens the canonical Greek word analysis with Arabic explanation and verified context', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await expect(page.locator('#study')).toBeVisible();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="books"]').click();
  await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', 'GEN');
  await page.locator('[data-study-jump="integrated"]').click();
  await page.locator('[data-integrated-pane="study"]').click();
  const integratedNav = page.locator('.study-integrated-nav');
  await expect(integratedNav.locator('[data-integrated-pane]')).toHaveCount(3);
  await expect(integratedNav).toContainText('دراسة النص والآيات');
  await expect(integratedNav).toContainText('البحث المتكامل');
  const chapter = page.locator('[data-verse-study-chapter]');
  await expect(chapter).toBeVisible();
  await chapter.selectOption('8');
  await page.locator('[data-verse-tab="language"]').click();
  const word = page.locator('[data-study-word]').filter({ hasText: 'αὐτοῦ' }).first();
  await expect(word).toBeVisible();
  await word.click();
  const detail = page.locator('[data-study-word-detail]');
  await expect(detail).toContainText('المعنى المعجمي بالعربية');
  await expect(detail).toContainText('معه');
  await expect(detail).toContainText('معنى الكلمة في هذه الآية');
  await expect(detail).toContainText('حرف الجر μετά');
});


test('pilot original-language datasets resolve Genesis, Psalm 23/22 and Matthew 1 locally', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(async () => {
    const [genesis, psalm, matthew] = await Promise.all([
      window.rehlaGetCanonicalStudyWords('GEN', 1, 1),
      window.rehlaGetCanonicalStudyWords('PSA', 23, 1),
      window.rehlaGetCanonicalStudyWords('MAT', 1, 1)
    ]);
    const response = await fetch('./data/word-study/lxx/psalms-lxx.jsonl.gz');
    if (!response.ok) throw new Error('LXX Psalm dataset unavailable');
    const raw = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text();
    const sourcePsalm22 = raw.split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line))
      .find(row => Number(row.chapter) === 22 && Number(row.verse) === 1);
    return {
      genesisHebrew: genesis.hebrew.length,
      genesisGreek: genesis.greek.length,
      genesisHebrewSource: genesis.hebrew[0]?.source || '',
      genesisGreekSource: genesis.greek[0]?.source || '',
      psalmGreek: psalm.greek.length,
      psalmGreekFirstWord: psalm.greek[0]?.text || '',
      sourcePsalm22FirstWord: sourcePsalm22?.words?.[0]?.surface || '',
      matthewGreek: matthew.greek.length,
      matthewMorphology: matthew.greek[0]?.morphology || '',
      matthewSource: matthew.greek[0]?.source || ''
    };
  });
  expect(result.genesisHebrew).toBeGreaterThan(0);
  expect(result.genesisGreek).toBeGreaterThan(0);
  expect(result.genesisHebrewSource).toContain('Open Scriptures');
  expect(result.genesisGreekSource).toContain('OpenScriptorium');
  expect(result.psalmGreek).toBeGreaterThan(0);
  expect(result.psalmGreekFirstWord).toBe(result.sourcePsalm22FirstWord);
  expect(result.matthewGreek).toBeGreaterThan(0);
  expect(result.matthewMorphology).toMatch(/[A-Z]/);
  expect(result.matthewSource).toContain('Robinson-Pierpont 2018');
});

test.describe('offline local Hebrew and LXX word-study corpora', () => {
  test.use({ serviceWorkers: 'allow' });
  test('full local Hebrew and LXX word-study corpora resolve across canonical books', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    const manifest = await (await fetch('./data/word-study/manifest.json')).json();
    const assets = [
      ...Object.values(manifest.wlc || {}),
      ...Object.values(manifest.lxx || {}),
      ...Object.values(manifest.rp2018 || {}),
      manifest.greek_lemma_index
    ].filter(Boolean);
    const cache = await caches.open('rehla-data-v2');
    const checks = await Promise.all(assets.map(async item => ({
      path: item.path,
      ok: (await fetch(item.path, { method: 'HEAD' })).ok,
      cached: Boolean(await cache.match(item.path))
    })));
    const samples = await Promise.all([
      window.rehlaGetCanonicalStudyWords('EXO', 1, 1),
      window.rehlaGetCanonicalStudyWords('DAN', 1, 1),
      window.rehlaGetCanonicalStudyWords('TOB', 1, 1),
      window.rehlaGetCanonicalStudyWords('BAR', 1, 1),
      window.rehlaGetCanonicalStudyWords('SIR', 1, 1),
      window.rehlaGetCanonicalStudyWords('1MA', 1, 1),
      window.rehlaGetCanonicalStudyWords('1ES', 1, 1)
    ]);
    const rp2018Samples = await Promise.all(['MAT', 'MRK', 'JHN', 'JAS', '1JN', 'REV'].map(book =>
      window.rehlaGetCanonicalStudyWords(book, 1, 1)
    ));
    return {
      wlcBooks: Object.keys(manifest.wlc || {}).length,
      lxxBooks: Object.keys(manifest.lxx || {}).length,
      rp2018Books: Object.keys(manifest.rp2018 || {}).length,
      declaredVerses: manifest.totals,
      rp2018Samples: rp2018Samples.map((item, index) => ({
        book: ['MAT', 'MRK', 'JHN', 'JAS', '1JN', 'REV'][index],
        words: item.greek.length,
        morphology: item.greek[0]?.morphology || '',
        source: item.greek[0]?.source || ''
      })),
      missingAssets: checks.filter(item => !item.ok).map(item => item.path),
      notCached: checks.filter(item => !item.cached).map(item => item.path),
      samples: samples.map((item, index) => ({
        book: ['EXO', 'DAN', 'TOB', 'BAR', 'SIR', '1MA', '1ES'][index],
        hebrew: item.hebrew.length,
        greek: item.greek.length,
        greekSource: item.greek[0]?.source || ''
      }))
    };
  });
  expect(result.wlcBooks).toBe(39);
  expect(result.lxxBooks).toBe(59);
  expect(result.rp2018Books).toBe(27);
  expect(result.declaredVerses.rp2018).toEqual({ books: 27, verses: 7957, words: 140149, bytes: 3421544 });
  expect(result.declaredVerses.wlc.verses).toBe(23213);
  expect(result.declaredVerses.lxx.verses).toBe(30603);
  expect(result.missingAssets).toEqual([]);
  expect(result.notCached).toEqual([]);
  for (const sample of result.samples) {
    expect(sample.greek, sample.book + ' local LXX words').toBeGreaterThan(0);
    expect(sample.greekSource).toContain('OpenScriptorium');
  }
  expect(result.samples.find(item => item.book === 'DAN').hebrew).toBeGreaterThan(0);
  expect(result.samples.find(item => item.book === 'EXO').hebrew).toBeGreaterThan(0);
  for (const sample of result.rp2018Samples) {
    expect(sample.words, sample.book + ' RP2018 words').toBeGreaterThan(0);
    expect(sample.morphology).toMatch(/[A-Z]/);
    expect(sample.source).toContain('Robinson-Pierpont 2018');
  }
  });

});

test('word-study lexicon lookup uses local dictionaries only', async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'bible', 'index.html'), 'utf8');
  const start = html.indexOf('async function loadLexiconEntry(strongs){');
  const end = html.indexOf('window.rehlaGetCanonicalStudyWords', start);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  const loader = html.slice(start, end);
  expect(loader).toContain('loadLocalHebrewStrongEntry');
  expect(loader).toContain('loadLocalGreekStrongEntry');
  expect(loader).not.toContain('https://');
  expect(loader).not.toContain('fetch(');
});

test('verse numbers follow each script direction and references preserve chapter-first reading order', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();

  const cases = [
    { translation: 'AR-SVD-1865', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1, selector: '.reader-verse-content', direction: 'rtl', numberSide: 'right' },
    { translation: 'HE-WLC-2017', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1, selector: '.reader-verse-content', direction: 'rtl', numberSide: 'right' },
    { translation: 'GRC-LXX-BRENTON-1851', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1, selector: '.reader-verse-content', direction: 'ltr', numberSide: 'left' },
    { translation: 'EN-WEB', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1, selector: '.reader-verse-content', direction: 'ltr', numberSide: 'left' },
    { translation: 'COP-BOHAIRIC-UNIFIED', covenant: 'NT', section: 'الأناجيل', book: 'JHN', chapter: 1, selector: '.reader-verse-content', direction: 'ltr', numberSide: 'left' }
  ];

  for (const item of cases) {
    await openReaderChapter(page, item);
    const unit = page.locator('#chapterContent').locator(item.selector).first();
    await expect(unit).toBeVisible();
    const layout = await unit.evaluate(el => {
      const number = el.querySelector('.reader-verse-number');
      const text = el.querySelector('.reader-verse-text');
      const n = number.getBoundingClientRect(), range = document.createRange();
      const node = text.firstChild;
      range.setStart(node, 0);
      range.setEnd(node, Math.min(1, node.length));
      const firstGlyph = range.getBoundingClientRect();
      return { direction: getComputedStyle(el).direction, display: getComputedStyle(el).display,
        numberLeft: n.left, numberRight: n.right, firstGlyphLeft: firstGlyph.left, firstGlyphRight: firstGlyph.right };
    });
    expect(layout.direction).toBe(item.direction);
    expect(layout.display).toBe('block');
    if (item.numberSide === 'right') expect(layout.numberLeft).toBeGreaterThanOrEqual(layout.firstGlyphRight - 1);
    else expect(layout.numberRight).toBeLessThanOrEqual(layout.firstGlyphLeft + 1);
  }

  await page.locator('.nav button[data-view="translations"]').click();
  await page.locator('[data-translation-toggle="AR-SVD-1865"]').check();
  const hebrewGroup = page.locator('#translationChoices .translation-language-group').filter({ hasText: 'עִבְרִית' });
  const hebrewToggle = hebrewGroup.locator('[data-translation-toggle="HE-WLC-2017"]');
  if (!(await hebrewToggle.isVisible())) await hebrewGroup.locator('summary').click();
  await hebrewToggle.check();
  const englishGroup = page.locator('#translationChoices .translation-language-group').filter({ hasText: 'English' });
  const englishToggle = englishGroup.locator('[data-translation-toggle="EN-WEB"]');
  if (!(await englishToggle.isVisible())) await englishGroup.locator('summary').click();
  await englishToggle.check();
  await page.locator('#parallelCovenant').selectOption('OT');
  await page.locator('#parallelSection').selectOption('الشريعة');
  await page.locator('#parallelBook').selectOption('GEN');
  await page.locator('#parallelChapter').selectOption('1');
  await page.locator('#parallelVerse').selectOption('2');
  await page.locator('#parallelLoadButton').click();
  const expectedRefs = {
    'AR-SVD-1865': '٢:١',
    'HE-WLC-2017': 'ב׳:א׳',
    'EN-WEB': '1:2'
  };
  for (const [id, expected] of Object.entries(expectedRefs)) {
    const item = page.locator('#parallelTranslations .parallel-language-item[data-parallel-key^="' + id + '|"]');
    await expect(item).toHaveCount(1);
    const ref = item.locator('.parallel-language-reference');
    await expect(ref).toHaveAttribute('dir', 'ltr');
    await expect(ref).toHaveText(expected);
  }

  await page.locator('.nav button[data-view="read"]').click();
  await openReaderChapter(page, {
    translation: 'AR-SVD-1865', covenant: 'OT', section: 'الشريعة', book: 'GEN', chapter: 1
  });
  await page.locator('#readerOptionsButton').click();
  await expect(page.locator('#readerOptionsModal')).toBeVisible();
  await page.locator('#readerModeParagraphs').click();
  await page.locator('#readerOptionsClose').click();
  const paragraph = page.locator('#chapterContent .reader-paragraph').first();
  await expect(paragraph).toBeVisible();
  const paragraphLayout = await paragraph.evaluate(el => ({
    verseCount: el.querySelectorAll('.reader-verse-unit').length,
    displays: [...el.querySelectorAll('.reader-verse-unit')].map(unit => getComputedStyle(unit).display)
  }));
  expect(paragraphLayout.verseCount).toBeGreaterThan(1);
  expect(paragraphLayout.displays.length).toBeGreaterThan(1);
  expect(paragraphLayout.displays.every(display => display === 'inline')).toBe(true);

  const copticLabel = await page.evaluate(() => {
    parallelSelection.book = 'JHN';
    parallelSelection.chapter = 1;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = parallelLanguageMarkup('COP-BOHAIRIC-UNIFIED', { verse: 2, text: 'ⲛ̀ⲑⲟⲕ' });
    const label = wrapper.querySelector('.parallel-language-label');
    return {
      text: label.textContent,
      direction: label.getAttribute('dir'),
      coptic: label.querySelector('.parallel-language-label-script')?.textContent,
      copticDirection: label.querySelector('.parallel-language-label-script')?.getAttribute('dir')
    };
  });
  expect(copticLabel.text).toContain('Ⲙⲉⲧⲣⲉⲙ̀ⲛⲭⲏⲙⲓ');
  expect(copticLabel.text).toContain('· البحيري');
  expect(copticLabel.direction).toBe('ltr');
  expect(copticLabel.coptic).toBe('Ⲙⲉⲧⲣⲉⲙ̀ⲛⲭⲏⲙⲓ');
  expect(copticLabel.copticDirection).toBe('ltr');
});

test('Van Dyck speaker headings stay separate from the verse text at their exact inline positions', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();

  const openParagraphMode = async () => {
    await page.locator('#readerOptionsButton').click();
    await expect(page.locator('#readerOptionsModal')).toBeVisible();
    await page.locator('#readerModeParagraphs').click();
    await page.locator('#readerOptionsClose').click();
  };

  await openReaderChapter(page, {
    translation: 'AR-SVD-1865',
    covenant: 'OT',
    section: 'الشعرية والحكمية',
    book: 'SNG',
    chapter: 5
  });
  await openParagraphMode();
  const friends = page.locator('#chapterContent [data-reader-verse="AR-SVD-1865|SNG|5|1"] .reader-verse-text');
  await expect(friends.locator('.reader-inline-section-title')).toHaveText('الأصدقاء');
  const friendsMarkup = await friends.evaluate(el => {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.reader-inline-section-title').forEach(node => node.remove());
    return { html: el.innerHTML, verseText: clone.textContent, displayText: el.textContent };
  });
  const normalizeArabic = value => value.normalize('NFD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
  const friendsVerseText = normalizeArabic(friendsMarkup.verseText);
  const friendsDisplayText = normalizeArabic(friendsMarkup.displayText);
  expect(friendsVerseText).toContain('شربت خمري مع لبني');
  expect(friendsVerseText).toContain('كلوا ايها الاصحاب');
  expect(friendsVerseText).not.toContain('الاصدقاء');
  expect((friendsVerseText.match(/العروس/g) || []).length).toBe(1);
  expect(friendsDisplayText.indexOf('شربت خمري مع لبني')).toBeLessThan(friendsDisplayText.indexOf('الاصدقاء'));
  expect(friendsDisplayText.indexOf('الاصدقاء')).toBeLessThan(friendsDisplayText.indexOf('كلوا ايها الاصحاب'));

  await openReaderChapter(page, {
    translation: 'AR-SVD-1865',
    covenant: 'OT',
    section: 'الشعرية والحكمية',
    book: 'SNG',
    chapter: 6
  });
  const bridegroom = page.locator('#chapterContent [data-reader-verse="AR-SVD-1865|SNG|6|13"] .reader-verse-text');
  await expect(bridegroom.locator('.reader-inline-section-title')).toHaveText('العريس');
  const bridegroomMarkup = await bridegroom.evaluate(el => {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.reader-inline-section-title').forEach(node => node.remove());
    return { verseText: clone.textContent, displayText: el.textContent };
  });
  const bridegroomVerseText = normalizeArabic(bridegroomMarkup.verseText);
  const bridegroomDisplayText = normalizeArabic(bridegroomMarkup.displayText);
  expect(bridegroomVerseText).toContain('فننظر اليك');
  expect(bridegroomVerseText).toContain('ماذا ترون في شولميث');
  expect(bridegroomVerseText).not.toContain('العريس');
  expect(bridegroomDisplayText.indexOf('فننظر اليك')).toBeLessThan(bridegroomDisplayText.indexOf('العريس'));
  expect(bridegroomDisplayText.indexOf('العريس')).toBeLessThan(bridegroomDisplayText.indexOf('ماذا ترون في شولميث'));

  await page.locator('#readerOptionsButton').click();
  await page.locator('#readerModeVerses').click();
  await page.locator('#readerOptionsClose').click();
  const bridegroomVerseMode = page.locator('#chapterContent [data-reader-verse*="|SNG|6|13"] .reader-inline-section-title');
  await expect(bridegroomVerseMode).toHaveText('العريس');

  await openReaderChapter(page, {
    translation: 'AR-SVD-1865',
    covenant: 'OT',
    section: 'التاريخية',
    book: '1KI',
    chapter: 11
  });
  const solomon = page.locator('#chapterContent [data-reader-verse="AR-SVD-1865|1KI|11|40"] .reader-verse-text');
  const solomonText = normalizeArabic(await solomon.evaluate(el => el.textContent));
  expect((solomonText.match(/وفاة سليمان/g) || []).length).toBe(1);

  await openReaderChapter(page, {
    translation: 'AR-SVD-1865',
    covenant: 'NT',
    section: 'الأناجيل',
    book: 'LUK',
    chapter: 9
  });
  const luke45 = page.locator('#chapterContent [data-reader-verse="AR-SVD-1865|LUK|9|45"] .reader-verse-text');
  const luke45Text = normalizeArabic(await luke45.evaluate(el => el.textContent));
  expect(luke45Text).toContain('هذا القول');
  expect(luke45Text).not.toContain('من هو الاعظم');
});

test('scriptural reference order follows each language reading direction', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const refs = await page.evaluate(() => ({
    ar: scripturalReferenceDisplayText(1, 2, 'ar'),
    he: scripturalReferenceDisplayText(1, 2, 'he'),
    grc: scripturalReferenceDisplayText(1, 2, 'grc'),
    cop: scripturalReferenceDisplayText(1, 2, 'cop'),
    en: scripturalReferenceDisplayText(1, 2, 'en')
  }));
  expect(refs).toEqual({
    ar: '٢:١',
    he: 'ב׳:א׳',
    grc: 'αʹ:βʹ',
    cop: 'ⲁ︦:ⲃ︦',
    en: '1:2'
  });
  const markup = await page.evaluate(() => ({
    ar: scripturalReferenceMarkup(1, 2, 'ar'),
    he: scripturalReferenceMarkup(1, 2, 'he')
  }));
  expect(markup.ar).toContain("<span dir='ltr'>٢</span>:<span dir='ltr'>١</span>");
  expect(markup.he).toContain("<span dir='rtl'>ב׳</span>:<span dir='rtl'>א׳</span>");
});

test('St George Bohairic Psalms show source-placeholder verse positions', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="read"]').click();
  await openReaderChapter(page, {
    translation: 'COP-BOHAIRIC-UNIFIED',
    covenant: 'OT',
    section: 'الشعرية والحكمية',
    book: 'PSA',
    chapter: 130
  });
  await expect(page.locator('#chapterContent .reader-source-gap-note')).toContainText('ⲍ︦');
  await expect(page.locator('#chapterContent .reader-verse')).toHaveCount(7);
  await expect(page.locator('#chapterContent .reader-verse-text').first()).toContainText('Ⲉ̀ⲃⲟⲗ');
  const actsGaps = await page.evaluate(async () => {
    await loadLocalBookCorpus('COP-BOHAIRIC-UNIFIED', 'ACT');
    return (corpusSourceGaps['COP-BOHAIRIC-UNIFIED|ACT'] || [])
      .filter(row => Number(row.chapter) === 8)
      .map(row => Number(row.verse));
  });
  expect(actsGaps).toContain(37);
});


test('inline Synaxarium paragraphs inherit reading typography and preserve natural line wrapping', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const layout = await page.evaluate(() => {
    const html = window.rehlaSynaxTextParagraphHtml(
      'الفقرة الأولى تبدأ هنا،' + String.fromCharCode(13, 10) +
      'وتكمل في السطر التالي دون كسر إجباري.' + String.fromCharCode(13, 10, 13, 10) +
      'فقرة ثانية مستقلة.'
    );
    const root = document.createElement('div');
    root.className = 'coptic-reading-text-display reading-font-amiri';
    root.style.setProperty('--reading-size', '21px');
    root.style.setProperty('--reading-line', '2.55');
    root.style.setProperty('--reading-word', '3px');
    root.innerHTML = '<section class="liturgical-reading synaxarium-in-liturgy">' +
      '<article class="synaxarium-entry"><div class="synaxarium-body" lang="ar" dir="rtl">' +
      html + '</div></article></section>';
    document.body.append(root);
    const body = root.querySelector('.synaxarium-body');
    const first = body.querySelector('p');
    const style = getComputedStyle(first);
    return {
      paragraphs: body.querySelectorAll('p').length,
      breaks: body.querySelectorAll('br').length,
      firstText: first.textContent,
      fontSize: style.fontSize,
      lineHeight: parseFloat(style.lineHeight),
      wordSpacing: style.wordSpacing,
      textAlign: style.textAlign,
      direction: getComputedStyle(body).direction
    };
  });
  expect(layout.paragraphs).toBe(2);
  expect(layout.breaks).toBe(0);
  expect(layout.firstText).toBe('الفقرة الأولى تبدأ هنا، وتكمل في السطر التالي دون كسر إجباري.');
  expect(layout.fontSize).toBe('21px');
  expect(layout.lineHeight).toBeCloseTo(53.55, 1);
  expect(layout.wordSpacing).toBe('3px');
  expect(layout.textAlign).toBe('justify');
  expect(layout.direction).toBe('rtl');
});


test('inline Synaxarium preamble keeps the shared reading-preamble typography', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const style = await page.evaluate(() => {
    const root = document.createElement('section');
    root.className = 'liturgical-reading synaxarium-in-liturgy';
    root.innerHTML = '<div class="reading-preamble">ديباجة السنكسار</div><div class="synaxarium-body"><p>نص التذكار</p></div>';
    document.body.append(root);
    const preamble = getComputedStyle(root.querySelector('.reading-preamble'));
    const body = getComputedStyle(root.querySelector('.synaxarium-body'));
    return { preambleSize: preamble.fontSize, preambleLineHeight: preamble.lineHeight, bodySize: body.fontSize };
  });
  expect(style.preambleSize).toBe('12px');
  expect(style.preambleLineHeight).toBe('25.2px');
  expect(style.bodySize).not.toBe(style.preambleSize);
});


test('Bohairic research lexicon keeps 100 unique source-traceable entries and study cards after cache refresh — final corpus check', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(async () => {
    const [lexiconResponse, cardsResponse] = await Promise.all([
      fetch('data/BOHAIRIC_LEXICON_SEED.json'),
      fetch('data/LANGUAGE_STUDY_CARDS.json')
    ]);
    const lexicon = await lexiconResponse.json();
    const cards = await cardsResponse.json();
    const bohairic = cards.languages.find(language => language.id === 'bohairic');
    return {
      lexiconStatus: lexiconResponse.status,
      cardsStatus: cardsResponse.status,
      count: lexicon.entries.length,
      idsUnique: new Set(lexicon.entries.map(entry => entry.id)).size === lexicon.entries.length,
      allHaveBohairicForm: lexicon.entries.every(entry => entry.forms.some(form => form.dialect === 'B')),
      verifiedNewEntriesHaveFormIds: ['C8288', 'C8092', 'C10028', 'C8011', 'C2665', 'C13008', 'C11182', 'C3438', 'C10421', 'C9978', 'C4148', 'C1078', 'C5485', 'C7200', 'C1962', 'C9932', 'C8008', 'C410', 'C1397', 'C4103'].every(id => lexicon.entries.find(entry => entry.id === id)?.forms.some(form => form.dialect === 'B' && Boolean(form.form_id))),
      newEntryIds: ['C287', 'C8597', 'C10232', 'C10250', 'C1407', 'C2364', 'C4606', 'C1633', 'C1632', 'C9455', 'C9651', 'C8290', 'C3693', 'C9600', 'C4811', 'C10030', 'C2870', 'C2147', 'C2090', 'C2991', 'C673', 'C3695', 'C3646', 'C10460', 'C10772', 'C9850', 'C10632', 'C9141', 'C4076', 'C1937', 'C5489', 'C5124', 'C5123', 'C3855', 'C5212', 'C2076', 'C9119', 'C10470', 'C10059', 'C11135', 'C10884', 'C8629', 'C2237', 'C1288', 'C1841', 'C2852', 'C3070', 'C5204', 'C7096', 'C5197', 'C8288', 'C8092', 'C10028', 'C8011', 'C2665', 'C13008', 'C11182', 'C3438', 'C10421', 'C9978', 'C4148', 'C1078', 'C5485', 'C7200', 'C1962', 'C9932', 'C8008', 'C410', 'C1397', 'C4103'].filter(id => lexicon.entries.some(entry => entry.id === id)),
      prefixCard: bohairic.cards.find(card => card.id === 'boh-nominal-prefixes')?.source_ids,
      updatedDiacritics: bohairic.cards.find(card => card.id === 'boh-diacritics')?.details,
      bohairicCardCount: bohairic.cards.length,
      hasTranslationHistoryCard: Boolean(bohairic.cards.find(card => card.id === 'boh-bible-translation-base')),
      alphabetLetterCount: bohairic.cards.find(card => card.id === 'boh-alphabet-basics')?.examples?.length || 0,
      hasAlphabetCard: Boolean(bohairic.cards.find(card => card.id === 'boh-alphabet-basics' && card.learning_stage === 'letters-pronunciation' && card.source_ids.includes('tasbeha-alphabet'))),
      hasBaptismVerbNounCard: Boolean(bohairic.cards.find(card => card.id === 'boh-baptize-verb-noun' && card.learning_stage === 'vocabulary' && card.examples.some(example => example.includes('C5485')))),
      hasNewLexiconCards: ['boh-preposition-esken-c3438', 'boh-flesh-sarx-c10421', 'boh-pathos-c9978', 'boh-supplication-c4148'].every(id => bohairic.cards.some(card => card.id === id))
    };
  });
  expect(result.lexiconStatus).toBe(200);
  expect(result.cardsStatus).toBe(200);
  expect(result.count).toBe(100);
  expect(result.idsUnique).toBe(true);
  expect(result.allHaveBohairicForm).toBe(true);
  expect(result.newEntryIds).toHaveLength(70);
  expect(result.bohairicCardCount).toBe(30);
  expect(result.hasTranslationHistoryCard).toBe(true);
  expect(result.hasAlphabetCard).toBe(true);
  expect(result.hasBaptismVerbNounCard).toBe(true);
  expect(result.alphabetLetterCount).toBe(32);
  expect(result.hasNewLexiconCards).toBe(true);
  expect(result.verifiedNewEntriesHaveFormIds).toBe(true);
  expect(result.prefixCard).toContain('coptic-dictionary-online');
  expect(result.updatedDiacritics).toContain('50,976');
  expect(result.updatedDiacritics).toContain('7,209');
});


test('Bohairic study curriculum displays the alphabet lesson in the first learning stage', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await expect(page.locator('#study')).toBeVisible();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="languages"]').click();
  await page.locator('[data-language-filter="bohairic"]').click();
  const firstCard = page.locator('#languageStudyRows .study-card').first();
  await expect(firstCard).toContainText('الأبجدية القبطية البحيرية');
  await expect(firstCard.locator('.study-stage-label')).toContainText('الحروف والنطق');
  await expect(firstCard.locator('.language-alphabet-table tbody tr')).toHaveCount(32);
  await expect(firstCard.locator('.language-lesson-goal')).toContainText('الحروف الـ32');
  await expect(firstCard.locator('.language-pronunciation-note')).toContainText('البحيرية الكنسية الحديثة');
  await expect(firstCard.locator('.language-alphabet-table')).toContainText('ج قاهرية');
  await expect(firstCard.locator('.language-alphabet-table')).toContainText('ألفا');
  await page.locator('#languageStudyQ').fill('أشكال الفعل الأربعة');
  const verbCard = page.locator('#languageStudyRows .study-card').first();
  await expect(verbCard).toContainText('أشكال الفعل الأربعة');
  await expect(verbCard.locator('.study-stage-label')).toContainText('بنية الكلمة والتصريف');
  await expect(verbCard).toContainText('hwp');
  await expect(verbCard).toContainText('hep');
  await expect(verbCard).toContainText('hop');
  await expect(verbCard).toContainText('hyp');
  await page.locator('#languageStudyQ').fill('أدوات التعريف وأسماء الإشارة');
  const articleCard = page.locator('#languageStudyRows .study-card').first();
  await expect(articleCard).toContainText('أدوات التعريف وأسماء الإشارة');
  await expect(articleCard.locator('.study-stage-label')).toContainText('قواعد اللغة والتركيب');
  await expect(articleCard).toContainText('p- / t- / n-');
  await expect(articleCard).toContainText('pai / tai / nai');
  await page.locator('#languageStudyQ').fill('الفعل والاسم في المعمودية');
  const baptismCard = page.locator('#languageStudyRows .study-card').first();
  await expect(baptismCard).toContainText('C5485');
  await expect(baptismCard).toContainText('C5489');
  await expect(baptismCard.locator('.study-stage-label')).toContainText('المفردات والجذور');
  await page.locator('#languageStudyQ').fill('');
  await page.locator('[data-language-filter="greek"]').click();
  const greekCard = page.locator('#languageStudyRows .study-card').first();
  await expect(greekCard).toContainText('الأبجدية اليونانية الكوينية');
  await expect(greekCard.locator('.language-alphabet-table').first().locator('tbody tr')).toHaveCount(24);
  await expect(greekCard.locator('.language-alphabet-table').nth(1).locator('tbody tr')).toHaveCount(6);
  await expect(greekCard).toContainText('إي مع تدوير الشفتين');
  await expect(greekCard.locator('.language-alphabet-table').first()).toContainText('ألفا');
  await page.locator('[data-language-filter="hebrew"]').click();
  const hebrewCard = page.locator('#languageStudyRows .study-card').first();
  await expect(hebrewCard).toContainText('الأبجدية العبرية والحركات');
  await expect(hebrewCard.locator('.language-alphabet-table').nth(0).locator('tbody tr')).toHaveCount(22);
  await expect(hebrewCard.locator('.language-alphabet-table').nth(1).locator('tbody tr')).toHaveCount(12);
  await expect(hebrewCard.locator('.language-alphabet-table').nth(2).locator('tbody tr')).toHaveCount(5);
  await expect(hebrewCard).toContainText('تقليد القراءة الماسوري التيبيري');
  await expect(hebrewCard.locator('.language-alphabet-table').first()).toContainText('أليف');
});

test('St George Bohairic Psalter source numbering is explicitly audited before LXX migration', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const audit = await page.evaluate(async () => {
    const response = await fetch('data/research/bohairic-stgeorge/PSALM_NUMBERING_AUDIT.json');
    return { status: response.status, data: await response.json() };
  });
  expect(audit.status).toBe(200);
  expect(audit.data.status).toBe('confirmed_source_uses_masoretic_hebrew_psalm_numbering');
  expect(audit.data.standard_chapter_rules).toEqual(expect.arrayContaining([
    expect.objectContaining({ source: 'MT 114–115', target: 'LXX 113' }),
    expect.objectContaining({ source: 'MT 116:10–19', target: 'LXX 115:1–10' }),
    expect.objectContaining({ source: 'MT 147:12–20', target: 'LXX 147:1–9' })
  ]));
  expect(audit.data.placeholder_handling).toContain('Do not fill a gap using a same-numbered LXX verse');
  expect(audit.data.placeholder_crosswalk_review).toHaveLength(10);
  expect(audit.data.placeholder_crosswalk_review.map(item => item.lxx_ref)).toEqual([
    '55:13', '74:10', '115:7', '115:8', '115:9', '115:10', '125:6', '129:7', '133:3', '138:24'
  ]);
  expect(audit.data.placeholder_review_summary.verse_boundaries_verified).toBe(0);
  expect(audit.data.placeholder_review_summary.text_imports_authorized).toBe(0);
  expect(audit.data.placeholder_review_summary.coptic_reader_comparison_blocks_found).toBe(10);
  expect(audit.data.coptic_reader_placeholder_comparison.targets_with_explicit_greek_internal_verse_markers).toBe(8);
  expect(audit.data.placeholder_crosswalk_review.find(item => item.source_ref === '116:19').coptic_reader_comparison.reader_block).toBe('Psalm 115b:7');
  expect(audit.data.placeholder_crosswalk_review.find(item => item.source_ref === '139:24').coptic_reader_comparison.greek_internal_markers).toContain(24);
  expect(audit.data.placeholder_review_summary.candidate_missing_text_count).toBe(2);
  expect(audit.data.placeholder_review_summary.candidate_already_covered_by_adjacent_source_record_count).toBe(8);
  expect(audit.data.placeholder_review_summary.normalized_exact_adjacent_text_matches).toBe(6);
  expect(audit.data.placeholder_review_summary.source_page_placeholders_confirmed).toBe(2);
  expect(audit.data.placeholder_crosswalk_review.find(item => item.source_ref === '56:13').source_coverage_assessment.source_page_placeholder_confirmed).toBe(true);
  expect(audit.data.placeholder_crosswalk_review.find(item => item.source_ref === '130:7').source_coverage_assessment.source_page_placeholder_confirmed).toBe(true);
  expect(audit.data.placeholder_crosswalk_review.filter(item => item.source_coverage_assessment.assessment === 'candidate_missing_text').map(item => item.source_ref)).toEqual(['56:13', '130:7']);
  expect(audit.data.placeholder_crosswalk_review.map(item => item.source_ref)).toEqual([
    '56:13', '75:10', '116:16', '116:17', '116:18', '116:19', '126:6', '130:7', '134:3', '139:24'
  ]);
  expect(audit.data.placeholder_crosswalk_review.every(item => item.decision.includes('Keep source placeholder') || item.decision.includes('Mapped to LXX'))).toBe(true);
});


test('Psalter audit keeps reader reference blocks distinct from internal verse markers', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const response = await page.evaluate(async () => {
    const res = await fetch('data/research/bohairic-stgeorge/PSALM_NUMBERING_AUDIT.json');
    return { status: res.status, data: await res.json() };
  });
  expect(response.status).toBe(200);
  const witness = response.data.comparison_witness_structure;
  expect(witness.reference_blocks_with_coptic_text).toBe(2461);
  expect(witness.internal_greek_numeric_marker_total).toBe(2336);
  expect(witness.rows_with_multiple_internal_coptic_numeric_markers).toBe(321);
  expect(witness.examples_of_reference_marker_divergence).toEqual(expect.arrayContaining([
    expect.objectContaining({ reader_ref: 'Psalm 8:1', internal_greek_numeric_markers: [2] })
  ]));
  expect(witness.interpretation).toContain('Do not replace a reference block with a numeric marker automatically');
});


test('St George psalm source population and crosswalk conflict diagnostics remain explicit', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(async () => {
    const [auditResponse, sourceResponse] = await Promise.all([
      fetch('data/research/bohairic-stgeorge/PSALM_NUMBERING_AUDIT.json'),
      fetch('data/research/bohairic-stgeorge/PSA.json')
    ]);
    return { audit: await auditResponse.json(), source: await sourceResponse.json() };
  });
  const population = result.audit.source_population_reconciliation;
  expect(population.source_populated_verse_records).toBe(2458);
  expect(population.source_placeholder_records).toBe(10);
  expect(population.total_reference_records).toBe(2468);
  expect(population.placeholder_refs).toContain('116:19');
  const diagnostics = result.audit.crosswalk_candidate_diagnostics;
  expect(diagnostics.status_counts.high_similarity_but_reference_conflict).toBe(235);
  expect(diagnostics.conflict_same_psalm_verse_delta_distribution['1']).toBe(199);
  expect(diagnostics.interpretation).toContain('No automatic +1 correction is authorized');
  expect(result.source.missing_verses).toHaveLength(10);
  const readerComparison = result.audit.coptic_reader_placeholder_comparison;
  expect(readerComparison.retrieved_blocks).toHaveLength(2);
  expect(readerComparison.retrieved_blocks.find(item => item.source_ref === '56:13')?.reader_bohairic).toContain('ⲛⲉⲙ ⲛⲁϭⲁⲗⲁⲩϫ');
  expect(readerComparison.retrieved_blocks.find(item => item.source_ref === '130:7')?.reader_greek).toContain('λύτρωσις');
  expect(readerComparison.printed_witness_followup.status).toBe('not_yet_independently_collated');
  expect(readerComparison.printed_witness_followup.decision).toContain('Do not fill St George 56:13 or 130:7');
});

test('Bohairic lexical attestation study card keeps form, dialect, POS and context distinct', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const data = await page.evaluate(async () => (await fetch('data/LANGUAGE_STUDY_CARDS.json')).json());
  const language = data.languages.find(item => item.id === 'bohairic');
  const card = language.cards.find(item => item.id === 'boh-lexical-attestation-context');
  expect(language.cards).toHaveLength(30);
  expect(card).toBeTruthy();
  expect(card.examples).toEqual(expect.arrayContaining([
    expect.stringContaining('C1841'), expect.stringContaining('C1288'), expect.stringContaining('C2237'),
    expect.stringContaining('C8288'), expect.stringContaining('C8092'), expect.stringContaining('C10028'),
    expect.stringContaining('C8011'), expect.stringContaining('C2665'), expect.stringContaining('C4148')
  ]));
  expect(card.source_ids).toContain('coptic-dictionary-online');
  expect(card.source_urls).toEqual(expect.arrayContaining([
    'https://coptic-dictionary.org/entry.py?tla=C8288',
    'https://coptic-dictionary.org/entry.py?tla=C8092',
    'https://coptic-dictionary.org/entry.py?tla=C10028',
    'https://coptic-dictionary.org/entry.py?tla=C8011',
    'https://coptic-dictionary.org/entry.py?tla=C2665',
    'https://coptic-dictionary.org/entry.py?tla=C4148'
  ]));
  expect(card.review).toBe('reviewed_against_individual_CDO_entries_including_C4148');
});


test('Bohairic psalm TEI boundary audit does not mistake superscriptions for verses or fill missing readings', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const audit = await page.evaluate(async () => {
    const response = await fetch('data/research/bohairic-stgeorge/PSALM_NUMBERING_AUDIT.json');
    return { status: response.status, data: await response.json() };
  });
  expect(audit.status).toBe(200);
  const tei = audit.data.tei_corpus_boundary_audit;
  expect(tei.corpus_version).toBe('6.0.0');
  expect(tei.files).toEqual(expect.arrayContaining([
    expect.objectContaining({
      st_george_ref: '56:13', lxx_ref: '55:13', paragraph_numbers: [0,1,2,3,4,5,6,7,8,9,10,11,12],
      decision: 'Keep source placeholder; no import.'
    }),
    expect.objectContaining({
      st_george_ref: '130:7', lxx_ref: '129:7', paragraph_numbers: [0,1,2,3,4,5],
      decision: 'Keep source placeholder; no import.'
    })
  ]));
  expect(tei.files[0].interpretation).toContain('p n=0 is the psalm superscription');
  expect(tei.files[0].interpretation).toContain('No p n=13 exists');
  expect(tei.files[1].interpretation).toContain('No p n=6..8 exists');
  const coverage = tei.merged_verse_coverage_probe;
  expect(coverage.observations).toHaveLength(5);
  expect(coverage.observations.every(item => item.target_paragraphs_present.length === 0)).toBe(true);
  expect(coverage.decision).toContain('Do not split, duplicate, or import');
});


test('foundational original-language lessons include guided exercises and prerequisite sequencing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav [data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="languages"]').click();
  await expect(page.locator('.language-study-track')).toHaveCount(3);
  await expect(page.locator('.language-exercises')).toHaveCount(49);
  await expect(page.locator('.language-exercise')).toHaveCount(105);
  const first = page.locator('.language-exercise').first();
  await first.locator('summary').click();
  await expect(first.locator('.language-exercise-answer')).toBeVisible();
  await expect(first).toContainText('التفسير');
  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(noHorizontalOverflow).toBe(true);
  await page.locator('[data-language-filter="bohairic"]').click();
  await page.locator('#languageStudyQ').fill('الاختصارات المقدسة');
  await expect(page.locator('#languageStudyRows')).toContainText('الاختصارات المقدسة في المخطوطات القبطية');
  await expect(page.locator('#languageStudyRows')).toContainText('ⲫ̅ⲧ̅');
  const curriculum = await page.evaluate(async () => (await fetch('data/LANGUAGE_STUDY_CARDS.json')).json());
  const boh = curriculum.languages.find(item => item.id === 'bohairic');
  expect(boh.cards.find(item => item.id === 'boh-pronouns').prerequisite_ids).toContain('boh-alphabet-basics');
  expect(boh.cards.find(item => item.id === 'boh-verb-four-forms').exercises).toHaveLength(3);
  const greek = curriculum.languages.find(item => item.id === 'greek');
  expect(greek.cards.find(item => item.id === 'grc-alphabet').exercises).toHaveLength(3);
  const hebrew = curriculum.languages.find(item => item.id === 'hebrew');
  expect(hebrew.cards.find(item => item.id === 'heb-alphabet-vowels').exercises).toHaveLength(3);
  const bohAlphabet = boh.cards.find(item => item.id === 'boh-alphabet-basics').alphabet;
  const greekAlphabet = greek.cards.find(item => item.id === 'grc-alphabet');
  const hebrewAlphabet = hebrew.cards.find(item => item.id === 'heb-alphabet-vowels');
  expect(bohAlphabet).toHaveLength(32);
  expect(greekAlphabet.alphabet).toHaveLength(24);
  expect(greekAlphabet.combinations).toHaveLength(6);
  expect(hebrewAlphabet.alphabet).toHaveLength(22);
  expect(hebrewAlphabet.vowels).toHaveLength(12);
  expect(hebrewAlphabet.final_forms).toHaveLength(5);
  for (const alphabet of [bohAlphabet, greekAlphabet.alphabet, hebrewAlphabet.alphabet]) {
    expect(alphabet.every(letter => letter.arabic && letter.ipa)).toBe(true);
  }
  expect(boh.cards.find(item => item.id === 'boh-articles-demonstratives').exercises).toHaveLength(2);
  expect(greek.cards.find(item => item.id === 'grc-participles').exercises).toHaveLength(2);
  expect(hebrew.cards.find(item => item.id === 'heb-genesis-analysis').exercises).toHaveLength(2);
  const abbreviationLesson = boh.cards.find(item => item.id === 'boh-sacred-abbreviations-manuscripts');
  expect(abbreviationLesson).toBeTruthy();
  expect(abbreviationLesson.exercises).toHaveLength(3);
  expect(abbreviationLesson.source_urls).toContain('https://iris.uniroma1.it/retrieve/8b75d33a-6b61-45d8-86dd-93d6a568235f/Soldati_nomen-sacrum_2023.pdf');
  const hebrewBinyanim = hebrew.cards.find(item => item.id === 'heb-verbs-binyanim');
  for (const form of ['קַל', 'נִפְעַל', 'פִּעֵל', 'פֻּעַל', 'הִפְעִיל', 'הָפְעַל', 'הִתְפַּעֵל']) {
    expect(hebrewBinyanim.details).toContain(form);
  }
  expect(/[\u0400-\u04FF]/.test(JSON.stringify(hebrew.cards))).toBe(false);
  for (const language of curriculum.languages) {
    const stages = language.learning_path.map(stage => stage.id);
    for (const stage of stages) {
      const lessonOrders = language.cards.filter(card => card.learning_stage === stage).map(card => card.lesson_order);
      expect(lessonOrders.every(Number.isInteger)).toBe(true);
      expect(new Set(lessonOrders).size).toBe(lessonOrders.length);
    }
    for (const card of language.cards) {
      for (const prerequisite of card.prerequisite_ids || []) {
        const prerequisiteCard = language.cards.find(item => item.id === prerequisite);
        expect(prerequisiteCard).toBeTruthy();
        expect(prerequisite).not.toBe(card.id);
        const prerequisiteStage = stages.indexOf(prerequisiteCard.learning_stage);
        const currentStage = stages.indexOf(card.learning_stage);
        expect(prerequisiteStage).toBeGreaterThanOrEqual(0);
        expect(currentStage).toBeGreaterThanOrEqual(0);
        expect(
          prerequisiteStage < currentStage ||
          (prerequisiteStage === currentStage && prerequisiteCard.lesson_order < card.lesson_order)
        ).toBe(true);
      }
    }
  }
});


test('pilot Bible study units appear inside their matching book workspace', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav [data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="books"]').click();

  const expectThreeTabs = async () => {
    const nav = page.locator('.study-integrated-nav');
    await expect(nav.locator('[data-integrated-pane]')).toHaveCount(3);
    for (const label of ['خريطة الدراسة', 'دراسة النص والآيات', 'البحث المتكامل', 'المراحل والتنقل', 'النص والمقارنة واللغة والكلمات', 'الوحدات والمراجع']) await expect(nav).toContainText(label);
  };

  const chooseBook = async (testament, groupName, bookId) => {
    await page.locator('#studyLocationChange').click();
    await page.locator('#studyPickTestament').selectOption(testament);
    await page.locator('#studyPickGroup').selectOption({ label: groupName });
    await page.locator('#studyPickBook').selectOption(bookId);
    await page.locator('#studyLocationApply').click();
    await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', bookId);
    await page.locator('[data-book-main="integrated"]').click();
  await expect(page.locator('[data-book-main-screen="integrated"]')).toBeVisible();
  const studyNavBounds = await page.locator('.study-book-main-nav button').evaluateAll(buttons =>
    buttons.map(button => {
      const rect = button.getBoundingClientRect();
      return { left: rect.left, right: rect.right, width: rect.width };
    })
  );
  expect(studyNavBounds).toHaveLength(2);
  for (const bounds of studyNavBounds) {
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(391);
    expect(bounds.width).toBeGreaterThan(0);
  }
  await expectThreeTabs();
  await page.locator('[data-integrated-pane="map"]').click();
  };

  await chooseBook('العهد الجديد', 'الأناجيل', 'MAT');
  await expect(page.locator('#verseStudyDiscovery')).toContainText('5 إصحاحات');
  await expect(page.locator('#verseStudyDiscovery')).toContainText('22 وحدات تفسيرية');
  await expect(page.locator('#verseStudyDiscovery [data-discovery-chapter="4"]')).toBeVisible();
  await expect(page.locator('#verseStudyDiscovery [data-discovery-chapter="5"]')).toBeVisible();
  await page.locator('[data-integrated-pane="map"]').click();
  await expect(page.locator('[data-study-stage="reflection"]')).toBeVisible();
  await expect(page.locator('[data-study-stage="patristic"]')).toBeHidden();
  await page.locator('[data-study-stage="reflection"]').click();
  await expect(page.locator('.pilot-study-book [data-pilot-stage="application"].active')).toBeVisible();
  await page.locator('[data-integrated-pane="research"]').click();
  await expect(page.locator('[data-integrated-content="research"]')).toBeVisible();
  await expect(page.locator('.pilot-study-book')).toHaveCount(1);
  await expect(page.locator('.pilot-study-book')).toContainText('إنجيل متى');
  await expect(page.locator('.pilot-study-unit').first()).toContainText('الملاحظة النصية');
  await expect(page.locator('.pilot-study-unit').first()).toContainText('المعنى والتفسير');
  await expect(page.locator('.pilot-study-unit').first()).toContainText('للتأمل');
  await expect(page.locator('.pilot-study-note').first()).toContainText('يلزم الآن تدقيق الادعاءات');
  await expect(page.locator('.pilot-study-sources a').first()).toHaveAttribute('href', /.+/);
  const beatitudes = page.locator('.pilot-study-unit').filter({ hasText: 'التطويبات: ملامح حياة الملكوت' });
  await expect(beatitudes).toHaveCount(1);
  await beatitudes.locator('summary').click();
  await expect(beatitudes.locator('[data-pilot-layer]')).toHaveCount(4);
  await expect(beatitudes.locator('[data-pilot-panel]').first()).toBeVisible();
  await beatitudes.locator('[data-pilot-layer]').filter({ hasText: 'المعنى والتفسير' }).click();
  await expect(beatitudes.locator('[data-pilot-panel]').nth(1)).toBeVisible();
  await expect(beatitudes.locator('[data-pilot-ref]')).toHaveAttribute('data-pilot-ref', 'مت 5:1');
  await expect(page.locator('.pilot-study-unit').filter({ hasText: 'الغضب والمصالحة: عمق الوصية' })).toHaveCount(1);
  const newMatthewFiveUnits = [
    ['نقاوة القلب وضبط ما يقود إلى الخطية', 'متى 5:27'],
    ['الطلاق ومسؤولية العهد الزوجي', 'متى 5:31'],
    ['الصدق في الكلام والوفاء بالوعد', 'متى 5:33'],
    ['رفض الانتقام ومبادرة الخير', 'متى 5:38'],
    ['محبة الأعداء والكمال في المحبة', 'متى 5:43']
  ];
  for (const [title, reference] of newMatthewFiveUnits) {
    const unit = page.locator('.pilot-study-unit').filter({ hasText: title });
    await expect(unit).toHaveCount(1);
    await expect(unit).toContainText(reference);
    await expect(unit).toContainText('المعنى والتفسير');
    await expect(unit.locator('.pilot-study-sources a').first()).toHaveAttribute('href', /.+/);
  }


  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(noHorizontalOverflow).toBe(true);

  await chooseBook('العهد القديم', 'الأسفار الشعرية والحكمية', 'PSA');
  await expect(page.locator('#verseStudyDiscovery')).toContainText('14 أقسام بحثية');
  await expect(page.locator('#verseStudyDiscovery [data-discovery-research]')).toBeVisible();
  await page.locator('#verseStudyDiscovery [data-discovery-research]').click();
  await expect(page.locator('[data-integrated-content="research"]')).toBeVisible();
  await expectThreeTabs();
  await page.locator('[data-integrated-pane="study"]').click();
  const textAvailability = page.locator('#canonicalVerseAvailability .study-text-availability');
  const textReport = page.locator('#canonicalVerseResearch .pilot-research-report');
  await expect(textAvailability).toHaveCount(1);
  await expect(textAvailability).toContainText('نص الإصحاح كاملًا');
  await expect(textAvailability.locator('[data-study-text-verse]')).toHaveCount(6);
  await expect(textAvailability.locator('[data-study-text-verse="2"]')).toContainText('العربية');
  await expect(textAvailability).toContainText('لم تُضف بعد دراسة آيات موثقة لهذا السفر');
  await page.locator('[data-integrated-pane="research"]').click();
  await expect(page.locator('.pilot-study-book')).toHaveCount(1);
  await expect(page.locator('.pilot-study-book')).toContainText('مزمور');
  const research = page.locator('#canonicalPilotStudy .pilot-research-report');
  await expect(textReport).toHaveCount(1);
  await expect(research).toHaveCount(1);
  await expect(research).toContainText('دراسة بحثية متكاملة في مزمور الراعي');
  await expect(textReport.locator('.pilot-research-section')).toHaveCount(5);
  await expect(research.locator('.pilot-research-section')).toHaveCount(9);
  await expect(textReport).toContainText('المقارنة النصية واللفظية بين الشواهد');
  await expect(textReport).toContainText('التحليل اللغوي والصرفي');
  await expect(textReport).toContainText('جداول المعاني المعجمية والسياقية');
  await expect(research).toContainText('التفسير التفصيلي آية بآية');
  await expect(research).toContainText('التفسير الآبائي والقراءة الكنسية');
  await expect(research).toContainText('التأمل والتطبيق والصلاة');
  await page.locator('[data-integrated-pane="map"]').click();
  await expect(page.locator('[data-study-stage="comparison"]')).toBeVisible();
  await page.locator('[data-study-stage="comparison"]').click();
  await expect(page.locator('[data-integrated-content="study"]')).toBeVisible();
  const comparison = textReport.locator('[data-research-section="comparison"]');
  await expect(comparison).toHaveAttribute('open', '');
  await expect(comparison.locator('.pilot-research-table tbody tr')).toHaveCount(6);
  await page.locator('[data-integrated-pane="research"]').click();
  await page.locator('#studyResearchFilter').fill('التفسير الآبائي');
  await expect(research.locator('[data-research-section="patristic"]')).toBeVisible();
  await expect(research.locator('[data-research-section="theology"]')).toBeHidden();
  await page.locator('#studyResearchClear').click();
  await page.locator('[data-research-stage="theology"]').click();
  await expect(research.locator('[data-research-section="theology"]')).toBeVisible();
  await page.locator('[data-integrated-pane="research"]').click();
  await page.locator('#studyNotebookText').fill('ملاحظة اختبار مركز الدراسة المتكاملة');
  await page.locator('#studyNotebookSave').click();
  await expect(page.locator('#studyNotebookStatus')).toContainText('تم حفظ الملاحظة');
  const researchNoHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(researchNoHorizontalOverflow).toBe(true);
});


test('verse study shows evidence-backed stages and hides unavailable layers', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="books"]').click();
  await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', 'GEN');
  await page.locator('[data-study-jump="integrated"]').click();
  await expect(page.locator('[data-book-main-screen="integrated"]')).toBeVisible();
  await page.locator('[data-integrated-pane="map"]').click();
  await expect(page.locator('[data-integrated-content="map"]')).toContainText('ملخص الإصحاح وتقسيمه');
  await expect(page.locator('#studyChapterOverview')).toContainText('يعرض الإصحاح الله خالقًا');
  await expect(page.locator('#studyChapterOverview')).toContainText('النور واليوم الأول');
  await expect(page.locator('#studyChapterOverview')).toContainText('1:24-31');
  await expect(page.locator('[data-integrated-pane="study"]')).toContainText('دراسة النص والآيات');
  await page.locator('[data-integrated-pane="study"]').click();
  await expect(page.locator('[data-verse-tab="comparison"]')).toBeVisible();
  await expect(page.locator('[data-verse-tab="language"]')).toBeVisible();
  await expect(page.locator('[data-verse-tab="context"]')).toBeVisible();
  await expect(page.locator('[data-verse-tab="exegesis"]')).toBeVisible();
  await expect(page.locator('[data-verse-tab="theology"]')).toBeVisible();
  await expect(page.locator('[data-verse-tab="application"]')).toBeVisible();
  await expect(page.locator('[data-verse-tab="sources"]')).toBeVisible();
  await expect(page.locator('[data-verse-tab="patristic"]')).toHaveCount(0);
  await expect(page.locator('[data-verse-tab="lexicon"]')).toHaveCount(0);
  await expect(page.locator('.study-stage-text-label')).toContainText('النص الكتابي والترجمات');
  await page.locator('[data-verse-tab="comparison"]').click();
  await expect(page.locator('.study-verse-tab-content')).toContainText('ملاحظات الترجمات');
  await page.locator('[data-verse-tab="sources"]').click();
  await expect(page.locator('.study-verse-tab-content')).toContainText('حالة المراجعة');
  await expect(page.locator('.study-verse-tab-content')).toContainText('draft');
});


test('Rehla canonical study-record schema preserves legacy Genesis verse evidence', async () => {
  const { normalizeLegacyVerseStudy, validateStudyRecord } = await import('../bible/study/record-schema.js');
  const legacy = {
    id: 'GEN-1-1', bookCode: 'GEN', chapter: 1, verse: 1,
    summary: 'ملخص محفوظ', meaning: 'معنى محفوظ',
    keyWords: [{ hebrew: 'בְּרֵאשִׁית', meaning: 'في البدء', source: 'قاموس محلي يحتاج مراجعة' }],
    crossReferences: ['يوحنا 1:1-3'],
    sourceRecords: [{ sourceId: 'sample-source', scope: 'تكوين 1:1', url: 'https://example.org/source' }],
    review: { status: 'draft', notes: 'لا تعتمد بعد' }
  };
  const normalized = normalizeLegacyVerseStudy(legacy, { bookCode: 'GEN', chapter: 1 });
  const result = validateStudyRecord(normalized);
  expect(result.valid).toBe(true);
  expect(normalized.id).toBe('GEN-1-1');
  expect(normalized.stages.language.terms[0].hebrew).toBe('בְּרֵאשִׁית');
  expect(normalized.stages.exegesis.meaning).toBe('معنى محفوظ');
  expect(normalized.stages.sources.records[0].sourceId).toBe('sample-source');
  expect(normalized.stages.sources.review.status).toBe('draft');
  expect(normalized.legacy.keyWords[0].source).toContain('يحتاج مراجعة');
});

test('Rehla canonical study-record schema warns about missing source locators', async () => {
  const { normalizeLegacyVerseStudy, validateStudyRecord } = await import('../bible/study/record-schema.js');
  const normalized = normalizeLegacyVerseStudy({
    id: 'GEN-1-2', bookCode: 'GEN', chapter: 1, verse: 2,
    sourceRecords: [{ sourceId: 'unlocated-source' }]
  });
  const result = validateStudyRecord(normalized);
  expect(result.valid).toBe(true);
  expect(result.warnings.some(warning => warning.includes('no precise locator'))).toBe(true);
});


test('Psalm 23 study maps the Greek Septuagint to Psalm 22 and keeps the six-verse comparison aligned', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await expect.poll(() => page.evaluate(() => typeof window.rehlaGetStudyChapterTexts)).toBe('function');

  const chapter = await page.evaluate(() => window.rehlaGetStudyChapterTexts('PSA', 23));
  expect(chapter.map(row => row.verse)).toEqual(['1', '2', '3', '4', '5', '6']);
  for (const row of chapter) {
    expect(row.arabic).toBeTruthy();
    expect(row.hebrew).toBeTruthy();
    expect(row.greek).toBeTruthy();
  }
  expect(chapter.some(row => ['7', '8', '9', '10'].includes(row.verse))).toBe(false);

  const verseOne = await page.evaluate(() => window.rehlaGetStudyVerseTexts('PSA', 23, 1));
  expect(verseOne.greek).toBe(chapter[0].greek);
  const experienceSource = await page.evaluate(async () => await (await fetch('./study/psalm23-experience.js?v=1')).text());
  expect(experienceSource).toContain('.p23-heb{font-family:"SBL Hebrew"');
  expect(experienceSource).toContain('.p23-grc{font-family:"SBL Greek"');
  expect(experienceSource).toContain('.p23-cop{font-family:"CS Ava Veni"');
});


test('Rehla brand marks are custom SVGs and reader shortcuts stay out of the home body', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  const seal = page.locator('.today-hero-seal svg');
  await expect(seal).toBeVisible();
  await expect(seal.locator('text')).toHaveText('رِحلة');
  const bookCard = page.locator('[data-home-action="read"] .home-action-symbol svg');
  await expect(bookCard).toBeAttached();
  await expect(page.locator('.home-quick-actions')).toBeHidden();
  await expect(page.locator('[data-home-action="read"] .home-action-symbol')).not.toContainText('ك');
  await page.locator('.nav button[data-view="read"]').click();
  await expect(page.locator('#readerViewButton')).toBeVisible();
  await expect(page.locator('.reader-mode-switch')).toHaveCount(0);
  await expect(page.locator('#readerStudyModeButton')).toHaveCount(0);
  await expect(page.locator('.nav button[data-view="study"]')).toBeVisible();
});


test('Rehla journey, journal and search keep their symbols in their own spaces without duplicate home shortcuts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());

  await expect(page.locator('[data-home-action="journeys"], [data-home-action="me"]')).toHaveCount(0);
  await expect(page.locator('[data-home-action="search"] .home-action-symbol svg')).toBeAttached();
  await expect(page.locator('.home-quick-actions')).toBeHidden();

  await page.locator('.nav button[data-view="journeys"]').click();
  await expect(page.locator('#journeys .space-heading-mark[data-space-symbol="journeys"] svg')).toBeVisible();

  await page.locator('.nav button[data-view="search"]').click();
  await expect(page.locator('#search .space-heading-mark[data-space-symbol="search"] svg')).toBeVisible();

  await page.locator('.nav button[data-view="me"]').click();
  await expect(page.locator('#me .space-heading-mark[data-space-symbol="journal"] svg')).toBeVisible();

  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(noHorizontalOverflow).toBe(true);
});


test('Rehla Agpeya offers local progress, suggested hour, continuous reading and quiet mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="agpeya"]').click();
  await expect(page.locator('#agpeyaHours .agpeya-hour-card')).toHaveCount(8);
  await expect(page.locator('#agpeyaHours .agpeya-hour-card.is-current-hour .agpeya-current-badge')).toHaveText('الساعة المناسبة الآن');
  await page.locator('#agpeyaHours [data-agpeya-hour="prime"]').click();
  await expect(page.locator('#agpeyaPageFlip .reader-book-page').first()).toBeVisible();
  await expect(page.locator('.agpeya-language-switch button').first()).toHaveText('عربي');
  await expect(page.locator('.agpeya-language-switch button').nth(1)).toBeDisabled();
  await page.locator('[data-agpeya-mode="continuous"]').click();
  await expect(page.locator('[data-agpeya-mode="continuous"]')).toHaveClass(/is-active/);
  await expect(page.locator('#agpeyaPageFlip .reader-book-page').nth(1)).toBeVisible();
  await page.locator('#agpeyaQuietBtn').click();
  await expect(page.locator('.agpeya-reader-shell')).toHaveClass(/agpeya-quiet/);
  await page.locator('#agpeyaQuietExit').click();
  await expect(page.locator('.agpeya-reader-shell')).not.toHaveClass(/agpeya-quiet/);
  await page.locator('#agpeyaCloseBtn').click();
  await expect(page.locator('#agpeyaHours')).toBeVisible();
  await expect(page.locator('#agpeyaResumeLast')).toBeVisible();
});

test('Rehla Synaxarium searches local saints, navigates Coptic dates and saves favorites', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="synaxarium"]').click();
  await expect(page.locator('#synaxDateInput')).not.toHaveValue('');
  await page.locator('#synaxSearchInput').fill('النيروز');
  await expect(page.locator('.synax-search-result').first()).toContainText('النيروز');
  await page.locator('.synax-search-result').first().click();
  await expect(page.locator('.synax-saint-card').first()).toContainText('النيروز');
  await page.locator('.synax-favorite-button').first().click();
  await expect(page.locator('#synaxFavoritesList .synax-favorite-row')).toHaveCount(1);
  await page.locator('[data-synax-date-mode="coptic"]').click();
  await expect(page.locator('#synaxCopticMonth')).toBeVisible();
  await page.locator('#synaxCopticMonth').selectOption({ label: 'توت' });
  await page.locator('#synaxCopticDay').fill('1');
  await page.locator('#synaxCopticGo').click();
  await expect(page.locator('.synax-day-banner')).toContainText('توت');
  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(noHorizontalOverflow).toBe(true);
});


test('Rehla Coptic readings can be searched by Coptic and Gregorian dates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await expect(page.locator('#copticReadingsDateInput')).toBeVisible();
  await expect(page.locator('#copticReadingsDateInput')).not.toHaveValue('');
  await expect(page.locator('#copticReadingsCopticMonth')).toBeHidden();
  await expect(page.locator('#copticReadingsToday')).toBeVisible();
  await page.locator('[data-reading-date-mode="coptic"]').click();
  await expect(page.locator('#copticReadingsCopticMonth')).toBeVisible();
  await expect(page.locator('#copticReadingsCopticDay')).toBeVisible();
  await expect(page.locator('#copticReadingsDateInput')).toBeHidden();
  await page.locator('#copticReadingsCopticMonth').selectOption({ label: 'توت' });
  await page.locator('#copticReadingsCopticDay').fill('1');
  await page.locator('#copticReadingsCopticGo').click();
  await expect(page.locator('#copticReadingsDateInput')).not.toHaveValue('');
  await expect(page.locator('#copticReadingsDateStatus')).toContainText('التاريخ القبطي:');
  const selectedDate = await page.locator('#copticReadingsDateInput').inputValue();
  await page.locator('.nav button[data-view="home"]').click();
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await expect(page.locator('#copticReadingsDateInput')).toHaveValue(selectedDate);
  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(noHorizontalOverflow).toBe(true);
});


test('Rehla Coptic monthly calendar navigates months and years and restores the selected date', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await page.locator('#copticCalendarToggle').click();
  await expect(page.locator('#copticMonthlyCalendarPanel')).toBeVisible();
  await expect(page.locator('#copticCalendarGrid .coptic-calendar-day')).toHaveCount(30);
  const monthBefore = await page.locator('#copticCalendarMonthTitle').textContent();
  await page.locator('#copticCalendarNextMonth').click();
  await expect(page.locator('#copticCalendarMonthTitle')).not.toHaveText(monthBefore);
  for (let i = 0; i < 13; i++) {
    if ((await page.locator('#copticCalendarMonthTitle').textContent()).includes('النسيء')) break;
    await page.locator('#copticCalendarNextMonth').click();
  }
  await expect(page.locator('#copticCalendarMonthTitle')).toContainText('النسيء');
  await expect(page.locator('#copticCalendarGrid .coptic-calendar-day')).toHaveCount(6);
  await page.locator('#copticCalendarNextYear').click();
  await expect(page.locator('#copticCalendarGrid .coptic-calendar-day')).toHaveCount(5);
  await page.locator('#copticCalendarToday').click();
  await expect(page.locator('#copticReadingsDateInput')).not.toHaveValue('');
  const selected = await page.locator('#copticReadingsDateInput').inputValue();
  await page.reload();
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await expect(page.locator('#copticReadingsDateInput')).toHaveValue(selected);
  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(noHorizontalOverflow).toBe(true);
});


test('cached daily reading references render real local Bible verses when the readings API is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('rehla.readerSelection.v13', JSON.stringify({
      translation: 'AR-SVD-1865', covenant: 'OT', section: 'الشريعة', book: 'GEN',
      chapter: 1, verse: 'all', mode: 'verses', font: 'naskh'
    }));
  });
  await page.route('**/api/readings/**', route => route.fulfill({status:503,contentType:'application/json',body:'{"error":"test_unavailable"}'}));
  await page.goto(new URL('bible/', baseURL).toString());
  const dateKey = await page.locator('#copticReadingsDateInput').inputValue();
  await page.evaluate(date => {
    localStorage.setItem('rehla.copticReadings.' + date, JSON.stringify({
      reference: { LPsalm: 'Psalms 102:13', LGospel: 'Luke 1:1-25' }
    }));
  }, dateKey);
  await page.locator('.nav button[data-view="copticReadings"]').click();
  const verses = page.locator('#copticReadingTextSections .reading-verse-inline');
  await expect(verses.first()).toBeVisible({timeout:60000});
  await expect.poll(async () => (await verses.allTextContents()).join(' ').trim().length).toBeGreaterThan(30);
  await expect(page.locator('#copticReadingTextSections')).not.toContainText('تعذر تحميل Corpus المحلي');
});

test('selected Coptic reading date shows a retry action when the reading API fails', async ({ page }) => {
  await page.route('**/api/readings/**', route => route.fulfill({status:503,contentType:'application/json',body:'{"error":"test_unavailable"}'}));
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await page.evaluate(() => {
    localStorage.removeItem('rehla.copticReadings.2026-12-12');
    localStorage.removeItem('rehla.copticReadings.calendar.2026-12-12');
    return window.renderCopticReadingsForDate(new Date('2026-12-12T12:00:00'));
  });
  await expect(page.locator('#copticReadingsStatus')).toContainText('تعذر تحميل قراءات هذا التاريخ');
  await expect(page.locator('#retryCopticReadingsDate')).toBeVisible();
  await expect(page.locator('#retryCopticReadingsDateText')).toBeVisible();
});

test('Synaxarium date gateway switches between Gregorian and Coptic selection without hiding name search', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="synaxarium"]').click();
  await expect(page.locator('#synaxDateGateway')).toBeVisible();
  await expect(page.locator('#standaloneSynaxDate')).not.toBeEmpty();
  await expect(page.locator('#synaxDateInput')).toBeVisible();
  const initialGregorianDate = await page.locator('#synaxDateInput').inputValue();
  await page.locator('#synaxPrevDay').click();
  await expect(page.locator('#synaxDateInput')).not.toHaveValue(initialGregorianDate);
  await page.locator('#synaxNextDay').click();
  await expect(page.locator('#synaxDateInput')).toHaveValue(initialGregorianDate);
  await page.locator('[data-synax-date-mode="coptic"]').click();
  await expect(page.locator('[data-synax-date-panel="coptic"]')).toBeVisible();
  await expect(page.locator('#synaxCopticMonth')).toBeVisible();
  await expect(page.locator('[data-synax-date-panel="gregorian"]')).toBeHidden();
  await page.locator('[data-synax-date-mode="gregorian"]').click();
  await expect(page.locator('#synaxDateInput')).toBeVisible();
  await expect(page.locator('#synaxSearchInput')).toBeVisible();
  await expect(page.locator('#synaxSearchInput')).toHaveAttribute('placeholder', /مارمينا/);
  await expect(page.locator('#synaxToday')).toBeVisible();
  await page.locator('[data-synax-date-mode="coptic"]').click();
  await page.locator('#synaxCopticMonth').selectOption('4');
  await page.locator('#synaxCopticDay').fill('10');
  await page.locator('#synaxCopticGo').click();
  await expect(page.locator('#synaxDateInput')).not.toHaveValue('');
  await page.locator('#synaxCopticCalendarToggle').click();
  await expect(page.locator('#synaxCopticCalendarPanel')).toBeVisible();
  await expect(page.locator('#synaxCopticCalendarGrid [data-synax-coptic-date]')).toHaveCount(30);
  await page.locator('#synaxCopticCalendarNextMonth').click();
  await expect(page.locator('#synaxCopticCalendarTitle')).toContainText('طوبة');
  await page.locator('#synaxCopticCalendarGrid [data-synax-coptic-date]').first().click();
  await expect(page.locator('#synaxDateInput')).not.toHaveValue('');
});


test('old saved liturgical dates never override today on a fresh page load', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('rh_coptic_reading_last_date.v1', '2020-01-01');
    localStorage.setItem('rh_synax_last_day.v1', '2020-01-01');
    localStorage.setItem('rehla.copticCalendar.state.v1', JSON.stringify({year:1736,month:4,selectedDate:'2020-01-01'}));
  });
  await page.goto(new URL('bible/', baseURL).toString());
  const today = await page.evaluate(() => {
    const d = new Date();
    if (d.getHours() >= 17) d.setDate(d.getDate() + 1);
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  });
  await expect(page.locator('#copticReadingsDateInput')).toHaveValue(today);
  await page.locator('.nav button[data-view="synaxarium"]').click();
  await expect(page.locator('#synaxDateInput')).toHaveValue(today);
  await expect(page.locator('#synaxSearchInput')).toHaveValue('');
});

test('readings page presents clear accessible sections and a structured reading hierarchy', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await expect(page.locator('#copticReadingRowsTitle')).toBeVisible();
  await expect(page.locator('#copticReadingRowsTitle')).not.toBeEmpty();
  await expect(page.locator('#copticReadingTextTitle')).toBeVisible();
  await expect(page.locator('#copticReadingTextTitle')).not.toBeEmpty();
  await expect(page.locator('#copticReadingRows')).toHaveAttribute('role', 'region');
  await expect(page.locator('#copticReadingRows')).toHaveAttribute('aria-labelledby', 'copticReadingRowsTitle');
  await expect(page.locator('#copticReadingTextSections')).toHaveAttribute('aria-labelledby', 'copticReadingTextTitle');
  await expect(page.locator('.reading-content-index')).toHaveText(['01', '02']);
  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  }
});

test('v168 shares Bible verse-number styling and saves reading reflection to notes', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const markup = await page.locator('script').evaluateAll(nodes => nodes.map(node => node.textContent || '').join('\\n'));
  expect(markup).toContain("<bdi class='reader-verse-number' dir='rtl'>");
  expect(markup).toContain("block.verses.map(v=>\"<span class='reading-verse-inline'><bdi class='reader-verse-number' dir='\"+((edition===\"COP-BOHAIRIC-UNIFIED\")?\"ltr\":\"rtl\")+\"'>\"");
  expect(markup).toContain("saveCopticReadingReflection");
  expect(markup).toContain('saveNote(value,{ref:"قراءات "+dateKey})');
  const css = (await page.locator('style').allTextContents()).join('\\n');
  expect(css).toContain('.reader-page-flow .reader-verse-number,#copticReadings .reader-verse-number{display:inline-block;font-size:.7em!important;color:#8a6b35;vertical-align:top;margin-top:2px;line-height:1}');
  expect(css).toContain('.reader-page-flow .reader-verse-number,#copticReadings .reader-verse-number{display:inline-block;font-size:.7em!important;color:#8a6b35;vertical-align:top;margin-top:2px;line-height:1}');
  expect(css).toContain('#copticReadings .liturgical-reading .reading-verse-flow{margin:0;padding:4px 0;color:#28392f;font-size:var(--reader-size,20px);line-height:var(--reader-line,2.2);word-spacing:var(--reader-word,0px);overflow-wrap:anywhere}');
  expect(css).toContain('.reader-page-flow .reader-verse-number,#copticReadings .reader-verse-number{display:inline-block;font-size:.7em!important;color:#8a6b35;vertical-align:top;margin-top:2px;line-height:1}');
  expect(css).toContain('vertical-align:top;margin-top:2px;line-height:1');
  expect(markup).toContain('const font=copticReadingDisplay.font||"naskh"');
  expect(markup).toContain('shared=copticReadingDisplay[pair[0]]');
  expect(markup).toContain('readerDisplay=Object.assign({},readerOptionsContext.display)');
  const parity = await page.evaluate(() => {
    const host = document.createElement('div');
    host.innerHTML = '<div class="reader-page-flow" style="font-size:20px;line-height:2.2"><bdi class="reader-verse-number">1</bdi></div><div id="copticReadings"><div class="liturgical-reading"><div style="font-size:20px;line-height:2.2"><bdi class="reader-verse-number">1</bdi></div></div></div>';
    document.body.append(host);
    const nodes = host.querySelectorAll('.reader-verse-number');
    const read = node => { const s = getComputedStyle(node); return {fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,verticalAlign:s.verticalAlign,marginInlineEnd:s.marginInlineEnd,marginInlineStart:s.marginInlineStart,display:s.display}; };
    const result = [read(nodes[0]),read(nodes[1])];
    host.remove();
    return result;
  });
  expect(parity[1]).toEqual(parity[0]);
  await page.locator('.nav button[data-view="copticReadings"]').click();
  await expect(page.locator('#copticReadingTextSections')).toHaveAttribute('aria-labelledby', 'copticReadingTextTitle');
  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const dims = await page.evaluate(() => ({scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth}));
    expect(dims.scroll).toBeLessThanOrEqual(dims.client + 1);
  }
});

test('Rehla collected study notebook exposes only curated articles and links them to local Bible references', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await expect(page.locator('[data-library-tab="collected"]')).toBeVisible();
  await page.locator('[data-library-tab="collected"]').click();
  await expect(page.locator('#studyPanel')).toContainText('دفتر الدراسات والتأملات');
  await expect(page.locator('#studyPanel')).toContainText('28 مادة محررة من أصل 64');
  await expect(page.locator('#studyPanel')).not.toContainText('نذر يفتاح: هل تعني الواو «أو»؟');
  await page.locator('#collectedStudyQ').fill('ملكي صادق');
  await expect(page.locator('#collectedStudyQ')).toBeFocused();
  await expect(page.locator('[data-note-open="melchizedek"]')).toBeVisible();
  await page.locator('[data-note-open="melchizedek"]').click();
  await expect(page.locator('#studyPanel')).toContainText('ملك البر وكاهن الله العلي');
  await expect(page.locator('#studyPanel')).toContainText('عب 7:1-17');
  await expect(page.locator('[data-note-ref="تك 14:17-20"]')).toBeVisible();
  await page.locator('#collectedStudyBack').click();
  await expect(page.locator('#collectedStudyRows')).toBeVisible();
  await page.locator('#collectedStudyQ').fill('الاختصارات القبطية');
  await expect(page.locator('[data-note-open="coptic-sacred-abbreviations-source-review"]')).toBeVisible();
  await page.locator('[data-note-open="coptic-sacred-abbreviations-source-review"]').click();
  await expect(page.locator('#studyPanel')).toContainText('ⲫ̅ⲧ̅');
  await expect(page.locator('#studyPanel')).toContainText('Agostino Soldati');
  await expect(page.locator('#studyPanel')).toContainText('ϭⲟⲓⲥ ليست فكًا تاريخيًا يقينيًا؛ بل تخمين حديث');
  await expect(page.locator('#studyPanel')).toContainText('مراجعة صفوف جدول الملف بندًا بندًا');
  await expect(page.locator('#studyPanel')).toContainText('34 صفًا مستقلًا');
  await expect(page.locator('#studyPanel')).toContainText('χαῖρε');
  await expect(page.locator('#studyPanel')).toContainText('الصفوف 9–13');
  await expect(page.locator('#studyPanel')).toContainText('Girgis');
  await expect(page.locator('#studyPanel')).toContainText('لن يعرضه كحقيقة معتمدة');
});

test('Rehla Egypt church-history study is linked from the timeline and exposes research sources', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="timeline"]').click();
  await expect(page.locator('#studyPanel')).toContainText('تاريخ الكنيسة في مصر');
  await page.locator('[data-timeline-study="egypt-coptic-transition"]').click();
  await expect(page.locator('#studyPanel')).toContainText('مصر بعد الفتح العربي');
  await expect(page.locator('#studyPanel')).toContainText('639–642م');
  await expect(page.locator('#studyPanel')).toContainText('مادة تاريخية موسعة من ملخص الملف');
  await expect(page.locator('#studyPanel')).toContainText('عام 706م');
  await expect(page.locator('#studyPanel')).toContainText('جامعة ييل');
  await expect(page.locator('#studyPanel a[href*="cambridge.org"]')).toHaveCount(2);
  await expect(page.locator('#studyPanel')).toContainText('لم أدرجه كحقيقة');
  await expect(page.locator('#studyPanel')).not.toContainText('ثلاثون مليون نسمة');
});

test('Rehla Constantinople 1453 study is linked from church history timeline', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="timeline"]').click();
  await expect(page.locator('#studyPanel')).toContainText('تاريخ الكنيسة والإمبراطورية البيزنطية');
  await page.locator('[data-timeline-study="constantinople-fall-1453-source-review"]').click();
  await expect(page.locator('#studyPanel')).toContainText('سقوط القسطنطينية سنة 1453');
  await expect(page.locator('#studyPanel')).toContainText('ليوناردو دي خيوس');
  await expect(page.locator('#studyPanel')).toContainText('زارْكولا');
  await expect(page.locator('#studyPanel')).toContainText('Chronicon Maius');
  await expect(page.locator('#studyPanel')).toContainText('Cambridge University Press');
  await expect(page.locator('#studyPanel a[href*="cambridge.org"]')).toHaveCount(1);
  await expect(page.locator('#studyPanel a[href*="springer.com"]')).toHaveCount(1);
  await expect(page.locator('#studyPanel')).toContainText('النهضة الإيطالية لم تبدأ بسبب سقوط القسطنطينية وحده');
});

test('historical studies connect to church history, timeline and atlas destinations', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="collected"]').click();
  await page.locator('#collectedStudyQ').fill('مصر بعد الفتح العربي');
  await page.locator('[data-note-open="egypt-coptic-transition"]').click();
  await expect(page.locator('[data-note-destination]')).toHaveCount(3);
  await expect(page.locator('[data-note-destination="churchHistory"]')).toContainText('تاريخ الكنيسة');
  await expect(page.locator('[data-note-destination="timeline"]')).toContainText('الخط الزمني الكتابي');
  await expect(page.locator('[data-note-destination="atlas"]')).toContainText('الأطلس الكتابي');

  await page.locator('[data-note-destination="timeline"]').click();
  await expect(page.locator('#studyPanel')).toContainText('الخط الزمني للكتاب المقدس');
  await expect(page.locator('#studyPanel')).toContainText('فتح مصر والتحول الإداري واللغوي');

  await page.locator('[data-library-back]').click();
  await page.locator('[data-library-tab="patriarchs"]').click();
  await expect(page.locator('#studyPanel')).toContainText('محطات تاريخية مرتبطة');
  await expect(page.locator('[data-patriarch-study="egypt-coptic-transition"]')).toBeVisible();
  await expect(page.locator('[data-patriarch-study="constantinople-fall-1453-source-review"]')).toBeVisible();
  await page.locator('[data-patriarch-study="constantinople-fall-1453-source-review"]').click();
  await expect(page.locator('#studyPanel')).toContainText('سقوط القسطنطينية سنة 1453');
  await expect(page.locator('[data-note-destination="churchHistory"]')).toBeVisible();
  await page.locator('[data-note-destination="churchHistory"]').click();
  await expect(page.locator('#studyPanel')).toContainText('بطاركة كرسي الإسكندرية');
  await expect(page.locator('#studyPanel')).toContainText('محطات تاريخية مرتبطة');

  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="collected"]').click();
  await page.locator('#collectedStudyQ').fill('مصر بعد الفتح العربي');
  await page.locator('[data-note-open="egypt-coptic-transition"]').click();
  await page.locator('[data-note-destination="atlas"]').click();
  await expect(page.locator('#studyPanel')).toContainText('الكتاب والجغرافيا');
  await expect(page.locator('#studyPanel')).toContainText('رسوم تخطيطية تعليمية وليست خرائط بمقياس جغرافي');
});

test('study library links the biblical timeline and Coptic patriarch history', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await expect(page.locator('[data-library-tab="timeline"]')).toBeVisible();
  await expect(page.locator('[data-library-tab="patriarchs"]')).toBeVisible();

  await page.locator('[data-library-tab="timeline"]').click();
  await expect(page.locator('#studyPanel')).toContainText('الخط الزمني للكتاب المقدس');
  await expect(page.locator('[data-timeline-ref="تك 1"]')).toBeVisible();
  await expect(page.locator('[data-timeline-ref="أع 2"]')).toBeVisible();

  await page.locator('[data-library-back]').click();
  await page.locator('[data-library-tab="patriarchs"]').click();
  await expect(page.locator('#patriarchCount')).toContainText('118');
  await expect(page.locator('#patriarchRows')).toContainText('البابا مرقس الأول');
  await expect(page.locator('#patriarchRows')).toContainText('البابا تواضروس الثاني');
  await expect(page.locator('#studyPanel')).toContainText('118 ملفًا تفصيليًا');
  await expect(page.locator('#studyPanel')).toContainText('20 موضع مقارنة مصدرية');
  const khail = page.locator('[data-patriarch-sequence="46"]');
  await khail.locator('.study-patriarch-profile summary').click();
  await expect(khail.locator('.study-patriarch-profile summary')).toContainText('افتح بطاقة السيرة');
  await expect(khail).toContainText('التعريف والنشأة');
  await expect(khail).not.toContainText('تطابقات داخل ملف البطاركة');
  await expect(khail).toContainText('الاسم قبل البطريركية');
  await expect(khail).toContainText('دير أبو مقار');
  await expect(khail).toContainText('743 – 742');
  await khail.locator('.study-source-variants summary').click();
  await expect(khail).toContainText('743–767');
  const simon = page.locator('[data-patriarch-sequence="51"]');
  await expect(simon).toContainText('849 – 851');
  await simon.locator('.study-source-variants summary').click();
  await expect(simon).toContainText('830–831');
  const heraclas = page.locator('[data-patriarch-sequence="13"]');
  await heraclas.locator('.study-source-variants summary').click();
  await expect(heraclas).toContainText('231–247');
  await page.locator('#patriarchSearch').fill('دير أبو مقار');
  await expect(page.locator('#patriarchRows')).toContainText('البابا خائيل الأول');
  await page.locator('#patriarchSearch').fill('تواضروس');
  await expect(page.locator('#patriarchRows')).toContainText('البابا تواضروس الثاني');
  await expect(page.locator('#patriarchRows')).not.toContainText('البابا مرقس الأول');
  const dimensions = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth
  }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
});

test('curated studies include new reviewed source materials', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const data = await page.evaluate(async () => {
    const response = await fetch('./data/research/user-misc-studies-curated-20261222.json');
    if (!response.ok) throw new Error(`Study data request failed: ${response.status}`);
    return response.json();
  });
  const ids = new Set(data.records.map(record => record.id));
  for (const id of ['jephthah-vow-textual-debate','luke-anaideia-prayer','spirit-seal-ephesians']) expect(ids.has(id)).toBeTruthy();
  expect(data.records.find(record => record.id === 'jephthah-vow-textual-debate').summary).toContain('لا يحسم حرف الواو');
});


test('full-text Bible search finds a local Arabic verse and opens it in the reader', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="search"]').click();
  await page.locator('#bibleSearchInput').fill('في البدء');
  await page.locator('#bibleSearchButton').click();

  await expect(page.locator('#bibleSearchStatus')).toContainText('عُثر على', { timeout: 60000 });
  const firstResult = page.locator('[data-bible-search-result]').first();
  await expect(firstResult).toContainText('التكوين');
  await expect(page.locator('#bibleSearchResults .result')).not.toHaveCount(0);

  await firstResult.click();
  await expect(page.locator('#read.view')).toHaveClass(/active/);
  await expect(page.locator('#chapterContent')).toContainText('ٱلْبَدْءِ');
});



test('study library keeps navigation available and reports a failed location save', async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (String(key) === 'rehla.study.location.v1') {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="books"]').click();
  await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', 'GEN');
  await page.locator('#studyLocationChange').click();
  await page.locator('#studyPickTestament').selectOption('العهد الجديد');
  await page.locator('#studyPickGroup').selectOption({ label: 'الأناجيل' });
  await page.locator('#studyPickBook').selectOption('MAT');
  await page.locator('#studyLocationApply').click();
  await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', 'MAT');
  await expect(page.locator('#studyStorageStatus')).toContainText('تعذر الحفظ على هذا الجهاز');
  const saved = await page.evaluate(() => localStorage.getItem('rehla.study.location.v1'));
  expect(saved).toBeNull();
});


test('study notebook keeps the draft and reports a storage failure', async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (String(key).startsWith('rehla.study.notebook.v1:')) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="books"]').click();
  await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', 'GEN');
  await page.locator('[data-study-jump="integrated"]').click();
  await page.locator('[data-integrated-pane="research"]').click();
  const draft = 'مسودة يجب أن تبقى عند فشل التخزين';
  await page.locator('#studyNotebookText').fill(draft);
  await page.locator('#studyNotebookSave').click();
  await expect(page.locator('#studyNotebookStatus')).toContainText('تعذر الحفظ على هذا الجهاز');
  await expect(page.locator('#studyNotebookText')).toHaveValue(draft);
  const saved = await page.evaluate(() => Object.keys(localStorage).some(key => key.startsWith('rehla.study.notebook.v1:')));
  expect(saved).toBe(false);
});

test('Arabic Strong dictionary exposes source-checked Greek and Hebrew entries', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  await expect(page.locator('#dictQ')).toBeVisible();
  await page.locator('#dictQ').fill('G0018');
  const greek = page.locator('#dictRows');
  await expect(greek).toContainText('جيد');
  await expect(greek).toContainText('ἀγαθός');
  await expect(greek).toContainText('good');
  await expect(greek).toContainText('BSB-publishing');
  await page.locator('#dictQ').fill('H2617');
  const hebrew = page.locator('#dictRows');
  await expect(hebrew).toContainText('رحمة');
  await expect(hebrew).toContainText('חֶ֫סֶד');
  await expect(hebrew).toContainText('kindness');
  await expect(hebrew).toContainText('STEPBible');
});

test.describe('Rehla PWA offline recovery', () => {
  test.use({ serviceWorkers: 'allow' });

  test('cached Bible reader remains available after the network is disconnected', async ({ page, context }) => {
    test.setTimeout(180000);
    await page.goto(new URL('bible/', baseURL).toString());
    await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) throw new Error('Service workers are unavailable');
      await navigator.serviceWorker.ready;
    });
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 30000 }).toBe(true);

    // Ensure the document itself is under service-worker control before priming the reader corpus.
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 30000 }).toBe(true);
    await page.locator('.nav button[data-view="read"]').click();
    await openReaderChapter(page, {
      translation: 'AR-SVD-1865',
      covenant: 'OT',
      section: 'الشريعة',
      book: 'GEN',
      chapter: 1
    });
    await expect(page.locator('#chapterContent')).toContainText('ٱلْبَدْءِ');

    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('.version')).toContainText('v216', { timeout: 30000 });
    await page.locator('.nav button[data-view="read"]').click();
    await expect(page.locator('#chapterContent .reader-verse-text').first()).toBeVisible({ timeout: 60000 });
    await expect(page.locator('#chapterContent')).toContainText('ٱلْبَدْءِ');
  });
});


test('Rehla persistent storage failures preserve prior values and surface a save error', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(() => {
    const originalSetItem = Storage.prototype.setItem;
    const singleKey = 'rehla.storage.failure.single';
    const firstBatchKey = 'rehla.storage.failure.batch.first';
    const secondBatchKey = 'rehla.storage.failure.batch.second';
    localStorage.setItem(singleKey, 'previous-single');
    localStorage.setItem(firstBatchKey, 'previous-first');
    localStorage.setItem(secondBatchKey, 'previous-second');

    Storage.prototype.setItem = function (key, value) {
      if (key === singleKey) throw new DOMException('quota exceeded', 'QuotaExceededError');
      return originalSetItem.call(this, key, value);
    };
    const singleSaved = window.rehlaSafeStorageWrite(singleKey, 'new-single');
    Storage.prototype.setItem = originalSetItem;

    Storage.prototype.setItem = function (key, value) {
      if (key === secondBatchKey) throw new DOMException('quota exceeded', 'QuotaExceededError');
      return originalSetItem.call(this, key, value);
    };
    const batchSaved = window.rehlaSafeStorageBatch([
      [firstBatchKey, 'new-first'],
      [secondBatchKey, 'new-second']
    ]);
    Storage.prototype.setItem = originalSetItem;

    return {
      singleSaved,
      singleValue: localStorage.getItem(singleKey),
      batchSaved,
      firstBatchValue: localStorage.getItem(firstBatchKey),
      secondBatchValue: localStorage.getItem(secondBatchKey),
      status: document.getElementById('rehlaStorageStatus')?.textContent || ''
    };
  });

  expect(result.singleSaved).toBe(false);
  expect(result.singleValue).toBe('previous-single');
  expect(result.batchSaved).toBe(false);
  expect(result.firstBatchValue).toBe('previous-first');
  expect(result.secondBatchValue).toBe('previous-second');
  expect(result.status).toContain('تعذر الحفظ على هذا الجهاز');
});


test('saving a verse keeps the user-entered reference and text when local storage is full', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="verses"]').click();
  await page.locator('#verseReference').fill('مزمور 23:1');
  await page.locator('#verseText').fill('الرب راعي فلا يعوزني شيء');
  const previous = JSON.stringify([{ id: 'existing-verse', reference: 'مزمور 1:1', text: 'نص سابق' }]);
  await page.evaluate(value => {
    localStorage.setItem('rh_saved_verses', value);
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, nextValue) {
      if (key === 'rh_saved_verses') throw new DOMException('quota exceeded', 'QuotaExceededError');
      return originalSetItem.call(this, key, nextValue);
    };
  }, previous);

  await page.locator('#saveVerseButton').click();
  await expect(page.locator('#verseReference')).toHaveValue('مزمور 23:1');
  await expect(page.locator('#verseText')).toHaveValue('الرب راعي فلا يعوزني شيء');
  await expect(page.locator('#verseSaveStatus')).toContainText('تعذر الحفظ على هذا الجهاز');
  await expect(page.locator('#verseSaveStatus')).not.toContainText('تم حفظ الآية');
  const stored = await page.evaluate(() => localStorage.getItem('rh_saved_verses'));
  expect(stored).toBe(previous);
});


test('optional Rehla cache failures stay silent and guarded reads return fallbacks', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(() => {
    const originalGetItem = Storage.prototype.getItem;
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.getItem = function () {
      throw new DOMException('storage unavailable', 'SecurityError');
    };
    const fallback = window.rehlaSafeStorageRead('rehla.test.unavailable.read', 'fallback-value');
    Storage.prototype.getItem = originalGetItem;

    const cacheKey = 'rehla.test.optional.cache';
    Storage.prototype.setItem = function (key, value) {
      if (key === cacheKey) throw new DOMException('quota exceeded', 'QuotaExceededError');
      return originalSetItem.call(this, key, value);
    };
    const cacheSaved = window.rehlaSafeStorageCacheWrite(cacheKey, 'temporary-data');
    Storage.prototype.setItem = originalSetItem;

    return {
      fallback,
      cacheSaved,
      errorMessage: document.getElementById('rehlaStorageStatus')?.textContent || ''
    };
  });

  expect(result.fallback).toBe('fallback-value');
  expect(result.cacheSaved).toBe(false);
  expect(result.errorMessage).toBe('');
});


test('Genesis 1:5 study identifies its literary unit without changing the Bible text', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="books"]').click();
  await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', 'GEN');
  await page.locator('[data-study-jump="integrated"]').click();
  await page.locator('[data-integrated-pane="study"]').click();
  const chapter = page.locator('[data-verse-study-chapter]');
  await expect(chapter).toBeVisible();
  await chapter.selectOption('1');
  await page.locator('[data-pick-verse="5"]').click();
  const unit = page.locator('.study-literary-unit');
  await expect(unit).toContainText('النور واليوم الأول');
  await expect(unit).toContainText('1:3-5');
  const unitVerses = unit.locator('.study-literary-unit-verses [data-pick-verse]');
  await expect(unitVerses).toHaveCount(3);
  await unitVerses.filter({ hasText: '٣' }).click();
  await expect(unit.locator('.study-literary-unit-verses [data-pick-verse].active')).toHaveText('٣');
  await expect(page.locator('.study-verse-detail h3')).toContainText('٣');
  await expect(page.locator('[data-study-verse-texts]')).toBeVisible();
  await expect(page.locator('[data-study-verse-texts]')).not.toContainText('تعذر تحميل');
  const dimensions = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth
  }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
});


test('word study exposes word position, field-level provenance, and editorial review state', async () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'bible', 'rehla-study.js'), 'utf8');
  expect(source).toContain('positionInVerse:Number(w.index)+1');
  expect(source).toContain('lexiconSource:');
  expect(source).toContain("morphologySource:w.source||''");
  expect(source).toContain('موضعها في ترتيب كلمات هذه الآية');
  expect(source).toContain('مصدر المعنى:');
  expect(source).toContain('مصدر النص والتحليل:');
  expect(source).toContain('حالة المراجعة');
  expect(source).toContain('لا يوجد في سجل هذه المفردة اعتماد تحريري مستقل مثبت');
});


test('word-level cross references retain their relation, evidence, source and review status', async () => {
  const study = fs.readFileSync(path.join(__dirname, '..', 'bible', 'rehla-study.js'), 'utf8');
  const chapter = fs.readFileSync(path.join(__dirname, '..', 'bible', 'study', 'content', 'chapters', 'genesis-1.js'), 'utf8');
  const index = fs.readFileSync(path.join(__dirname, '..', 'bible', 'index.html'), 'utf8');
  expect(study).toContain('wordCrossReferences:Array.isArray(term?.crossReferences)');
  expect(study).toContain('normalizeLemma(w.text||w.surface)');
  expect(study).toContain('candidate.split(/\\s+/).includes(surface)');
  expect(study).toContain('data-study-word-ref');
  expect(study).toContain('الشواهد المرتبطة بالمفردة');
  expect(study).toContain('نوع العلاقة غير محدد في المصدر');
  expect(chapter).toContain('"relationType": "مقارنة في صيغة البدء"');
  expect(chapter).toContain('"reference": "إشعياء 46:10"');
  expect(chapter).toContain('"strongId": "H7225"');
  expect(chapter).toContain('"relationType": "استعمال الفعل في موضع آخر"');
  expect(chapter).toContain('"relationType": "مقابلة صياغية"');
  expect(chapter).toContain('"reviewStatus": "draft"');
  expect(index).toContain('.study-word-reference-list');
});

test('Genesis 1:1 word study separates word-linked references from verse-level references', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="books"]').click();
  await expect(page.locator('#bookDetail')).toHaveAttribute('data-book-id', 'GEN');
  await page.locator('[data-study-jump="integrated"]').click();
  await page.locator('[data-integrated-pane="study"]').click();
  await page.locator('[data-verse-study-chapter]').selectOption('1');
  await page.locator('[data-verse-tab="language"]').click();
  const words = page.locator('[data-study-word-list]');
  await expect(words.locator('.study-word-chip').first()).toBeVisible();
  await words.locator('.study-word-group').filter({ hasText: 'العبرية' }).locator('.study-word-chip').first().click();
  const linked = words.locator('.study-word-references');
  await expect(linked).toContainText('إشعياء 46:10');
  await expect(linked).toContainText('مقارنة في صيغة البدء');
  await expect(linked).toContainText('ملاحظة الكلمة في دراسة رِحلة');
  await expect(linked).toContainText('مسودة تحتاج مراجعة');
  await expect(linked.locator('[data-study-word-ref]')).toHaveCount(1);
  await page.locator('[data-verse-tab="theology"]').click();
  await expect(page.locator('.study-verse-tab-content')).toContainText('يوحنا 1:1-3');
  const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
});

test('Coptic liturgical readings use the same Book-reader text span and shaping rules', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(() => {
    const host = document.getElementById('copticReadingTextSections');
    host.innerHTML = "<article class='liturgical-reading'><div class='reading-verse-flow coptic-script' lang='cop' dir='ltr'><span class='reading-verse-inline'><bdi class='reader-verse-number' dir='ltr'>ⲁ</bdi><span class='reader-verse-text coptic-script' lang='cop' dir='ltr'>ⲡⲓⲛⲟⲩϯ ⲛ̀ⲧⲉ ⲡ̀ⲛⲟⲩϯ</span></span></div></article>";
    const readingText = host.querySelector('.reader-verse-text');
    const bookText = document.createElement('article');
    bookText.className = 'reader-page reader-font-coptic-ava-veni';
    bookText.innerHTML = "<span class='reader-verse-text coptic-script' lang='cop' dir='ltr'>ⲡⲓⲛⲟⲩϯ ⲛ̀ⲧⲉ ⲡ̀ⲛⲟⲩϯ</span>";
    document.body.appendChild(bookText);
    const readStyle = getComputedStyle(readingText);
    const bookStyle = getComputedStyle(bookText.firstElementChild);
    return {
      readingClass: readingText.className,
      readingFont: readStyle.fontFamily,
      bookFont: bookStyle.fontFamily,
      readingFeatures: readStyle.fontFeatureSettings,
      bookFeatures: bookStyle.fontFeatureSettings,
      sameFont: readStyle.fontFamily === bookStyle.fontFamily,
      source: document.documentElement.innerHTML.includes("reader-verse-text coptic-script")
    };
  });
  expect(result.readingClass).toContain('reader-verse-text');
  expect(result.readingFont).toContain('CS Ava Veni');
  expect(result.bookFont).toContain('CS Ava Veni');
  expect(result.readingFeatures).toContain('ccmp');
  expect(result.sameFont).toBe(true);
  const source = await page.evaluate(async () => await (await fetch('./index.html')).text());
  expect(source).toContain("reader-verse-text coptic-script' lang='cop'");
});

 
test('Coptic letters in the Greek Unicode block use CS Ava Veni across dynamic app content', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  const result = await page.evaluate(() => {
    const host = document.createElement('section');
    host.id = 'coptic-greek-block-font-regression';
    host.innerHTML = '<p>ϣϧϥϭϫϯϢϦϤϬϪϮ αβ</p>';
    document.body.appendChild(host);
    window.rehlaApplyOriginalLanguageTypography(host);
    const coptic = host.querySelector('.rehla-original-language-run[lang="cop"]');
    const greek = host.querySelector('.rehla-original-language-run[lang="grc"]');
    return {
      copticText: coptic?.textContent || '',
      copticFont: coptic ? getComputedStyle(coptic).fontFamily : '',
      greekText: greek?.textContent || '',
      greekFont: greek ? getComputedStyle(greek).fontFamily : '',
      classifier: document.getElementById('rehla-global-original-language-font-engine-v190')?.textContent || ''
    };
  });
  expect(result.copticText).toBe('ϣϧϥϭϫϯϢϦϤϬϪϮ');
  expect(result.copticFont).toContain('CS Ava Veni');
  expect(result.greekText).toBe('αβ');
  expect(result.greekFont).toContain('SBL Greek');
  expect(result.classifier).toContain('\\u03E2-\\u03EF');
});


test('Rehla dictionary finds reviewed Strong numbers and displays source-aligned entries', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  await expect(page.locator('#dictQ')).toBeVisible();

  for (const [id, lemma, gloss] of [
    ['G5037', 'τε', 'and/both'],
    ['G3551', 'νόμος', 'law'],
    ['G1125', 'γράφω', 'to write'],
    ['G5057', 'τελώνης', 'tax collector']
  ]) {
    await page.locator('#dictQ').fill(id);
    await expect(page.locator('#dictRows')).toContainText(id);
    await expect(page.locator('#dictRows')).toContainText(lemma);
    await expect(page.locator('#dictRows')).toContainText(gloss);
  }



  for (const [id, lemma, gloss] of [
    ['G0756', 'ἄρχομαι', 'to rule/begin'],
    ['G4750', 'στόμα', 'mouth'],
    ['G4383', 'πρόσωπον', 'face']
  ]) {
    await page.locator('#dictQ').fill(id);
    await expect(page.locator('#dictRows')).toContainText(id);
    await expect(page.locator('#dictRows')).toContainText(lemma);
    await expect(page.locator('#dictRows')).toContainText(gloss);
  }

  await page.locator('#dictQ').fill('G5037');
  await page.locator('[data-dict-filter="strong"]').click();
  await expect(page.locator('#dictRows')).toContainText('G5037');
  await page.locator('#dictClear').click();
  await page.locator('[data-dict-filter="concept"]').click();
  await page.locator('#dictQ').fill('نعمة');
  await expect(page.locator('#dictRows')).toContainText('نعمة');
  await expect(page.locator('#dictRows')).toContainText('أف 2:8');

  await page.setViewportSize({ width: 360, height: 820 });
  const dimensions = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth
  }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
});

test('Rehla Strong dictionary opens RP2018 verse witnesses from each entry', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  const search = page.locator('#dictQ');
  await expect(search).toBeVisible();
  await search.fill('G5037');
  const card = page.locator('.dict-entry-card').filter({ hasText: 'G5037' }).first();
  await expect(card).toBeVisible();
  const witnesses = card.locator('[data-dict-witnesses]');
  await expect(witnesses.locator('summary')).toContainText(/١٨٨|188/);
  await witnesses.locator('summary').click();
  const verse = witnesses.locator('[data-dict-witness-book="MAT"][data-dict-witness-ref="22:10"]');
  await expect(verse).toBeVisible();
  await verse.click();
  const dialog = page.locator('#rehlaPatternReferenceDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('اليونانية');
  await expect(dialog).toContainText('العربية');
  await expect(dialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
  await expect(dialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
});


test('Rehla H7287A dictionary entry opens its exact WLC Genesis 1:28 witness', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  const search = page.locator('#dictQ');
  await expect(search).toBeVisible();
  await search.fill('H7287A');
  const card = page.locator('.dict-entry-card').filter({ hasText: 'H7287A' }).first();
  await expect(card).toBeVisible();
  await expect(card).toContainText('רָדָה');
  const witnesses = card.locator('.dict-witnesses');
  await expect(witnesses.locator('summary')).toContainText('WLC');
  await witnesses.locator('summary').click();
  const verse = witnesses.locator('[data-dict-witness-book="GEN"][data-dict-witness-ref="1:28"]');
  await expect(verse).toBeVisible();
  await verse.click();
  const dialog = page.locator('#rehlaPatternReferenceDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('العبرية');
  await expect(dialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
});

test('Rehla Hebrew Strong dictionary opens source-native WLC verse witnesses', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  const search = page.locator('#dictQ');
  await expect(search).toBeVisible();
  await search.fill('H7225');
  const card = page.locator('.dict-entry-card').filter({ hasText: 'H7225' }).first();
  await expect(card).toBeVisible({ timeout: 60000 });
  const witnesses = card.locator('.dict-witnesses');
  await expect(witnesses.locator('summary')).toContainText('WLC');
  await witnesses.locator('summary').click();
  const verse = witnesses.locator('[data-dict-witness-book="GEN"][data-dict-witness-ref="1:1"]');
  await expect(verse).toBeVisible({ timeout: 30000 });
  await verse.click();
  const dialog = page.locator('#rehlaPatternReferenceDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('العبرية');
  await expect(dialog).toContainText('العربية');
  await expect(dialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
  await expect(dialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
});


test('Rehla Hebrew and Greek Strong cards show a consistent source and review structure', async ({ page }) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  const search = page.locator('#dictQ');
  await expect(search).toBeVisible();
  await search.fill('H0430');
  const hebrew = page.locator('.dict-entry-card').filter({ hasText: 'H0430' }).first();
  await expect(hebrew).toBeVisible();
  await expect(hebrew).toContainText('אֱלֹהִים');
  await expect(hebrew).toContainText('e.lo.him');
  await expect(hebrew).toContainText('God');
  await expect(hebrew).toContainText('ربط بمعرّف Strong المطابق');
  await expect(hebrew).toContainText('CC BY 4.0');
  await expect(hebrew.locator('details.dict-source-definition')).toBeVisible();
  await search.fill('G5037');
  const greek = page.locator('.dict-entry-card').filter({ hasText: 'G5037' }).first();
  await expect(greek).toBeVisible();
  await expect(greek).toContainText('τε');
  await expect(greek).toContainText('te');
  await expect(greek).toContainText('and/both');
  await expect(greek).toContainText('تمت مراجعة بيانات المصدر');
  await search.fill('G0026');
  const agape = page.locator('.dict-entry-card').filter({ hasText: 'G0026' }).first();
  await expect(agape).toBeVisible();
  await expect(agape).toContainText('ἀγάπη');
  await expect(agape).toContainText('agapē');
  await expect(agape).toContainText('love');
  await expect(agape).toContainText('ربط بمعرّف Strong المطابق');
  await expect(agape).toContainText('CC BY 4.0');
});


test('Rehla displays unique and ambiguous LXX witnesses with responsive readable witness dialogs', async ({ page }, testInfo) => {
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await page.locator('[data-library-tab="dictionary"]').click();
  const search = page.locator('#dictQ');
  await expect(search).toBeVisible();

  // G4733 is a unique exact-lemma crosswalk in Genesis 1:6–8, not an explicit LXX Strong ID.
  await search.fill('G4733');
  const unique = page.locator('.dict-entry-card').filter({ hasText: 'G4733' }).first();
  await expect(unique).toBeVisible();
  const lxx = unique.locator('[data-dict-lxx-witnesses]');
  await expect(lxx.locator('summary')).toContainText('مواضع المطابقة الفريدة');
  await lxx.locator('summary').click();
  const uniqueVerse = lxx.locator('[data-dict-witness-book="GEN"][data-dict-witness-ref="1:6"]');
  await expect(uniqueVerse).toBeVisible();
  await uniqueVerse.click();

  const uniqueDialog = page.locator('#rehlaPatternReferenceDialog');
  await expect(uniqueDialog).toBeVisible();
  await expect(uniqueDialog).toContainText('اليونانية');
  await expect(uniqueDialog).toContainText('العربية');
  await expect(uniqueDialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
  await expect(uniqueDialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });

  const assertDialogFitsViewport = async () => {
    const metrics = await uniqueDialog.evaluate((dialog) => {
      const body = dialog.querySelector('[data-pattern-dialog-text]');
      const close = dialog.querySelector('[data-pattern-dialog-close]');
      const rect = dialog.getBoundingClientRect();
      const closeRect = close.getBoundingClientRect();
      return {
        left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom,
        width: rect.width, viewportWidth: innerWidth, viewportHeight: innerHeight,
        bodyClientWidth: body.clientWidth, bodyScrollWidth: body.scrollWidth,
        closeLeft: closeRect.left, closeRight: closeRect.right,
        closeTop: closeRect.top, closeBottom: closeRect.bottom
      };
    });
    expect(metrics.left).toBeGreaterThanOrEqual(-1);
    expect(metrics.right).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.top).toBeGreaterThanOrEqual(-1);
    expect(metrics.bottom).toBeLessThanOrEqual(metrics.viewportHeight + 1);
    expect(metrics.width).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.bodyScrollWidth).toBeLessThanOrEqual(metrics.bodyClientWidth + 1);
    expect(metrics.closeLeft).toBeGreaterThanOrEqual(-1);
    expect(metrics.closeRight).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.closeTop).toBeGreaterThanOrEqual(-1);
    expect(metrics.closeBottom).toBeLessThanOrEqual(metrics.viewportHeight + 1);
  };

  await page.setViewportSize({ width: 1280, height: 900 });
  await assertDialogFitsViewport();
  await page.screenshot({ path: testInfo.outputPath('strong-witness-lxx-unique-desktop.png') });
  await page.setViewportSize({ width: 360, height: 800 });
  await assertDialogFitsViewport();
  await page.screenshot({ path: testInfo.outputPath('strong-witness-lxx-unique-mobile.png') });

  await uniqueDialog.locator('[data-pattern-dialog-close]').click();
  await search.fill('G3551');
  const ambiguous = page.locator('.dict-entry-card').filter({ hasText: 'G3551' }).first();
  await expect(ambiguous).toBeVisible();
  const possible = ambiguous.locator('[data-dict-lxx-ambiguous]');
  await expect(possible).toHaveCount(1);
  await expect(possible.locator('summary')).toContainText('مواضع اللمّة المحتملة');
  await possible.locator('summary').click();
  const possibleVerse = possible.locator('[data-dict-witness-book="DEU"][data-dict-witness-ref="4:8"]');
  await expect(possibleVerse).toBeVisible();
  await possibleVerse.click();

  const possibleDialog = page.locator('#rehlaPatternReferenceDialog');
  await expect(possibleDialog).toBeVisible();
  await expect(possibleDialog).toContainText('اليونانية');
  await expect(possibleDialog).toContainText('العربية');
  await expect(possibleDialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
  await expect(possibleDialog.locator('[data-pattern-dialog-text] article').first()).toBeVisible({ timeout: 30000 });
  await page.screenshot({ path: testInfo.outputPath('strong-witness-lxx-ambiguous-mobile.png') });
  await page.keyboard.press('Escape');
  await expect(possibleDialog).not.toBeVisible();
});


test('typology and messianic research library opens Bible references in an in-page dialog', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto(new URL('bible/', baseURL).toString());
  await page.locator('.nav button[data-view="study"]').click();
  await page.locator('[data-study-home="library"]').click();
  await expect(page.locator('[data-library-tab="patterns"]')).toBeVisible();
  await page.locator('[data-library-tab="patterns"]').click();
  await expect(page.locator('#patternCount')).toContainText('20');
  await expect(page.locator('#patternRows')).toContainText('آدم وآدم الأخير');
  await expect(page.locator('#patternRows')).toContainText('فلك نوح');
  await expect(page.locator('[data-pattern-id="hosea-out-of-egypt"]')).toContainText('تطبيق نمطي لا نبوءة مستقبلية مباشرة');
  await expect(page.locator('[data-pattern-id="zechariah-thirty-silver"]')).toContainText('اقتباس مركب');
  await page.locator('[data-pattern-filter="messianic"]').click();
  await expect(page.locator('#patternCount')).toContainText('10 من 20');
  await page.locator('#patternSearch').fill('هوشع');
  await expect(page.locator('#patternRows')).toContainText('من مصر دعوت ابني');
  await page.locator('[data-pattern-ref="هو 11:1"]').click();
  await expect(page.locator('#rehlaPatternReferenceDialog')).toBeVisible();
  await expect(page.locator('#rehlaPatternReferenceDialog')).toContainText('هو 11:1');
  await expect(page.locator('#read')).not.toHaveClass(/active/);
  await expect(page.locator('.nav button[data-view="read"]')).not.toHaveClass(/active/);
  await page.locator('#rehlaPatternReferenceDialog [data-pattern-dialog-close]').click();
  await expect(page.locator('#rehlaPatternReferenceDialog')).not.toBeVisible();
  const dimensions = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth
  }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
});
