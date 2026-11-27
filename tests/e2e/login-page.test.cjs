// หน้าเข้าสู่ระบบแบบการ์ด (พี่เต้ย 26 พ.ย. 69 — "คล้ายรูปในภาพ" ระบบห้องสมุด · เลือกแบบ A เก็บแผงส้มซ้ายบนจอคอม)
// หัวการ์ดส้มอ่อน + ตรา · ป้ายชื่อบนช่อง · ปุ่มส้มทึบ · บรรทัดช่วยเหลือ · กรอกผิดขึ้นข้อความในการ์ด (ไม่ใช่ป้ายเด้งที่หายเอง)
// เซิร์ฟเวอร์ล่ม/เน็ตหลุด ต้องบอกว่าเชื่อมต่อไม่ได้ — ห้ามบอกว่ารหัสผิด · มือถือไม่ล้นจอ · โหมดมืด
const { prisma, browser, eq, summary, sleep, shot } = require('../lib.cjs');
const ERR = `document.querySelector('[data-login-error]')`;

(async () => {
  const b = await browser();
  const open = async (theme = 'light') => {
    await b.nav('/login');
    await b.evaluate(`sessionStorage.clear(); localStorage.setItem('theme', '${theme}'); true`);
    await b.nav('/login');
    await b.waitFor(`document.querySelector('input[type=email]') && document.querySelector('.login-card')`, 'การ์ดเข้าสู่ระบบ');
    await sleep(600);   // การ์ดเลื่อนเข้า 0.5 วิ
  };
  const submit = async (email, password) => {
    await b.setValue(`document.querySelector('input[type=email]')`, email);
    await b.setValue(`document.querySelector('input[type=password], #login-password')`, password);
    await b.evaluate(`document.querySelector('button[type=submit]').click(), true`);
  };
  // จำลองเครือข่ายเฉพาะคำขอล็อกอิน: 'fail' = เน็ตหลุด · 'bad-gateway' = nginx ตอบ 502 (หลังบ้านล่ม) · null = ปล่อยผ่าน
  let mode = null;
  b.on('Fetch.requestPaused', (p) => {
    if (mode === 'fail') b.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'ConnectionRefused' });
    else if (mode === 'bad-gateway') b.send('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: 502,
      responseHeaders: [{ name: 'Content-Type', value: 'text/html' }, { name: 'Access-Control-Allow-Origin', value: '*' }],
      body: Buffer.from('<html>502 Bad Gateway</html>').toString('base64') });
    else b.send('Fetch.continueRequest', { requestId: p.requestId });
  });

  try {
    console.log('── จอคอม โหมดสว่าง');
    await open();
    const t = await b.evaluate(`document.querySelector('.login-card').innerText`);
    eq('การ์ด: หัวข้อ + ชื่อระบบ + ป้ายชื่อช่อง + บรรทัดช่วยเหลือ 2 บรรทัด',
      ['เข้าสู่ระบบ', 'ระบบฐานข้อมูลคนพิการ มจธ.', 'อีเมล', 'รหัสผ่าน', 'ลืมรหัสผ่าน?', 'ยังไม่มีบัญชี?'].map((s) => t.includes(s)), [true, true, true, true, true, true]);
    eq('ป้ายชื่อผูกกับช่อง (กดป้ายแล้วเคอร์เซอร์ไปที่ช่อง · โปรแกรมอ่านหน้าจออ่านได้)',
      await b.evaluate(`[document.querySelector('label[for=login-email]') && document.getElementById('login-email').type, document.querySelector('label[for=login-password]') && document.getElementById('login-password').type]`), ['email', 'password']);
    eq('ตรา มจธ. อยู่หัวการ์ด + แผงส้มซ้ายยังอยู่ (แบบ A)', await b.evaluate(`[!!document.querySelector('.login-head img[src="/logo-seal.png"]'), getComputedStyle(document.querySelector('.login-brand')).display]`), [true, 'flex']);
    eq('ปุ่มส้มทึบ #d63b0e ตัวขาว', await b.evaluate(`(() => { const s = getComputedStyle(document.querySelector('.login-btn')); return [s.backgroundColor, s.color]; })()`), ['rgb(214, 59, 14)', 'rgb(255, 255, 255)']);

    await b.evaluate(`document.querySelector('button[aria-label="แสดงรหัสผ่าน"]').click(), true`); await sleep(100);
    const shown = await b.evaluate(`[document.getElementById('login-password').type, !!document.querySelector('button[aria-label="ซ่อนรหัสผ่าน"]')]`);
    await b.evaluate(`document.querySelector('button[aria-label="ซ่อนรหัสผ่าน"]').click(), true`); await sleep(100);
    eq('ปุ่มรูปตา: แสดง ↔ ซ่อนรหัสผ่าน', [...shown, await b.evaluate(`document.getElementById('login-password').type`)], ['text', true, 'password']);
    await b.screenshot(shot('login-desk.png'));

    eq('ยังไม่กรอกผิด → ไม่มีกล่องแจ้งเตือน', await b.evaluate(`!!${ERR}`), false);
    await submit('admin@kmutt.ac.th', 'wrong-password-x');
    await b.waitFor(ERR, 'กล่องแจ้งรหัสผิด');
    eq('รหัสผิด → ข้อความจากเซิร์ฟเวอร์ขึ้นในการ์ด อยู่หน้าเดิม ปุ่มกดได้อีก',
      await b.evaluate(`[${ERR}.innerText.trim(), ${ERR}.getAttribute('role'), location.pathname, document.querySelector('button[type=submit]').disabled]`),
      ['อีเมลหรือรหัสผ่านไม่ถูกต้อง', 'alert', '/login', false]);
    await sleep(3800);
    eq('ข้อความไม่หายเองแบบป้ายเด้ง (ผ่านไป 3.8 วิ ยังอยู่)', await b.evaluate(`!!${ERR}`), true);
    await b.screenshot(shot('login-error.png'));

    await b.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/auth/login*' }] });
    mode = 'fail';
    await submit('admin@kmutt.ac.th', 'whatever1');
    await b.waitFor(`${ERR} && ${ERR}.innerText.includes('เชื่อมต่อ')`, 'ข้อความเชื่อมต่อไม่ได้');
    eq('เน็ตหลุด → "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้" ไม่ใช่ "รหัสผิด"', await b.evaluate(`${ERR}.innerText.trim()`), 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง');
    mode = 'bad-gateway';
    await b.evaluate(`document.querySelector('button[type=submit]').click(), true`);
    await sleep(800);
    eq('หลังบ้านล่ม (nginx ตอบ 502) → ก็บอกว่าเชื่อมต่อไม่ได้', await b.evaluate(`${ERR}.innerText.includes('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')`), true);
    mode = null;
    await b.send('Fetch.disable');

    console.log('── มือถือ');
    await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await open();
    eq('มือถือ: ไม่ล้นจอแนวนอน · แผงส้มซ่อน · เห็นเวอร์ชันใต้การ์ด',
      await b.evaluate(`[document.documentElement.scrollWidth <= innerWidth, getComputedStyle(document.querySelector('.login-brand')).display, /^v\\d+\\.\\d+\\.\\d+/.test(document.querySelector('.login-meta').innerText.trim())]`), [true, 'none', true]);
    eq('มือถือ: ช่องกรอก/ปุ่มสูง 48px (กดง่าย)', await b.evaluate(`[document.querySelector('.login-field').getBoundingClientRect().height, document.querySelector('.login-btn').getBoundingClientRect().height]`), [48, 48]);
    await b.screenshot(shot('login-mobile.png'));

    console.log('── โหมดมืด');
    await b.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 1000, deviceScaleFactor: 1, mobile: false });
    await open('dark');
    eq('โหมดมืด: การ์ดเทาเข้ม · หัวข้อ/ป้ายชื่อขาว · ช่องกรอกเข้ม', await b.evaluate(`(() => { const c = (s, p) => getComputedStyle(document.querySelector(s))[p];
      return [document.documentElement.classList.contains('dark'), c('.login-card', 'backgroundColor'), c('.login-title', 'color'), c('.login-label', 'color'), c('.login-field', 'backgroundColor')]; })()`),
      [true, 'rgb(31, 31, 35)', 'rgb(245, 245, 244)', 'rgb(245, 245, 244)', 'rgb(25, 25, 28)']);
    await b.screenshot(shot('login-dark.png'));

    // autofill (พี่เต้ย 27 พ.ย. 69 — โหมดมืดช่องที่เบราว์เซอร์กรอกให้เป็นกล่องฟ้าสว่าง): สั่ง autofill จริงในเทสต์ไม่ได้ (ไม่มีรหัสที่บันทึกไว้)
    // จึงจำลองสีที่ Chrome ทาเอง (พื้น #e8f0fe + ตัวดำ แบบ !important) แล้วเอากฎ :-webkit-autofill ตัวจริงใน index.css มาใช้กับช่องที่จำลอง
    const autofill = `(() => {
      for (const el of document.querySelectorAll('.login-field input')) { el.setAttribute('data-sim-autofill', ''); el.style.setProperty('background-color', '#e8f0fe', 'important'); el.style.setProperty('color', 'black', 'important'); }
      const css = []; for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch { continue; }
        for (const r of rs) if (r.selectorText && r.selectorText.includes(':-webkit-autofill')) css.push(r.cssText.replace(/:-webkit-autofill/g, '[data-sim-autofill]')); }
      document.head.insertAdjacentHTML('beforeend', '<style>' + css.join('\\n') + '</style>');
      return [...document.querySelectorAll('.login-field input')].map((el) => { const s = getComputedStyle(el); return [s.boxShadow.match(/^rgb\\([^)]*\\)/)?.[0], s.boxShadow.includes('inset'), s.webkitTextFillColor]; });
    })()`;
    await b.setValue(`document.querySelector('input[type=email]')`, 'admin@kmutt.ac.th');
    await b.setValue(`document.querySelector('#login-password')`, 'password1');
    eq('โหมดมืด + autofill: ช่องทาสีเทาเข้มทับฟ้าของเบราว์เซอร์ ตัวหนังสือขาว (ทั้งอีเมล/รหัส)', await b.evaluate(autofill),
      [['rgb(25, 25, 28)', true, 'rgb(245, 245, 244)'], ['rgb(25, 25, 28)', true, 'rgb(245, 245, 244)']]);
    await b.screenshot(shot('login-dark-autofill.png'));
    await open();
    await b.setValue(`document.querySelector('input[type=email]')`, 'admin@kmutt.ac.th');
    eq('โหมดสว่าง + autofill: ช่องขาวเต็มช่อง ตัวหนังสือดำ (ไม่เป็นกล่องฟ้าไม่เต็มช่อง)', await b.evaluate(autofill),
      [['rgb(255, 255, 255)', true, 'rgb(28, 25, 23)'], ['rgb(255, 255, 255)', true, 'rgb(28, 25, 23)']]);

    // ช่องกรอกหน้าอื่นในระบบ (ใน <main>) โหมดมืดก็ต้องไม่เป็นกล่องฟ้า — เช่น ช่องค้นหาหน้ารายชื่อ
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN', isActive: true } });
    await b.login(admin.id);
    await b.nav('/persons');
    await b.waitFor(`document.querySelector('main input[type=text], main input[type=search]')`, 'ช่องค้นหา');
    await b.evaluate(`document.documentElement.classList.add('dark'); true`); await sleep(200);
    eq('หน้าอื่นโหมดมืด + autofill: ช่องเทาเข้ม #19191c ตัวขาว', await b.evaluate(`(() => {
      const el = document.querySelector('main input[type=text], main input[type=search]');
      el.setAttribute('data-sim-autofill', ''); el.style.setProperty('background-color', '#e8f0fe', 'important'); el.style.setProperty('color', 'black', 'important');
      const css = []; for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch { continue; }
        const walk = (list) => { for (const r of list) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.selectorText && r.selectorText.includes('main input:-webkit-autofill')) css.push(r.cssText.replace(/:-webkit-autofill/g, '[data-sim-autofill]')); } };
        walk(rs); }
      document.head.insertAdjacentHTML('beforeend', '<style>' + css.join('\\n') + '</style>');
      const s = getComputedStyle(el); return [css.length > 0, s.boxShadow.match(/^rgb\\([^)]*\\)/)?.[0], s.webkitTextFillColor]; })()`), [true, 'rgb(25, 25, 28)', 'rgb(245, 245, 244)']);
    await b.setValue(`document.querySelector('[data-sim-autofill]')`, 'สมชาย'); await sleep(900);   // ค้นหาทันที รอผลขึ้น
    // ช่องค้นหาไม่มีวงแหวนโฟกัสเอง → ใส่คลาส focus:ring-2 (ที่ฟอร์มอื่นใช้) ให้ แล้ววัดว่าวงแหวน 2px ยังอยู่ต่อจากเงาทับสี
    // Chrome ของชุดทดสอบไม่มีหน้าต่างจริง → :focus ไม่ติด ต้องเปิดจำลองโฟกัสก่อน
    await b.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await b.evaluate(`(() => { const el = document.querySelector('[data-sim-autofill]'); el.classList.add('focus:ring-2', 'focus:ring-orange-400/30'); el.focus(); return true; })()`); await sleep(200);
    eq('หน้าอื่นโหมดมืด + autofill + กดโฟกัส: วงแหวนโฟกัส 2px ยังอยู่ (ไม่ถูกเงาทับสีลบหาย)', await b.evaluate(`(() => { const s = getComputedStyle(document.querySelector('[data-sim-autofill]')).boxShadow;
      return [s.startsWith('rgb(25, 25, 28) 0px 0px 0px 100px inset'), /0px 0px 0px 2px/.test(s)]; })()`), [true, true]);
    await b.send('Emulation.setFocusEmulationEnabled', { enabled: false });
    await b.screenshot(shot('persons-dark-autofill.png'));
    await b.evaluate(`document.documentElement.classList.remove('dark'); sessionStorage.clear(); true`);
  } catch (e) {
    eq('ไม่ควรเกิด error: ' + e.message, false, true);
  } finally {
    await b.evaluate(`localStorage.setItem('theme', 'light'); true`).catch(() => {});
    await b.close();
  }
  process.exit(summary() ? 1 : 0);
})();
