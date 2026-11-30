/* 成长中的照护与家庭记忆。抽签只决定故事出现的频率。
 * 历史背景：Johnson、Huang、Wang 1995—96 年对 629 个家庭的非随机调查。
 * https://www.academia.edu/545472/Infant_abandonment_and_adoption_in_China
 * 当代背景：《家庭寄养管理办法》（2014）、《民法典》收养一章。
 * https://www.moj.gov.cn/pub/sfbgw/flfggz/flfggzbmgz/201503/t20150306_145498.html
 * https://xxgk.yczf.gov.cn/xzf/ycmzj/fdzdgknr/fgwj_41995/202112/t20211203_1506640.shtml
 */
(function (G) {
  const historicalYear = year => year >= 1985 && year <= 1996;
  const adopted = story => story.kind === 'adopted' || story.kind === 'historical';

  function birth(l, log, mode) {
    const year = l.born.y, mother = l.fam.mother;
    const roll = G.CNQueer.draw(l.seed, 0x63617265);
    let kind;
    if (mode === 'familyMemory') {
      // 选择这个开局时，先确保母亲的出生年与故事年代相符。
      const age = Math.max(mother.age0, year - 1996);
      if (age <= 45 && historicalYear(year - age)) {
        mother.age0 = age;
        kind = 'familyMemory';
      }
    } else if (year >= 2021 && (mode === 'adopted' || roll < .008)) {
      kind = 'adopted';
    } else if (historicalYear(year) && l.sex === 'F' && roll < .012) {
      kind = 'historical';
    } else if (historicalYear(year - mother.age0) && roll >= .008 && roll < .04) {
      kind = 'familyMemory';
    }
    if (!kind) return false;
    l.careStory = {kind};
    if (!adopted(l.careStory)) return false;

    let text;
    if (kind === 'historical') {
      text = '出生那年，生父家里执意要一个男孩，你被遗弃了。后来，一对夫妇把你当女儿养大，记下了你学会喊人的日子。';
    } else {
      for (const p of [l.fam.father, mother]) p.age0 = Math.max(30, p.age0);
      text = G.CNQueer.draw(l.seed, 0x63617266) < .5
        ? '婴儿时，儿童福利机构曾安排寄养家庭照料你。后来，完成收养登记的爸爸妈妈接你回了家。寄养时用过的小碗也跟着你搬了家。'
        : '你最初在儿童福利机构生活，照料你的人发现你爱听哼歌。收养登记办好后，她把这个小秘密告诉了来接你的爸爸妈妈。';
    }
    log(l, 'family', text + '你在' + l.fam.home + '里长大。', 'neutral',
      '这是一个家庭的虚构经历。故事抽取频率属于游戏设定。养父母的收入、职业和家乡独立生成。');
    return true;
  }

  function remember(l, interest) {
    if (!l.hobbies.includes(interest)) l.hobbies.push(interest);
  }

  function newFriend(l) {
    const r = G.LifeEngine.R(l.seed ^ 0x73616d65);
    const sex = r.pick(['F', 'M']);
    const name = r.pick(G.CN_DATA.surnames) + r.pick(G.CN_DATA.given[sex]);
    if (l.friends.length < 30 && !l.friends.some(p => p.id === 'care-peer')) {
      l.friends.push({id:'care-peer', role:'志愿搭档', sex, name, ageDiff:0, alive:true, lastContactAge:l.age});
    }
    return name;
  }

  function decisions(l, {dec, opt}) {
    const story = l.careStory;
    if (!story) return null;
    const direct = adopted(story);
    if (l.age === (direct ? 9 : 12) && !l.done.careAlbum) {
      const intro = direct
        ? '老师请大家挑一件家里的旧物。你的盒子里有一张很早的合照，背面写着“到家的第一天”。交什么作业、讲多少，老师让你自己选。'
        : (l.fam.mother.alive ? '妈妈翻出一张小时候的照片，第一次和你说起这件事。' : '你翻到妈妈写给你的那页家书，信封里夹着她小时候的照片。') +
          '她出生在 ' + (l.born.y - l.fam.mother.age0) + ' 年，生父家里想要男孩，她还是婴儿时就被遗弃了。后来养大她的，是你从小叫外公外婆的人。';
      return [dec(l, 'careAlbum', direct ? '盒子里最早的一张照片' : '妈妈小时候的合照', intro, [
        opt('把照片背面的字抄进自己的册子', '知识 +3，成年后可继续整理家庭记录', l => {
          l.careStory.route = 'archive'; l.stats.know += 3;
          return '你连写错又划掉的那个字也照样抄下，留出了一页空白。将来还想记什么，可以自己添。';
        }),
        opt(direct ? '找一个信得过的人聊聊' : '写下你想对妈妈说的一句话', '关系 +3，成年后可参加社区志愿活动', l => {
          l.careStory.route = 'support'; l.stats.social += 3;
          return direct ? '你只说了自己愿意说的那部分。对方认真听完，问你明天还要不要一起走回家。'
            : '你写下“我最喜欢的，是你教我系鞋带的那张”。写到小时候，你想到的是两个人蹲在门口的样子。';
        }),
        opt('收好这张照片，去拍今天想拍的东西', '心情 +3，获得兴趣「摄影」，结束这段往事', l => {
          l.careStory.route = 'private'; l.stats.happy += 3; remember(l, '摄影');
          return '你把相片收回盒子，跑去拍院子里快开花的那棵树。你有许多别的事想讲，这也是你的故事。';
        })
      ])];
    }
    if (l.age === 18 && !l.done.careNext && ['archive', 'support'].includes(story.route)) {
      const archive = story.route === 'archive';
      return [dec(l, 'careNext', archive ? '册子里还空着一页' : '社区活动室周六开门',
        archive ? '十八岁那天，你翻到小时候抄下的字。把往事留给自己、记录身边的生活，你都可以自己决定。'
          : '社区活动室招周六的搭档。工作很具体，陪孩子读一本书，再把书放回原来的格子。报名表上只问你什么时候有空。', [
          opt(archive ? '向愿意讲述的邻居学做口述记录' : '报名做周六的阅读搭档',
            archive ? '知识 +4，获得「口述记录」兴趣，日后可办一次小展' : '关系 +4，认识一位会继续联系的志愿搭档', l => {
              if (archive) {
                l.careStory.project = 'exhibit'; l.stats.know += 4; remember(l, '口述记录');
                return '邻居从读书时的一顿午饭讲起。写好后你把原稿还给她，让她圈掉只想留在家里的几句。';
              }
              l.careStory.project = 'reading'; l.stats.social += 4; remember(l, '社区伴读');
              return '你认识了一起值班的' + newFriend(l) + '。读到小熊钻进被窝，你们一人打一声呼噜，孩子们笑得书都拿反了。';
            }),
          ...(direct ? [opt('了解自己小时候留下了哪些记录', '知识 +3，日后可以决定是否再寻找线索', l => {
            l.careStory.project = 'origins'; l.stats.know += 3;
            return '你从自己能看到的旧信和相片开始，逐条记下哪些是记得的，哪些只是猜测。你给自己定了规矩，遇到不想回答的人就停下来。';
          })] : []),
          opt(archive ? '只整理自己的相册' : '把周末留给自己的朋友', '心情 +4，给这段往事留个句号', l => {
            l.careStory.project = 'closed'; l.stats.happy += 4;
            return archive ? '你把册子包上新书皮，收进自己的书架。翻开它的日子，由你来定。'
              : '你和朋友提早约好了周六的散步。走到小卖部门口，两个人在台阶上坐了好一会儿。';
          })
        ])];
    }
    if (l.age === 26 && !l.done.careProject && story.project === 'origins') {
      return [dec(l, 'careProject', '旧信里的一句小事',
        '你陆续拼出了小时候的一小段日子，连自己爱听哪首歌都多了一个线索。关于生父母，依然没有可靠的消息。接下来由你决定。', [
          opt('保留联系途径，回去过自己的日子', '心情 +4，给自己的时间留些余地', l => {
            l.stats.happy += 4;
            return '你把记事本收进抽屉，换上鞋去赴和朋友约好的那顿饭。有人问起这件事时，你也可以说“今天想聊点别的”。';
          }),
          opt('把确定的细节写进自己的生活史', '知识 +3，获得兴趣「口述记录」', l => {
            l.stats.know += 3; remember(l, '口述记录');
            return '你写下那首歌，也把不确定的地方留白。写到有记忆的年纪，最先冒出来的，是夏天在楼下等雪糕车的声音。';
          })
        ])];
    }
    if (l.age === 26 && !l.done.careProject && ['exhibit', 'reading'].includes(story.project)) {
      const archive = story.project === 'exhibit';
      return [dec(l, 'careProject', archive ? '图书馆腾出了一面墙' : '这回由你挑一本书',
        archive ? '你这些年陆续做了些街坊访谈。图书馆想展出其中几段，讲述者可以逐条确认署名，也可以撤回。'
          : '当年活动室的小书架已经换过两轮。现在缺一本适合孩子们分角色读的书，负责人记得你当年学小熊打呼噜的声音。', [
          opt(archive ? '把愿意公开的街坊故事做成展板' : '回活动室带一期共读', '关系 +5，心情 +2', l => {
            l.stats.social += 5; l.stats.happy += 2;
            return archive ? '开场那天，一位邻居站在自己选定的那段话前，读给家人听。你那本私人相册始终留在家里。'
              : '一页书念了三遍，孩子们最后决定，小熊其实在装睡。你把他们选的新结局留在活动室的留言册上。';
          }),
          opt(archive ? '做一小份私人索引' : '把书单和带读笔记留给下一班', '知识 +3，周末继续按自己的节奏生活', l => {
            l.stats.know += 3;
            return archive ? '你把每份讲述的日期、授权和保管方式整理清楚。下次有人想找自己的那一页，就容易多了。'
              : '你留下的第一条笔记是“读慢一点，有人喜欢先听两遍”。新搭档说，这句话帮了忙。';
          })
        ])];
    }
    return null;
  }

  function validate(l) {
    const s = l.careStory;
    if (s == null) return true;
    if (!['adopted','historical','familyMemory'].includes(s.kind)) return false;
    if (s.kind === 'historical' && (!historicalYear(l.born.y) || l.sex !== 'F')) return false;
    if (s.kind === 'adopted' && l.born.y < 2021) return false;
    if (s.kind === 'familyMemory' && !historicalYear(l.born.y - l.fam.mother.age0)) return false;
    if (s.route == null) return s.project == null && !l.done.careAlbum;
    if (!l.done.careAlbum || l.age < (adopted(s) ? 9 : 12) || !['archive','support','private'].includes(s.route)) return false;
    if (s.project == null) return !l.done.careNext;
    return l.age >= 18 && !!l.done.careNext && s.route !== 'private' &&
      (s.project === 'closed' || (adopted(s) && s.project === 'origins') || (s.route === 'archive' ? s.project === 'exhibit' : s.project === 'reading'));
  }

  G.CNCareStory = {birth, decisions, validate};
})(typeof window !== 'undefined' ? window : globalThis);
