// Две учебные программы: «Учёт» и «CRM». Одна и та же разметка служит и настоящему агенту (через браузер), и показу записи на сайте.
// Окна.sozdat(узел, программа, состояние) → {klik(id), vvod(id, текст), spisok(), sost}
(function (g) {
  const rub = n => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const chislo = s => parseFloat(String(s || '').replace(/[\s\u00a0₽]/g, '').replace(',', '.')) || 0;
  const NACH = {
    uchet: () => ({ razdel: 'pokupki', forma: null, tost: '', dok: [
      { n: '000213', d: '18.12.2026', k: 'ООО «Тара-Опт»', s: 21400, st: 'проведён' }, { n: '000212', d: '11.12.2026', k: 'ООО «Горный лист»', s: 82400, st: 'проведён' }, { n: '000211', d: '04.12.2026', k: 'ИП Савельев А. П.', s: 36750, st: 'проведён' }],
      sklad: [{ t: 'Улун «Те Гуань Инь»', o: 14, z: 60 }, { t: 'Пуэр шу, 2021', o: 118, z: 20 }, { t: 'Сенча', o: 92, z: 0 }] }),
    crm: () => ({ otkr: null, tost: '', sdelki: [
      { id: 'mira', k: 'Кофейня на Мира', t: 'Улун «Те Гуань Инь», 60 кг', s: 41400, e: 1, data: '', soob: '', lenta: ['22.12 · Ирина оплатила счёт № 88', '23.12 · Ирина: «Когда ждать чай?»'] },
      { id: 'lavka', k: 'Лавка «Полка»', t: 'Пуэр шу, 20 кг', s: 23800, e: 3, data: '25.12.2026', soob: '', lenta: ['21.12 · Отгрузка согласована'] },
      { id: 'otel', k: 'Отель «Причал»', t: 'Чай для номеров', s: 58000, e: 0, data: '', soob: '', lenta: ['24.12 · Заявка с сайта'] }] })
  };
  const ETAPY = ['Новая', 'Оплачена', 'Ждёт поставку', 'К отгрузке'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pole = (id, im, v, sh) => `<label class="p" style="${sh ? 'grid-column:span ' + sh : ''}"><span>${im}</span><input data-id="${id}" data-im="${esc(im)}" value="${esc(v)}" autocomplete="off" readonly></label>`;
  const kn = (id, im, c) => `<button type="button" data-id="${id}" data-im="${esc(im)}" class="${c || ''}">${im}</button>`;
  const VID = {
    uchet(s) {
      const nav = [['pokupki', 'Покупки'], ['sklad', 'Склад']].map(([k, t]) => kn('r-' + k, t, s.razdel === k ? 'akt' : '')).join('') + '<i>Продажи</i><i>Деньги</i><i>Отчёты</i>';
      let t;
      if (s.forma) {
        const f = s.forma, sum = chislo(f.kol) * chislo(f.cena);
        t = `<header><b>Поступление товаров${f.n ? ' № ' + f.n : ' (новое)'}</b><em class="${f.st ? 'ok' : ''}">${f.st || 'не записан'}</em></header><div class="setka">${pole('kontragent', 'Контрагент', f.kontragent, 2)}${pole('schet', 'Счёт поставщика №', f.schet)}${pole('data', 'Дата счёта', f.data)}${pole('tovar', 'Номенклатура', f.tovar, 2)}${pole('kol', 'Количество, кг', f.kol)}${pole('cena', 'Цена за кг, ₽', f.cena)}${pole('komment', 'Комментарий', f.komment, 4)}</div><div class="itog"><span data-tekst="Сумма документа">Сумма документа</span><b>${rub(sum)} ₽</b></div><footer>${kn('provesti', 'Провести', 'gl')}${kn('zapisat', 'Записать без проведения')}${kn('zakryt', 'Закрыть')}</footer>`;
      } else if (s.razdel === 'sklad') t = `<header><b>Остатки на складе</b></header><table><tr><th>Товар</th><th>Остаток, кг</th><th>Заказано клиентами, кг</th></tr>${s.sklad.map(x => `<tr class="${x.o < x.z ? 'malo' : ''}"><td>${x.t}</td><td>${x.o}</td><td>${x.z}</td></tr>`).join('')}</table>`;
      else t = `<header><b>Поступления товаров</b>${kn('sozdat', 'Создать', 'gl')}</header><table><tr><th>Номер</th><th>Дата</th><th>Контрагент</th><th>Сумма, ₽</th><th>Состояние</th></tr>${s.dok.map(x => `<tr class="${x.nov ? 'nov' : ''}"><td>${x.n}</td><td>${x.d}</td><td>${esc(x.k)}</td><td>${rub(x.s)}</td><td>${x.st}</td></tr>`).join('')}</table>`;
      return `<nav>${nav}</nav><main>${t}</main>${s.tost ? `<div class="tost">${esc(s.tost)}</div>` : ''}`;
    },
    crm(s) {
      const x = s.sdelki.find(d => d.id === s.otkr);
      const doska = `<div class="doska">${ETAPY.map((e, i) => `<section><h4>${e}</h4>${s.sdelki.filter(d => d.e === i).map(d => `<button type="button" class="kart ${d.id === s.otkr ? 'akt' : ''}" data-id="sdelka-${d.id}" data-im="Сделка: ${d.k}, ${esc(d.t)}"><b>${d.k}</b><span>${d.t}</span><span>${rub(d.s)} ₽</span></button>`).join('')}</section>`).join('')}</div>`;
      const kart = x ? `<aside><header><b>${x.k}</b>${kn('zakryt', 'Закрыть')}</header><p>${x.t}</p><div class="etapy">${ETAPY.map((e, i) => kn('etap-' + i, e, x.e === i ? 'akt' : '')).join('')}</div>${pole('data', 'Дата отгрузки', x.data)}<label class="p"><span>Сообщение клиенту</span><textarea data-id="soob" data-im="Сообщение клиенту" readonly>${esc(x.soob)}</textarea></label><footer>${kn('sohranit', 'Сохранить', '')}${kn('otpravit', 'Отправить клиенту', 'gl')}</footer><ul>${x.lenta.map(l => `<li>${esc(l)}</li>`).join('')}</ul></aside>` : '';
      return `<main class="${x ? 'est' : ''}">${doska}${kart}</main>${s.tost ? `<div class="tost">${esc(s.tost)}</div>` : ''}`;
    }
  };
  const DELO = {
    uchet: {
      klik(s, id) {
        s.tost = '';
        if (id === 'r-pokupki' || id === 'r-sklad') { s.razdel = id.slice(2); s.forma = null; }
        else if (id === 'sozdat') s.forma = { kontragent: '', schet: '', data: '', tovar: '', kol: '', cena: '', komment: '' };
        else if (id === 'zakryt') s.forma = null;
        else if (id === 'provesti' || id === 'zapisat') {
          const f = s.forma, net = [['kontragent', 'контрагента'], ['schet', 'номер счёта'], ['data', 'дату'], ['tovar', 'товар'], ['kol', 'количество'], ['cena', 'цену']].filter(([k]) => !String(f[k]).trim()).map(x => x[1]);
          if (net.length) { s.tost = 'Не заполнено: укажите ' + net.join(', '); return; }
          if (!f.n) { f.n = '000214'; s.dok.unshift({ n: f.n, nov: 1 }); }
          const pr = id === 'provesti', d = s.dok[0]; f.st = pr ? 'проведён' : 'записан'; Object.assign(d, { d: f.data, k: f.kontragent, s: chislo(f.kol) * chislo(f.cena), st: f.st });
          if (pr) { const t = s.sklad.find(x => /улун/i.test(f.tovar) && /улун/i.test(x.t)); if (t && !f.uch) { t.o += chislo(f.kol); f.uch = 1; } }
          s.tost = `Документ № ${f.n} ${f.st}, сумма ${rub(d.s)} ₽`;
        }
      },
      vvod(s, id, v) { if (s.forma) { s.forma[id] = v; s.tost = ''; } }
    },
    crm: {
      klik(s, id) {
        s.tost = ''; const x = s.sdelki.find(d => d.id === s.otkr);
        if (id.startsWith('sdelka-')) s.otkr = id.slice(7);
        else if (id === 'zakryt') s.otkr = null;
        else if (x && id.startsWith('etap-')) { x.e = +id.slice(5); s.tost = `Сделка переведена: ${ETAPY[x.e]}`; }
        else if (x && id === 'sohranit') { s.tost = x.soob ? 'Сохранено, сообщение в черновиках' : 'Сохранено'; }
        else if (x && id === 'otpravit') { if (!x.soob.trim()) { s.tost = 'Сообщение пустое'; return; } x.lenta.unshift('24.12 · Мы: «' + x.soob + '»'); x.soob = ''; s.tost = 'Сообщение отправлено клиенту'; }
      },
      vvod(s, id, v) { const x = s.sdelki.find(d => d.id === s.otkr); if (x) { x[id] = v; s.tost = ''; } }
    }
  };
  g.Okna = {
    nachalo: p => NACH[p](),
    sozdat(uzel, p, sost) {
      const o = { p, sost: sost || NACH[p](), uzel };
      o.risovat = () => { uzel.className = 'prog ' + p; uzel.innerHTML = VID[p](o.sost); };
      o.est = id => uzel.querySelector(`[data-id="${CSS.escape(id)}"]`);
      o.klik = id => { if (!o.est(id)) return 'нет элемента ' + id; DELO[p].klik(o.sost, id); o.risovat(); return ''; };
      o.vvod = (id, t) => { const e = o.est(id); if (!e || !('value' in e)) return 'нет поля ' + id; DELO[p].vvod(o.sost, id, t); o.risovat(); return ''; };
      o.spisok = () => {                                   // что видит агент: заголовок, строки таблиц, кнопки и поля с номерами
        const r = []; const t = uzel.querySelector('.tost'); if (t) r.push('СООБЩЕНИЕ ПРОГРАММЫ: ' + t.textContent);
        uzel.querySelectorAll('header b, header em, table tr, .itog, h4, [data-id], aside > p, li').forEach(e => {
          if (e.matches('[data-id]')) r.push(`[${e.dataset.id}] ${'value' in e && e.tagName !== 'BUTTON' ? 'поле' : 'кнопка'} «${e.dataset.im}»` + ('value' in e && e.tagName !== 'BUTTON' ? ` = «${e.value}»` : e.classList.contains('akt') ? ' (выбрано)' : ''));
          else r.push(e.matches('tr') ? [...e.children].map(c => c.textContent).join(' | ') : e.textContent.replace(/\s+/g, ' ').trim());
        }); return r.join('\n');
      };
      o.risovat(); return o;
    }
  };
})(window);
