// ตัวคั่นหน้าระบบฐานข้อมูลคนพิการ — Cloudflare Worker (ฟรี) · https://db.pwds.workers.dev · ใช้ตั้งแต่ 24 ธ.ค. 69
//
// ทำไม: เน็ต มจธ. (ไฟร์วอลล์ Fortinet) ดักชื่อเว็บฟรีกลุ่ม duckdns.org / sslip.io / nip.io
//       → Chrome ขึ้น "Your connection is not private" เปิด kmutt-pwd.duckdns.org ไม่ได้ · ชื่อ *.workers.dev ไม่โดน
//       ให้คนเปิดชื่อ workers.dev แล้ว Worker ส่งต่อทุกคำขอไปเครื่องจริงบน VPS — ตัวระบบ / ข้อมูลยังอยู่ที่ VPS ที่เดียว
//       ชื่อเดิม kmutt-pwd.duckdns.org เลิกใช้แล้ว 24 ธ.ค. 69 (ใบรับรองตัดชื่อออก · nginx ตัดสายทิ้ง) — ชื่อนี้เป็นทางเดียว
// ฟรี: 100,000 คำขอ/วัน · ไม่จำกัดปริมาณข้อมูล · รับข้อมูลได้ถึง 100 MB ต่อครั้ง (ระบบรับรูปไม่เกิน 8 MB)
// ทำแบบเดียวกับระบบห้องสมุด (library.pwds.workers.dev) — บัญชี Cloudflare เดียวกัน subdomain pwds เดียวกัน
//
// วิธีใส่ / แก้: Cloudflare → Workers & Pages → worker ชื่อ db → Edit code → วางทั้งไฟล์ → Deploy
//   (ขั้นตอนใน docs/deploy/ย้ายเครื่อง.md หัวข้อ "ชื่อเว็บผ่าน Cloudflare")
// PROXY_KEY: เก็บเป็น Secret ของ Worker (Settings → Variables and Secrets → Type: Secret) ไม่อยู่ในโค้ด
//   ค่าเดียวกับ PROXY_KEY ใน /opt/kmutt/backend/.env · ใช้บอกหลังบ้านว่า X-Client-IP มาจากตัวคั่นนี้จริง
//   → ตัวกันเดารหัสนับแยกตามคน ไม่ใช่นับรวมทั้ง Cloudflare · ไม่มี Secret = เว็บยังใช้ได้ แต่ตัวกันเดารหัสนับรวม

// ชื่อของเครื่องจริง (ต้องคงไว้ใน nginx + ใบรับรอง https) — sslip.io แปลงชื่อเป็น IP เอง ไม่ต้องมีบัญชี
const ORIGIN = 'https://66-42-63-65.sslip.io';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    headers.delete('host');   // ให้ใช้ชื่อเครื่องปลายทาง — nginx เลือกเว็บจากชื่อนี้ (เครื่องเดียวกันมีระบบห้องสมุด / จองห้องด้วย)
    headers.set('X-Client-IP', request.headers.get('CF-Connecting-IP') || '');
    headers.set('X-Proxy-Key', env.PROXY_KEY || '');
    headers.set('X-Forwarded-Host', url.host);

    const res = await fetch(ORIGIN + url.pathname + url.search, {
      method: request.method,
      headers,
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
      redirect: 'manual',
    });

    // ถ้าเครื่องจริงส่งต่อไปที่อยู่เต็มของ VPS → เปลี่ยนเป็นชื่อหน้าเว็บนี้ ไม่ให้หลุดไปชื่อที่เน็ต มจธ. ดัก
    const loc = res.headers.get('Location');
    if (loc && loc.startsWith(ORIGIN)) {
      const out = new Response(res.body, res);
      out.headers.set('Location', url.origin + loc.slice(ORIGIN.length));
      return out;
    }
    return res;
  },
};
