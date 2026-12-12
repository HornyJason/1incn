/* 一家修车铺，和后来由玩家决定的几次重逢。 */
(function (G) {
  'use strict';
  function eligible(l) {
    return l.flags.workshopOpening || !l.flags.afterSchoolOpening&&G.LifeEngine.R(l.seed ^ 0x52455041)() < .075;
  }

  function decisions(l, {dec, opt}) {
    if(!l.rural&&!(l.workshop?.practised&&l.age>=48))return null;
    const s = l.stats, w = l.workshop;
    if (!w && l.age===14 && !l.done.workshopDoor &&
        !l.choices.some(c=>c.id.startsWith('afterSchool_')) && eligible(l)) {
      const master = G.CN_DATA.surnames[(l.seed >>> 4) % G.CN_DATA.surnames.length] + '师傅';
      function begin(route) {
        l.workshop = {route, master, city:l.city, pref:l.pref};
      }
      return [dec(l, 'workshopDoor', '把车翻过来试试', `放学骑过村口时，脚蹬突然踩空。你推着车走到镇车站旁的铺子，链条已经卡进了车架。${master}把车倒过来，问你：“赶着回家吗？不赶我教你把它装回去。”`, [
        opt('卷起袖口，跟着调一次链条', '知识 +3，往后能独立接修车的小活', () => {
          begin('repair'); s.know += 3;
          return '你第一次装反了链扣。师傅指了指，再让你自己来。之后的几个周六，你学会了补胎、校正车轮，也知道了哪些活不能逞强。';
        }),
        opt('画下拆装顺序，给下一个人看', '知识 +3，留下画说明图的作品', () => {
          begin('draw'); s.know += 3;
          return '你用六格连环画讲清链条怎么装。师傅把画贴在收银台旁，后来还有邻居照着图修好了孩子的车。';
        }),
        opt('扶好车，聊聊这家铺子的来历', '社交 +4，跟师傅和常来的街坊熟起来', () => {
          begin('listen'); s.social += 4;
          return '原来第一张工作台是用旧课桌拼的。再路过时，师傅会叫住你，指给你看哪辆车跟着主人搬过三次家。';
        }),
        opt('道声谢，去赴同学的约', '心情 +3，结束修车铺支线', () => {
          s.happy += 3; return '同学在路口等了你一会儿。车子重新跑起来，你追了上去。';
        })
      ])];
    }
    if (!w) return null;
    if (l.age >= 19 && l.age <= 23 && !l.done.workshopReturn) {
      const here = l.city === w.city && l.pref === w.pref;
      const text = here ? `${w.master}擦了擦手，从柜台底下抽出本旧册子。“上回收拾柜子找到的，你看看是不是你的？”` :
        `${w.master}从${w.city}寄来你当年的小本子。包裹里还有张纸条：“这本你以前落下了。有空来店里坐坐。”`;
      function qualify() { w.practised = true; }
      let project;
      if (w.route === 'repair') {
        project = opt('用周末整修一批旧自行车', '工钱 600 元，之后求职可应聘镇上自行车维修工', () => {
          qualify(); l.savings += 600;
          if (l.finances?.year === l.year) { l.finances.sideJobs = (l.finances.sideJobs || 0) + 600; l.finances.balance += 600; }
          return '邻居托你把几辆旧车修好，准备给开学的孩子们骑。交走最后一辆时，你收到了 600 元。';
        });
      } else if (w.route === 'draw') {
        project = opt('重画一份谁都看得懂的修车手册', '知识 +5，镇上修车铺愿意把这本册子当作你的作品', () => {
          qualify(); s.know += 5;
          return '你找来没修过车的朋友试读，才发现自己漏画了一个垫圈。几次返工后，这本小册子成了你的第一件作品。';
        });
      } else {
        project = opt('征得同意，把店里几代人的故事录下来', '社交 +5，留一份街坊的记忆', () => {
          qualify(); s.social += 5;
          return '你先把录音放给街坊听。师傅听完，问能不能也留一份给家里的孩子。';
        });
      }
      return [dec(l, 'workshopReturn', '修车师傅找到了你的旧册子', text, [project,
        opt('把本子收好，先走眼下的路', '心情 +3，保留这段记忆', () => {
          s.happy += 3; return '你在扉页写下今天的日期。这段日子可以只属于你。';
        })])];
    }
    if (w.practised && l.age >= 48 && l.age <= 52 && !l.done.workshopPass) {
      return [dec(l, 'workshopPass', '周六有人想学点手艺', `社区周六有个给孩子们做东西的活动，缺人带一节课。管理员听说你还留着在${w.city}记的那本册子，问愿不愿意拿来给大家看。`, [
        opt('带一个好奇的年轻人做完第一件作品', '社交 +6，知识 +3', () => {
          s.social += 6; s.know += 3; return '对方第一次也弄错了。你把东西摆回原处，说了当年听过的那句话：“不赶的话，自己试试？”';
        }),
        opt('把手记送给社区，再留一份给自己', '心情 +5，留下社区藏本', () => {
          w.donated = true; s.happy += 5; return '几年功夫浓缩成薄薄一本。借阅登记簿上，第一个名字你不认识。';
        })
      ])];
    }
    return null;
  }

  function referral(l) {
    if(!l.workshop?.practised)return null;
    if(l.rural&&!l.flags.campusJobCity)return {repair:['镇上自行车维修工',1.08],draw:['农机配件店店员',.95],listen:null}[l.workshop.route];
    if(l.town)return null;
    return {repair:null,draw:['技术图解制作员',1.20],listen:['口述访谈项目助理',1.10]}[l.workshop.route];
  }
  function valid(l) {
    const w = l.workshop;
    return w == null || (l.age >= 14 && ['repair','draw','listen'].includes(w.route)
      && typeof w.master === 'string' && w.master.length <= 10 && typeof w.city === 'string'
      && G.CN_DATA.provinces.some(p => p.name === w.pref && p.cities.includes(w.city))
      && (w.practised == null || (w.practised === true && l.age >= 19))
      && (w.donated == null || (w.donated === true && w.practised && l.age >= 48)));
  }
  G.CNWorkshop = {decisions, referral, valid};
})(typeof window !== 'undefined' ? window : globalThis);
