/* 一家修车铺，和后来由玩家决定的几次重逢。 */
(function (G) {
  'use strict';
  function eligible(l) {
    return l.flags.workshopOpening || G.LifeEngine.R(l.seed ^ 0x52455041)() < .20;
  }

  function decisions(l, {dec, opt}) {
    const s = l.stats, w = l.workshop;
    if (!w && l.age === 14 && !l.done.workshopDoor && eligible(l)) {
      const location = l.rural ? '镇上车站旁' : '校门对面';
      const master = G.CN_DATA.surnames[(l.seed >>> 4) % G.CN_DATA.surnames.length] + '师傅';
      function begin(route) {
        l.workshop = {route, master, city:l.city, pref:l.pref};
      }
      return [dec(l, 'workshopDoor', '车铃只响半声', `放学时，你推着掉链子的自行车进了${location}的修车铺。${master}把车倒过来，问你：“赶时间吗？不赶的话，自己试试？”`, [
        opt('卷起袖口，跟着调一次链条', '知识 +3，往后能独立接修车的小活', () => {
          begin('repair'); s.know += 3;
          return '你第一次装反了链扣。师傅指了指，再让你自己来。之后的几个周六，你学会了补胎、校正车轮，也知道了哪些活不能逞强。';
        }),
        opt('画下拆装顺序，给下一个人看', '知识 +3，留下画说明图的作品', () => {
          begin('draw'); s.know += 3;
          return '你用六格连环画讲清链条怎么装。师傅把画贴在收银台旁，后来还有邻居照着图修好了孩子的车。';
        }),
        opt('扶好车，聊聊这家铺子的来历', '社交 +4，留下街坊口述的缘分', () => {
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
      const text = here ? `${w.master}从柜台下拿出你当年的小本子。五年过去，墙上那只旧车铃还在。` :
        `${w.master}从${w.city}寄来你当年的小本子。包裹里还有张纸条：“走得再远，老本事也能带着。”`;
      function qualify() { w.practised = true; }
      let project;
      if (w.route === 'repair') {
        project = opt('用周末整修一批旧自行车', '工钱 600 元，之后求职可应聘自行车维修技师', () => {
          qualify(); l.savings += 600;
          if (l.finances?.year === l.year) { l.finances.sideJobs = (l.finances.sideJobs || 0) + 600; l.finances.balance += 600; }
          return l.rural?'邻居托你把几辆旧车修好，准备给开学的孩子们骑。最后一辆交回去时，你收到 600 元工钱，镇上修车铺也记下了你的名字。':
            '你在现居地的骑行社找到了活，把六辆闲置的车整修到能安全上路。交车时收到 600 元工钱，还得到一张日后找工作用得上的推荐条。';
        });
      } else if (w.route === 'draw') {
        project = opt('重画一份谁都看得懂的修车手册', l.rural?'知识 +5，镇上修车铺愿意把这本册子当作你的作品':'知识 +5，求职时可投递技术图解岗位', () => {
          qualify(); s.know += 5;
          return '你找来没修过车的朋友试读，才发现自己漏画了一个垫圈。几次返工后，这本小册子成了你的第一件作品。';
        });
      } else {
        project = opt('征得同意，把店里几代人的故事录下来', l.rural?'社交 +5，留一份街坊的记忆':'社交 +5，留下可用于求职的访谈样本', () => {
          qualify(); s.social += 5;
          if (l.rural) return '你先把录音给愿意参加的街坊听。师傅说听着就像还坐在那张旧工作台旁，想留一份给家里的孩子。';
          return '有人愿意留下名字，有人只愿留声音。你把每一段剪好的录音先送回给说话的人听，做成了一套有授权的访谈样本。';
        });
      }
      return [dec(l, 'workshopReturn', '那本沾着油印的小本子', text, [project,
        opt('把本子收好，先走眼下的路', '心情 +3，保留这段记忆', () => {
          s.happy += 3; return '你在扉页写下今天的日期。这段日子可以只属于你。';
        })])];
    }
    if (w.practised && l.age >= 48 && l.age <= 52 && !l.done.workshopPass) {
      return [dec(l, 'workshopPass', '这回，轮到你坐在工作台另一头', `社区征集愿意教一堂课的街坊。翻到当年在${w.city}写的那本小册子，你已经知道自己能讲什么。`, [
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
    if (!l.workshop?.practised) return null;
    if (l.rural && !l.flags.campusJobCity) {
      return {repair:['镇上自行车维修工',1.08], draw:['农机配件店店员',.95], listen:null}[l.workshop.route];
    }
    return {repair:['自行车维修技师',1.08], draw:['技术图解制作员',1.20], listen:['口述访谈项目助理',1.10]}[l.workshop.route];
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
