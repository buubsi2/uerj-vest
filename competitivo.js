(() => {
  'use strict';
  const dayLength = 86400000;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const levels = [
    ['Prata 1','prata',10,50,1], ['Prata 2','prata',20,55,1], ['Prata 3','prata',35,60,2],
    ['Ouro 1','ouro',50,63,2], ['Ouro 2','ouro',65,66,3], ['Ouro 3','ouro',80,69,3],
    ['Diamante 1','diamante',95,72,4], ['Diamante 2','diamante',110,75,4],
    ['Diamante 3','diamante',125,78,5], ['Mestre','mestre',140,80,5]
  ].map(([name,badge,answers,accuracy,streak]) => ({name,badge,answers,accuracy,streak}));
  const unranked = {name:'Sem classificação'};

  function day(time) {
    const parts = Object.fromEntries(formatter.formatToParts(time).map(({type,value}) => [type,value]));
    return Math.floor(Date.UTC(+parts.year,+parts.month-1,+parts.day)/dayLength);
  }
  function monday(date) {
    return date - (date + 3) % 7;
  }
  function summarize(history, simulations, now = Date.now()) {
    const today = day(now);
    const thisWeek = monday(today);
    const weeks = new Map();
    const activeDays = new Set();
    function add(key, attempt) {
      if (!Number.isFinite(attempt?.time) || attempt.time > now || typeof attempt.ok !== 'boolean') return;
      const date = day(attempt.time), week = monday(date);
      activeDays.add(date);
      if (!weeks.has(week)) weeks.set(week,new Map());
      const items = weeks.get(week);
      if (!items.has(key) || items.get(key).time > attempt.time) items.set(key,{...attempt,date});
    }
    for (const [key,entry] of Object.entries(history)) {
      for (const attempt of Object.values(entry.rankWeeks || {})) add(key,attempt);
    }
    for (const run of Object.values(simulations)) {
      if (!run?.finished || run.type !== 'obj') continue;
      for (const [key,answer] of Object.entries(run.answers || {})) {
        if (answer.chosen && Number.isFinite(answer.time) && Number.isFinite(run.finishedAt)) {
          const time = monday(day(answer.time)) === monday(day(run.finishedAt)) ? answer.time : run.finishedAt;
          add(key,{time,ok:answer.ok});
        }
      }
    }
    function result(week) {
      const items = [...(weeks.get(week)?.values() || [])];
      const answers = items.length, correct = items.filter(item => item.ok).length;
      const accuracy = answers ? correct * 100 / answers : 0;
      let consecutive = 0, streak = 0;
      for (let offset = 0; offset < 7; offset++) {
        consecutive = activeDays.has(week + offset) ? consecutive + 1 : 0;
        streak = Math.max(streak,consecutive);
      }
      const rank = levels.findLast(level => answers >= level.answers && accuracy >= level.accuracy && streak >= level.streak) || unranked;
      return {week,answers,correct,accuracy,streak,rank};
    }
    let date = activeDays.has(today) ? today : today-1;
    let streak = 0;
    while (activeDays.has(date--)) streak++;
    const previous = [...new Set([thisWeek-7,...weeks.keys()])].filter(week => week < thisWeek)
      .sort((a,b)=>b-a).map(result);
    const practiceWeek = Array.from({length:7},(_,index)=>activeDays.has(thisWeek+index));
    return {streak,practiceWeek,current:previous[0],previous,ongoing:result(thisWeek)};
  }
  window.studyCompetitive = {day,monday,levels,summarize};
})();
