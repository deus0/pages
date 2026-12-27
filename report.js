// what the tests and perf pages share: cells, bars, groups by module, lines of a number's runs
const cell = (tag, text, cls) => {
    const e = document.createElement(tag);
    e.textContent = text;
    if (cls) e.className = cls;
    return e;
};

const svg = (tag, attributes, ...children) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes || {})) e.setAttribute(name, value);
    e.append(...children);
    return e;
};

const by = (id) => document.getElementById(id);

const sum = (list, value) => list.reduce((all, i) => all + value(i), 0);

// a list in groups by a key, a Map
const grouped = (list, key) => {
    const groups = new Map();
    for (const i of list) {
        const k = key(i);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(i);
    }
    return groups;
};

// bars from 0, a line each { name, value, text, title, open }: open is called when its name is pressed
//  the ones past most are one line, the others
const bars = (target, lines, most = 16, textOf = (v) => `${v}`) => {
    let shown = lines;
    if (lines.length > most) {
        const rest = lines.slice(most - 1);
        const value = sum(rest, (l) => l.value);
        shown = [...lines.slice(0, most - 1), { name: `${rest.length} others`, value, text: textOf(value) }];
    }
    const top = Math.max(...shown.map((l) => l.value)) || 1;
    target.className = 'bars';
    target.replaceChildren(...shown.map((l) => {
        const line = cell('div', '', 'line');
        const name = cell('div', l.open ? '' : l.name, 'name');
        if (l.open) {
            const button = cell('button', l.name);
            button.onclick = l.open;
            name.append(button);
        }
        const track = document.createElement('div');
        const bar = cell('div', '', 'bar');
        bar.style.width = `${100 * l.value / top}%`;
        track.append(bar);
        line.append(name, track, cell('div', l.text || textOf(l.value), 'value'));
        if (l.title) for (const e of line.children) e.title = l.title;
        return line;
    }));
};

// groups that open, a line each { name, texts, rows() }: its rows are made when it's opened
const drawGroups = (target, groups, header, open) => {
    target.replaceChildren(...groups.map((g) => {
        const details = document.createElement('details');
        details.dataset.group = g.name;
        const summary = document.createElement('summary');
        summary.append(cell('span', g.name, 'group'), ...g.texts.map(([text, cls]) => cell('span', text, cls)));
        const table = document.createElement('table');
        const fill = () => {
            if (!table.children.length) table.append(header(), ...g.rows());
        };
        details.append(summary, table);
        details.ontoggle = () => details.open && fill();
        if (open) {
            fill();
            details.open = true;
        }
        return details;
    }));
};

const openGroup = (target, name) => {
    const found = [...target.children].find((d) => d.dataset.group === name);
    if (found) {
        found.open = true;
        found.scrollIntoView({ block: 'start' });
    }
};

// buttons that sort, the pressed one lit
const sorts = (draw) => {
    const buttons = [...document.querySelectorAll('[data-sort]')];
    const light = (on) => buttons.forEach((b) => b.classList.toggle('on', b === on));
    buttons.forEach((b) => b.onclick = () => { light(b); draw(b.dataset.sort); });
    light(buttons[0]);
};

const shownNumber = (value) => value === 0 ? '0' : value.toFixed(value < 1 ? 3 : value < 100 ? 2 : 0);

// a number's runs in a row: from 0, so a wobble looks like one, its last dotted
const smallLine = (values) => {
    const most = Math.max(...values) || 1;
    const at = values.map((v, i) => [values.length < 2 ? 116 : 2 + 114 * i / (values.length - 1), 25 - 22 * v / most]);
    const last = at[at.length - 1];
    return svg('svg', { class: 'small', viewBox: '0 0 120 28', role: 'img', 'aria-label':
        `its last ${values.length} runs, ${shownNumber(values[0])} to ${shownNumber(values[values.length - 1])}` },
        svg('polyline', { points: at.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ') }),
        svg('circle', { cx: last[0], cy: last[1], r: 3 }));
};

// the same with its scale and dates, each run's value as it's pointed at; runs { value, date }
const largeLine = (runs, unit, wide = 720) => {
    const high = 220, left = 64, right = 12, top = 24, bottom = 28;
    const most = Math.max(...runs.map((r) => r.value)) || 1;
    const x = (i) => runs.length < 2 ? (left + wide - right) / 2 : left + (wide - left - right) * i / (runs.length - 1);
    const y = (v) => top + (high - top - bottom) * (1 - v / most);
    const day = (r) => r.date.slice(5, 10);
    const chart = svg('svg', { class: 'large', viewBox: `0 0 ${wide} ${high}`, role: 'img', 'aria-label': `${runs.length} runs` });
    for (const part of [0, 0.5, 1]) {
        const label = svg('text', { x: left - 8, y: y(most * part) + 4, 'text-anchor': 'end' });
        label.textContent = shownNumber(most * part);
        chart.append(svg('line', { class: 'grid', x1: left, x2: wide - right, y1: y(most * part), y2: y(most * part) }), label);
    }
    const first = svg('text', { x: left, y: high - 8 }), last = svg('text', { x: wide - right, y: high - 8, 'text-anchor': 'end' });
    first.textContent = day(runs[0]);
    if (runs.length > 1) last.textContent = day(runs[runs.length - 1]);
    chart.append(first, last, svg('polyline', { points: runs.map((r, i) => `${x(i).toFixed(1)},${y(r.value).toFixed(1)}`).join(' ') }));
    const step = runs.length < 2 ? wide : (wide - left - right) / (runs.length - 1);
    runs.forEach((r, i) => {
        const text = svg('text', { class: 'at', x: Math.min(Math.max(x(i), left + 90), wide - right - 90), y: 12, 'text-anchor': 'middle' });
        text.textContent = `${day(r)} ${shownNumber(r.value)} ${unit}`;
        chart.append(svg('g', { class: 'point', tabindex: 0 },
            svg('rect', { class: 'hit', x: x(i) - step / 2, y: 0, width: step, height: high }),
            svg('circle', { class: i === runs.length - 1 ? '' : 'at', cx: x(i), cy: y(r.value), r: 4 }), text));
    });
    return chart;
};
