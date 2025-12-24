      let globalProposalsCache = [];

        // --- SHEET CONFIGURATION ---
        const SHEET_ID = '1rfO0LHwXzRQnKfDvD4yVkVboEGG_OXFtpXHXBi3MFAY';
        // Configuração da planilha principal de eventos
        const SHEET_CONFIG = {
            entrada: { gid: '0', label: 'Entradas' },
            saida: { gid: '1941812717', label: 'Saídas' },
            expulsao: { gid: '1708164062', label: 'Expulsões' },
            promo_reba: { gid: '798555209', label: 'Promoção/Rebaixamento' },
            advertencia: { gid: '1828139052', label: 'Advertências (Cia)' },
            infra_sub: { gid: '1533611427', label: 'Infrações (Sub)' },
            licencas: { gid: '85208715', label: 'Licenças' },
            retorno: { gid: '1453596213', label: 'Retornos' },
            prolongamento: { gid: '487474943', label: 'Prolongamentos' },
            reintegracao: { gid: '1756767590', label: 'Reintegrações' },
            metas: { gid: '1008047655', label: 'Metas' }
        };

        const MEMBERS_SHEET_ID = '1Y09nybDM7GdOMpO03QZyoh0UP1-Or0CYyV_shKh84Oc';
        const MEMBERS_GID = '1532718941';
        const TEACHERS_SHEET_ID = '1Y09nybDM7GdOMpO03QZyoh0UP1-Or0CYyV_shKh84Oc';
        const TEACHERS_GID = '217304322';
        const MENTORS_GID = '1804094902';
        const CAPS_GID = '577900401';
        const GRADS_GID = '496392430';
        const PROPOSALS_GID = '8488378';
        const RANKING_GID = '2111107582'; // NOVO GID

        // --- CLASSES CONFIGURATION ---
        const CLASSES_SHEET_ID = '1Y09nybDM7GdOMpO03QZyoh0UP1-Or0CYyV_shKh84Oc';
        const CLASSES_GID = '735153076';
        const CLASS_TYPES = ['APB', 'API', 'APA', 'AFP', 'AFO', 'CICE', 'AFCE', 'Av.CE'];

        const HIDDEN_COLUMNS = ['comprova', 'print', 'prova', 'link'];
        
        Chart.defaults.font.family = "'Inter', sans-serif";
        Chart.defaults.color = '#94a3b8';
        Chart.defaults.scale.grid.color = 'rgba(255,255,255,0.03)';
        Chart.defaults.plugins.tooltip.backgroundColor = '#1e293b';
        Chart.defaults.plugins.tooltip.titleColor = '#fff';
        Chart.defaults.plugins.tooltip.borderColor = 'rgba(93, 142, 163, 0.3)';
        Chart.defaults.plugins.tooltip.borderWidth = 1;
        Chart.defaults.plugins.tooltip.displayColors = false;

        let rawData = {}; 
        let membersData = null; 
        let teachersData = null; 
        let mentorsData = null;
        let capsData = null;
        let gradsData = null;
        let proposalsData = null;
        let rankingData = null;
        let classesData = null; 
        
        let charts = {}; 
        let currentChartTab = 'activity'; 
        let mainChartType = 'bar';
        let reasonChartType = 'bar'; 
        let classesChartType = 'bar'; 
        
        let visibleMembers = []; 
        let currentSearchMode = 'individual'; 
        let currentHistoryPage = 1; 
        let currentProposalsPage = 1; 
        let activeHistoryTab = 'movimentacoes'; 
        let historySearchTerm = ''; 
        const HISTORY_ITEMS_PER_PAGE = 5;

        // Classes Page State
        let currentClassesPage = 1;
        const CLASSES_PER_PAGE = 6;
        let activeClassFilter = 'ALL';

        document.addEventListener('DOMContentLoaded', async () => { 
            const storedMode = localStorage.getItem('aura_mode');
            if (storedMode === 'performance') { setMode('performance'); } else { setMode('turbo'); }

            if(document.body.classList.contains('performance-mode')) {
                document.getElementById('terminal-content').style.display = 'none';
                document.getElementById('terminal-loader-bar').style.display = 'none';
                document.getElementById('simple-loader-content').style.display = 'flex';
            } else {
                runTerminalLoader(); 
            }

            setupDateFilters(); 
            setupReportsDropdown();
            await fetchAllData(false); 
        });

        function toggleMode() {
            // Verifica o modo atual salvo ou assume 'turbo' como padrão
            const current = localStorage.getItem('aura_mode') || 'turbo';
            // Inverte a lógica
            const newMode = current === 'turbo' ? 'performance' : 'turbo';
            setMode(newMode);
        }

        function setMode(mode) {
            const body = document.body;
            const btn = document.getElementById('btn-mode-toggle');
            const icon = document.getElementById('mode-icon');

            if (mode === 'performance') {
                // Ativa modo Performance
                body.classList.add('performance-mode');
                localStorage.setItem('aura_mode', 'performance');
                
                // Atualiza visual do botão único
                if(icon) icon.className = 'fas fa-bolt'; // Ícone de Raio
                if(btn) {
                    btn.classList.add('active'); 
                    btn.title = "Modo Performance Ativo (Clique para Turbo)";
                    btn.style.color = "#fbbf24"; // Cor Amber (Amarelo) para destacar
                }

                // Ajuste dos loaders (mantendo lógica original)
                const term = document.getElementById('terminal-content');
                const bar = document.getElementById('terminal-loader-bar');
                const simple = document.getElementById('simple-loader-content');
                if(term) term.style.display = 'none';
                if(bar) bar.style.display = 'none';
                if(simple) simple.style.display = 'flex';

            } else {
                // Ativa modo Turbo
                body.classList.remove('performance-mode');
                localStorage.setItem('aura_mode', 'turbo');

                // Atualiza visual do botão único
                if(icon) icon.className = 'fas fa-rocket'; // Ícone de Foguete
                if(btn) {
                    btn.classList.remove('active'); // Remove fundo ativo se preferir
                    btn.title = "Modo Turbo Ativo (Clique para Performance)";
                    btn.style.color = ""; // Reseta cor para o padrão do tema
                }
            }
        }

        function runTerminalLoader() {
            const lines = [
                {t: "> INITIALIZING AURA KERNEL...", s: "status"},
                {t: "> ESTABLISHING SECURE CONNECTION...", s: "status"},
                {t: "> FETCHING DATABASE SHARDS...", s: "status"},
                {t: "> NORMALIZING USER VECTORS...", s: "status"},
                {t: "> RENDERING ANALYTICS MODULES...", s: "status"}
            ];
            const container = document.getElementById('terminal-content');
            let delay = 0;
            lines.forEach((line, i) => {
                setTimeout(() => {
                    container.innerHTML += `<div class="terminal-line">${line.t} <span class="${line.s}">[OK]</span></div>`;
                }, delay);
                delay += 350; 
            });
        }

        function reloadWithAnimation() {
            const btnIcon = document.getElementById('icon-reload');
            btnIcon.classList.add('fa-spin');
            fetchAllData(true).then(() => {
                setTimeout(() => { btnIcon.classList.remove('fa-spin'); }, 500);
            });
        }

        function setupDateFilters() {
            const y = document.getElementById('filter-year'), m = document.getElementById('filter-month');
            const now = new Date();
            const months = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
            
            // Generate Year Options
            let yOptions = `<option value="ALL">Todos</option>`;
            for(let i=now.getFullYear(); i>=2019; i--) yOptions += `<option value="${i}">${i}</option>`;
            y.innerHTML = yOptions;

            // Generate Month Options
            let mOptions = `<option value="ALL">Todos</option>`;
            months.forEach((mn,i) => mOptions += `<option value="${i}" ${i===now.getMonth()?'selected':''}>${mn}</option>`);
            m.innerHTML = mOptions;
            
            updateDateDisplay();
        }

        function updateDateDisplay() {
            const m = document.getElementById('filter-month');
            const y = document.getElementById('filter-year');
            
            let mText = m.options[m.selectedIndex].text;
            let yText = y.value === 'ALL' ? 'Todos os Anos' : y.value;
            if (m.value === 'ALL') mText = 'Todo o Período';

            const txt = `${mText} • ${yText}`;
            document.getElementById('current-date-display').innerText = txt;
            document.getElementById('report-filter-label').innerText = txt;
        }

        // --- FETCH GVIZ (JSONP Implementation) ---
        const fetchGviz = (sheetId, gid) => {
            return new Promise((resolve, reject) => {
                const callbackName = `gviz_callback_${Math.floor(Math.random() * 1000000)}_${Date.now()}`;
                
                // Create timeout
                const timeoutId = setTimeout(() => {
                    cleanup();
                    // Resolve with empty structure to prevent app crash, but log warning
                    console.warn(`GViz Timeout for GID ${gid}`);
                    resolve({ rows: [], cols: [] }); 
                }, 10000); // 10s timeout

                // Cleanup function
                const cleanup = () => {
                    clearTimeout(timeoutId);
                    delete window[callbackName];
                    const script = document.getElementById(callbackName);
                    if (script) script.remove();
                };

                // Define global callback
                window[callbackName] = (response) => {
                    cleanup();
                    if (response.status === 'error') {
                        console.error(`GViz Error for GID ${gid}:`, response.errors);
                        resolve({ rows: [], cols: [] });
                    } else {
                        resolve(response.table);
                    }
                };

                // Create and append script
                const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=responseHandler:${callbackName}&gid=${gid}&_t=${Date.now()}`;
                const script = document.createElement('script');
                script.src = url;
                script.id = callbackName;
                script.onerror = () => {
                    cleanup();
                    console.warn(`Failed to load script for GID ${gid}`);
                    resolve({ rows: [], cols: [] });
                };
                document.body.appendChild(script);
            });
        };

        async function fetchAllData(isReload = false) {
            toggleSkeleton(true);
            
            const analyticsPromise = Promise.all(Object.entries(SHEET_CONFIG).map(async ([key, config]) => {
                rawData[key] = await fetchGviz(SHEET_ID, config.gid);
            }));

            const membersPromise = (async () => { membersData = await fetchGviz(MEMBERS_SHEET_ID, MEMBERS_GID); })();
            const teachersPromise = (async () => { teachersData = await fetchGviz(TEACHERS_SHEET_ID, TEACHERS_GID); })();
            const mentorsPromise = (async () => { mentorsData = await fetchGviz(MEMBERS_SHEET_ID, MENTORS_GID); })();
            const capsPromise = (async () => { capsData = await fetchGviz(MEMBERS_SHEET_ID, CAPS_GID); })();
            const gradsPromise = (async () => { gradsData = await fetchGviz(MEMBERS_SHEET_ID, GRADS_GID); })();
            const proposalsPromise = (async () => { proposalsData = await fetchGviz(MEMBERS_SHEET_ID, PROPOSALS_GID); })();
            const rankingPromise = (async () => { rankingData = await fetchGviz(MEMBERS_SHEET_ID, RANKING_GID); })();
            const classesPromise = (async () => { classesData = await fetchGviz(CLASSES_SHEET_ID, CLASSES_GID); })();

            try {
                await Promise.all([analyticsPromise, membersPromise, teachersPromise, mentorsPromise, capsPromise, gradsPromise, proposalsPromise, rankingPromise, classesPromise]);
            } catch (err) {
                console.error("Critical error loading initial data:", err);
                showToast("Erro ao carregar dados. Verifique a conexão.", "error");
            }
            
            fetchAndRenderData();
            
            if (!isReload) {
                setTimeout(() => {
                    const loader = document.getElementById('data-loader');
                    if(loader) { loader.style.opacity = '0'; loader.style.visibility = 'hidden'; }
                }, 1000); 
            }
            toggleSkeleton(false);
        }

        function getStatsFor(year, month) {
            const flt = (rows) => rows ? rows.filter(r => {
                if(!r.c[0] || !r.c[0].v) return false;
                let d = (typeof r.c[0].v==='string' && r.c[0].v.includes('Date')) ? new Date(eval('new '+r.c[0].v)) : new Date(r.c[0].v);
                
                const yMatch = (year === 'ALL') || (d.getFullYear() === year);
                const mMatch = (month === 'ALL') || (d.getMonth() === month);
                return yMatch && mMatch;
            }) : [];
            const getRows = (k) => rawData[k] ? rawData[k].rows : [];

            const d = { 
                ent: flt(getRows('entrada')), sai: flt(getRows('saida')), exp: flt(getRows('expulsao')), 
                rei: flt(getRows('reintegracao')), pro: flt(getRows('promo_reba')), adv: flt(getRows('advertencia')), 
                lic: flt(getRows('licencas')), ret: flt(getRows('retorno')), prol: flt(getRows('prolongamento')) 
            };
            
            const stats = {
                entries: d.ent.length, exits: d.sai.length, expulsions: d.exp.length, reints: d.rei.length,
                promos: d.pro.filter(r => r.c[1]?.v?.toLowerCase().includes('promo')).length,
                rebas: d.pro.filter(r => r.c[1]?.v?.toLowerCase().includes('rebaix')).length,
                warns: d.adv.length,
                licencas: d.lic.filter(r => r.c[1]?.v?.toLowerCase().includes('licen')).length,
                reservas: d.lic.filter(r => r.c[1]?.v?.toLowerCase().includes('reserva')).length,
                retornos: d.ret.length, prolongamentos: d.prol.length, warnReasons: {}
            };
            d.adv.forEach(r => { const k = r.c[3]?.v || 'Não especificado'; stats.warnReasons[k] = (stats.warnReasons[k]||0)+1; });
            
            stats.totalIn = stats.entries + stats.reints; stats.totalOut = stats.exits + stats.expulsions;
            stats.balance = stats.totalIn - stats.totalOut;
            stats.retention = stats.totalIn > 0 ? ((1 - (stats.totalOut / stats.totalIn)) * 100) : 0;
            if(stats.retention < 0) stats.retention = 0;
            return stats;
        }

        function fetchAndRenderData() {
            updateDateDisplay();
            const yearInput = document.getElementById('filter-year').value;
            const monthInput = document.getElementById('filter-month').value;
            
            const year = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
            const month = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);
            const months = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
            
            const current = getStatsFor(year, month);
            
            // Previous Logic (Simplified for 'ALL' case)
            let previous = { entries:0, exits:0, totalOut:0, retention:0, balance:0 };
            if (year !== 'ALL' && month !== 'ALL') {
                let prevM = month - 1; let prevY = year;
                if(prevM < 0) { prevM = 11; prevY = year - 1; }
                previous = getStatsFor(prevY, prevM);
            }

            updateKPIs(current, previous);
            renderMainChart(current);
            renderReasonChart(current);
            renderCounts(current);
            updateAura(current, previous, (month === 'ALL' ? 'Período' : months[month]), 'Mês Anterior');

            const activeSheet = document.getElementById('sheet-selector').value;
            if(!document.getElementById('page-relatorios').classList.contains('hidden')) renderReportTable(activeSheet);

            if(!document.getElementById('page-aulas').classList.contains('hidden')) renderClassesPage();
            if(!document.getElementById('page-advertencias').classList.contains('hidden')) renderWarningsPage();
        }

        function updateKPIs(curr, prev) {
            // 1. Verifica se o usuário selecionou "Todos" (ALL)
            const yearInput = document.getElementById('filter-year').value;
            const monthInput = document.getElementById('filter-month').value;
            const isAllSelected = yearInput === 'ALL' || monthInput === 'ALL';

            const renderTrend = (id, cVal, pVal, inverse = false) => {
                const el = document.getElementById(id);
                
                // 2. REGRA DE OURO: Se selecionou "Todos" ou não tem dados anteriores, esconde a pílula.
                // Não faz sentido mostrar "tendência" de todo o histórico.
                if (isAllSelected || pVal === undefined || pVal === null) { 
                    el.style.display = 'none'; 
                    return; 
                }
                
                // Se ambos forem zero, também esconde
                if (cVal === 0 && pVal === 0) {
                    el.style.display = 'none';
                    return;
                }

                el.style.display = 'flex';
                
                let diff = cVal - pVal;
                let pct = 0;

                // 3. Matemática Segura (Evita o erro "Infinity" ou "NaN")
                if (pVal === 0) {
                    // Se o mês anterior foi 0 e o atual teve algo, consideramos 100% de aumento simbólico
                    pct = cVal > 0 ? 100 : 0; 
                } else {
                    pct = ((diff / pVal) * 100).toFixed(0);
                }

                // 4. Define cores (Verde/Vermelho)
                // Inverse true: Para coisas ruins (ex: Saídas). Se subir (diff > 0), é VERMELHO.
                // Inverse false: Para coisas boas (ex: Entradas). Se subir, é VERDE.
                let isGood = inverse ? diff <= 0 : diff >= 0;
                
                el.className = `kpi-pill ${isGood ? 'up' : 'down'}`;
                
                // Define a seta (sempre aponta a direção matemática)
                const arrowIcon = diff >= 0 ? 'up' : 'down';
                
                el.innerHTML = `<i class="fas fa-arrow-${arrowIcon}"></i> ${Math.abs(pct)}%`;
            };

            // Atualiza os Textos Principais
            document.getElementById('kpi-balance').innerText = (curr.balance > 0 ? '+' : '') + curr.balance;
            document.getElementById('kpi-balance').style.color = curr.balance >= 0 ? '#5d8ea3' : '#f87171';
            
            const retDisplay = isNaN(curr.retention) ? 0 : curr.retention.toFixed(0);
            document.getElementById('kpi-retention').innerText = retDisplay + '%';
            
            document.getElementById('stat-entries').innerText = curr.entries;
            document.getElementById('stat-exits').innerText = curr.totalOut;

            // Chama a função de renderizar as pílulas
            renderTrend('trend-retention', curr.retention, prev.retention);
            renderTrend('trend-balance', curr.balance, prev.balance);
            renderTrend('trend-entries', curr.entries, prev.entries);
            renderTrend('trend-exits', curr.totalOut, prev.totalOut, true); // true = inverso
        }

        function updateAura(c, p, currMonthName, prevMonthName) {
            let insights = [];
            const add = (txt, type='neutral') => {
                let icon = 'fa-info-circle';
                let borderClass = 'border-l-4 border-slate-500';
                if(type === 'good') { icon = 'fa-arrow-trend-up'; borderClass = 'border-l-4 border-emerald-400'; }
                if(type === 'bad') { icon = 'fa-circle-exclamation'; borderClass = 'border-l-4 border-rose-400'; }
                if(type === 'neutral') { icon = 'fa-chart-simple'; borderClass = 'border-l-4 border-blue-400'; }
                insights.push(`<div class="insight-card ${borderClass}"><i class="fas ${icon} insight-icon"></i> ${txt}</div>`);
            };

            if(c.balance > 0) add(`O saldo é positivo com <strong>+${c.balance}</strong> membros.`, 'good');
            else if (c.balance < 0) add(`Déficit de <strong>${c.balance}</strong> membros neste período.`, 'bad');
            else add(`O fluxo de membros está estável.`, 'neutral');
            
            if (p.entries > 0) {
                if(c.entries > p.entries) add(`As entradas subiram! Foram <strong>${c.entries - p.entries}</strong> a mais que anteriormente.`, 'good');
                else if (c.entries < p.entries) add(`Queda nas entradas em relação ao período anterior.`, 'bad');
            }
            
            if(c.expulsions > 5) add(`Taxa de expulsões elevada: ${c.expulsions} casos.`, 'bad');
            if(c.promos > 0) add(`<strong>${c.promos}</strong> membros foram promovidos.`, 'good');
            if(c.retention < 50 && c.totalIn > 0) add(`A retenção está crítica (${c.retention.toFixed(0)}%).`, 'bad');
            
            document.getElementById('aura-output').innerHTML = insights.join('');
        }

        function toggleChartType() {
            mainChartType = mainChartType === 'bar' ? 'line' : 'bar';
            document.getElementById('chart-type-icon').className = mainChartType === 'bar' ? 'fas fa-chart-bar' : 'fas fa-chart-line';
            renderMainChart(null);
        }

        function toggleReasonChartType() {
            reasonChartType = reasonChartType === 'bar' ? 'pie' : 'bar';
            document.getElementById('reason-chart-icon').className = reasonChartType === 'bar' ? 'fas fa-chart-pie' : 'fas fa-chart-bar'; 
            renderReasonChart(null);
        }

        function renderMainChart(s) {
            if(!s) {
                const yearInput = document.getElementById('filter-year').value;
                const monthInput = document.getElementById('filter-month').value;
                const year = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
                const month = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);
                s = getStatsFor(year, month);
            }
            
            const ctx = document.getElementById('mainChart').getContext('2d');
            if(charts.main) charts.main.destroy();
            let l, d, c;
            if(currentChartTab === 'activity') { l=['Entradas','Saídas','Expulsões','Reinteg.']; d=[s.entries, s.exits, s.expulsions, s.reints]; c=['#5d8ea3','#f87171','#ef4444','#79a8c3']; }
            else if(currentChartTab === 'leaves') { l=['Licenças','Retornos','Prolong.']; d=[s.licencas, s.retornos, s.prolongamentos]; c=['#64748b','#5d8ea3','#94a3b8']; }
            else { l=['Promoções','Rebaixam.']; d=[s.promos, s.rebas]; c=['#79a8c3','#ef4444']; }
            
            const dsConfig = { data: d, backgroundColor: c, borderColor: mainChartType === 'line' ? '#5d8ea3' : undefined, borderWidth: mainChartType === 'line' ? 3 : 0, borderRadius: 6, tension: 0.4, fill: mainChartType === 'line', pointBackgroundColor: '#181b21', pointBorderColor: '#fff', pointRadius: 6 };
            if(mainChartType === 'line') dsConfig.backgroundColor = (ctx) => { const g = ctx.chart.ctx.createLinearGradient(0,0,0,300); g.addColorStop(0,'rgba(93,142,163,0.4)'); g.addColorStop(1,'rgba(93,142,163,0)'); return g; };

            charts.main = new Chart(ctx, { type: mainChartType, data: { labels: l, datasets: [dsConfig] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } } });
        }

        function renderReasonChart(s) {
            if(!s) {
                const yearInput = document.getElementById('filter-year').value;
                const monthInput = document.getElementById('filter-month').value;
                const year = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
                const month = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);
                s = getStatsFor(year, month);
            }
            
            const ctx = document.getElementById('chartReasons').getContext('2d');
            if(charts.reasons) charts.reasons.destroy();
            const data = Object.entries(s.warnReasons).sort((a,b)=>b[1]-a[1]).slice(0,5);
            
            const config = {
                type: reasonChartType,
                data: { 
                    labels: data.map(x=>x[0].length>20?x[0].substring(0,20)+'...':x[0]), 
                    datasets: [{ 
                        data: data.map(x=>x[1]), 
                        backgroundColor: reasonChartType === 'pie' 
                            ? ['#5d8ea3', '#79a8c3', '#94a3b8', '#334155', '#1e293b'] 
                            : (ctx)=>{const g=ctx.chart.ctx.createLinearGradient(0,0,200,0);g.addColorStop(0,'#5d8ea3');g.addColorStop(1,'#79a8c3');return g;},
                        borderRadius: 4, 
                        barThickness: 20,
                        borderWidth: 0
                    }] 
                }, 
                options: { 
                    responsive: true, 
                    maintainAspectRatio: false, 
                    layout: { padding: 20 }, // Added padding to prevent leaking
                    plugins: { 
                        legend: { display: reasonChartType === 'pie', position: 'right', labels: { color: '#94a3b8', font: { size: 10 } } } 
                    } 
                } 
            };

            if (reasonChartType === 'bar') {
                config.options.indexAxis = 'y';
                config.options.scales = { x: { display: false }, y: { grid: { display: false }, ticks: { color: '#cbd5e1' } } };
            } else {
                config.options.scales = { x: { display: false }, y: { display: false } };
            }

            charts.reasons = new Chart(ctx, config);
        }

        function renderCounts(s) {
            const div = document.getElementById('detailed-counts-grid');
            const items = [{l:'Entradas',v:s.entries,s:'accent-blue'},{l:'Saídas',v:s.exits,s:'accent-neutral'},{l:'Reinteg.',v:s.reints,s:'accent-blue'},{l:'Expulsões',v:s.expulsions,s:'accent-neutral'},{l:'Promoções',v:s.promos,s:'accent-blue'},{l:'Rebaixam.',v:s.rebas,s:'accent-neutral'},{l:'Licenças',v:s.licencas,s:'accent-neutral'},{l:'Reservas',v:s.reservas,s:'accent-neutral'},{l:'Retornos',v:s.retornos,s:'accent-blue'},{l:'Prolong.',v:s.prolongamentos,s:'accent-neutral'},{l:'Advertên.',v:s.warns,s:'accent-warn'}];
            div.innerHTML = items.map(i => `<div class="stat-tile ${i.s}"><span class="stat-val">${i.v}</span><span class="stat-lbl">${i.l}</span></div>`).join('');
        }

        function setupReportsDropdown() {
            document.getElementById('sheet-selector').innerHTML = Object.entries(SHEET_CONFIG).map(([k,c]) => `<option value="${k}">${c.label}</option>`).join('');
        }

        function filterReportTable() {
            const f = document.getElementById('report-search').value.toUpperCase();
            const tr = document.getElementById('report-table').getElementsByTagName('tr');
            for (let i = 1; i < tr.length; i++) {
                let v = false; const tds = tr[i].getElementsByTagName('td');
                for (let j = 0; j < tds.length; j++) { if (tds[j] && tds[j].innerText.toUpperCase().indexOf(f) > -1) { v = true; break; } }
                tr[i].style.display = v ? "" : "none";
            }
        }

        function renderReportTable(key) {
            const data = rawData[key];
            const tbody = document.getElementById('report-body');
            const thead = document.getElementById('report-head');
            
            const yearInput = document.getElementById('filter-year').value;
            const monthInput = document.getElementById('filter-month').value;
            const fYear = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
            const fMonth = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);
            
            document.getElementById('report-search').value = '';

            if(!data || !data.rows) {
                tbody.innerHTML = '<tr><td colspan="10" class="text-center py-4 text-slate-500">Sem dados.</td></tr>';
                document.getElementById('report-count').innerText = "0 registros";
                return;
            }

            let hiddenIndices = [];
            if(data.cols) data.cols.forEach((c,i) => { if(HIDDEN_COLUMNS.some(t => (c.label||c.id||'').toLowerCase().includes(t))) hiddenIndices.push(i); });
            if(data.cols) thead.innerHTML = data.cols.map((c,i) => hiddenIndices.includes(i) ? '' : `<th>${c.label||c.id}</th>`).join('');

            const filtered = data.rows.filter(r => {
                if(!r.c[0] || !r.c[0].v) return false;
                let d = (typeof r.c[0].v==='string' && r.c[0].v.includes('Date')) ? new Date(eval('new '+r.c[0].v)) : new Date(r.c[0].v);
                
                const yMatch = (fYear === 'ALL') || (d.getFullYear() === fYear);
                const mMatch = (fMonth === 'ALL') || (d.getMonth() === fMonth);
                return yMatch && mMatch;
            });
            
            document.getElementById('report-count').innerText = `${filtered.length} registros`;
            if (filtered.length === 0) { tbody.innerHTML = '<tr><td colspan="10" class="text-center py-8 text-slate-500">Nenhum registro.</td></tr>'; return; }

            const rows = filtered.slice().reverse().slice(0, 200);
            tbody.innerHTML = rows.map(r => `<tr>${r.c.map((c,i) => {
                if(hiddenIndices.includes(i)) return '';
                let v = c ? (c.f||c.v) : '';
                if(typeof v==='string' && v.includes('Date')) try { v = new Date(eval('new '+v)).toLocaleDateString('pt-BR'); } catch(e){}
                return `<td>${v}</td>`;
            }).join('')}</tr>`).join('');
        }

        function switchMainChart(t) {
            currentChartTab = t;
            document.querySelectorAll('#tab-activity,#tab-career,#tab-leaves').forEach(e => { e.classList.remove('bg-white/10','text-white','shadow-sm'); e.classList.add('text-slate-400'); });
            document.getElementById('tab-'+t).classList.remove('text-slate-400');
            document.getElementById('tab-'+t).classList.add('bg-white/10','text-white','shadow-sm');
            fetchAndRenderData();
        }

        function toggleSkeleton(show) {
            document.querySelectorAll('.sk-target').forEach(el => { if(show) el.innerHTML = '<div class="h-8 w-16 bg-white/5 animate-pulse rounded"></div>'; });
        }

        function switchPage(p) {
            document.querySelectorAll('.content-area > div').forEach(e => e.classList.add('hidden'));
            const t = document.getElementById('page-'+p); if(t) t.classList.remove('hidden');
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            const target = event && event.currentTarget;
            if (target && !target.classList.contains('mode-btn')) {
                document.querySelectorAll('.nav-btn:not(.mode-btn)').forEach(b => b.classList.remove('active'));
                target.classList.add('active');
            } else {
                 // Fallback for direct calls
                 const btn = document.querySelector(`button[onclick="switchPage('${p}')"]`);
                 if(btn) {
                     document.querySelectorAll('.nav-btn:not(.mode-btn)').forEach(b => b.classList.remove('active'));
                     btn.classList.add('active');
                 }
            }
            if(p === 'relatorios') renderReportTable(document.getElementById('sheet-selector').value);
            if(p === 'aulas') renderClassesPage();
            if(p === 'advertencias') renderWarningsPage();
            if(p === 'propostas') renderProposalsFullPage();
            if(p === 'ranking') renderRankingPage(); 
        }

        function changeWarningsPage(dir) {
            currentWarningsPage += dir;
            renderWarningsPage();
        }

function renderWarningsPage() {
    const ciaData = rawData['advertencia'];
    const subData = rawData['infra_sub'];
    if (!ciaData && !subData) return;

    const yearInput = document.getElementById('filter-year').value;
    const monthInput = document.getElementById('filter-month').value;
    const year = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
    const month = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);
    const search = document.getElementById('warnings-search').value.toLowerCase();
    const tbody = document.getElementById('warnings-table-body');
    const pagination = document.getElementById('warnings-pagination');

    let allRows = [];

    // Helper to parse rows
    const processRow = (r, type) => {
        if (!r.c[0] || !r.c[0].v) return null;
        let d = parseDate(r.c[0].v);
        if (!d) return null;

        const yMatch = (year === 'ALL') || (d.getFullYear() === year);
        const mMatch = (month === 'ALL') || (d.getMonth() === month);

        if (!yMatch || !mMatch) return null;

        let nickname, reason, officer, extra;

        if (type === 'CIA') {
            nickname = r.c[1]?.v || '-';
            reason = r.c[2]?.v || '-';
            officer = r.c[3]?.v || '-';
            extra = r.c[4] ? '' + formatDateVal(r.c[4].v) : '-';
        } else {
            reason = r.c[1]?.v || '-';
            nickname = r.c[2]?.v || '-';
            officer = r.c[3]?.v || '-';
            extra = r.c[4] ? '' + formatDateVal(r.c[4].v) : '-';
        }

        const txt = (nickname + reason + officer).toLowerCase();
        if (search && !txt.includes(search)) return null;

        return { type, date: d, nickname, reason, officer, extra };
    };

    if (ciaData && ciaData.rows) ciaData.rows.forEach(r => { const p = processRow(r, 'CIA'); if (p) allRows.push(p); });
    if (subData && subData.rows) subData.rows.forEach(r => { const p = processRow(r, 'SUB'); if (p) allRows.push(p); });

    // Sort Descending
    allRows.sort((a, b) => b.date - a.date);
    document.getElementById('warnings-count').innerText = `${allRows.length} registros`;

    // --- PAGINATION LOGIC ---
    const totalPages = Math.ceil(allRows.length / WARNINGS_PER_PAGE);
    if (currentWarningsPage < 1) currentWarningsPage = 1;
    if (currentWarningsPage > totalPages && totalPages > 0) currentWarningsPage = totalPages;
    // Se a busca mudou e reduziu as páginas, reseta se estiver "fora"
    if (totalPages === 0) currentWarningsPage = 1;

    const start = (currentWarningsPage - 1) * WARNINGS_PER_PAGE;
    const visibleRows = allRows.slice(start, start + WARNINGS_PER_PAGE);

    // Render Table
    if (allRows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-slate-500">Nenhum registro encontrado.</td></tr>';
        pagination.innerHTML = '';
    } else {
        tbody.innerHTML = visibleRows.map(r => `
            <tr>
                <td><span class="text-[0.65rem] font-bold px-2 py-1 rounded ${r.type === 'CIA' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}">${r.type}</span></td>
                <td>${r.date.toLocaleDateString('pt-BR')}</td>
                <td class="font-bold text-white">${r.nickname}</td>
                <td>${r.reason}</td>
                <td>${r.officer}</td>
                <td class="text-xs text-slate-400">${r.extra}</td>
            </tr>
        `).join('');

        // Render Pagination Controls
        if (totalPages > 1) {
            pagination.innerHTML = `
                <button class="h-page-btn" onclick="changeWarningsPage(-1)" ${currentWarningsPage === 1 ? 'disabled' : ''}>
                    <i class="fas fa-chevron-left"></i>
                </button>
                <span class="text-xs text-slate-500 self-center mx-2">${currentWarningsPage}/${totalPages}</span>
                <button class="h-page-btn" onclick="changeWarningsPage(1)" ${currentWarningsPage === totalPages ? 'disabled' : ''}>
                    <i class="fas fa-chevron-right"></i>
                </button>
            `;
        } else {
            pagination.innerHTML = '';
        }
    }

    renderWarningsCharts(allRows); // Passa todas as linhas para os gráficos manterem a precisão global
}

        function renderWarningsCharts(rows) {
            // Chart 1: Distribution (Bar Chart - Corrigido)
            const ctx1 = document.getElementById('chartWarningsType').getContext('2d');
            let ciaCount = 0, subCount = 0;
            rows.forEach(r => r.type === 'CIA' ? ciaCount++ : subCount++);
            
            if(charts.warnType) charts.warnType.destroy();
            charts.warnType = new Chart(ctx1, {
                type: 'bar', // Voltamos para barras
                data: {
                    labels: ['Infrações CIA', 'Infrações Subgrupos'],
                    datasets: [{
                        label: 'Total',
                        data: [ciaCount, subCount],
                        // Cores translúcidas com borda sólida (Estilo "Linhas e Barras")
                        backgroundColor: ['rgba(248, 113, 113, 0.15)', 'rgba(251, 191, 36, 0.15)'],
                        borderColor: ['#f87171', '#fbbf24'],
                        borderWidth: 2,
                        borderRadius: 8, // Bordas arredondadas modernas
                        barPercentage: 0.5 // Deixa as barras mais finas e centralizadas
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false, // ESSENCIAL: Impede que o gráfico estoure a altura da div
                    plugins: { 
                        legend: { display: false }, // Remove a legenda pois o eixo X já identifica
                        tooltip: {
                            backgroundColor: '#1e293b',
                            titleColor: '#fff',
                            bodyColor: '#cbd5e1',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderWidth: 1
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'rgba(255,255,255,0.05)' },
                            ticks: { color: '#64748b', stepSize: 1 }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: '#fff', font: { weight: '600' } }
                        }
                    }
                }
            });

            // Chart 2: Top Offenders (Bar)
            const ctx2 = document.getElementById('chartWarningsTop').getContext('2d');
            const counts = {};
            rows.forEach(r => counts[r.nickname] = (counts[r.nickname] || 0) + 1);
            
            const sorted = Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0, 5);
            
            if(charts.warnTop) charts.warnTop.destroy();
            charts.warnTop = new Chart(ctx2, {
                type: 'bar',
                data: {
                    labels: sorted.map(x => x[0]),
                    datasets: [{
                        label: 'Infrações',
                        data: sorted.map(x => x[1]),
                        backgroundColor: '#5d8ea3',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    scales: {
                        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { stepSize: 1 } },
                        y: { grid: { display: false }, ticks: { color: '#fff' } }
                    },
                    plugins: { legend: { display: false } }
                }
            });
        }

        /* --- CLASSES PAGE LOGIC --- */
        
        function parseDate(v) {
            if(!v) return null;
            if(typeof v === 'string' && v.includes('Date')) {
                try { return new Date(eval('new '+v)); } catch(e){ return null; }
            }
            return new Date(v);
        }

        function formatTime(d) {
            if(!d) return '-';
            return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        }

        function filterClassesByType(type) {
            activeClassFilter = type;
            currentClassesPage = 1;
            document.querySelectorAll('.class-filter-btn').forEach(b => b.classList.remove('active'));
            // Find button by text content
            document.querySelectorAll('.class-filter-btn').forEach(b => {
                if(b.innerText === (type === 'ALL' ? 'Todos' : type)) b.classList.add('active');
            });
            renderClassesTable();
        }

        function toggleClassesChartType() {
            classesChartType = classesChartType === 'bar' ? 'line' : 'bar';
            document.getElementById('classes-chart-icon').className = classesChartType === 'bar' ? 'fas fa-chart-bar' : 'fas fa-chart-line';
            renderClassesChart(null); // Will re-fetch context data inside
        }

        function changeClassesPage(dir) {
            currentClassesPage += dir;
            renderClassesTable();
        }

        function renderClassesPage() {
            // Handle scenario where classesData failed to load
            if(!classesData || !classesData.rows) {
                document.getElementById('classes-cards-container').innerHTML = '';
                document.getElementById('classes-table-body').innerHTML = '<tr><td colspan="6" class="text-center py-8 text-slate-500">Dados de aulas não disponíveis.</td></tr>';
                return;
            }

            const yearInput = document.getElementById('filter-year').value;
            const monthInput = document.getElementById('filter-month').value;
            const year = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
            const month = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);

            // Filter data for selected Year/Month
            const monthlyClasses = classesData.rows.filter(r => {
                if(!r.c[0] || !r.c[0].v) return false;
                let d = parseDate(r.c[0].v);
                
                if (!d) return false; // Fix: Ensure date object exists before accessing methods

                const yMatch = (year === 'ALL') || (d.getFullYear() === year);
                const mMatch = (month === 'ALL') || (d.getMonth() === month);
                return yMatch && mMatch;
            }).map(r => {
                // Map columns: A=0(Start), B=1(End), C=2(Prof), D=3(Student), E=4(Class), F=5(Status)
                return {
                    start: parseDate(r.c[0]?.v),
                    end: parseDate(r.c[1]?.v),
                    prof: r.c[2]?.v || '-',
                    student: r.c[3]?.v || '-',
                    type: r.c[4]?.v || 'Outros',
                    status: r.c[5]?.v || '-'
                };
            });

            // 1. Render Chart (Daily Volume)
            renderClassesChart(monthlyClasses);

            // 2. Render Cards (Counts by Type)
            renderClassesCards(monthlyClasses);

            // 3. Render Table
            renderClassesTable(monthlyClasses);
        }

        function renderClassesChart(data) {
            // If data is null, fetch it (re-render scenario)
            if(!data) {
                const yearInput = document.getElementById('filter-year').value;
                const monthInput = document.getElementById('filter-month').value;
                const year = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
                const month = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);
                
                 if(classesData && classesData.rows) {
                    data = classesData.rows.filter(r => {
                        let d = parseDate(r.c[0]?.v);
                        if (!d) return false; // Fix: Ensure date object exists

                        const yMatch = (year === 'ALL') || (d.getFullYear() === year);
                        const mMatch = (month === 'ALL') || (d.getMonth() === month);
                        return yMatch && mMatch;
                    }).map(r => ({ start: parseDate(r.c[0]?.v) }));
                 } else { data = []; }
            }

            const ctx = document.getElementById('classesChart').getContext('2d');
            if(charts.classes) charts.classes.destroy();
            
            const daysInMonth = 31; 
            const labels = Array.from({length: daysInMonth}, (_, i) => i + 1);
            const counts = new Array(daysInMonth).fill(0);

            data.forEach(c => {
                if(c.start) counts[c.start.getDate() - 1]++;
            });

            const dsConfig = {
                label: 'Aulas Realizadas',
                data: counts,
                backgroundColor: classesChartType === 'line' ? (c) => {
                    const g = c.chart.ctx.createLinearGradient(0,0,0,300);
                    g.addColorStop(0, 'rgba(93, 142, 163, 0.4)');
                    g.addColorStop(1, 'rgba(93, 142, 163, 0)');
                    return g;
                } : '#5d8ea3',
                borderColor: '#5d8ea3',
                borderWidth: 2,
                borderRadius: 4,
                tension: 0.3,
                fill: classesChartType === 'line',
                pointBackgroundColor: '#181b21',
                pointBorderColor: '#fff',
                pointRadius: 4
            };

            charts.classes = new Chart(ctx, {
                type: classesChartType,
                data: { labels: labels, datasets: [dsConfig] },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { stepSize: 1 } },
                        x: { grid: { display: false } }
                    },
                    plugins: { legend: { display: false } }
                }
            });
        }

        function renderClassesCards(data) {
            const container = document.getElementById('classes-cards-container');
            
            // Count by type
            const counts = {};
            let total = 0;
            CLASS_TYPES.forEach(t => counts[t] = 0);
            
            data.forEach(d => {
                const t = d.type.trim();
                total++;
                if(counts.hasOwnProperty(t)) counts[t]++;
                else {
                    const match = CLASS_TYPES.find(ct => t.includes(ct));
                    if(match) counts[match]++;
                }
            });

            let html = `
                <div class="class-stat-card" style="border-color: rgba(93, 142, 163, 0.3); background: rgba(93, 142, 163, 0.05);">
                    <span class="class-stat-value" style="color: #79a8c3;">${total}</span>
                    <span class="class-stat-label">TOTAL</span>
                </div>
            `;

            html += CLASS_TYPES.map(type => `
                <div class="class-stat-card">
                    <span class="class-stat-value">${counts[type]}</span>
                    <span class="class-stat-label">${type}</span>
                </div>
            `).join('');
            
            container.innerHTML = html;
        }

        function renderClassesTable(preFilteredData) {
            const yearInput = document.getElementById('filter-year').value;
            const monthInput = document.getElementById('filter-month').value;
            const year = yearInput === 'ALL' ? 'ALL' : parseInt(yearInput);
            const month = monthInput === 'ALL' ? 'ALL' : parseInt(monthInput);
            
            const search = document.getElementById('classes-search').value.toLowerCase();
            const tbody = document.getElementById('classes-table-body');
            const pagination = document.getElementById('classes-pagination');

            // 1. Base Filter (Date) - Reuse preFilteredData if available to save time, else raw
            let data = preFilteredData;
            if(!data && classesData && classesData.rows) {
                 data = classesData.rows.filter(r => {
                    let d = parseDate(r.c[0]?.v);
                    if (!d) return false; // Fix: Ensure date object exists before accessing methods
                    
                    const yMatch = (year === 'ALL') || (d.getFullYear() === year);
                    const mMatch = (month === 'ALL') || (d.getMonth() === month);
                    return yMatch && mMatch;
                }).map(r => ({
                    start: parseDate(r.c[0]?.v),
                    end: parseDate(r.c[1]?.v),
                    prof: r.c[2]?.v || '-',
                    student: r.c[3]?.v || '-',
                    type: r.c[4]?.v || 'Outros',
                    status: r.c[5]?.v || '-'
                }));
            }
            if(!data) data = [];

            // 2. Type Filter & Search Filter
            let filtered = data.filter(item => {
                const typeMatch = activeClassFilter === 'ALL' || item.type.includes(activeClassFilter);
                const searchMatch = !search || item.prof.toLowerCase().includes(search) || item.student.toLowerCase().includes(search);
                return typeMatch && searchMatch;
            });

            // Sort Descending Date
            filtered.sort((a,b) => b.start - a.start);

            // 3. Pagination
            const totalPages = Math.ceil(filtered.length / CLASSES_PER_PAGE);
            if (currentClassesPage < 1) currentClassesPage = 1;
            if (currentClassesPage > totalPages && totalPages > 0) currentClassesPage = totalPages;
            
            const start = (currentClassesPage - 1) * CLASSES_PER_PAGE;
            const visible = filtered.slice(start, start + CLASSES_PER_PAGE);

            if(filtered.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-slate-500">Nenhuma aula encontrada.</td></tr>';
                pagination.innerHTML = '';
                return;
            }

            tbody.innerHTML = visible.map(item => {
                let statusClass = 'text-slate-400';
                let statusBg = '';
                let statusText = item.status || '-';
                const sLower = statusText.toLowerCase();

                if (sLower.includes('aprov')) {
                    statusClass = 'text-emerald-400';
                    statusBg = 'bg-emerald-400/10';
                } else if (sLower.includes('reprov')) {
                    statusClass = 'text-red-400';
                    statusBg = 'bg-red-400/10';
                } else if (sLower.startsWith('caiu') || sLower.startsWith('saiu')) {
                    statusClass = 'text-amber-400';
                    statusBg = 'bg-amber-400/10';
                }

                return `
                <tr>
                    <td>${item.start ? item.start.toLocaleDateString('pt-BR') + ' ' + formatTime(item.start) : '-'}</td>
                    <td>${item.end ? formatTime(item.end) : '-'}</td>
                    <td>${item.prof}</td>
                    <td>${item.student}</td>
                    <td><span class="font-bold text-brand-light">${item.type}</span></td>
                    <td><span class="text-xs font-bold uppercase ${statusClass} ${statusBg} px-2 py-1 rounded">${statusText}</span></td>
                </tr>
            `}).join('');

            if(totalPages > 1) {
                pagination.innerHTML = `
                    <button class="h-page-btn" onclick="changeClassesPage(-1)" ${currentClassesPage === 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <span class="text-xs text-slate-500 self-center">Página ${currentClassesPage} de ${totalPages}</span>
                    <button class="h-page-btn" onclick="changeClassesPage(1)" ${currentClassesPage === totalPages ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                `;
            } else {
                pagination.innerHTML = '';
            }
        }

        /* --- MEMBERS FUNCTIONALITY --- */
        function setSearchMode(mode) {
            currentSearchMode = mode;
            const btnInd = document.getElementById('btn-mode-individual');
            const btnCol = document.getElementById('btn-mode-collective');
            const hint = document.getElementById('search-hint');
            const container = document.getElementById('members-view-area');

            if(mode === 'individual') {
                btnInd.classList.add('active');
                btnCol.classList.remove('active');
                hint.innerText = "Visualizando perfil completo (Substitui anterior).";
                container.classList.remove('members-grid');
                container.classList.add('w-full', 'h-full');
            } else {
                btnCol.classList.add('active');
                btnInd.classList.remove('active');
                hint.innerText = "Adicione múltiplos membros para comparar.";
                container.classList.add('members-grid');
                container.classList.remove('w-full', 'h-full');
            }
            
            // Limpa a tela ao trocar de modo para evitar layouts quebrados misturados
            visibleMembers = [];
            renderMembersGrid();
        }

        function handleMemberSearch(e) {
            if (e.key === 'Enter') addMemberToView();
        }
        
        function checkNameMatch(cellValue, cleanedSearchTerm) {
            if (!cellValue) return false;
                const cellStr = cellValue.toString().toLowerCase();
    
            
            if (cellStr.trim() === cleanedSearchTerm) return true;
            
            // Handle slashes
            if (cellStr.includes('/')) {
                const parts = cellStr.split('/').map(p => p.trim());
                return parts.includes(cleanedSearchTerm);
            }
            
            return false;
        }

        function addMemberToView() {
    const input = document.getElementById('member-search-input');
    const nickname = input.value.trim().toLowerCase(); 
    if(!nickname) return;

    // LIMITE DE 4 MEMBROS
    if (currentSearchMode === 'collective' && visibleMembers.length >= 4) {
        // Permite re-pesquisar alguém que já está na tela para atualizar dados, mas impede novos.
        const exists = visibleMembers.some(m => m.nickname.toLowerCase() === nickname);
        if (!exists) {
            alert('Limite de comparação atingido (Máx: 4). Remova um membro antes de adicionar outro.');
            return;
        }
    }

    const memberData = findMemberData(nickname);
    if(memberData) {
        currentHistoryPage = 1;
        currentProposalsPage = 1; 
        activeHistoryTab = 'movimentacoes';
        historySearchTerm = '';
        
        memberData.history = getMemberHistory(nickname, rawData);
        
        const now = new Date();
        memberData.infractions = memberData.history.filter(h => 
            (String(h.typeRaw).includes('Advert') || String(h.typeRaw).includes('Infra')) &&
            h.active === true
        );
        
        memberData.proposals = getMemberProposals(nickname);
        memberData.goalsHistory = getMemberGoals(nickname);
        memberData.metaGoal = getRoleGoal(nickname, memberData.cargo);

        if(currentSearchMode === 'individual') {
            visibleMembers = [memberData];
        } else {
            if(!visibleMembers.some(m => m.nickname.toLowerCase() === memberData.nickname.toLowerCase())) {
                visibleMembers.push(memberData);
            }
        }
        
        renderMembersGrid();
        input.value = '';
    } else {
        alert('Membro não encontrado!');
    }
}

        function removeMember(nickname) {
            visibleMembers = visibleMembers.filter(m => m.nickname !== nickname);
            renderMembersGrid();
        }

        function formatDateVal(val) {
            if(!val) return '-';
            if(typeof val === 'string' && val.includes('Date')) {
                try { return new Date(eval('new ' + val)).toLocaleDateString('pt-BR'); } catch(e) { return val; }
            }
            return val;
        }

        function findMemberData(searchNick) {
            if(!membersData || !membersData.rows) return null;
            // searchNick is already lowered/trimmed from addMemberToView
            
            // Find main row using checkNameMatch
            const mainRow = membersData.rows.find(r => r.c[1] && checkNameMatch(r.c[1].v, searchNick));
            if(!mainRow) return null;

            const profile = {
                nickname: mainRow.c[1].v,
                cargo: mainRow.c[0]?.v || 'Membro',
                entrada: formatDateVal(mainRow.c[2]?.v),
                licenca: (mainRow.c[10]?.v || mainRow.c[11]?.v || mainRow.c[12]?.v) ? 'Sim' : 'Não',
                subgroups: []
            };

            const daRow = membersData.rows.find(r => r.c[17] && checkNameMatch(r.c[17].v, searchNick));
            profile.subgroups.push({ 
                name: 'D.A', active: !!daRow, role: daRow ? (daRow.c[16]?.v || 'Membro') : '-', icon: 'https://i.imgur.com/6HNOWGI.png' 
            });

            const driRow = membersData.rows.find(r => r.c[19] && checkNameMatch(r.c[19].v, searchNick));
            profile.subgroups.push({ 
                name: 'D.R.I', active: !!driRow, role: driRow ? (driRow.c[18]?.v || 'Membro') : '-', icon: 'https://i.imgur.com/0WSFNNQ.png'
            });

            const dmRow = membersData.rows.find(r => r.c[21] && checkNameMatch(r.c[21].v, searchNick));
            profile.subgroups.push({ 
                name: 'D.M', active: !!dmRow, role: dmRow ? (dmRow.c[20]?.v || 'Membro') : '-', icon: 'https://i.imgur.com/pxoysKF.png'
            });

            return profile;
        }

        // --- GOALS HISTORY LOGIC (NEW) ---
        function getMemberGoals(nickname) {
            if(!rawData.metas || !rawData.metas.rows) return [];
            
            const goals = [];
            rawData.metas.rows.forEach(r => {
                // Metas: A=Date, B=Cargo, C=Status, D=Nicknames(/ separated)
                const nicksStr = r.c[3] ? r.c[3].v : '';
                if(checkNameMatch(nicksStr, nickname)) {
                    // *** CORREÇÃO APLICADA AQUI (PROBLEMA 1) ***
                    // Para Metas (GID 1008047655), a Coluna A (r.c[0]) é o campo de texto.
                    let dateDisplay = r.c[0] ? (r.c[0].f || r.c[0].v) : '-'; // Pega o texto bruto/formatado para exibição
                    
                    // Tratamento para garantir que o 'dateStr' seja o texto do cabeçalho da meta, não uma data
                    if (typeof dateDisplay === 'string' && dateDisplay.includes('Date')) {
                         // Se por acaso vier uma string de data formatada, retorna a data no formato brasileiro, mas idealmente deve ser o texto da coluna A:A
                        try { dateDisplay = new Date(eval('new '+dateDisplay)).toLocaleDateString('pt-BR'); } catch(e){ dateDisplay = dateDisplay; }
                    } else if (dateDisplay === null || dateDisplay === undefined) {
                        dateDisplay = '-';
                    }
                    
                    // Para fins de ordenação, tentaremos usar a data de HOJE, mas o principal é o dateStr
                    let dateObjForSort = new Date(); 
                    if (r.c[4] && r.c[4].v) {
                        // Se houver uma coluna de data real (ex: coluna E), usamos para ordenar
                        dateObjForSort = parseDate(r.c[4].v) || new Date();
                    }
                    
                    goals.push({
                        // date é o objeto Date para ordenação (se existir), dateStr é o texto da Coluna A
                        date: dateObjForSort,
                        dateStr: dateDisplay, 
                        role: r.c[1] ? r.c[1].v : '-',
                        status: r.c[2] ? r.c[2].v : '-'
                    });
                }
            });
            return goals.sort((a,b) => (b.date || 0) - (a.date || 0));
        }

        // --- Generic Goal Logic by Role ---
        function getRoleGoal(nickname, role) {
            // nickname is already lowered
            const roleLower = role ? role.toString().toLowerCase().trim() : '';

            // 1. Check Exclusion (Líder/Vice)
            if (roleLower.includes('líder') || roleLower.includes('lider')) return null;

            // 2. Check Consultation (Estagiário, Ministro)
            if (roleLower.includes('estagiário') || roleLower.includes('estagiária') || roleLower.includes('ministro') || roleLower.includes('ministra')) {
                return { type: 'consult', label: 'Consulte a Liderança' };
            }

            // 3. Helper to find in simple 2-col sheet (A=Nick, B=Value)
            const findInSheet = (data, valParser, target, suffix = '') => {
                if(!data || !data.rows) return null;
                const row = data.rows.find(r => r.c[0] && checkNameMatch(r.c[0].v, nickname));
                if (!row) return null; // Not found in specific sheet
                
                let val = row.c[1] ? row.c[1].v : 0;
                let parsedVal = valParser(val);
                
                return {
                    type: 'score',
                    val: parsedVal,
                    target: target,
                    isPositive: parsedVal >= target,
                    suffix: suffix
                };
            };

            // 4. Role Specific Logic
            if (roleLower.includes('professor')) {
                // Professor: GID 217304322 (already loaded in teachersData), Target >= 2
                return findInSheet(teachersData, (v) => parseInt(v) || 0, 2, ' Aulas');
            }
            
            if (roleLower.includes('mentor')) {
                // Mentor: GID 1804094902, Target >= 100% (represented as 1 in many cases, or 100)
                // Assuming sheet stores decimals like 0.95 or integers 95. Let's assume % string or number.
                return findInSheet(mentorsData, (v) => {
                    if (typeof v === 'string' && v.includes('%')) return parseFloat(v);
                    if (v <= 1 && v > 0) return v * 100; // Decimal handling
                    return parseFloat(v) || 0;
                }, 100, '%');
            }

            if (roleLower.includes('capacitador')) {
                // Capacitador: GID 577900401, Target >= 2
                return findInSheet(capsData, (v) => parseInt(v) || 0, 2, ' Caps');
            }

            if (roleLower.includes('graduador')) {
                // Graduador: GID 496392430, Target >= 2
                return findInSheet(gradsData, (v) => parseInt(v) || 0, 2, ' Grads');
            }

            return null; // Default fallback
        }

        // --- NEW: PROPOSALS LOGIC ---
        function getMemberProposals(nickname) {
            if(!proposalsData || !proposalsData.rows) return [];
            // nickname is already lowered
            
            const proposals = [];
            
            // Phase 1: Find proposals authored by this member (Column B - Index 1)
            proposalsData.rows.forEach(r => {
                if(!r.c[1] || !r.c[1].v) return;
                // Check if this row is a proposal by this user
                if (checkNameMatch(r.c[1].v, nickname)) {
                    const order = r.c[0] ? r.c[0].v : ''; // Col A: Order
                    const verdict = r.c[2] ? r.c[2].v : 'Em Análise'; // Col C: Verdict
                    
                    // Check if we already have this proposal (by order) to avoid duplicates
                    let existing = proposals.find(p => p.order === order);
                    if (!existing) {
                        existing = {
                            order: order,
                            verdict: verdict,
                            comments: []
                        };
                        proposals.push(existing);
                    }
                }
            });

            // Sort proposals by order descending (assuming newer orders are higher numbers or alphabetically later)
            proposals.sort((a, b) => {
                const strA = String(a.order);
                const strB = String(b.order);
                // Try numeric sort first if possible, else string
                const numA = parseInt(strA.replace(/\D/g,''));
                const numB = parseInt(strB.replace(/\D/g,''));
                if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
                return strB.localeCompare(strA);
            });

            // Phase 2: Find comments for these proposals
            
            proposalsData.rows.forEach(r => {
                const targetOrder = r.c[5] ? r.c[5].v : '';
                const targetNick = r.c[6] ? r.c[6].v : ''; // Raw value to check
                
                // Ensure it matches both nickname and order of one of our proposals
                // Use checkNameMatch for flexible nickname check
                if (checkNameMatch(targetNick, nickname)) {
                    const parentProposal = proposals.find(p => p.order === targetOrder);
                    if (parentProposal) {
                        parentProposal.comments.push({
                            evaluator: r.c[4] ? r.c[4].v : 'Desconhecido',
                            text: r.c[7] ? r.c[7].v : '',
                            verdict: r.c[8] ? r.c[8].v : '-'
                        });
                    }
                }
            });
            
            return proposals;
        }

        function toggleProposal(el) {
            el.closest('.proposal-card').classList.toggle('expanded');
        }

        function getMemberHistory(nickname, data) {
    const history = [];
    const now = new Date();
    // nickname is already lowered

    Object.entries(data).forEach(([key, table]) => {
        if (!table || !table.rows) return;
        
        // Specific Nickname Column Selection
        // Default: Col B (Index 1)
        // Infra Sub: Col C (Index 2)
        
        table.rows.forEach(r => {
            if (!r.c) return;
            
            let nickCell = r.c[1]; // Default
            if (key === 'infra_sub') nickCell = r.c[2]; // Specific Override
            
            if (!nickCell || !nickCell.v) return;
            
            if (checkNameMatch(nickCell.v, nickname)) {
                let dateFmt = r.c[0] ? (r.c[0].f || r.c[0].v) : '-'; // Prioriza valor formatado (.f) para exibição.
let dateRaw = r.c[0] ? r.c[0].v : null; // Valor bruto (.v) para criação do objeto Date.

// Tenta limpar a string de exibição (dateFmt)
if (dateFmt && typeof dateFmt === 'string') {
    dateFmt = dateFmt.trim();
    // Se o valor formatado for um Invalid Date ou vazio, use '-'
    if (dateFmt.includes('-') || dateFmt === '' || dateFmt === 'null') {
        dateFmt = '-';
    }
} else if (!dateFmt) {
    dateFmt = '-';
}

let dateObj = null;

// Tenta obter o objeto Date APENAS para ordenação (usa dateRaw)
if(dateRaw) {
    if(typeof dateRaw === 'string' && dateRaw.includes('Date')) {
        try { dateObj = new Date(eval('new ' + dateRaw)); } catch(e){}
    } else if(dateRaw) {
        // Fallback: tenta a string formatada para criar o objeto Date se for complexa (ex: licenças)
        const dateStringForParse = r.c[0].f || r.c[0].v;
        if (dateStringForParse && typeof dateStringForParse === 'string') {
            const match = dateStringForParse.match(/(\d{1,2}\s\w{3,}\s\d{4})|(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z)/);
            if (match) {
                try { dateObj = new Date(match[0]); } catch(e) {}
            }
        }
        if (!dateObj) {
            try { dateObj = new Date(dateRaw); } catch(e) {}
        }
    }
}

// *** CORREÇÃO APLICADA AQUI (PROBLEMA 1): Se a GID for de Metas, usa o texto como é. ***
// Metas tem GID 1008047655 e é um campo de texto.
if (key === 'metas') {
    dateFmt = r.c[0] ? (r.c[0].f || r.c[0].v) : '-'; // Usa o valor como string, sem tentar parsear como data
    dateObj = new Date(0); // Força a data para 0 (fim da ordenação por data), mas o que importa é dateFmt
} else {
    // Se dateObj falhar ou for nulo, usa a época (0) para que o item não quebre e fique no final da ordenação por data
    if (!dateObj || isNaN(dateObj.getTime())) dateObj = new Date(0);
}


                let type = SHEET_CONFIG[key].label;
                let details = r.c[3] ? r.c[3].v : '';
                let isActive = false;
                let rawTypeVal = ''; 
                let endDateStr = '-'; // Data de Fim formatada
                let endDateObj = null; // Objeto Date da Col E
                let nickToDisplay = nickCell.v; // Full Nickname

                if (key === 'entrada') details = "Entrou na Companhia";
                else if (key === 'retorno') details = "Retornou de Licença ou Reserva";
                else if (key === 'reintegracao') details = "Reintegrou na companhia";
                else if (key === 'promo_reba') {
                    let detailType = r.c[2] ? r.c[2].v : '';
                    if(detailType) type = detailType;
                }
                else if (key === 'infra_sub') {
                    type = 'Advertência (Subgrupos)';
                    details = r.c[1] ? r.c[1].v : 'Infração';
                    
                    // Active Logic: End Date is Col E (Index 4)
                    endDateObj = parseDate(r.c[4] ? r.c[4].v : null);
                    if (endDateObj) {
                        isActive = endDateObj >= now; 
                        endDateStr = formatDateVal(r.c[4].v); // Formata Col E
                    }
                }
                else if (key === 'advertencia') {
                    type = 'Advertência (Cia)';
                    rawTypeVal = r.c[2] ? r.c[2].v : '';
                    details = rawTypeVal;
                    
                    // Active Logic: End Date is Col E (Index 4)
                    endDateObj = parseDate(r.c[4] ? r.c[4].v : null);
                    if (endDateObj) {
                        isActive = endDateObj >= now;
                        endDateStr = formatDateVal(r.c[4].v); // Formata Col E
                    }
                }
                else if (key === 'licencas') {
                    let endDateStr = '';
                    [2,3,4].forEach(idx => {
                        if(!endDateStr && r.c[idx] && r.c[idx].v && typeof r.c[idx].v === 'string' && r.c[idx].v.includes('Date')) {
                            try { 
                                let d = new Date(eval('new ' + r.c[idx].v));
                                // Garantir que a data de término não seja igual à data de início
                                if (dateObj && d.getTime() !== dateObj.getTime()) endDateStr = d.toLocaleDateString('pt-BR');
                            } catch(e){}
                        }
                    });
                    // Se o dateFmt já é complexo ("23 Nov até 29 Nov"), evitamos sobrescrever.
                    if(endDateStr && !dateFmt.includes('até')) details = endDateStr; 
                    else if(dateFmt === '-') details = 'Período não especificado'; // Fallback se a Col A falhou
                    else details = dateFmt; // Usa a Col A:A complexa se for licença
                }
                else if (key === 'prolongamento') {
                    let days = '';
                    [2,3].forEach(idx => {
                        if(!days && r.c[idx] && r.c[idx].v) {
                            let val = r.c[idx].v.toString();
                            if(!isNaN(val) || val.toLowerCase().includes('dias')) days = val;
                        }
                    });
                    if(days) details = `+ ${days} dias`;
                }
                else if (key === 'metas') {
                    // Já tratamos a data acima. O detalhe é o Cargo/Status
                    details = `${r.c[1]?.v || '-'} (${r.c[2]?.v || 'Status Indefinido'})`;
                }

                history.push({
                    dateObj: dateObj, 
                    dateStr: dateFmt || '-', // Garante que seja pelo menos '-'
                    type: type,
                    typeRaw: type,
                    details: details || '-',
                    active: isActive,
                    rawDetails: rawTypeVal,
                    endDateStr: endDateStr // Adicionado data de fim
                });
            }
        });
    });

    return history.sort((a,b) => b.dateObj.getTime() - a.dateObj.getTime());
}

        // Função para pegar dados do Ranking Global para um membro específico
// Função para pegar dados do Ranking Global para um membro específico
    function getMemberRankingStats(nickname) {
    if (!rankingData || !rankingData.rows) return { pos: '-', pts: 0 };
    
    // 1. Normaliza o termo de busca (remove ponto, minúsculas, remove espaços)
    const cleanedSearchTerm = nickname.toLowerCase().replace(/^\./, '').trim(); // <--- CORREÇÃO PRINCIPAL AQUI

    // 2. Processa o ranking, limpando o nickname da planilha também
    let data = rankingData.rows.map((r, index) => {
        let nick = r.c[1] ? r.c[1].v : '-';
        let val = parseFloat(r.c[2] ? r.c[2].v : 0) || 0;
        
        // 3. Normaliza o nickname da planilha (remove ponto, minúsculas, remove espaços)
        const cleanedNick = nick.toLowerCase().replace(/^\./, '').trim(); // <--- CORREÇÃO PARA A CÉLULA
        
        return { nickname: cleanedNick, value: val };
    });
    
    // Ordena
    data.sort((a, b) => b.value - a.value);
    
    // 4. Encontra o membro usando o termo normalizado
    // Usa comparação de igualdade estrita, pois ambos os termos já estão limpos.
    const index = data.findIndex(d => d.nickname === cleanedSearchTerm); // <--- COMPARAÇÃO SIMPLIFICADA E SEGURA

    if (index === -1) return { pos: 'N/A', pts: 0 };
    
    return { 
        pos: index + 1, 
        pts: data[index].value 
    };
}

// Função para calcular sucesso de metas no Cargo Atual
function getGoalSuccessRate(goalsHistory, currentRole) {
    if (!goalsHistory || goalsHistory.length === 0) return { rate: 0, total: 0 };
    
    // Filtra metas apenas do cargo atual (se possível comparar string) ou pega todas se for muito diferente
    // Aqui vamos pegar todas para simplificar, ou filtrar se o nome do cargo estiver na string
    const relevantGoals = goalsHistory.filter(g => 
        g.role.toLowerCase().includes(currentRole.toLowerCase()) || 
        currentRole.toLowerCase().includes(g.role.toLowerCase())
    );
    
    if (relevantGoals.length === 0) return { rate: 0, total: 0 };

    let successCount = 0;
    relevantGoals.forEach(g => {
        const s = String(g.status).toLowerCase();
        if (s.includes('alcançada') || s.includes('positivo') || s.includes('atingida')) successCount++;
    });

    return {
        rate: Math.round((successCount / relevantGoals.length) * 100),
        total: relevantGoals.length
    };
}

        function changeHistoryPage(direction) {
            currentHistoryPage += direction;
            renderMembersGrid();
        }

        function changeProposalsPage(direction) {
            currentProposalsPage += direction;
            renderMembersGrid();
        }

        function setHistoryTab(tab) {
            activeHistoryTab = tab;
            currentHistoryPage = 1;
            renderMembersGrid();
        }

        function handleHistorySearch(e) {
            historySearchTerm = e.target.value.toLowerCase();
            currentHistoryPage = 1;
            currentProposalsPage = 1;
            renderMembersGrid();
        }


        function renderMembersGrid() {
            const container = document.getElementById('members-view-area');
            if(visibleMembers.length === 0) {
                container.innerHTML = `
                    <div class="flex flex-col items-center justify-center text-slate-600 py-12 opacity-50 h-full">
                        <i class="fas fa-users-viewfinder text-5xl mb-4"></i>
                        <p>Pesquise um nickname para visualizar.</p>
                    </div>`;
                return;
            }

            // INDIVIDUAL FULL PAGE LAYOUT
            if(currentSearchMode === 'individual' && visibleMembers.length === 1) {
                const m = visibleMembers[0];
                const rankStats = getMemberRankingStats(m.nickname);

                // Meta HTML
                let metaHtml = '';
                if(m.metaGoal) {
                    if (m.metaGoal.type === 'consult') {
                        metaHtml = `
                            <div class="meta-card neutral">
                                <div class="meta-info relative z-10">
                                    <h5>Meta Atual</h5>
                                    <div class="flex items-baseline">
                                        <span class="meta-status text-slate-300" style="font-size: 1.1rem;">CONSULTE A LIDERANÇA</span>
                                    </div>
                                </div>
                                <div class="text-3xl text-slate-400 relative z-10">
                                    <i class="fas fa-circle-info"></i>
                                </div>
                            </div>
                        `;
                    } else {
                        // Standard Score Goal
                        const isPos = m.metaGoal.isPositive;
                        const label = m.metaGoal.val + (m.metaGoal.suffix || '');
                        metaHtml = `
                            <div class="meta-card ${isPos ? 'positive' : 'negative'}">
                                <div class="meta-info relative z-10">
                                    <h5>Meta Atual</h5>
                                    <div class="flex items-baseline">
                                        <span class="meta-status">${isPos ? 'POSITIVO' : 'NEGATIVO'}</span>
                                        <span class="meta-count">${label}</span>
                                    </div>
                                </div>
                                <div class="text-4xl ${isPos ? 'text-emerald-400' : 'text-rose-400'} relative z-10">
                                    <i class="fas ${isPos ? 'fa-circle-check' : 'fa-circle-xmark'}"></i>
                                </div>
                                <i class="fas fa-chart-simple meta-icon-bg"></i>
                            </div>
                        `;
                    }
                }

                // Proposal Count HTML
                const totalProposals = m.proposals ? m.proposals.length : 0;
    const proposalsHtml = `
        <div class="mt-4 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 flex justify-between items-center shadow-sm">
            <div class="flex flex-col">
                <span class="text-[0.65rem] font-bold text-slate-400 uppercase tracking-wider">Propostas Enviadas</span>
                <span class="text-xl font-bold text-white font-display">${totalProposals}</span>
            </div>
            <div class="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <i class="fas fa-file-pen text-lg"></i>
            </div>
        </div>
    `;

    // NOVO: Ranking HTML (Adicionado)
    const rankingHtml = `
        <div class="mt-4 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 flex justify-between items-center shadow-sm">
            <div class="flex flex-col">
                <span class="text-[0.65rem] font-bold text-slate-400 uppercase tracking-wider">Ranking Interno</span>
                <span class="text-xl font-bold text-white font-display">#${rankStats.pos}</span>
            </div>
            <div class="flex flex-col text-right">
                <span class="text-[0.65rem] font-bold text-slate-400 uppercase tracking-wider">Pontuação</span>
                <span class="text-sm font-bold text-brand-light">${rankStats.pts.toFixed(0)} pts</span>
            </div>
        </div>
    `;

                // Filter & Pagination Logic
                let listContent = '';
                let paginationHtml = '';

                if (activeHistoryTab === 'movimentacoes') {
                    const filteredHistory = m.history.filter(h => 
                        (String(h.type).toLowerCase().includes(historySearchTerm) || String(h.details).toLowerCase().includes(historySearchTerm))
                    );
                    
                    const totalPages = Math.ceil(filteredHistory.length / HISTORY_ITEMS_PER_PAGE);
                    if (currentHistoryPage < 1) currentHistoryPage = 1;
                    if (currentHistoryPage > totalPages && totalPages > 0) currentHistoryPage = totalPages;
                    
                    const startIndex = (currentHistoryPage - 1) * HISTORY_ITEMS_PER_PAGE;
                    const visibleHistory = filteredHistory.slice(startIndex, startIndex + HISTORY_ITEMS_PER_PAGE);

                    if (filteredHistory.length === 0) {
                        listContent = `<div class="text-slate-500 italic text-center py-8">Sem registros de movimentação.</div>`;
                    } else {
                        listContent = `<div class="history-timeline">` + visibleHistory.map(h => {
                            let dotClass = '';
                            let icon = 'fa-circle';
                            let t = String(h.typeRaw).toLowerCase();
                            if(t.includes('entra')) { dotClass = 'h-dot-entrada'; icon = 'fa-door-open'; }
                            else if(t.includes('saí') || t.includes('sai')) { dotClass = 'h-dot-saida'; icon = 'fa-person-walking-arrow-right'; }
                            else if(t.includes('expul')) { dotClass = 'h-dot-expulsao'; icon = 'fa-ban'; }
                            else if(t.includes('promo')) { dotClass = 'h-dot-promocao'; icon = 'fa-angles-up'; }
                            else if(t.includes('adver') || t.includes('infra')) { dotClass = 'h-dot-advertencia'; icon = 'fa-triangle-exclamation'; }
                            else if(t.includes('reba')) { dotClass = 'h-dot-rebaixamento'; icon = 'fa-angles-down'; }
                            return `
                            <div class="history-card">
                                <div class="history-dot ${dotClass}"></div>
                                <div class="h-card-header">
                                    <span class="h-card-type"><i class="fas ${icon} text-xs opacity-70"></i> ${h.type}</span>
                                    <span class="h-card-date">${h.dateStr}</span>
                                </div>
                                <div class="h-card-detail">${h.details}</div>
                            </div>`;
                        }).join('') + `</div>`;
                        
                        if(totalPages > 1) {
                            paginationHtml = `
                                <div class="history-pagination">
                                    <button class="h-page-btn" onclick="changeHistoryPage(-1)" ${currentHistoryPage === 1 ? 'disabled' : ''}>
                                        <i class="fas fa-chevron-left"></i> Anterior
                                    </button>
                                    <span class="text-xs text-slate-500 self-center">Página ${currentHistoryPage} de ${totalPages}</span>
                                    <button class="h-page-btn" onclick="changeHistoryPage(1)" ${currentHistoryPage === totalPages ? 'disabled' : ''}>
                                        Próximo <i class="fas fa-chevron-right"></i>
                                    </button>
                                </div>`;
                        }
                    }
                } else if (activeHistoryTab === 'propostas') {
                    // Logic for Proposals
                    const filteredProposals = m.proposals.filter(p => String(p.order).includes(historySearchTerm));
                    
                    const totalPages = Math.ceil(filteredProposals.length / HISTORY_ITEMS_PER_PAGE);
                    if (currentProposalsPage < 1) currentProposalsPage = 1;
                    if (currentProposalsPage > totalPages && totalPages > 0) currentProposalsPage = totalPages;
                    
                    const startIndex = (currentProposalsPage - 1) * HISTORY_ITEMS_PER_PAGE;
                    const visibleProposals = filteredProposals.slice(startIndex, startIndex + HISTORY_ITEMS_PER_PAGE);
                    
                    if (filteredProposals.length === 0) {
                        listContent = `<div class="text-slate-500 italic text-center py-8">Nenhuma proposta encontrada.</div>`;
                    } else {
                        listContent = `<div class="flex flex-col gap-3">` + visibleProposals.map(p => {
                            let statusClass = '';
                            let s = String(p.verdict).toLowerCase();
                            if(s.includes('aprov')) statusClass = 'status-aprovada';
                            else if(s.includes('reprov') || s.includes('negad')) statusClass = 'status-reprovada';
                            else statusClass = 'status-analise';
                            
                            return `
                            <div class="proposal-card">
                                <div class="p-header" onclick="toggleProposal(this)">
                                    <div class="p-header-info">
                                        <span class="p-title">Proposta #${p.order}</span>
                                        <span class="p-status ${statusClass}">${p.verdict}</span>
                                    </div>
                                    <i class="fas fa-chevron-down p-expand-icon"></i>
                                </div>
                                <div class="p-body">
                                    ${p.comments.length === 0 ? '<div class="text-xs text-slate-500">Sem comentários.</div>' : 
                                      p.comments.map(c => `
                                        <div class="comment-item">
                                            <div class="comment-meta">
                                                <span class="comment-author">${c.evaluator}</span>
                                                <span class="comment-verdict text-slate-400">${c.verdict}</span>
                                            </div>
                                            <div class="comment-text break-words">${c.text}</div>
                                        </div>
                                      `).join('')}
                                </div>
                            </div>`;
                        }).join('') + `</div>`;

                        if(totalPages > 1) {
                            paginationHtml = `
                                <div class="history-pagination">
                                    <button class="h-page-btn" onclick="changeProposalsPage(-1)" ${currentProposalsPage === 1 ? 'disabled' : ''}>
                                        <i class="fas fa-chevron-left"></i> Anterior
                                    </button>
                                    <span class="text-xs text-slate-500 self-center">Página ${currentProposalsPage} de ${totalPages}</span>
                                    <button class="h-page-btn" onclick="changeProposalsPage(1)" ${currentProposalsPage === totalPages ? 'disabled' : ''}>
                                        Próximo <i class="fas fa-chevron-right"></i>
                                    </button>
                                </div>`;
                        }
                    }
                } else if (activeHistoryTab === 'aulas') {
                    // Logic for Classes
                    if (classesData && classesData.rows) {
                        const memberClasses = classesData.rows.filter(r => {
                            const prof = r.c[2]?.v || '';
                            return checkNameMatch(prof, m.nickname.toLowerCase());
                        }).map(r => ({
                            date: parseDate(r.c[0]?.v),
                            student: r.c[3]?.v || '-',
                            type: r.c[4]?.v || '-',
                            status: r.c[5]?.v || '-'
                        })).sort((a,b) => (b.date || 0) - (a.date || 0));

                        const totalPages = Math.ceil(memberClasses.length / HISTORY_ITEMS_PER_PAGE);
                        if (currentHistoryPage < 1) currentHistoryPage = 1;
                        if (currentHistoryPage > totalPages && totalPages > 0) currentHistoryPage = totalPages;
                        
                        const startIndex = (currentHistoryPage - 1) * HISTORY_ITEMS_PER_PAGE;
                        const visibleClasses = memberClasses.slice(startIndex, startIndex + HISTORY_ITEMS_PER_PAGE);

                        if (memberClasses.length === 0) {
                            listContent = `<div class="text-slate-500 italic text-center py-8">Nenhuma aula ministrada encontrada.</div>`;
                        } else {
                            listContent = `<div class="flex flex-col gap-3">` + visibleClasses.map(c => {
                                const dateStr = c.date ? c.date.toLocaleDateString('pt-BR') : '-';
                                return `
                                <div class="history-card">
                                    <div class="h-card-header mb-1">
                                        <span class="h-card-type text-brand-light"><i class="fas fa-chalkboard-user mr-2"></i> ${c.type}</span>
                                        <span class="h-card-date">${dateStr}</span>
                                    </div>
                                    <div class="h-card-detail text-sm text-slate-300">
                                        Aluno: <strong class="text-white">${c.student}</strong> <br>
                                        Status: <span class="text-xs uppercase opacity-70">${c.status}</span>
                                    </div>
                                </div>`;
                            }).join('') + `</div>`;

                            if(totalPages > 1) {
                                paginationHtml = `
                                    <div class="history-pagination">
                                        <button class="h-page-btn" onclick="changeHistoryPage(-1)" ${currentHistoryPage === 1 ? 'disabled' : ''}>
                                            <i class="fas fa-chevron-left"></i> Anterior
                                        </button>
                                        <span class="text-xs text-slate-500 self-center">Página ${currentHistoryPage} de ${totalPages}</span>
                                        <button class="h-page-btn" onclick="changeHistoryPage(1)" ${currentHistoryPage === totalPages ? 'disabled' : ''}>
                                            Próximo <i class="fas fa-chevron-right"></i>
                                        </button>
                                    </div>`;
                            }
                        }
                    } else {
                        listContent = `<div class="text-slate-500 italic text-center py-8">Dados de aulas não carregados.</div>`;
                    }
                } else if (activeHistoryTab === 'metas') {
                    // Logic for Goals (METAS)
                    const goals = m.goalsHistory || [];
                    
                    const totalPages = Math.ceil(goals.length / HISTORY_ITEMS_PER_PAGE);
                    if (currentHistoryPage < 1) currentHistoryPage = 1;
                    if (currentHistoryPage > totalPages && totalPages > 0) currentHistoryPage = totalPages;
                    
                    const startIndex = (currentHistoryPage - 1) * HISTORY_ITEMS_PER_PAGE;
                    const visibleGoals = goals.slice(startIndex, startIndex + HISTORY_ITEMS_PER_PAGE);

                    if (goals.length === 0) {
                        listContent = `<div class="text-slate-500 italic text-center py-8">Nenhum histórico de meta encontrado.</div>`;
                    } else {
                         listContent = `<div class="flex flex-col gap-3">` + visibleGoals.map(g => {
                            let stLower = String(g.status).toLowerCase();
                            let stColor = 'text-slate-400';
                            if (stLower.includes('alcançada') || stLower.includes('positivo') || stLower.includes('atingida')) stColor = 'text-emerald-400';
                            if (stLower.includes('negativo') || stLower.includes('não')) stColor = 'text-rose-400';
                            
                            return `
                            <div class="history-card">
                                <div class="h-card-header mb-1">
                                    <span class="h-card-type"><i class="fas fa-bullseye mr-2"></i> ${g.role}</span>
                                    <span class="h-card-date">${g.dateStr}</span>
                                </div>
                                <div class="h-card-detail text-sm text-slate-300 flex justify-between items-center">
                                    <span>Status:</span>
                                    <strong class="${stColor} uppercase tracking-wider text-xs">${g.status}</strong>
                                </div>
                            </div>`;
                        }).join('') + `</div>`;

                        if(totalPages > 1) {
                            paginationHtml = `
                                <div class="history-pagination">
                                    <button class="h-page-btn" onclick="changeHistoryPage(-1)" ${currentHistoryPage === 1 ? 'disabled' : ''}>
                                        <i class="fas fa-chevron-left"></i> Anterior
                                    </button>
                                    <span class="text-xs text-slate-500 self-center">Página ${currentHistoryPage} de ${totalPages}</span>
                                    <button class="h-page-btn" onclick="changeHistoryPage(1)" ${currentHistoryPage === totalPages ? 'disabled' : ''}>
                                        Próximo <i class="fas fa-chevron-right"></i>
                                    </button>
                                </div>`;
                        }
                    }
                }

                let infractionsHtml = '';
                if(m.infractions && m.infractions.length > 0) {
                    // Trecho dentro do renderMembersGrid, modo individual, na seção infractionsHtml
                infractionsHtml = `
                    <div class="infractions-box mb-6">
                        <div class="text-xs font-bold text-red-400 uppercase tracking-wide mb-2 flex items-center gap-2">
                            <i class="fas fa-triangle-exclamation"></i> Infrações Ativas
                        </div>
                        <div>
                            ${m.infractions.map(i => {
                                let tagClass = 'tag-comp';
                                let dateText = i.endDateStr || i.dateStr; // USA A DATA DE FIM
                                
                                // Subgroup
                                if (i.typeRaw.includes('Sub')) {
                                    tagClass = 'tag-sub';
                                    return `<span class="infraction-tag ${tagClass}">SUB | ${i.details} | ${dateText}</span>`; // Adicionado "TÉRMINO:"
                                } else {
                                    // CIA (Advertencia)
                                    let raw = String(i.rawDetails).toLowerCase();
                                    if (raw.includes('erro')) tagClass = 'tag-erro';
                                    else if (raw.includes('verbal')) tagClass = 'tag-verbal';
                                    else if (raw.includes('interna')) tagClass = 'tag-interna';
                                    
                                    return `<span class="infraction-tag ${tagClass}">CIA | ${i.rawDetails} | ${dateText}</span>`; // Adicionado "TÉRMINO:"
                                }
                            }).join('')}
                        </div>
                    </div>
                `;
                }

                container.innerHTML = `
                    <div class="full-profile-layout fade-in">
                        <!-- Sidebar -->
                        <div class="profile-sidebar shadow-lg">
                            <div class="profile-big-avatar shadow-inner">
                                <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${m.nickname}&direction=2&head_direction=3&gesture=sml&size=l" alt="${m.nickname}" class="scale-110 mt-4">
                            </div>
                            <h2 class="profile-name">${m.nickname}</h2>
                            <p class="profile-role">${m.cargo}</p>
                            
                            <div class="profile-stat-grid">
                                <div class="profile-stat">
                                    <span class="p-stat-label">Entrada</span>
                                    <span class="p-stat-val">${m.entrada}</span>
                                </div>
                                <div class="profile-stat">
                                    <span class="p-stat-label">Licença</span>
                                    <span class="p-stat-val text-${m.licenca === 'Sim' ? 'amber-400' : 'slate-400'}">${m.licenca}</span>
                                </div>
                            </div>

                            <div class="w-full text-left">
                                ${metaHtml}
                                ${proposalsHtml}
                                ${rankingHtml}

                                <h4 class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 border-b border-white/5 pb-2 mt-4">Subgrupos</h4>
                                <div class="flex flex-col gap-2">
                                    ${m.subgroups.map(sg => `
                                        <div class="subgroup-item ${sg.active ? 'active' : 'opacity-40'}">
                                            <div class="subgroup-icon">
                                                <img src="${sg.icon}" class="w-full h-full object-contain">
                                            </div>
                                            <div class="subgroup-details">
                                                <span class="subgroup-name">${sg.name}</span>
                                                <span class="subgroup-role">${sg.role}</span>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>

                        <!-- Main Content -->
                        <div class="profile-main shadow-lg custom-scrollbar">
                            ${infractionsHtml}
                            
                            <div class="history-section mt-0 pt-0 border-none">
                                <div class="history-title text-lg border-b border-white/5 pb-2">
                                    <i class="fas fa-clock-rotate-left text-brand-light"></i> Histórico Completo
                                </div>
                                
                                <div class="history-controls-bar">
                                    <div class="history-tabs overflow-x-auto pb-1 custom-scrollbar">
                                        <button class="history-tab-btn ${activeHistoryTab === 'movimentacoes' ? 'active' : ''}" onclick="setHistoryTab('movimentacoes')">Movimentações</button>
                                        <button class="history-tab-btn ${activeHistoryTab === 'propostas' ? 'active' : ''}" onclick="setHistoryTab('propostas')">Propostas</button>
                                        <button class="history-tab-btn ${activeHistoryTab === 'aulas' ? 'active' : ''}" onclick="setHistoryTab('aulas')">Aulas</button>
                                        <button class="history-tab-btn ${activeHistoryTab === 'metas' ? 'active' : ''}" onclick="setHistoryTab('metas')">Metas</button>
                                    </div>
                                    <div class="history-search-wrapper">
                                        <i class="fas fa-search history-search-icon"></i>
                                        <input type="text" class="history-search-input" placeholder="Filtrar..." value="${historySearchTerm}" onkeyup="handleHistorySearch(event)">
                                    </div>
                                </div>

                                <div id="history-content-area">
                                    ${listContent}
                                </div>
                                ${paginationHtml}
                            </div>
                        </div>
                    </div>
                    
                `;
                return;
            } else {
        // --- MODO COLETIVO: COMPARADOR DE PERFORMANCE ---
        
        // Estrutura Base
        let html = '<div class="comparison-wrapper custom-scrollbar">';
        
        // 1. Coluna de Rótulos (Labels)
        html += `
            <div class="comp-labels-col">
                <div class="comp-label-item"><i class="fas fa-briefcase w-6"></i> Cargo / Data</div>
                <div class="comp-label-item"><i class="fas fa-layer-group w-6"></i> Subgrupos</div>
                <div class="comp-label-item"><i class="fas fa-bullseye w-6"></i> Meta Atual</div>
                <div class="comp-label-item"><i class="fas fa-clock-rotate-left w-6"></i> Histórico Metas</div>
                <div class="comp-label-item"><i class="fas fa-file-pen w-6"></i> Propostas</div>
                <div class="comp-label-item"><i class="fas fa-triangle-exclamation w-6"></i> Infrações</div>
                <div class="comp-label-item"><i class="fas fa-trophy w-6"></i> Ranking</div>
            </div>
        `;

        // 2. Colunas dos Membros
        visibleMembers.forEach(m => {
            // Cálculos
            const rankStats = getMemberRankingStats(m.nickname);
            const goalStats = getGoalSuccessRate(m.goalsHistory, m.cargo);
            const activeSubgroups = m.subgroups.filter(s => s.active);
            const subCount = activeSubgroups.length;
            const subNames = activeSubgroups.map(s => s.name).join(', ') || '-';
            
            // Meta Atual (Visual)
            let metaHtml = '<span class="text-slate-500">-</span>';
            if (m.metaGoal) {
                if (m.metaGoal.type === 'consult') metaHtml = '<span class="text-amber-400 font-bold text-xs">CONSULTAR</span>';
                else {
                    const isPos = m.metaGoal.isPositive;
                    metaHtml = `<span class="${isPos ? 'text-emerald-400' : 'text-rose-400'} font-bold">${isPos ? 'SIM' : 'NÃO'}</span> 
                                <span class="text-xs text-slate-400">(${m.metaGoal.val})</span>`;
                }
            }

            // Histórico Metas (Barra de Progresso)
            const goalRateColor = goalStats.rate >= 80 ? 'bg-emerald-400' : (goalStats.rate >= 50 ? 'bg-amber-400' : 'bg-rose-400');

            html += `
            <div class="comp-member-col fade-in">
                <div class="comp-header">
                    <i class="fas fa-times comp-remove" onclick="removeMember('${m.nickname}')"></i>
                    <div class="w-16 h-16 rounded-full bg-slate-800 border-2 border-slate-700 overflow-hidden mb-2 relative">
                         <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${m.nickname}&direction=2&headonly=1&size=l" 
                              class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-110">
                    </div>
                    <h3 class="font-bold text-white text-sm text-center leading-tight">${m.nickname}</h3>
                </div>

                <div class="comp-cell">
                    <span class="comp-val-big text-sm text-brand-light">${m.cargo}</span>
                    <span class="comp-val-sub">Desde ${m.entrada}</span>
                </div>

                <div class="comp-cell">
                    <span class="comp-val-big">${subCount}</span>
                    <span class="comp-val-sub text-xs">${subNames}</span>
                </div>

                <div class="comp-cell">
                    ${metaHtml}
                </div>

                <div class="comp-cell w-full px-4">
                    <div class="flex justify-between w-full text-xs mb-1">
                        <span class="font-bold text-white">${goalStats.rate}%</span>
                        <span class="text-slate-500">${goalStats.total} Reg.</span>
                    </div>
                    <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div class="h-full ${goalRateColor}" style="width: ${goalStats.rate}%"></div>
                    </div>
                </div>

                <div class="comp-cell">
                    <span class="comp-val-big">${m.proposals ? m.proposals.length : 0}</span>
                    <span class="comp-val-sub">Enviadas</span>
                </div>

                <div class="comp-cell">
                    <span class="comp-val-big ${m.infractions && m.infractions.length > 0 ? 'text-rose-400' : 'text-emerald-400'}">
                        ${m.infractions ? m.infractions.length : 0}
                    </span>
                    <span class="comp-val-sub">Totais</span>
                </div>

                <div class="comp-cell">
                    <span class="comp-val-big text-brand-light">#${rankStats.pos}</span>
                    <span class="comp-val-sub">${rankStats.pts} Pontos</span>
                </div>
            </div>
            `;
        });

        html += '</div>'; // Fecha wrapper
        
        container.innerHTML = html;
    }
        }
           

        /* --- PROPOSALS FULL PAGE LOGIC --- */
        let activeProposalFilter = 'ALL';
        let currentFullPropPage = 1;
        const PROPS_PER_PAGE = 9;

        function filterProposalsByStatus(status) {
            activeProposalFilter = status;
            currentFullPropPage = 1;
            document.querySelectorAll('#proposals-filters .class-filter-btn').forEach(b => {
                b.classList.toggle('active', b.innerText === (status === 'ALL' ? 'Todas' : status));
            });
            renderProposalsFullPage();
        }

        function changeFullPropPage(dir) {
            currentFullPropPage += dir;
            renderProposalsFullPage();
        }

       /* --- RENDERIZAÇÃO DA GRADE (RESUMO) --- */
/* --- FUNÇÃO PRINCIPAL DE RENDERIZAÇÃO (ATUALIZADA) --- */
function renderProposalsFullPage() {
    if (!proposalsData || !proposalsData.rows) return;

    const search = document.getElementById('proposals-search').value.toLowerCase();
    const container = document.getElementById('proposals-full-list');
    const pagination = document.getElementById('proposals-pagination');

    // Injeta modal se não existir (código original mantido...)
    if (!document.getElementById('proposal-modal')) {
       // ... (seu código original do modalHtml aqui) ...
       // (Vou omitir para economizar espaço, mantenha o que já tem)
        const modalHtml = `
        <div id="proposal-modal" class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 invisible opacity-0 transition-all duration-300" onclick="closeProposalModal(event)">
            <div class="modal-content bg-[#181b21] w-full max-w-2xl m-4 rounded-[30px] border border-white/10 shadow-2xl flex flex-col max-h-[85vh] relative overflow-hidden transform scale-95 transition-all duration-300" onclick="event.stopPropagation()">
                <button type="button" onclick="closeProposalModal()" class="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors z-50 w-10 h-10 flex items-center justify-center rounded-full bg-black/40 hover:bg-white/20 cursor-pointer border border-white/5">
                    <i class="fas fa-times text-sm"></i>
                </button>
                <div id="modal-container-inner" class="flex flex-col h-full overflow-hidden"></div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    // Processamento (código original mantido...)
    const allProposals = [];
    proposalsData.rows.forEach(r => {
        if (r.c[0] && r.c[1]) {
            const id = r.c[0].v.toString();
            if (!allProposals.find(p => p.id === id)) {
                let rawVerdict = r.c[2] ? r.c[2].v : 'Tutela';
                let displayVerdict = (!rawVerdict || rawVerdict === 'Em Análise') ? 'Tutela' : rawVerdict;
                allProposals.push({
                    id: id, author: r.c[1].v || '', verdict: displayVerdict, comments: []
                });
            }
        }
    });

    proposalsData.rows.forEach(r => {
        const targetId = r.c[5] ? r.c[5].v.toString() : null;
        if (targetId) {
            const parent = allProposals.find(p => p.id === targetId);
            if (parent) {
                parent.comments.push({
                    evaluator: r.c[4] ? r.c[4].v : 'Desconhecido',
                    text: r.c[7] ? r.c[7].v : '',
                    verdict: r.c[8] ? r.c[8].v : '-'
                });
            }
        }
    });
    globalProposalsCache = allProposals;

    let filtered = allProposals.filter(p => {
        const authorText = p.author ? p.author.toLowerCase() : '';
        const matchSearch = !search || authorText.includes(search) || p.id.toLowerCase().includes(search);
        let matchStatus = true;
        if (activeProposalFilter !== 'ALL') {
            const searchStatus = activeProposalFilter === 'Em Análise' ? 'Tutela' : activeProposalFilter;
            matchStatus = p.verdict.includes(searchStatus);
        }
        return matchSearch && matchStatus;
    });

    filtered.sort((a, b) => {
        const numA = parseInt(a.id.replace(/\D/g, '')) || 0;
        const numB = parseInt(b.id.replace(/\D/g, '')) || 0;
        return numB - numA;
    });

    const totalPages = Math.ceil(filtered.length / PROPS_PER_PAGE);
    if (currentFullPropPage < 1) currentFullPropPage = 1;
    if (currentFullPropPage > totalPages && totalPages > 0) currentFullPropPage = totalPages;
    
    const start = (currentFullPropPage - 1) * PROPS_PER_PAGE;
    const visible = filtered.slice(start, start + PROPS_PER_PAGE);

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="col-span-full flex flex-col items-center justify-center py-16 opacity-50">
                <i class="fas fa-folder-open text-4xl mb-4 text-slate-600"></i>
                <span class="text-slate-500 font-medium">Nenhum registro encontrado.</span>
            </div>`;
        pagination.innerHTML = '';
        return;
    }

    container.innerHTML = visible.map(p => {
        let s = p.verdict.toLowerCase();
        let statusClass = 'bg-amber-500/20 text-amber-500 border border-amber-500/20';
        let icon = 'fa-scale-balanced';
        if (s.includes('aprov')) { statusClass = 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'; icon = 'fa-check-circle'; }
        if (s.includes('reprov') || s.includes('negad')) { statusClass = 'bg-rose-500/20 text-rose-400 border border-rose-500/20'; icon = 'fa-circle-xmark'; }

        // --- CORREÇÃO AVATAR ? ---
        const hasValidNick = p.author && p.author.toLowerCase() !== 'desconhecido' && p.author.toLowerCase() !== 'anônimo';
        
        let avatarContent = `<span class="text-white font-bold text-xl">?</span>`; // Default Fallback
        
        if (hasValidNick) {
            avatarContent = `<img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${p.author}&direction=2&headonly=1&size=m" 
                class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-125 transition-transform group-hover:scale-135" 
                onerror="this.parentElement.innerHTML='<span class=\\'text-white font-bold text-xl\\'>?</span>'">`; // Fallback on Error
        }
        return `
        <div class="prop-card-modern group" onclick="openProposalModal('${p.id}')">
            <div class="flex justify-between items-start mb-4">
                <span class="prop-id-badge">#${p.id}</span>
                <div class="prop-status-pill ${statusClass}">
                    <i class="fas ${icon}"></i> ${p.verdict}
                </div>
            </div>
            
            <div class="flex items-center gap-3 mb-6">
                <div class="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-700 overflow-hidden relative shadow-lg flex items-center justify-center">
                     ${avatarContent}
                </div>
                <div>
                    <div class="text-[0.65rem] text-slate-500 font-bold uppercase tracking-wider">Autor</div>
                    <div class="text-white font-bold text-sm truncate max-w-[150px]">${p.author || 'Anônimo'}</div>
                </div>
            </div>

            <div class="pt-4 border-t border-white/5 flex justify-between items-center">
                <div class="flex items-center gap-2 text-slate-400 text-xs font-medium">
                    <i class="far fa-comments"></i> ${p.comments.length} Pareceres
                </div>
                <button class="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 group-hover:bg-brand-dark group-hover:text-white transition-all">
                    <i class="fas fa-arrow-right text-xs"></i>
                </button>
            </div>
        </div>
        `;
    }).join('');

    if (totalPages > 1) {
        pagination.innerHTML = `
            <div class="flex items-center gap-3">
                <button class="h-page-btn" onclick="changeFullPropPage(-1)" ${currentFullPropPage === 1 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i></button>
                <span class="text-xs font-mono font-bold text-slate-500">${currentFullPropPage} / ${totalPages}</span>
                <button class="h-page-btn" onclick="changeFullPropPage(1)" ${currentFullPropPage === totalPages ? 'disabled' : ''}><i class="fas fa-chevron-right"></i></button>
            </div>`;
    } else {
        pagination.innerHTML = '';
    }
}

/* --- FUNÇÃO DO MODAL (RECUPERADA PARA MOSTRAR COMENTÁRIOS) --- */
function openProposalModal(id) {
    const p = globalProposalsCache.find(item => item.id === id);
    if (!p) return;

    const modal = document.getElementById('proposal-modal');
    const content = document.getElementById('modal-container-inner');
    
    // Status Style
    let s = p.verdict.toLowerCase();
    let badgeColor = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    let icon = 'fa-scale-balanced';
    if (s.includes('aprov')) { badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'; icon = 'fa-check'; }
    else if (s.includes('reprov') || s.includes('negad')) { badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20'; icon = 'fa-xmark'; }

    // Avatar do Modal (com lógica do "?")
 const hasValidNick = p.author && p.author.toLowerCase() !== 'desconhecido' && p.author.toLowerCase() !== 'anônimo';
    let authorImg = '';
    if (hasValidNick) {
        authorImg = `
        <div class="w-20 h-20 rounded-2xl bg-slate-800 border border-white/10 overflow-hidden relative shadow-lg shrink-0 flex items-center justify-center">
            <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${p.author}&direction=2&headonly=1&size=m" 
                 class="w-auto h-auto"
                 onerror="this.parentElement.innerHTML='<span class=\\'text-white font-bold text-3xl\\'>?</span>'">
        </div>`;
    } else {
        authorImg = `<div class="w-14 h-14 rounded-2xl bg-slate-800 border border-dashed border-white/10 flex items-center justify-center text-slate-600 shrink-0"><i class="fas fa-user-slash text-xl"></i></div>`;
    }
    content.innerHTML = `
        <div class="px-8 py-6 bg-[#1e232b] border-b border-white/5 flex items-center gap-5 shrink-0">
            <div class="w-20 h-20 rounded-2xl bg-slate-800 border border-white/10 overflow-hidden relative shadow-lg shrink-0 flex items-center justify-center">
                ${avatarContent}
            </div>
            <div class="flex-1 pr-8"> 
                <div class="flex flex-col gap-1">
                    <div class="flex items-center gap-3">
                        <span class="text-xs font-bold text-slate-500 uppercase tracking-widest">Ordem #${p.id}</span>
                        <div class="px-2 py-0.5 rounded-md border text-[0.65rem] font-bold uppercase tracking-wider flex items-center gap-1.5 ${badgeColor}">
                            <i class="fas ${icon}"></i> ${p.verdict}
                        </div>
                    </div>
                    <h2 class="text-xl font-bold text-white">Proposta de <span class="text-brand-light">${p.author || 'Anônimo'}</span></h2>
                </div>
            </div>
        </div>

        <div id="modal-body-content" class="flex-1 overflow-y-auto p-8 bg-[#181b21] custom-scrollbar">
            <div class="text-[0.65rem] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2 sticky top-0 bg-[#181b21] py-2 z-10">
                <i class="fas fa-comments"></i> Histórico de Pareceres (${p.comments.length})
            </div>
            
            ${p.comments.length === 0 ? 
                `<div class="flex flex-col items-center justify-center py-10 opacity-40 border-2 border-dashed border-white/5 rounded-2xl">
                    <i class="far fa-comment-dots text-3xl mb-2 text-slate-600"></i>
                    <span class="text-xs text-slate-500 font-bold uppercase tracking-wider">Nenhum parecer</span>
                </div>` : 
                `<div class="flex flex-col gap-4">
                    ${p.comments.map(c => {
                        let cColor = 'text-slate-500';
                        let boxBorder = 'border-white/5';
                        if(c.verdict.toLowerCase().includes('aprov')) { cColor = 'text-emerald-400'; boxBorder = 'border-emerald-500/20'; }
                        if(c.verdict.toLowerCase().includes('reprov')) { cColor = 'text-rose-400'; boxBorder = 'border-rose-500/20'; }

                        // Avatar Comentário com Fallback "?"
                        const validC = c.evaluator && c.evaluator !== 'Desconhecido';
                        const cAvatar = validC 
                            ? `<img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${c.evaluator}&direction=2&headonly=1&size=m" 
                                   class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-125"
                                   onerror="this.parentElement.innerHTML='<span class=\\'text-white font-bold text-lg\\'>?</span>'">` // <-- CORREÇÃO APLICADA AQUI
                            : `<span class="text-white font-bold text-lg">?</span>`;

                        return `
                        <div class="bg-[#131519] p-5 rounded-2xl border ${boxBorder} shadow-sm group hover:bg-[#15181d] transition-colors">
                            <div class="flex justify-between items-start mb-3">
                                <div class="flex items-center gap-3">
                                    <div class="w-12 h-12 rounded-full bg-slate-800 overflow-hidden relative border border-white/5 flex items-center justify-center">
                                        ${cAvatar}
                                    </div>
                                    <div class="flex flex-col">
                                        <span class="font-bold text-white text-sm leading-none">${c.evaluator}</span>
                                        <span class="text-[0.6rem] text-slate-500 uppercase font-bold tracking-wider mt-0.5">Avaliador</span>
                                    </div>
                                </div>
                                <span class="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-white/5 ${cColor}">${c.verdict}</span>
                            </div>
                            <div class="pl-4 border-l-2 border-white/5 ml-1">
                                <p class="text-slate-300 text-sm leading-relaxed font-light whitespace-pre-wrap">${c.text}</p>
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>`
            }
        </div>
    `;

    document.body.classList.add('modal-open');
    modal.classList.remove('invisible', 'opacity-0');
    modal.querySelector('.modal-content').classList.remove('scale-95');
    modal.querySelector('.modal-content').classList.add('scale-100');
}

/* --- FUNÇÕES DO MODAL --- */

/* --- FUNÇÃO DO MODAL (ATUALIZADA) --- */
function openProposalModal(id) {
    const p = globalProposalsCache.find(item => item.id === id);
    if (!p) return;

    const modal = document.getElementById('proposal-modal');
    const content = document.getElementById('modal-container-inner'); // ID ajustado
    

    let s = p.verdict.toLowerCase();
    let badgeColor = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    let icon = 'fa-scale-balanced';
    if (s.includes('aprov')) { badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'; icon = 'fa-check'; }
    else if (s.includes('reprov') || s.includes('negad')) { badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20'; icon = 'fa-xmark'; }

    const hasValidNick = p.author && p.author.toLowerCase() !== 'desconhecido' && p.author.toLowerCase() !== 'anônimo';
    let authorImgHtml = '';
    
    if (hasValidNick) {
        authorImgHtml = `
        <div class="w-20 h-20 rounded-2xl bg-slate-800 border border-white/10 overflow-hidden relative shadow-lg shrink-0 flex items-center justify-center">
            <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${p.author}&direction=2&headonly=1&size=m" 
                 class="w-auto h-auto"
                 onerror="this.parentElement.innerHTML='<span class=\\'text-white font-bold text-3xl\\'>?</span>'">
        </div>`;
    } else {
        authorImgHtml = `<div class="w-14 h-14 rounded-2xl bg-slate-800 border border-dashed border-white/10 flex items-center justify-center text-slate-600 shrink-0"><i class="fas fa-user-slash text-xl"></i></div>`;
    }

    content.innerHTML = `
        <div class="px-8 py-6 bg-[#1e232b] border-b border-white/5 flex items-center gap-5 shrink-0">
            ${authorImgHtml}
            <div class="flex-1 pr-8"> <div class="flex flex-col gap-1">
                    <div class="flex items-center gap-3">
                        <span class="text-xs font-bold text-slate-500 uppercase tracking-widest">Ordem #${p.id}</span>
                        <div class="px-2 py-0.5 rounded-md border text-[0.65rem] font-bold uppercase tracking-wider flex items-center gap-1.5 ${badgeColor}">
                            <i class="fas ${icon}"></i> ${p.verdict}
                        </div>
                    </div>
                    <h2 class="text-xl font-bold text-white">Proposta de <span class="text-brand-light">${p.author || 'Anônimo'}</span></h2>
                </div>
            </div>
        </div>

        <div id="modal-body-content" class="flex-1 overflow-y-auto p-8 bg-[#181b21] custom-scrollbar">
            <div class="text-[0.65rem] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2 top-0 bg-[#181b21] py-2 z-10">
                <i class="fas fa-comments"></i> Histórico de Pareceres (${p.comments.length})
            </div>
            
            ${p.comments.length === 0 ? 
                `<div class="flex flex-col items-center justify-center py-10 opacity-40 border-2 border-dashed border-white/5 rounded-2xl">
                    <i class="far fa-comment-dots text-3xl mb-2 text-slate-600"></i>
                    <span class="text-xs text-slate-500 font-bold uppercase tracking-wider">Nenhum parecer</span>
                </div>` : 
                `<div class="flex flex-col gap-4">
                    ${p.comments.map(c => {
                        let cColor = 'text-slate-500';
                        let boxBorder = 'border-white/5';
                        
                        if(c.verdict.toLowerCase().includes('aprov')) { cColor = 'text-emerald-400'; boxBorder = 'border-emerald-500/20'; }
                        if(c.verdict.toLowerCase().includes('reprov')) { cColor = 'text-rose-400'; boxBorder = 'border-rose-500/20'; }

                        // Avatar Comentário com Fallback "?" (CORREÇÃO APLICADA AQUI)
                        const validC = c.evaluator && c.evaluator !== 'Desconhecido';
                        const cAvatar = validC 
                            ? `<img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${c.evaluator}&direction=2&headonly=1&size=m" 
                                   class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-125"
                                   onerror="this.parentElement.innerHTML='<span class=\\'text-white font-bold text-lg\\'>?</span>'">` 
                            : `<span class="text-white font-bold text-lg">?</span>`;

                        return `
                        <div class="bg-[#131519] p-5 rounded-2xl border ${boxBorder} shadow-sm group hover:bg-[#15181d] transition-colors">
                            <div class="flex justify-between items-start mb-3">
                                <div class="flex items-center gap-3">
                                    <div class="w-12 h-12 rounded-full bg-slate-800 overflow-hidden relative border border-white/5 flex items-center justify-center">
                                        ${cAvatar}
                                    </div>
                                    <div class="flex flex-col">
                                        <span class="font-bold text-white text-sm leading-none">${c.evaluator}</span>
                                        <span class="text-[0.6rem] text-slate-500 uppercase font-bold tracking-wider mt-0.5">Avaliador</span>
                                    </div>
                                </div>
                                <span class="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-white/5 ${cColor}">${c.verdict}</span>
                            </div>
                            <div class="pl-4 border-l-2 border-white/5 ml-1">
                                <p class="text-slate-300 text-sm leading-relaxed font-light">${c.text}</p>
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>`
            }
        </div>
    `;

    document.body.classList.add('modal-open');
    modal.classList.remove('invisible', 'opacity-0');
    modal.querySelector('.modal-content').classList.remove('scale-95');
    modal.querySelector('.modal-content').classList.add('scale-100');
}

function closeProposalModal(e) {
    if (e && e.target.id !== 'proposal-modal') return;
    
    const modal = document.getElementById('proposal-modal');
    const modalContent = modal.querySelector('.modal-content');

    modal.classList.add('invisible', 'opacity-0'); 
    
    modalContent.classList.remove('scale-100');
    modalContent.classList.add('scale-95');
    
    document.body.classList.remove('modal-open');
}
document.addEventListener('keydown', function(event) {
    if (event.key === "Escape") {
        closeProposalModal();
    }
});

        /* --- RANKING PAGE LOGIC --- */
        function renderRankingPage() {
    if (!rankingData || !rankingData.rows) return;

    let data = rankingData.rows.map(r => {
        let nick = r.c[1] ? r.c[1].v : 'Desconhecido';
        let rawVal = r.c[2] ? r.c[2].v : 0;
        let val = parseFloat(rawVal);
        if (isNaN(val)) val = 0;
        return { nickname: nick, value: val };
    });

    data = data.filter(d => d.nickname && d.nickname !== 'Desconhecido');
    data.sort((a, b) => b.value - a.value);

    const podiumDiv = document.getElementById('ranking-podium');
    const listDiv = document.getElementById('ranking-table-content');

    if (data.length === 0) {
        podiumDiv.innerHTML = '<div class="text-slate-500">Sem dados de ranking.</div>';
        listDiv.innerHTML = '';
        return;
    }

    const top1 = data[0];
    const top2 = data[1];
    const top3 = data[2];

    let podiumHtml = '';

    // 2nd Place
    if (top2) {
        podiumHtml += `
        <div class="podium-spot spot-2">
            <div class="podium-avatar-container">
                <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?&user=${top2.nickname}&action=std&direction=2&head_direction=3&img_format=png&gesture=sml&headonly=0&size=m" class="podium-avatar-img">
            </div>
            <div class="podium-pillar">
                <div class="rank-badge">2</div>
                <div class="podium-name">${top2.nickname}</div>
                <div class="podium-score">${top2.value} pts</div>
            </div>
        </div>`;
    }

    // 1st Place
    if (top1) {
        podiumHtml += `
        <div class="podium-spot spot-1">
            <div class="podium-avatar-container">
                <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?&user=${top1.nickname}&action=std&direction=2&head_direction=3&img_format=png&gesture=sml&headonly=0&size=m" class="podium-avatar-img">
            </div>
            <div class="podium-pillar">
                <div class="rank-badge"><i class="fas fa-crown"></i></div>
                <div class="podium-name">${top1.nickname}</div>
                <div class="podium-score">${top1.value} pts</div>
            </div>
        </div>`;
    }

    // 3rd Place
    if (top3) {
        podiumHtml += `
        <div class="podium-spot spot-3">
            <div class="podium-avatar-container">
                <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?&user=${top3.nickname}&action=std&direction=2&head_direction=3&img_format=png&gesture=sml&headonly=0&size=m" class="podium-avatar-img">
            </div>
            <div class="podium-pillar">
                <div class="rank-badge">3</div>
                <div class="podium-name">${top3.nickname}</div>
                <div class="podium-score">${top3.value} pts</div>
            </div>
        </div>`;
    }

    podiumDiv.innerHTML = podiumHtml;

    // List (4th onwards)
    const others = data.slice(3);
    listDiv.innerHTML = others.map((d, i) => `
        <div class="rank-item">
            <span class="rank-idx">${i + 4}</span>
            <div class="rank-avatar">
                <img src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=${d.nickname}&direction=2&headonly=1&size=s">
            </div>
            <span class="rank-user">${d.nickname}</span>
            <span class="rank-pts">${d.value}</span>
        </div>
    `).join('');
}
        function showToast(msg, type='info') {
            const container = document.getElementById('toast-container');
            if(!container) {
                const c = document.createElement('div');
                c.id = 'toast-container';
                document.body.appendChild(c);
            }
            
            const card = document.createElement('div');
            card.className = `toast-card ${type}`;
            
            let icon = 'fa-info-circle';
            if(type==='success') icon = 'fa-check-circle';
            if(type==='error') icon = 'fa-times-circle';
            if(type==='warning') icon = 'fa-exclamation-triangle';
            
            card.innerHTML = `<i class="fas ${icon}"></i> <span>${msg}</span>`;
            
            document.getElementById('toast-container').appendChild(card);
            
            setTimeout(() => {
                card.style.animation = 'fadeOutRight 0.3s forwards';
                setTimeout(() => card.remove(), 300);
            }, 4000);
        }
