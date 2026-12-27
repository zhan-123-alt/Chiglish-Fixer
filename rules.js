/**
 * Chinglish Fixer 中式英语诊疗室 —— 核心规则库
 * ------------------------------------------------------------
 * 每条规则针对一种典型的"汉语思维负迁移"错误，包含：
 *   id        唯一编号
 *   type      错误类型（见 ERROR_TYPES）
 *   severity  严重程度 high / medium / low
 *   wrong     错误表达（展示用）
 *   pattern   检测正则（gi）
 *   correct   地道表达数组，第一项为推荐，其余为备选
 *   reason    原因解析：为什么会中式
 *   tip       记忆技巧：如何举一反三
 *
 * 设计原则：只收录"语法上可能没错、但英语母语者不这么说"的表达，
 * 这正是通用语法检查器（如 Grammarly）查不出来的盲区。
 */

const ERROR_TYPES = {
  literal: {
    label: "直译硬伤",
    color: "#e05a5a",
    icon: "译",
    desc: "把汉语意象逐字搬到英语里，英语中根本没有这种说法"
  },
  grammar: {
    label: "语法负迁移",
    color: "#e0a03a",
    icon: "法",
    desc: "把汉语的语法规则套用到英语上，造成结构性错误"
  },
  collocation: {
    label: "词语搭配",
    color: "#3b82f6",
    icon: "搭",
    desc: "单个词都没错，但组合在一起不符合英语惯用搭配"
  },
  redundancy: {
    label: "冗余累赘",
    color: "#8a6fd0",
    icon: "赘",
    desc: "汉式思维造成的重复表达或写作套话堆砌"
  },
  pragmatic: {
    label: "语用失误",
    color: "#2aa198",
    icon: "用",
    desc: "语法正确，但在交际场合显得不得体或不像母语者"
  }
};

const RULES = [
  // ==================== 直译硬伤 ====================
  {
    id: "L01", type: "literal", severity: "high",
    wrong: "people mountain people sea",
    pattern: /\bpeople\s+mountain\s+people\s+sea\b/gi,
    correct: ["a sea of people", "extremely crowded", "packed like sardines"],
    reason: "这是汉语“人山人海”的逐字硬译。英语用 sea 比喻密集人群，但没有 mountain 对应“人山”的说法，直译会让母语者完全费解。",
    tip: "汉语的意象成语（人山人海、胸有成竹）通常不能逐字翻，要转换成英语里对应的意象或概括性描述。"
  },
  {
    id: "L02", type: "literal", severity: "high",
    wrong: "good good study, day day up",
    pattern: /\bgood\s+good\s+study\b[\s,]*\bday\s+day\s+up\b/gi,
    correct: ["Study hard and make progress every day", "Work hard and improve yourself"],
    reason: "“好好学习，天天向上”的逐字翻译。英语里 good 是形容词不能修饰动词 study，day day 也没有“每天”的意思。",
    tip: "汉语叠词（天天、好好）表达强调或频率，英语要用副词或固定短语（every day、hard）来传达。"
  },
  {
    id: "L03", type: "literal", severity: "high",
    wrong: "give you some color to see see",
    pattern: /\bgive\s+you\s+some\s+colou?r\s+to\s+see\s+see\b/gi,
    correct: ["teach you a lesson", "show you what I'm made of"],
    reason: "“给你点颜色看看”的逐字翻译。英语里 color 没有“厉害、本事”的引申义，这么说会让人一头雾水。",
    tip: "带比喻义的汉语俗语要译出“意思”而不是“字面”，颜色、山水、身体部位词尤其容易踩坑。"
  },
  {
    id: "L04", type: "literal", severity: "medium",
    wrong: "open the light",
    pattern: /\b(open|close)\s+the\s+(light|lights|lamp|TV|television|computer)\b/gi,
    correct: ["turn on / turn off the light", "switch on / switch off the light"],
    reason: "汉语说“开灯/关灯”，但英语中操作电器开关的固定动词是 turn on / turn off 或 switch on / switch off，不用 open / close。",
    tip: "“开/关”电器用 turn on/off；open/close 只用于门、窗、书等物理开合的物体。"
  },
  {
    id: "L05", type: "literal", severity: "medium",
    wrong: "I and my friend",
    pattern: /\bI\s+and\s+(my|me)\b/gi,
    correct: ["my friend and I", "my friend and me"],
    reason: "汉语习惯说“我和朋友”，但英语中并列主语要把他人放在前面、自己放在最后，这是礼貌原则。",
    tip: "英语并列人称顺序是“他人 + 自己”（you and I, Tom and me），把 I 放开头显得不礼貌。"
  },
  {
    id: "L06", type: "literal", severity: "medium",
    wrong: "we two",
    pattern: /\b(we|us)\s+two\b/gi,
    correct: ["the two of us", "both of us"],
    reason: "“我们俩”不能直译成 we two。英语要用“the two of + 代词”或 both of us 的结构。",
    tip: "“我们俩/他们仨”这类数量代词，英语用“the + 数词 + of + 代词宾格”。"
  },
  {
    id: "L07", type: "literal", severity: "low",
    wrong: "play computer",
    pattern: /\bplay\s+(the\s+)?computer\b/gi,
    correct: ["use the computer", "play computer games", "work on the computer"],
    reason: "“玩电脑”直译。英语里 play 后接游戏或球类，单纯使用电脑要说 use the computer。",
    tip: "play 搭配游戏、运动、乐器；使用设备用 use / work on。"
  },
  {
    id: "L08", type: "literal", severity: "medium",
    wrong: "dragon (as positive symbol)",
    pattern: /\b(Chinese\s+)?dragon\b/gi,
    correct: ["Chinese dragon / loong (culturally neutral)", "mythical Chinese creature"],
    reason: "“龙”在中西文化中寓意相反：中国象征吉祥权威，西方 dragon 是喷火恶魔。直接说 dragon 容易引发负面联想。",
    tip: "涉及文化负载词（龙、红色、狗等）时，要注意褒贬色彩差异，必要时加解释或采用音译 loong。"
  },

  // ==================== 语法负迁移 ====================
  {
    id: "G01", type: "grammar", severity: "high",
    wrong: "I very like it",
    pattern: /\bvery\s+(like|love|hate|want|need|prefer|enjoy)\b/gi,
    correct: ["like it very much", "really like it"],
    reason: "受汉语“非常喜欢”影响，把 very 直接放在动词前。但 very 是程度副词，只能修饰形容词/副词，不能修饰实义动词。",
    tip: "修饰动词的程度要用 very much / a lot / really，且 much 类副词通常放在动词短语之后。"
  },
  {
    id: "G02", type: "grammar", severity: "high",
    wrong: "I am agree",
    pattern: /\b(I|we|you|they|he|she)\s+am\s+agree\b|\bam\s+agree\b/gi,
    correct: ["I agree", "I agree with you"],
    reason: "汉语“我同意”里“是”可省略，但 agree 本身是动词，前面不加 be 动词。这是把汉语判断句结构套到英语动词上。",
    tip: "实义动词（agree, like, know）前不要加 am/is/are；be 动词只接名词、形容词或现在/过去分词。"
  },
  {
    id: "G03", type: "grammar", severity: "high",
    wrong: "he don't / she don't",
    pattern: /\b(he|she|it)\s+(don't|do\s+not)\b/gi,
    correct: ["he doesn't", "she doesn't", "it doesn't"],
    reason: "受汉语“他不去”不分人称的影响，忽略英语第三人称单数的主谓一致。",
    tip: "一般现在时中，he/she/it 的否定用 doesn't，后面的动词恢复原形。"
  },
  {
    id: "G04", type: "grammar", severity: "high",
    wrong: "There have many people",
    pattern: /\bthere\s+(have|has)\b/gi,
    correct: ["there are", "there is"],
    reason: "汉语“有很多人”用“有”，但英语 there be 句型表示“存在有”，不能用 have/has。",
    tip: "表示“某处有某物”用 there is/are；have 表示“拥有”，主语通常是人。"
  },
  {
    id: "G05", type: "grammar", severity: "medium",
    wrong: "many homework / many information",
    pattern: /\b(many|few)\s+(homework|information|advice|news|furniture|money|equipment|research|progress)\b/gi,
    correct: ["much homework / a lot of homework", "much information"],
    reason: "汉语“很多作业”不区分可数，但 homework、information 等在英语中是不可数名词，不能用 many 修饰。",
    tip: "常见不可数名词：homework, information, advice, news, furniture, money, equipment, progress。用 much 或 a lot of。"
  },
  {
    id: "G06", type: "grammar", severity: "medium",
    wrong: "The price is very expensive",
    pattern: /\bprice\s+(is|was|are)\s+(very\s+|really\s+|quite\s+|so\s+|too\s+)?(expensive|cheap)\b/gi,
    correct: ["The price is very high", "It is very expensive"],
    reason: "汉语“价格很贵”直接套用，但英语中 expensive/cheap 的主语是商品，price（价格）只能用 high/low 形容。",
    tip: "东西贵用 expensive，价格高用 high。price 只能搭配 high/low。"
  },
  {
    id: "G07", type: "grammar", severity: "medium",
    wrong: "According to my opinion",
    pattern: /\baccording\s+to\s+(my|our|his|her|their)\s+opinion\b/gi,
    correct: ["In my opinion", "From my point of view", "As far as I'm concerned"],
    reason: "把“根据我的意见”直译。according to 后通常接来源（报道、数据、某人），表达个人观点用 in my opinion。",
    tip: "according to 引出外部依据；表达“我认为”用 in my opinion / I think。"
  },
  {
    id: "G08", type: "grammar", severity: "medium",
    wrong: "I think he is not right",
    pattern: /\bI\s+(think|believe|suppose)\b[^.!?]{0,60}\bnot\b/gi,
    correct: ["I don't think he is right"],
    reason: "英语有“否定转移”规则：think/believe/suppose 后的宾语从句否定要前移到主句。汉语“我认为他不对”直译则不符合习惯。",
    tip: "I think ... not 结构要改成 I don't think ...，把否定词放到 think 前。"
  },
  {
    id: "G09", type: "grammar", severity: "high",
    wrong: "Although ... but ...",
    pattern: /\balthough\b[^.!?]{0,120}?\bbut\b/gi,
    correct: ["Although ..., ... (去掉 but)", "Although ..., yet ..."],
    reason: "汉语“虽然……但是……”成对使用，但英语 although 和 but 不能同时出现，二者只能选其一。",
    tip: "英语连词不能成对：although/but 二选一，because/so 二选一。"
  },
  {
    id: "G10", type: "grammar", severity: "high",
    wrong: "Because ... so ...",
    pattern: /\bbecause\b[^.!?]{0,120}?\bso\b/gi,
    correct: ["Because ..., ... (去掉 so)", "..., so ... (去掉 because)"],
    reason: "汉语“因为……所以……”成对使用，但英语 because 和 so 不能同时用，一个句子只能有一个连词。",
    tip: "记住：because 和 so 是“连词的二选一”，用了 because 就不要 so。"
  },
  {
    id: "G11", type: "grammar", severity: "medium",
    wrong: "I am interesting in",
    pattern: /\b(am|is|are)\s+interesting\s+in\b/gi,
    correct: ["I am interested in", "I am interested in learning"],
    reason: "interesting 表示“令人感兴趣的”（修饰物），interested 表示“感兴趣的”（修饰人）。汉语“我对……感兴趣”要用 -ed 形式。",
    tip: "-ing 形容词=令人……的（事物），-ed 形容词=感到……的（人）：interesting/interested, boring/bored, exciting/excited。"
  },
  {
    id: "G12", type: "grammar", severity: "medium",
    wrong: "look forward to see you",
    pattern: /\blook(ing)?\s+forward\s+to\s+(see|meet|hear|visit|receive)\b/gi,
    correct: ["look forward to seeing you", "look forward to meeting you"],
    reason: "look forward to 中的 to 是介词，不是不定式符号，后面要接名词或动名词（-ing）。",
    tip: "识别“介词 to”：look forward to, be used to, object to, devote to 后的动词都要加 -ing。"
  },
  {
    id: "G13", type: "grammar", severity: "medium",
    wrong: "can able to",
    pattern: /\bcan\s+able\s+to\b/gi,
    correct: ["can", "be able to"],
    reason: "can 是情态动词，be able to 是它的同义短语，两者不能叠加使用。",
    tip: "can = be able to，二选一；不要说 can able to 或 can able。"
  },
  {
    id: "G14", type: "grammar", severity: "medium",
    wrong: "must to do / should to do",
    pattern: /\b(must|should|can|could|will|would)\s+to\s+\w+/gi,
    correct: ["must do", "should do"],
    reason: "情态动词后直接接动词原形，中间不加 to。这是把“必须去做”的“去”误当成不定式 to。",
    tip: "情态动词（must/should/can/will）后一律接动词原形，不加 to。"
  },
  {
    id: "G15", type: "grammar", severity: "medium",
    wrong: "different with / similar with",
    pattern: /\b(different|similar)\s+with\b/gi,
    correct: ["different from", "similar to"],
    reason: "形容词搭配的固定介词不能随意替换。different 搭配 from，similar 搭配 to。",
    tip: "记固定搭配：different from, similar to, same as, good at, interested in。"
  },
  {
    id: "G16", type: "grammar", severity: "low",
    wrong: "married with",
    pattern: /\bmarried\s+with\b/gi,
    correct: ["married to", "got married to"],
    reason: "英语中“与某人结婚”用 be/get married to sb，不用 with。",
    tip: "marry 的搭配：marry sb（及物）或 be married to sb。"
  },
  {
    id: "G17", type: "grammar", severity: "medium",
    wrong: "the reason is because",
    pattern: /\bthe\s+reason\s+(is|was)\s+because\b/gi,
    correct: ["The reason is that ...", "Because ..."],
    reason: "reason 后面应接 that 引导的表语从句，或用 because 直接引导原因状语从句，但不能用 reason is because 重复。",
    tip: "The reason is that...（reason 配 that）；Because...（直接用 because），不要混用。"
  },

  // ==================== 词语搭配 ====================
  {
    id: "C01", type: "collocation", severity: "medium",
    wrong: "learn knowledge",
    pattern: /\b(learn|learns|learned|learnt|learning)\s+(a\s+)?knowledge\b/gi,
    correct: ["acquire knowledge", "gain knowledge", "expand one's knowledge"],
    reason: "汉语“学习知识”直译。knowledge 是抽象不可数名词，英语里通常搭配 acquire/gain/obtain，不与 learn 连用。",
    tip: "“获取知识”用 acquire/gain knowledge；“学习技能/语言”才用 learn。"
  },
  {
    id: "C02", type: "collocation", severity: "low",
    wrong: "improve my English level",
    pattern: /\b(improve|improves|improved|improving)\s+(my|his|her|their)\s+(English|Chinese|French|Japanese)\s+level\b/gi,
    correct: ["improve my English", "raise my English level"],
    reason: "“提高我的英语水平”中“水平”是冗余的，improve 后面直接加语言即可；“level”要用 raise 搭配。",
    tip: "improve + 语言本身；raise + level（水平）。"
  },
  {
    id: "C03", type: "collocation", severity: "medium",
    wrong: "make a progress",
    pattern: /\b(make|makes|made|making)\s+a\s+progress\b/gi,
    correct: ["make progress", "make great progress"],
    reason: "progress 是不可数名词，前面不能加不定冠词 a。",
    tip: "make progress（不加 a）；如果要强调可用 great / rapid / steady progress。"
  },
  {
    id: "C04", type: "collocation", severity: "medium",
    wrong: "join the activity",
    pattern: /\b(join|joins|joined|joining)\s+(the\s+)?(activity|activities|competition|contest)\b/gi,
    correct: ["take part in the activity", "participate in the activity"],
    reason: "join 指加入某个组织/团体成为成员（join the club/army），参加活动要用 take part in 或 participate in。",
    tip: "join + 组织（成为一员）；take part in / participate in + 活动（参与）。"
  },
  {
    id: "C05", type: "collocation", severity: "medium",
    wrong: "discuss about it",
    pattern: /\b(discuss|discusses|discussed|discussing)\s+about\b/gi,
    correct: ["discuss it", "have a discussion about it"],
    reason: "discuss 是及物动词，后面直接接宾语，不需要 about。汉语“讨论关于……”的“关于”是多余的。",
    tip: "discuss sth（及物，无介词）；discussion about sth（名词形式才用 about）。"
  },
  {
    id: "C06", type: "collocation", severity: "medium",
    wrong: "contact with him",
    pattern: /\b(contact|contacts|contacted|contacting)\s+with\s+(him|her|them|me|us|you)\b/gi,
    correct: ["contact him", "get in touch with him"],
    reason: "contact 作动词时是及物动词，直接接人；contact with 只在名词短语 a contact with 中出现。",
    tip: "动词 contact sb = get in touch with sb，前者不加 with。"
  },
  {
    id: "C07", type: "collocation", severity: "medium",
    wrong: "emphasize on",
    pattern: /\bemphasiz(e|es|ed|ing)\s+on\b/gi,
    correct: ["emphasize", "place/lay emphasis on"],
    reason: "emphasize 是及物动词，直接接宾语；只有名词 emphasis 才搭配 on（lay emphasis on）。",
    tip: "动词 emphasize sth；名词 emphasis on sth。"
  },
  {
    id: "C08", type: "collocation", severity: "medium",
    wrong: "listen music",
    pattern: /\b(listen|listens|listened|listening)\s+(music|radio|songs?)\b/gi,
    correct: ["listen to music", "listen to the radio"],
    reason: "listen 是不及物动词，接宾语时必须加介词 to。汉语“听音乐”直译常漏掉 to。",
    tip: "listen to + 声音来源；hear 是及物动词（听见），不用 to。"
  },
  {
    id: "C09", type: "collocation", severity: "medium",
    wrong: "wait you / wait me",
    pattern: /\b(wait|waits|waited|waiting)\s+(me|you|him|her|us|them)\b/gi,
    correct: ["wait for you", "wait for me"],
    reason: "wait 是不及物动词，“等待某人”要用 wait for sb。",
    tip: "wait for sb/sth；但 can't wait to do sth（迫不及待做某事）。"
  },
  {
    id: "C10", type: "collocation", severity: "medium",
    wrong: "marry with her",
    pattern: /\b(marry|marries|married|marrying)\s+with\b/gi,
    correct: ["marry her", "get married to her"],
    reason: "marry 作动词是及物动词，直接接配偶，不加 with。",
    tip: "marry sb（及物）；be married to sb。"
  },
  {
    id: "C11", type: "collocation", severity: "low",
    wrong: "serve for the people",
    pattern: /\b(serve|serves|served|serving)\s+for\s+(the\s+)?(people|customers|students|public)\b/gi,
    correct: ["serve the people", "serve the customers"],
    reason: "serve 作“为……服务”时是及物动词，直接接对象，不加 for。",
    tip: "serve sb = 为某人服务；serve as = 充当。"
  },
  {
    id: "C12", type: "collocation", severity: "low",
    wrong: "enter into the room",
    pattern: /\b(enter|enters|entered|entering)\s+into\s+(the\s+)?(room|house|building|classroom)\b/gi,
    correct: ["enter the room", "go into the room"],
    reason: "表示“进入某个具体空间”时 enter 是及物动词，不加 into；enter into 只用于抽象事物（enter into a discussion）。",
    tip: "进入具体场所：enter + 地点；进入抽象状态：enter into + 讨论/协议。"
  },

  // ==================== 冗余累赘 ====================
  {
    id: "R01", type: "redundancy", severity: "medium",
    wrong: "return back",
    pattern: /\breturn\s+back\b/gi,
    correct: ["return", "go back"],
    reason: "return 本身已含“回”的意思（re- 前缀），再加 back 语义重复。汉语“返回回来”的累赘被带进英语。",
    tip: "return = go/come back，二选一。类似的还有 repeat again, more better。"
  },
  {
    id: "R02", type: "redundancy", severity: "medium",
    wrong: "repeat again",
    pattern: /\brepeat\s+again\b/gi,
    correct: ["repeat", "do it again"],
    reason: "repeat 已经有“再做一次”的意思，again 重复。",
    tip: "repeat = say/do again，不要叠加。"
  },
  {
    id: "R03", type: "redundancy", severity: "medium",
    wrong: "more and more better",
    pattern: /\bmore\s+and\s+more\s+(better|easier|harder|bigger|smaller|higher)\b/gi,
    correct: ["better and better", "increasingly good"],
    reason: "汉语“越来越好”直译。英语比较级叠加用“比较级 + and + 比较级”，更正式的用 increasingly。",
    tip: "越来越 + 形容词 = 比较级 and 比较级（better and better）；不要用 more and more + 比较级。"
  },
  {
    id: "R04", type: "redundancy", severity: "low",
    wrong: "in my point of view",
    pattern: /\bin\s+my\s+point\s+of\s+view\b/gi,
    correct: ["from my point of view", "in my view", "in my opinion"],
    reason: "point of view 搭配的介词是 from（从……角度），in my point of view 是中式混搭。",
    tip: "from my point of view / in my view / in my opinion，注意介词搭配。"
  },
  {
    id: "R05", type: "redundancy", severity: "low",
    wrong: "With the development of society",
    pattern: /\bwith\s+the\s+development\s+of\s+(society|technology|economy|the\s+economy)\b/gi,
    correct: ["As society develops", "With social development", "(直接切入主题，删去套话)"],
    reason: "这是中国学生英语作文最常见的开头套话，英语母语者写作很少用这种空洞的宏观铺垫，建议直接切入主题。",
    tip: "英语写作强调直入主题（directness），少用“随着……的发展”这类汉式套话开头。"
  },
  {
    id: "R06", type: "redundancy", severity: "low",
    wrong: "As we all know",
    pattern: /\bas\s+we\s+all\s+know\b/gi,
    correct: ["As is known to all", "It is widely known that", "(删去，直接陈述)"],
    reason: "“众所周知”的高频套话，在英语议论文中若非必要会显得啰嗦，母语者更倾向于直接给出事实。",
    tip: "能用事实直接说明的，不必先加“众所周知”。"
  },
  {
    id: "R07", type: "redundancy", severity: "low",
    wrong: "There is no doubt that",
    pattern: /\bthere\s+is\s+no\s+doubt\s+that\b/gi,
    correct: ["Undoubtedly", "No doubt", "(删去，直接陈述)"],
    reason: "“毫无疑问”套话，堆砌削弱表达力度，英语写作鼓励简洁有力。",
    tip: "英语崇尚简洁（concise），去掉可有可无的引导语。"
  },
  {
    id: "R08", type: "redundancy", severity: "low",
    wrong: "It is well known that",
    pattern: /\bit\s+is\s+well\s+known\s+that\b/gi,
    correct: ["It is widely known that", "Many people know that", "(删去，直接陈述)"],
    reason: "同义套话堆叠，建议简化或直接陈述事实。",
    tip: "写作中减少 it is ... that 的空洞句式，直接表达核心内容。"
  },

  // ==================== 语用失误 ====================
  {
    id: "P01", type: "pragmatic", severity: "medium",
    wrong: "How to say it in English?",
    pattern: /\bhow\s+to\s+say\s+(it|this|that)\b/gi,
    correct: ["How do you say it in English?", "What's the English for this?"],
    reason: "汉语“这个用英语怎么说”直译。英语疑问句需要助动词和主语（How do you say...），不能直接以 how to 开头。",
    tip: "“怎么做/怎么说”的疑问句是 How do you ...?，how to 只用于陈述（I don't know how to ...）。"
  },
  {
    id: "P02", type: "pragmatic", severity: "medium",
    wrong: "Welcome to you",
    pattern: /\bwelcome\s+to\s+you\b/gi,
    correct: ["You are welcome", "Welcome"],
    reason: "“欢迎你”直译。英语中 welcome 作感叹词直接用 Welcome，或说 You are welcome（不客气）。",
    tip: "欢迎来访者用 Welcome! 或 Welcome to + 地点（Welcome to Beijing）。"
  },
  {
    id: "P03", type: "pragmatic", severity: "low",
    wrong: "I will (回应 Thank you)",
    pattern: /\bthank(s| you)\b[^.!?]*[.!?]\s*[-–—]?\s*I\s+will\s*[.!?]/gi,
    correct: ["You're welcome", "My pleasure", "Not at all"],
    reason: "汉语被感谢后说“我会的/不客气”，有些学习者直译成 I will。英语回应感谢的固定说法是 You're welcome / My pleasure。",
    tip: "回应感谢：You're welcome / My pleasure / No problem，不要用 I will。"
  }
];

// 严重度权重（用于地道度评分扣分）
const SEVERITY_SCORE = { high: 12, medium: 8, low: 4 };

// 导出（兼容浏览器与 Node 环境，便于测试）
if (typeof module !== "undefined" && module.exports) {
  module.exports = { ERROR_TYPES, RULES, SEVERITY_SCORE };
}
