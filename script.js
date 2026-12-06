let currentWall = 'soft';
const quantities = {};
const selectedVariants = {};
const fiveCoreFlags = {};
let currentMaterials = new Array();
let customTasks = new Array();

const catalog = [
    {
        category: '2. Сверление, штробление и вмазка',
        items: [
            {
                id: 'socket_hole',
                name: 'Высверливание отверстия под подрозетник',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return currentWall === 'soft' ? 500 : 650; }
            },
            {
                id: 'socket_plaster',
                name: 'Вмазка подрозетника',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 100; }
            },
            {
                id: 'strobe',
                name: 'Штробление стен под кабель',
                unit: 'м.п.',
                step: 5,
                getPrice: function () { return currentWall === 'soft' ? 450 : 600; }
            },
            {
                id: 'shield_niche',
                name: 'Штробление ниши под щит в блоке',
                unit: 'шт.',
                step: 1,
                variants: [
                    { label: 'Щит на 24 модуля (3 000 ₽)', price: 3000 },
                    { label: 'Щит на 36 модулей (5 000 ₽)', price: 5000 },
                    { label: 'Щит на 48–60 модулей (6 500 ₽)', price: 6500 }
                ]
            },
            {
                id: 'shield_plaster',
                name: 'Вмазка распределительного щита',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 2500; }
            }
        ]
    },
    {
        category: '3. Монтаж кабеля в гофре и расключение',
        items: [
            {
                id: 'cable_15',
                name: 'Кабель 3×1.5 в гофре (освещение)',
                unit: 'м.п.',
                step: 10,
                hasFiveCoreOption: true,
                getPrice: function () { return 110; }
            },
            {
                id: 'cable_25',
                name: 'Кабель 3×2.5 в гофре (розеточные группы)',
                unit: 'м.п.',
                step: 10,
                hasFiveCoreOption: true,
                getPrice: function () { return 120; }
            },
            {
                id: 'cable_4',
                name: 'Кабель 3×4 в гофре (варочная панель / техника)',
                unit: 'м.п.',
                step: 10,
                hasFiveCoreOption: true,
                getPrice: function () { return 135; }
            },
            {
                id: 'cable_6_10',
                name: 'Кабель 3×6 / 3×10 в гофре (вводной / силовой)',
                unit: 'м.п.',
                step: 10,
                hasFiveCoreOption: true,
                getPrice: function () { return 160; }
            },
            {
                id: 'gml_crimp',
                name: 'Опрессовка гильзами ГМЛ (за 1 подрозетник)',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 400; }
            }
        ]
    },
    {
        category: '4. Сборка электрощита',
        items: [
            {
                id: 'breaker_1p',
                name: 'Монтаж и расключение 1-полюсного автомата',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 450; }
            },
            {
                id: 'breaker_2p',
                name: 'Монтаж и расключение 2-полюсного автомата / УЗО',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 650; }
            },
            {
                id: 'breaker_3p',
                name: 'Монтаж 3-полюсного автомата и выше',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 800; }
            }
        ]
    },
    {
        category: '5. Чистовой монтаж и прочие работы',
        items: [
            {
                id: 'light_out',
                name: 'Вывод кабеля под освещение (потолок / стена)',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 400; }
            },
            {
                id: 'clean_point',
                name: 'Установка чистовой розетки / выключателя / светильника',
                unit: 'шт.',
                step: 1,
                getPrice: function () { return 400; }
            },
            {
                id: 'temp_power',
                name: 'Монтаж временного электроснабжения (времянка)',
                unit: 'компл.',
                step: 1,
                getPrice: function () { return 5000; }
            }
        ]
    }
];

function init() {
    document.getElementById('wall-soft').addEventListener('click', function () { setWall('soft'); });
    document.getElementById('wall-concrete').addEventListener('click', function () { setWall('concrete'); });
    document.getElementById('btnPrint').addEventListener('click', function () { window.print(); });
    document.getElementById('btnReset').addEventListener('click', resetAll);
    document.getElementById('btnCopy').addEventListener('click', copyEstimateText);
    document.getElementById('btnCopyMaterials').addEventListener('click', copyMaterialsText);
    document.getElementById('objectName').addEventListener('input', updateMetaDisplay);
    document.getElementById('clientName').addEventListener('input', updateMetaDisplay);
    document.getElementById('cableReserve').addEventListener('change', calculate);

    const jumpBtn = document.getElementById('btnJumpSummary');
    if (jumpBtn) {
        jumpBtn.addEventListener('click', function () {
            document.getElementById('summarySection').scrollIntoView({ behavior: 'smooth' });
        });
    }

    const container = document.getElementById('categoriesContainer');
    container.innerHTML = '';

    catalog.forEach(function (group) {
        const card = document.createElement('div');
        card.className = 'card';

        const title = document.createElement('h2');
        title.textContent = group.category;
        card.appendChild(title);

        group.items.forEach(function (item) {
            quantities[item.id] = 0;
            if (item.variants) selectedVariants[item.id] = 0;
            if (item.hasFiveCoreOption) fiveCoreFlags[item.id] = false;

            const row = document.createElement('div');
            row.className = 'item-row';

            const info = document.createElement('div');
            info.className = 'item-info';

            const itemTitle = document.createElement('div');
            itemTitle.className = 'item-title';
            itemTitle.textContent = item.name;
            info.appendChild(itemTitle);

            const itemPrice = document.createElement('div');
            itemPrice.className = 'item-price';
            itemPrice.id = 'price-display-' + item.id;
            info.appendChild(itemPrice);

            if (item.variants || item.hasFiveCoreOption) {
                const controls = document.createElement('div');
                controls.className = 'controls-inline no-print';

                if (item.variants) {
                    const sel = document.createElement('select');
                    item.variants.forEach(function (v, idx) {
                        const opt = document.createElement('option');
                        opt.value = idx;
                        opt.textContent = v.label;
                        sel.appendChild(opt);
                    });
                    sel.addEventListener('change', function () {
                        setVariant(item.id, this.value);
                    });
                    controls.appendChild(sel);
                }

                if (item.hasFiveCoreOption) {
                    const lbl = document.createElement('label');
                    lbl.className = 'checkbox-label';
                    const chk = document.createElement('input');
                    chk.type = 'checkbox';
                    chk.addEventListener('change', function () {
                        toggleFiveCore(item.id, this.checked);
                    });
                    lbl.appendChild(chk);
                    lbl.appendChild(document.createTextNode(' 5 жил (+40%)'));
                    controls.appendChild(lbl);
                }

                info.appendChild(controls);
            }

            const counter = document.createElement('div');
            counter.className = 'counter no-print';
            const step = item.step || 1;

            const btnMinus = document.createElement('button');
            btnMinus.textContent = step > 1 ? '−' + step : '−';
            btnMinus.addEventListener('click', function () { changeQty(item.id, -step); });

            const input = document.createElement('input');
            input.type = 'number';
            input.id = 'qty-' + item.id;
            input.value = '0';
            input.min = '0';
            input.addEventListener('change', function () {
                setQty(item.id, this.value);
            });

            const btnPlus = document.createElement('button');
            btnPlus.textContent = step > 1 ? '+' + step : '+';
            btnPlus.addEventListener('click', function () { changeQty(item.id, step); });

            counter.appendChild(btnMinus);
            counter.appendChild(input);
            counter.appendChild(btnPlus);

            row.appendChild(info);
            row.appendChild(counter);
            card.appendChild(row);
        });

        container.appendChild(card);
    });

    // Блок 6: Дополнительные задачи
    const customCard = document.createElement('div');
    customCard.className = 'card no-print';
const customTitle = document.createElement('h2');
customTitle.textContent = '6. Дополнительные задачи (своя позиция)';
customCard.appendChild(customTitle);
const customForm = document.createElement('div');
customForm.className = 'custom-form';
const nameInput = document.createElement('input');
nameInput.type = 'text';
nameInput.id = 'customName';
nameInput.placeholder = 'Название работы (напр. Демонтаж щита)';
const qtyInput = document.createElement('input');
qtyInput.type = 'number';
qtyInput.id = 'customQty';
qtyInput.value = '1';
qtyInput.min = '1';
qtyInput.placeholder = 'Кол-во';
const priceInput = document.createElement('input');
priceInput.type = 'number';
priceInput.id = 'customPrice';
priceInput.min = '0';
priceInput.placeholder = 'Цена ₽';
const addBtn = document.createElement('button');
addBtn.type = 'button';
addBtn.className = 'btn-add-custom';
addBtn.id = 'btnAddCustom';
addBtn.textContent = '+ Добавить';
customForm.appendChild(nameInput);
customForm.appendChild(qtyInput);
customForm.appendChild(priceInput);
customForm.appendChild(addBtn);
customCard.appendChild(customForm);
const customListDiv = document.createElement('div');
customListDiv.id = 'customAddedList';
customListDiv.className = 'custom-added-list';
customCard.appendChild(customListDiv);
container.appendChild(customCard);
addBtn.addEventListener('click', addCustomTask);
nameInput.addEventListener('keypress', function (e) {
if (e.key === 'Enter') addCustomTask();
});
priceInput.addEventListener('keypress', function (e) {
if (e.key === 'Enter') addCustomTask();
});
updateAllPriceLabels();
}
function addCustomTask() {
const nameInput = document.getElementById('customName');
const qtyInput = document.getElementById('customQty');
const priceInput = document.getElementById('customPrice');
const name = nameInput.value.trim();
const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
const price = Math.max(0, parseFloat(priceInput.value) || 0);
if (!name) {
nameInput.focus();
return;
}
if (price <= 0) {
priceInput.focus();
return;
}
customTasks.push({
id: Date.now(),
name: name,
qty: qty,
price: price
});
nameInput.value = '';
qtyInput.value = '1';
priceInput.value = '';
nameInput.focus();
renderCustomTasksList();
calculate();
}
function removeCustomTask(id) {
customTasks = customTasks.filter(function (t) { return t.id !== id; });
renderCustomTasksList();
calculate();
}
function renderCustomTasksList() {
const listBox = document.getElementById('customAddedList');
if (!listBox) return;
listBox.innerHTML = '';
customTasks.forEach(function (task) {
const row = document.createElement('div');
row.className = 'custom-added-item';
const text = document.createElement('span');
const sum = task.qty * task.price;
text.textContent = task.name + ' — ' + task.qty + ' шт. × ' + task.price.toLocaleString('ru-RU') + ' ₽ = ' + sum.toLocaleString('ru-RU') + ' ₽';
const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'btn-remove-custom';
delBtn.textContent = '✕';
delBtn.addEventListener('click', function () { removeCustomTask(task.id); });
row.appendChild(text);
row.appendChild(delBtn);
listBox.appendChild(row);
});
}
function getItemUnitPrice(item) {
let base = 0;
if (item.variants) {
const idx = selectedVariants[item.id] || 0;
base = item.variants.at(idx).price;
} else {
base = item.getPrice();
}
if (item.hasFiveCoreOption && fiveCoreFlags[item.id]) {
base = Math.round(base * 1.4);
}
return base;
}
function getItemSummaryName(item) {
let title = item.name;
if (item.variants) {
const idx = selectedVariants[item.id] || 0;
const fullLabel = item.variants.at(idx).label;
const variantLabel = fullLabel.split('(').at(0).trim();
title += ' (' + variantLabel + ')';
}
if (item.hasFiveCoreOption && fiveCoreFlags[item.id]) {
title += ' (5 жил)';
}
return title;
}
function setWall(type) {
currentWall = type;
document.getElementById('wall-soft').classList.toggle('active', type === 'soft');
document.getElementById('wall-concrete').classList.toggle('active', type === 'concrete');
document.getElementById('summaryWallTag').textContent = type === 'soft' ? 'Мягкие стены' : 'Бетон / Монолит';
updateAllPriceLabels();
calculate();
}
function setVariant(id, idx) {
selectedVariants[id] = parseInt(idx, 10);
updateAllPriceLabels();
calculate();
}
function toggleFiveCore(id, checked) {
fiveCoreFlags[id] = checked;
updateAllPriceLabels();
calculate();
}
function updateMetaDisplay() {
const obj = document.getElementById('objectName').value.trim();
const client = document.getElementById('clientName').value.trim();
const metaBox = document.getElementById('printMeta');
const parts = new Array();
if (obj) parts.push('Объект: ' + obj);
if (client) parts.push('Заказчик: ' + client);
metaBox.textContent = parts.join(' | ');
}
function updateAllPriceLabels() {
catalog.forEach(function (group) {
group.items.forEach(function (item) {
const price = getItemUnitPrice(item);
const el = document.getElementById('price-display-' + item.id);
if (el) {
el.textContent = 'Цена: ' + price.toLocaleString('ru-RU') + ' ₽ / ' + item.unit;
}
});
});
}
function changeQty(id, delta) {
const newVal = Math.max(0, (quantities[id] || 0) + delta);
quantities[id] = newVal;
document.getElementById('qty-' + id).value = newVal;
calculate();
}
function setQty(id, val) {
quantities[id] = Math.max(0, parseInt(val, 10) || 0);
calculate();
}
function resetAll() {
Object.keys(quantities).forEach(function (id) {
quantities[id] = 0;
const input = document.getElementById('qty-' + id);
if (input) input.value = 0;
});
customTasks = new Array();
renderCustomTasksList();
calculate();
}
function calculateMaterials() {
const hasReserve = document.getElementById('cableReserve').checked;
const mult = hasReserve ? 1.1 : 1.0;
const roundUp5 = function (val) { return Math.ceil(val / 5) * 5; };
const list = new Array();
const c15 = quantities['cable_15'] || 0;
const c25 = quantities['cable_25'] || 0;
const c4 = quantities['cable_4'] || 0;
const c6 = quantities['cable_6_10'] || 0;
if (c15 > 0) {
const cores15 = fiveCoreFlags['cable_15'] ? '5×1.5' : '3×1.5';
list.push({ name: 'Кабель ВВГнг(А)-LS ' + cores15, qty: roundUp5(c15 * mult) + ' м' });
}
if (c25 > 0) {
const cores25 = fiveCoreFlags['cable_25'] ? '5×2.5' : '3×2.5';
list.push({ name: 'Кабель ВВГнг(А)-LS ' + cores25, qty: roundUp5(c25 * mult) + ' м' });
}
if (c4 > 0) {
const cores4 = fiveCoreFlags['cable_4'] ? '5×4' : '3×4';
list.push({ name: 'Кабель ВВГнг(А)-LS ' + cores4, qty: roundUp5(c4 * mult) + ' м' });
}
if (c6 > 0) {
const cores6 = fiveCoreFlags['cable_6_10'] ? '5×6 / 5×10' : '3×6 / 3×10';
list.push({ name: 'Кабель ВВГнг(А)-LS ' + cores6, qty: roundUp5(c6 * mult) + ' м' });
}
const gofra16 = c15 > 0 ? roundUp5(c15 * mult) : 0;
const gofra20 = (c25 + c4 + c6) > 0 ? roundUp5((c25 + c4 + c6) * mult) : 0;
const totalCable = gofra16 + gofra20;
if (gofra16 > 0) {
list.push({ name: 'Труба гофрированная ПНД/ПВХ Ø16 мм (с зондом)', qty: gofra16 + ' м' });
}
if (gofra20 > 0) {
list.push({ name: 'Труба гофрированная ПНД/ПВХ Ø20 мм (с зондом)', qty: gofra20 + ' м' });
}
if (totalCable > 0) {
const clipsPacks = Math.ceil((totalCable * 2.5) / 100);
list.push({ name: 'Клипсы-держатели + дюбель-гвозди (уп. 100 шт.)', qty: clipsPacks + ' уп.' });
}
const holes = quantities['socket_hole'] || 0;
const plasterBoxes = quantities['socket_plaster'] || 0;
const boxesCount = Math.max(holes, plasterBoxes);
const shieldPlaster = quantities['shield_plaster'] || 0;
if (boxesCount > 0) {
list.push({ name: 'Подрозетники (глубокие 60 мм)', qty: boxesCount + ' шт.' });
}
if (plasterBoxes > 0 || shieldPlaster > 0) {
const bags = Math.max(1, Math.ceil((plasterBoxes + shieldPlaster * 10) / 25));
list.push({ name: 'Гипс строительный / Ротбанд (мешок 30 кг)', qty: bags + ' меш.' });
}
const gml = quantities['gml_crimp'] || 0;
if (gml > 0) {
list.push({ name: 'Гильзы медные луженые ГМЛ (4 / 6 мм²)', qty: (gml * 3) + ' шт.' });
list.push({ name: 'Термоусадочная трубка с клеевым слоем', qty: Math.ceil(gml / 4) + ' м' });
}
const b1 = quantities['breaker_1p'] || 0;
const b2 = quantities['breaker_2p'] || 0;
const b3 = quantities['breaker_3p'] || 0;
const totalModules = b1 * 1 + b2 * 2 + b3 * 3;
if (totalModules > 0) {
const recommendedSize = totalModules <= 18 ? 24 : totalModules <= 28 ? 36 : totalModules <= 44 ? 54 : 72;
list.push({
name: 'Распределительный щит (занято ' + totalModules + ' мод., рек. с запасом)',
qty: 'на ' + recommendedSize + ' мод.'
});
list.push({ name: 'Шина соединительная (гребёнка) + наконечники НШВИ', qty: '1 компл.' });
}
if ((quantities['temp_power'] || 0) > 0) {
list.push({ name: 'Щиток временный + дифавтомат + двойная розетка + патрон', qty: '1 компл.' });
}
currentMaterials = list;
const section = document.getElementById('materialsSection');
const container = document.getElementById('materialsList');
container.innerHTML = '';
if (list.length === 0) {
section.style.display = 'none';
return;
}
section.style.display = 'block';
list.forEach(function (m) {
const row = document.createElement('div');
row.className = 'material-row';
const left = document.createElement('span');
left.textContent = m.name;
const right = document.createElement('strong');
right.textContent = m.qty;
row.appendChild(left);
row.appendChild(right);
container.appendChild(row);
});
}
function calculate() {
let total = 0;
const summaryContainer = document.getElementById('summaryDetails');
summaryContainer.innerHTML = '';
catalog.forEach(function (group) {
group.items.forEach(function (item) {
const qty = quantities[item.id];
if (qty > 0) {
const unitPrice = getItemUnitPrice(item);
const sum = unitPrice * qty;
total += sum;
const line = document.createElement('div');
line.className = 'summary-line';
const left = document.createElement('span');
left.textContent = getItemSummaryName(item) + ' — ' + qty + ' ' + item.unit + ' × ' + unitPrice + ' ₽';
const right = document.createElement('strong');
right.textContent = sum.toLocaleString('ru-RU') + ' ₽';
line.appendChild(left);
line.appendChild(right);
summaryContainer.appendChild(line);
}
});
});
customTasks.forEach(function (task) {
const sum = task.qty * task.price;
total += sum;
const line = document.createElement('div');
line.className = 'summary-line';
const left = document.createElement('span');
left.textContent = task.name + ' — ' + task.qty + ' шт. × ' + task.price + ' ₽';
const right = document.createElement('strong');
right.textContent = sum.toLocaleString('ru-RU') + ' ₽';
line.appendChild(left);
line.appendChild(right);
summaryContainer.appendChild(line);
});
if (summaryContainer.children.length === 0) {
const emptyMsg = document.createElement('p');
emptyMsg.className = 'empty-msg';
emptyMsg.textContent = 'Выберите нужные позиции слева...';
summaryContainer.appendChild(emptyMsg);
}
const formattedTotal = total.toLocaleString('ru-RU') + ' ₽';
document.getElementById('totalPrice').textContent = formattedTotal;
const mobileTotal = document.getElementById('mobileTotalPrice');
if (mobileTotal) {
mobileTotal.textContent = formattedTotal;
}
calculateMaterials();
}
function copyEstimateText() {
const obj = document.getElementById('objectName').value.trim();
const client = document.getElementById('clientName').value.trim();
const wallText = currentWall === 'soft' ? 'Мягкие стены (Блок/Кирпич/ГКЛ)' : 'Бетон / Монолит';
const lines = new Array();
lines.push('⚡ СМЕТА ПО ЭЛЕКТРОМОНТАЖУ (ALTRON)');
if (obj) lines.push('Объект: ' + obj);
if (client) lines.push('Примечание: ' + client);
lines.push('Тип стен: ' + wallText);
lines.push('------------------------------');
let total = 0;
let count = 0;
catalog.forEach(function (group) {
group.items.forEach(function (item) {
const qty = quantities[item.id];
if (qty > 0) {
count++;
const unitPrice = getItemUnitPrice(item);
const sum = unitPrice * qty;
total += sum;
lines.push(count + '. ' + getItemSummaryName(item) + ': ' + qty + ' ' + item.unit + ' × ' + unitPrice + ' ₽ = ' + sum.toLocaleString('ru-RU') + ' ₽');
}
});
});
customTasks.forEach(function (task) {
count++;
const sum = task.qty * task.price;
total += sum;
lines.push(count + '. ' + task.name + ': ' + task.qty + ' шт. × ' + task.price + ' ₽ = ' + sum.toLocaleString('ru-RU') + ' ₽');
});
if (count === 0) {
alert('Сначала выберите хотя бы одну позицию в калькуляторе.');
return;
}
lines.push('------------------------------');
lines.push('ИТОГО ЗА РАБОТЫ: ' + total.toLocaleString('ru-RU') + ' ₽');
navigator.clipboard.writeText(lines.join('\n')).then(function () {
const btn = document.getElementById('btnCopy');
const oldText = btn.textContent;
btn.textContent = '✅ Смета скопирована!';
setTimeout(function () { btn.textContent = oldText; }, 2000);
});
}
function copyMaterialsText() {
if (currentMaterials.length === 0) return;
const obj = document.getElementById('objectName').value.trim();
const hasReserve = document.getElementById('cableReserve').checked;
const lines = new Array();
lines.push('📦 СПИСОК МАТЕРИАЛОВ ДЛЯ ЗАКУПА (ALTRON)');
if (obj) lines.push('Объект: ' + obj);
if (hasReserve) lines.push('Учтён запас на кабель/гофру: +10%');
lines.push('------------------------------');
currentMaterials.forEach(function (m, i) {
lines.push((i + 1) + '. ' + m.name + ' — ' + m.qty);
});
navigator.clipboard.writeText(lines.join('\n')).then(function () {
const btn = document.getElementById('btnCopyMaterials');
const oldText = btn.textContent;
btn.textContent = '✅ Список закупа скопирован!';
setTimeout(function () { btn.textContent = oldText; }, 2000);
});
}
document.addEventListener('DOMContentLoaded', init);