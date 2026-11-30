/* 从决定前的同一份存档出发，推演五年，只留下一页对照记录。 */
(function (G) {
  'use strict';
  const choices = new Set(['zhongkao','further','postgrad','workStyle','workshopDoor','workshopReturn',
    'adultPlan','villageBeforeSchool','villageReunion','ruralSummer','marriage','housing','retirement']);
  function preview(l, decision) {
    if (!choices.has(decision.id) || decision.options.length < 2) return null;
    const E = G.CNEngine, before = E.serialize(l);
    return decision.options.map(option => {
      const branch = E.hydrate(structuredClone(before));
      const pending = E.pendingDecisions(branch).find(d => d.id === decision.id);
      if (!pending) throw new Error('无法恢复这个人生路口');
      E.resolve(branch,pending,option.i);
      E.runAuto(branch,l.age + 5);
      const partner = branch.spouse || branch.partner;
      const residence = E.sameHome(branch) && branch.birthVillage ? branch.birthVillage.village : G.CNEconomy.locationName(branch);
      const course = branch.job?.title || branch.eduDone || branch.edu.label;
      return {
        i:option.i, label:option.label, age:branch.age, alive:branch.alive,
        life:branch.alive ? [residence,branch.retired?'已退休':course, partner?'与'+partner.name+(branch.spouse?'共同生活':'交往中'):'单身'].join(' · ') : branch.deathCause,
        money:branch.savings, happy:Math.round(branch.stats.happy), know:Math.round(branch.stats.know)
      };
    });
  }
  function valid(rows, age) {
    return rows == null || (Array.isArray(rows) && rows.length >= 2 && rows.length <= 20 && rows.every((r,i) =>
      r && r.i === i && typeof r.label === 'string' && r.label.length <= 500 && typeof r.life === 'string' && r.life.length <= 500
      && Number.isInteger(r.age) && r.age >= age && r.age <= age + 5 && typeof r.alive === 'boolean'
      && Number.isFinite(r.money) && Math.abs(r.money) <= 1e12 && [r.happy,r.know].every(n => Number.isInteger(n) && n >= 0 && n <= 100)));
  }
  G.CNCrossroads = {preview,valid};
})(typeof window !== 'undefined' ? window : globalThis);
