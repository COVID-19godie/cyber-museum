window.__GAME_DATA__ = {"project": {"title": "长恨歌：未央残梦", "type": "interactive_novel", "schema_version": "3.0.0", "language": "zh-CN", "ui": {"theme": "tang_poetic", "title_font": "serif", "body_font": "serif", "choice_style": "card", "show_tags_debug": false, "show_variable_changes": true, "status_bar_config": [{"key": "affection", "label": "情深", "min": 0, "max": 100}, {"key": "fortune", "label": "国运", "min": 0, "max": 100}, {"key": "resentment", "label": "民怨", "min": 0, "max": 100}, {"key": "suspicion", "label": "疑云", "min": 0, "max": 100}]}}, "state": {"variables": {"affection": 50, "fortune": 60, "resentment": 20, "suspicion": 15, "yang_power": 0, "frontier_pressure": 0, "gaolishi_trust": 0, "shen_ci_alive": 1}, "tags": []}, "chapters": [{"id": "ch1", "volume": "vol1", "title": "花萼初见", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "soft_guqin", "background": "huae_lou_night", "accent": "gold"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "花萼楼前春风微动，宫灯映水，乐声轻浮于夜色之上。杨玉环第一次真正站在帝王的目光里，知道从此以后，自己不再只是杨家之女。"}], "narrative": ["她曾有过别的名字，也曾在别的身份里度过一段并不算长的清静时日。", "可一入花萼楼，旧日便像退到身后的轻烟，再也抓不住了。", "眼前这一场相遇，不只是情事的起点，也是盛世裂缝初开的时刻。"], "dialogue": [{"speaker": "李隆基", "text": "抬起头来，让朕看看。"}, {"speaker": "旁白", "text": "那句话不重，却像把她整个人推向了命运中央。"}], "choices": [{"id": "ch1_a", "text": "低眉守礼", "conditions": {}, "effects": {"affection": 4}, "tags": ["守礼"], "result_text": "她没有急着夺目，只让自己像一枝安静立在春风里的花。", "on_select_narrative": "帝王记住了她的稳，不是因为她不够耀眼，而是因为她将耀眼藏了起来。", "next": "ch2"}, {"id": "ch1_b", "text": "借舞动人", "conditions": {}, "effects": {"affection": 8, "suspicion": 2}, "tags": ["善承宠"], "result_text": "她以舞为答，灯影与衣袖一同拂过满殿目光。", "on_select_narrative": "这一步让她更快被看见，也更快被议论。", "next": "ch2"}, {"id": "ch1_c", "text": "以诗相答", "conditions": {}, "effects": {"affection": 6, "fortune": 1}, "tags": ["知音"], "result_text": "她没有先以容色动人，而先以言辞探心。", "on_select_narrative": "李隆基看她的眼神因此多了一层不同：不只像看美人，更像看一个能听懂他的人。", "next": "ch2"}, {"id": "ch1_d", "text": "故意疏离", "conditions": {}, "effects": {"affection": 3, "suspicion": 1}, "tags": ["难近"], "result_text": "她没有顺势而近，反让自己与这一夜保持一线距离。", "on_select_narrative": "疏离没有让帝王退开，反而让这场相遇更难结束。", "next": "ch2"}]}, {"id": "ch2", "volume": "vol1", "title": "春夜赐宴", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "court_banquet", "background": "spring_banquet_hall", "accent": "red"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "春夜宴起，水殿灯深，金杯未空，赏赐已重。宫中人都看得分明，这不是寻常一夜。"}, {"id": "shouli", "conditions": {"all_tags": ["守礼"]}, "opening": "她行礼极稳，连受宠都像带着几分疏淡，反倒叫人更难移目。"}, {"id": "zhiyin", "conditions": {"all_tags": ["知音"]}, "opening": "这一夜的热闹之外，真正被记住的，是她与帝王之间几句只需半句便能接上的话。"}], "narrative": ["从这一夜起，偶然的注意变成了公开的恩宠。", "高力士站在灯影之下，安静看着这一切，像是在替宫廷先记下一笔。", "而真正危险的，从来不是被看见，而是被偏爱。"], "dialogue": [{"speaker": "高力士", "text": "娘子今日受恩，往后每一步都要更慎。"}, {"speaker": "杨玉环", "text": "公公是在提醒我，还是替我担忧？"}], "choices": [{"id": "ch2_a", "text": "欣然承宠", "conditions": {}, "effects": {"affection": 8, "suspicion": 2}, "tags": ["宠势初成"], "result_text": "她没有退，任由恩宠在一夜之间变得明亮。", "on_select_narrative": "越是坦然受宠，越会让整个宫廷更早看见这段关系的失衡。", "next": "ch3"}, {"id": "ch2_b", "text": "推辞厚赏", "conditions": {}, "effects": {"fortune": 1, "suspicion": -1, "gaolishi_trust": 1}, "tags": ["自抑"], "result_text": "她推开一部分耀眼，也替自己留下一分余地。", "on_select_narrative": "高力士因此对她多了一点好感：她并不只是会受宠的女子。", "next": "ch3"}, {"id": "ch2_c", "text": "借机言政", "conditions": {}, "effects": {"fortune": 4, "affection": -1}, "tags": ["初谏"], "result_text": "她没有让这场宴只停在歌舞里，而是把话轻轻引向朝局。", "on_select_narrative": "这一步很险，却也让她第一次显出与众不同的清醒。", "next": "ch3"}, {"id": "ch2_d", "text": "请求善待旧人", "conditions": {}, "effects": {"affection": 2, "resentment": -1}, "tags": ["念旧"], "result_text": "她替别人求了一点恩典，也替自己在宫人心里留下一点温度。", "on_select_narrative": "在真正的风暴到来前，这样的温度未必无用。", "next": "ch3"}]}, {"id": "ch3", "volume": "vol1", "title": "流言满宫", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "whispers", "background": "palace_corridor", "accent": "jade"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "流言总比春风更早穿过宫墙。还未等她完全适应恩宠，关于她的低语已在各殿之间来回游走。"}], "narrative": ["一个女子被宠爱，原本只是一桩宫中故事。", "可当她身后站着家族、朝局与众人的猜测时，情意就不再只是情意。", "从这一刻开始，她既是被爱之人，也是被指认之人。"], "dialogue": [{"speaker": "宫人", "text": "如今谁不说，花萼楼那一眼，已经改了宫里的风向。"}, {"speaker": "杨玉环", "text": "风向若真会改，怕就不只是宫里的事了。"}], "choices": [{"id": "ch3_a", "text": "沉默忍受", "conditions": {}, "effects": {"affection": 1}, "tags": ["隐忍"], "result_text": "她没有解释，也没有申辩。", "on_select_narrative": "沉默让她显得更稳，却也让许多人以为她只会承受。", "next": "ch4"}, {"id": "ch3_b", "text": "借高力士压流言", "conditions": {}, "effects": {"gaolishi_trust": 2, "suspicion": -1}, "tags": ["倚宦"], "result_text": "她第一次动用了宫廷真正的力量。", "on_select_narrative": "流言因此低了一阵，却也让她与高力士之间多了一层默契。", "next": "ch4"}, {"id": "ch3_c", "text": "请皇帝护她", "conditions": {}, "effects": {"affection": 5, "suspicion": 3}, "tags": ["深宠公开"], "result_text": "她把自己更直接地放进了帝王的庇护里。", "on_select_narrative": "这会让她更安全，也会让所有人更快把她视为风暴中心。", "next": "ch4"}, {"id": "ch3_d", "text": "主动与杨氏切割", "conditions": {}, "effects": {"fortune": 2, "yang_power": -1}, "tags": ["抑杨"], "result_text": "她试着在宠爱与家族之间先划出一道线。", "on_select_narrative": "这条线是否来得及守住，还要看往后更多选择。", "next": "ch4"}]}, {"id": "ch4", "volume": "vol1", "title": "华清池夜", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "hot_spring_night", "background": "huaqing_pool", "accent": "amber"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "春寒未尽，池水先暖。骊山月白，灯火沉在水殿深处，像一场只供两人分享的梦。"}], "narrative": ["华清池把盛唐的美推到了极处，也把危险藏得更深。", "自此以后，天下与一人，越来越难被清楚地区分开来。", "这一夜的每一句话，都可能决定往后许多年的方向。"], "dialogue": [{"speaker": "李隆基", "text": "今夜不必说别的。"}, {"speaker": "杨玉环", "text": "可有些话，越迟说，越像来不及。"}], "choices": [{"id": "ch4_a", "text": "陪君尽欢", "conditions": {}, "effects": {"affection": 10, "fortune": -3}, "tags": ["沉醉"], "result_text": "她让这一夜彻底停在情爱之中。", "on_select_narrative": "梦越完整，醒来的时候往往越冷。", "next": "ch5"}, {"id": "ch4_b", "text": "劝其早朝", "conditions": {}, "effects": {"fortune": 4, "affection": -2}, "tags": ["再谏"], "result_text": "她把最不合时宜的话，说在了最容易沉迷的时候。", "on_select_narrative": "这会让她显得更清醒，也会让这份情意多出一道隐痛。", "next": "ch5"}, {"id": "ch4_c", "text": "借柔情缓说边事", "conditions": {}, "effects": {"fortune": 3, "affection": 2}, "tags": ["曲谏"], "result_text": "她没有正劝，只把忧意化进更软的话里。", "on_select_narrative": "柔情未必不能劝君，只是这样的劝，更像一场试探。", "next": "ch5"}, {"id": "ch4_d", "text": "只谈旧梦与乐舞", "conditions": {}, "effects": {"affection": 6}, "tags": ["隔政"], "result_text": "她没有再碰那些会让夜色发冷的话题。", "on_select_narrative": "这一夜因此更美，也更危险。", "next": "ch5"}]}, {"id": "ch5", "volume": "vol2", "title": "霓裳羽衣", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "nichang", "background": "pear_garden_stage", "accent": "gold"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "新曲初成，宫中上下都以为，这是太平年月里最配得上的声音。"}], "narrative": ["《霓裳羽衣曲》是盛唐华彩的顶峰，也是后半苍凉最锋利的反衬。", "越是极美，越经不起后来那一声鼓响。"], "dialogue": [{"speaker": "沈辞", "text": "臣愿记下此夜，只怕来日再无人肯信，盛世也曾这样亮过。"}], "choices": [{"id": "ch5_a", "text": "让梨园大兴", "conditions": {}, "effects": {"affection": 6, "fortune": -2, "resentment": 1}, "tags": ["盛景极致"], "result_text": "她与帝王把盛世又向上推了一层。", "on_select_narrative": "只是越高，坠下来时越显得冷。", "next": "ch6"}, {"id": "ch5_b", "text": "节制排场", "conditions": {}, "effects": {"fortune": 2, "resentment": -1}, "tags": ["知止"], "result_text": "她替这场繁华收住了一角。", "on_select_narrative": "在人人看不见节制价值的时候，这样的收束反而最难得。", "next": "ch6"}, {"id": "ch5_c", "text": "借曲影射兴亡", "conditions": {}, "effects": {"fortune": 3, "affection": -1}, "tags": ["曲中有谏"], "result_text": "她把美写得更满，也把忧意埋得更深。", "on_select_narrative": "并非所有人都听懂，但有的人从此不会再彻底装聋。", "next": "ch6"}, {"id": "ch5_d", "text": "让沈辞记下此夜", "conditions": {}, "effects": {}, "tags": ["留史"], "result_text": "她允许这场盛景不止属于当夜，也属于未来的回望。", "on_select_narrative": "有些事一旦被写下，就不再只是享乐，而会成为证词。", "next": "ch6"}]}, {"id": "ch6", "volume": "vol2", "title": "杨氏受封", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "court_edict", "background": "edict_hall", "accent": "red"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "恩宠一旦外溢，最先得到回响的，从来不是诗，而是家族。"}], "narrative": ["杨家的名字开始在诏令里反复出现。", "一切看起来都顺理成章，可顺理成章的，往往也最容易叫人忘记代价。"], "dialogue": [{"speaker": "高力士", "text": "宠归宠，若牵动一家门楣，事就不再小了。"}], "choices": [{"id": "ch6_a", "text": "默许封赏", "conditions": {}, "effects": {"yang_power": 2, "resentment": 2}, "tags": ["纵杨"], "result_text": "她没有拦，任由恩宠沿着血缘向外铺开。", "on_select_narrative": "这一时的稳妥，往后会变成许多人嘴里的‘祸源’。", "next": "ch7"}, {"id": "ch6_b", "text": "力劝节制", "conditions": {}, "effects": {"fortune": 3, "yang_power": -1}, "tags": ["压杨"], "result_text": "她试着在家族与朝局之间先站到后者一边。", "on_select_narrative": "这会让她失去一些家族依靠，却为未来留下一丝转圜。", "next": "ch7"}, {"id": "ch6_c", "text": "只保最亲近一支", "conditions": {}, "effects": {"yang_power": 1}, "tags": ["偏保杨氏"], "result_text": "她没有全退，也没有全进，只替最亲近的人留出立足之地。", "on_select_narrative": "这种折中最像人情，也最容易在后面变得模糊。", "next": "ch7"}, {"id": "ch6_d", "text": "表面辞封", "conditions": {}, "effects": {"suspicion": -1}, "tags": ["示退"], "result_text": "她把退意摆到人前，至少暂时让人少说两句。", "on_select_narrative": "只是表面的退，未必真能止住后面的推波助澜。", "next": "ch7"}]}, {"id": "ch7", "volume": "vol2", "title": "边将入朝", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "drum_far", "background": "frontier_general_court", "accent": "bronze"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "边将入朝时总带着边风。安禄山笑得太满，反倒叫人更难看清他的心。"}], "narrative": ["所有人都把这次入朝看成宠信与安抚。", "可真正的危险，常常就长在‘安抚’两个字的影子里。"], "dialogue": [{"speaker": "李隆基", "text": "边将若肯入京，便是忠心。"}, {"speaker": "沈辞", "text": "忠心若需这样反复证明，怕就已经不稳了。"}], "choices": [{"id": "ch7_a", "text": "厚赏笼络", "conditions": {}, "effects": {"frontier_pressure": 3, "affection": 1}, "tags": ["宠禄山"], "result_text": "帝王选择把不安压成一场盛大的恩宠。", "on_select_narrative": "有些人会因恩而服，有些人却会因恩而更敢妄想。", "next": "ch8"}, {"id": "ch7_b", "text": "暗中监视", "conditions": {}, "effects": {"frontier_pressure": -1, "suspicion": 1}, "tags": ["防禄山"], "result_text": "你没有立刻翻脸，却也不再全信。", "on_select_narrative": "防备来得不算早，但总比全无防备要好。", "next": "ch8"}, {"id": "ch7_c", "text": "让玉环出面安抚", "conditions": {}, "effects": {"affection": 2, "frontier_pressure": 1}, "tags": ["借宠稳边"], "result_text": "你试图用温柔去压住边患。", "on_select_narrative": "这会让表面更平，也让内里的裂缝更隐秘。", "next": "ch8"}, {"id": "ch7_d", "text": "听从朝臣限其兵权", "conditions": {}, "effects": {"fortune": 4, "frontier_pressure": -2}, "tags": ["抑藩"], "result_text": "你终于承认，边镇之患不能只靠宠信来稳住。", "on_select_narrative": "这一步会得罪人，却也最像真正的治国之举。", "next": "ch8"}]}, {"id": "ch8", "volume": "vol2", "title": "渔阳风起", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "uneasy_night", "background": "palace_and_frontier_split", "accent": "gray"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "宫中仍闻丝竹，边地却已有消息断续传来，像远雷隔水而鸣。"}], "narrative": ["最可怕的时候，不是风暴真正到来，而是所有人都知道它可能会来，却仍假装无事。", "盛世此刻还在，只是脚下已空。"], "dialogue": [{"speaker": "杨玉环", "text": "风若真从渔阳起，长安还听得见曲吗？"}], "choices": [{"id": "ch8_a", "text": "继续粉饰太平", "conditions": {}, "effects": {"fortune": -3, "suspicion": 2}, "tags": ["粉饰前夜"], "result_text": "你选择把裂缝描成花纹。", "on_select_narrative": "这会让眼前更像盛世，也会让明日更像塌陷。", "next": "ch9"}, {"id": "ch8_b", "text": "私下整顿军政", "conditions": {}, "effects": {"fortune": 3, "frontier_pressure": -1}, "tags": ["密整军政"], "result_text": "你开始承认危机，却还不愿公开承认。", "on_select_narrative": "有时迟来的整顿，仍比继续沉醉要好。", "next": "ch9"}, {"id": "ch8_c", "text": "借宠安边", "conditions": {}, "effects": {"affection": 2, "frontier_pressure": 1}, "tags": ["宠安边患"], "result_text": "你试着让私人情感替帝国挡一阵风。", "on_select_narrative": "只是帝国太大，一段深情往往挡不住它的裂口。", "next": "ch9"}, {"id": "ch8_d", "text": "压制杨氏外溢", "conditions": {}, "effects": {"fortune": 2, "yang_power": -1}, "tags": ["再抑杨"], "result_text": "你至少意识到，不能再让宫中恩宠继续溢向朝局。", "on_select_narrative": "这一步晚了些，却仍有价值。", "next": "ch9"}]}, {"id": "ch9", "volume": "vol3", "title": "第一封边报", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "urgent_report", "background": "night_memorial", "accent": "black"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "急报入宫时，灯火尚明，乐声尚未断。所有人都在等君王先看向哪里。"}], "narrative": ["这一刻决定的不只是政务先后，而是一个帝王究竟还剩下多少帝王的本能。", "先国，或先情，往后都会留下痕。"], "dialogue": [{"speaker": "内侍", "text": "渔阳急报，须立时回奏。"}], "choices": [{"id": "ch9_a", "text": "先召群臣", "conditions": {}, "effects": {"fortune": 5}, "tags": ["先国"], "result_text": "你先把天下摆回了自己面前。", "on_select_narrative": "这并不代表你已彻底清醒，但至少这一刻，帝王还在。", "next": "ch10"}, {"id": "ch9_b", "text": "压下消息", "conditions": {}, "effects": {"fortune": -3, "suspicion": 2}, "tags": ["粉饰"], "result_text": "你让坏消息暂时止在帘外。", "on_select_narrative": "消息没被送进来，不代表现实就会停在那里。", "next": "ch10"}, {"id": "ch9_c", "text": "只召近臣", "conditions": {}, "effects": {"fortune": 1, "suspicion": 1}, "tags": ["疑而不决"], "result_text": "你想先小心试探，再决定是否惊动全局。", "on_select_narrative": "迟疑有时是谨慎，有时也是失机。", "next": "ch10"}, {"id": "ch9_d", "text": "先去见玉环", "conditions": {}, "effects": {"affection": 5, "fortune": -2}, "tags": ["先情"], "result_text": "你先去见了她，而不是朝臣。", "on_select_narrative": "这一刻，情意赢了责任；后面的每一步，都会替这次先后付出代价。", "next": "ch10"}]}, {"id": "ch10", "volume": "vol3", "title": "长安夜禁", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "city_tension", "background": "changan_night_gate", "accent": "blue"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "长安夜市未尽，人心却已先乱。谁都知道，真正要紧的不是城门，而是消息。"}], "narrative": ["民心从来最先感知王朝失衡。", "这一夜若稳不住，后面的路只会更难走。"], "dialogue": [{"speaker": "沈辞", "text": "臣以为，城中百姓要的不是安静，是实话。"}], "choices": [{"id": "ch10_a", "text": "开仓安民", "conditions": {}, "effects": {"resentment": -5, "fortune": 2}, "tags": ["安民"], "result_text": "你试图先稳住饥与惧。", "on_select_narrative": "这会让很多人记住：君王至少还知道百姓在怕什么。", "next": "ch11"}, {"id": "ch10_b", "text": "夜禁戒严", "conditions": {}, "effects": {"resentment": 2, "suspicion": -1}, "tags": ["高压"], "result_text": "你先把城压安静了。", "on_select_narrative": "安静不等于安稳，沉下去的声音往往会在更糟的时候一起爆出来。", "next": "ch11"}, {"id": "ch10_c", "text": "压谣不报", "conditions": {}, "effects": {"resentment": 3, "suspicion": 2}, "tags": ["遮乱"], "result_text": "你希望把恐慌挡在消息之外。", "on_select_narrative": "只是越遮，越容易把人心逼成另一种猜测。", "next": "ch11"}, {"id": "ch10_d", "text": "交给杨国忠处置", "conditions": {}, "effects": {"resentment": 4, "yang_power": 1}, "tags": ["误托"], "result_text": "你把本应由天子承担的稳局，交给了最不该激怒众人的人。", "on_select_narrative": "这会很快在军民之间留下更坏的印象。", "next": "ch11"}]}, {"id": "ch11", "volume": "vol3", "title": "梨园歌断", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "music_breaks", "background": "pear_garden_break", "accent": "silver"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "歌声方转到最软的一折，远处却有更硬的声音压了上来。宫中人起初不信，后来才知，那是鼓。"}], "narrative": ["“惊破霓裳羽衣曲”不是一句描写，而是一整个时代的骤裂。", "此前所有极尽铺张的华美，都在替这一刻蓄势。"], "dialogue": [{"speaker": "旁白", "text": "从前丝竹能遮住很多声音，今晚却第一次遮不住了。"}], "choices": [{"id": "ch11_a", "text": "立停宴乐", "conditions": {}, "effects": {"fortune": 3}, "tags": ["停乐"], "result_text": "你终于承认，眼前的曲已不能再盖住更大的事。", "on_select_narrative": "这一步来得不算太早，也不算太晚。", "next": "ch12"}, {"id": "ch11_b", "text": "故作镇定继续", "conditions": {}, "effects": {"affection": 2, "fortune": -3}, "tags": ["强撑盛世"], "result_text": "你让乐声继续，却让现实更显得不近人情。", "on_select_narrative": "越强撑，越说明这一层盛世已经摇晃得厉害。", "next": "ch12"}, {"id": "ch11_c", "text": "让玉环出面劝止", "conditions": {}, "effects": {"fortune": 2, "affection": 1}, "tags": ["贵妃识危"], "result_text": "她亲手把这一夜的梦按停了一半。", "on_select_narrative": "这会让她在后面不再只是‘被宠爱的人’。", "next": "ch12"}, {"id": "ch11_d", "text": "以宴稳人心", "conditions": {}, "effects": {"resentment": 1, "affection": 1}, "tags": ["表面太平"], "result_text": "你想用熟悉的秩序，把人心先按住。", "on_select_narrative": "只是有些时候，维持表面就是拖延崩裂。", "next": "ch12"}]}, {"id": "ch12", "volume": "vol3", "title": "兵火逼宫", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "war_close", "background": "palace_fire_edge", "accent": "crimson"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "兵火已近，宫门不再只是门，而成了最后一道仍需假装完整的边界。"}], "narrative": ["到了这时，任何一份偏爱都可能被看成偏废。", "护谁、弃谁、先救谁，都将成为历史的证词。"], "dialogue": [{"speaker": "高力士", "text": "陛下，此刻先后，只差一步，便是十年。"}], "choices": [{"id": "ch12_a", "text": "亲临宫门稳军心", "conditions": {}, "effects": {"fortune": 4, "resentment": -1}, "tags": ["帝出"], "result_text": "你亲自站到了风口前面。", "on_select_narrative": "有些事只有天子亲身出现，才像还没完全崩塌。", "next": "ch13"}, {"id": "ch12_b", "text": "护送太子先行", "conditions": {}, "effects": {"fortune": 2}, "tags": ["留后"], "result_text": "你先为皇权留下后手。", "on_select_narrative": "这很像政治上的清醒，却也意味着你开始默认长安守不住了。", "next": "ch13"}, {"id": "ch12_c", "text": "只护贵妃与近臣", "conditions": {}, "effects": {"affection": 4, "resentment": 5}, "tags": ["偏护"], "result_text": "你把最珍重的人先护在了前面。", "on_select_narrative": "这样做很深情，也会让后面的军心更快失去耐心。", "next": "ch13"}, {"id": "ch12_d", "text": "命沈辞传密诏", "conditions": {}, "effects": {"fortune": 2}, "tags": ["存一线"], "result_text": "你开始在混乱中给自己留一条暗线。", "on_select_narrative": "这条暗线未必能救全局，却可能在最后救下某一个真相。", "next": "ch13"}]}, {"id": "ch13", "volume": "vol4", "title": "出宫之夜", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "escape_night", "background": "leave_changan", "accent": "brown"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "宫门一开，旧日的秩序便再也收不回去。灯火在身后，尘沙在前面。"}], "narrative": ["这一夜不只是离开长安，更像是离开从前那种可以慢慢犹疑的日子。", "从这里开始，命运会变得越来越短，越来越急。"], "dialogue": [{"speaker": "杨玉环", "text": "臣妾从前只觉宫深，如今才知，宫外更深。"}], "choices": [{"id": "ch13_a", "text": "分兵断后", "conditions": {}, "effects": {"fortune": 2, "resentment": 1}, "tags": ["断后"], "result_text": "你替这场逃亡保住了一点秩序。", "on_select_narrative": "只是每一份秩序，都意味着有人会被留在更坏的地方。", "next": "ch14"}, {"id": "ch13_b", "text": "轻车简从", "conditions": {}, "effects": {"resentment": -1}, "tags": ["减负"], "result_text": "你让队伍更轻，也让怨气少了一层。", "on_select_narrative": "有时不是快，才显得无情；恰恰是拖重，才最伤人心。", "next": "ch14"}, {"id": "ch13_c", "text": "携众仓皇", "conditions": {}, "effects": {"resentment": 3}, "tags": ["拖重"], "result_text": "你带上了太多旧日的体面。", "on_select_narrative": "这些体面，会在后面的路上变成负累。", "next": "ch14"}, {"id": "ch13_d", "text": "密护玉环", "conditions": {}, "effects": {"affection": 3, "resentment": 2}, "tags": ["暗护"], "result_text": "你在混乱里仍先把她藏得更近。", "on_select_narrative": "深情因此更明显，危险也因此更集中。", "next": "ch14"}]}, {"id": "ch14", "volume": "vol4", "title": "雨过咸阳桥", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "muddy_road", "background": "xianyang_bridge", "accent": "ash"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "桥上泥泞，桥下水寒，随驾的人第一次真正与战乱撞在一起。"}], "narrative": ["从前的骊宫与华清都太远了。", "此刻人人只想知道，谁还肯顾念他们，谁又只顾自己。"], "dialogue": [{"speaker": "军士", "text": "往日宫里那么多锦绣，如今可有一寸能当饭吃？"}], "choices": [{"id": "ch14_a", "text": "玉环安抚宫人", "conditions": {}, "effects": {"resentment": -2, "affection": 1}, "tags": ["抚众"], "result_text": "她第一次真正把自己放到众人面前，而不是只在帝王身边。", "on_select_narrative": "这会让一些人重新看她，也会让她更清楚地看见乱世的样子。", "next": "ch15"}, {"id": "ch14_b", "text": "李隆基为军士分食", "conditions": {}, "effects": {"resentment": -4, "fortune": 1}, "tags": ["抚军"], "result_text": "你试着用最直接的方式，把军心先拉回来一点。", "on_select_narrative": "很多时候，真正能止怨的不是诏书，而是一口粮。", "next": "ch15"}, {"id": "ch14_c", "text": "高力士强行维持秩序", "conditions": {}, "effects": {"resentment": 1, "gaolishi_trust": 1}, "tags": ["硬稳"], "result_text": "队伍暂时被压住了。", "on_select_narrative": "只是越靠强压维持，越说明人心已经松动。", "next": "ch15"}, {"id": "ch14_d", "text": "杨国忠斥责众军", "conditions": {}, "effects": {"resentment": 5}, "tags": ["激怨"], "result_text": "他把众人的忍耐一下子推到了边缘。", "on_select_narrative": "从这一刻起，马嵬的风已经不是风，而是刃。", "next": "ch15"}]}, {"id": "ch15", "volume": "vol4", "title": "六军怨声", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "military_grudge", "background": "army_camp_whispers", "accent": "darkred"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "怨声最初只是几句压低的咒骂，后来便开始有了名字，有了方向。"}], "narrative": ["当军心找到了怨恨的对象，事情就已经不只是情绪。", "杨国忠的名字走在前面，杨玉环的名字紧跟在后。"], "dialogue": [{"speaker": "沈辞", "text": "若再不割舍，明日便没人替谁说话了。"}], "choices": [{"id": "ch15_a", "text": "罢黜杨国忠", "conditions": {}, "effects": {"fortune": 2, "resentment": -2, "yang_power": -2}, "tags": ["弃杨国忠"], "result_text": "你终于承认，必须先切掉最显眼的祸口。", "on_select_narrative": "这不一定能救下所有人，但至少能让后面的怒火少烧一点。", "next": "ch16"}, {"id": "ch15_b", "text": "继续袒护杨氏", "conditions": {}, "effects": {"affection": 1, "resentment": 5}, "tags": ["护杨到底"], "result_text": "你还是舍不得先斩开这一层血缘与情分。", "on_select_narrative": "这样的袒护会被看成偏私，也会让贵妃更难从杨氏之祸中抽身。", "next": "ch16"}, {"id": "ch15_c", "text": "玉环主动与杨氏切断", "conditions": {}, "effects": {"fortune": 2, "resentment": -1}, "tags": ["玉环断亲"], "result_text": "她主动站出来，把自己与家族分开。", "on_select_narrative": "这会让她在最后关头拥有更多主动权，也会让她更显悲哀。", "next": "ch16"}, {"id": "ch15_d", "text": "沈辞暗查军中头目", "conditions": {}, "effects": {"fortune": 1}, "tags": ["查哗变"], "result_text": "你没有再只看表面的怨声，而开始找真正会点火的人。", "on_select_narrative": "这条暗线在后面也许不能改天命，却可能改一人的命。", "next": "ch16"}]}, {"id": "ch16", "volume": "vol4", "title": "马嵬前夜", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "before_dawn", "background": "mawei_night", "accent": "moon"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "这一夜看似安静，实则人人都知道，明日必有事起。只是没人知道，先碎的是谁。"}], "narrative": ["有些结局其实不是在刀落时决定的，而是在刀还未举起时。", "马嵬前夜，是整部小说真正的分岔口。"], "dialogue": [{"speaker": "高力士", "text": "娘子若还想留住什么，今夜便该想清楚。"}], "choices": [{"id": "ch16_a", "text": "主动请见禁军", "conditions": {}, "effects": {"resentment": -1, "affection": 1}, "tags": ["见军"], "result_text": "她决定不再等别人替自己发落命运。", "on_select_narrative": "这一举动会让她在后文更像一个主动承担者，而非单纯受难者。", "next": "ch17"}, {"id": "ch16_b", "text": "写信劝帝决断", "conditions": {}, "effects": {"fortune": 3}, "tags": ["绝笔"], "result_text": "她把最难说的话写进了将成为绝笔的纸里。", "on_select_narrative": "从这一刻开始，自请赴死线已被打开。", "next": "ch17"}, {"id": "ch16_c", "text": "高力士谋划假死", "conditions": {}, "effects": {"gaolishi_trust": 2}, "tags": ["假死筹谋"], "result_text": "宫廷最懂规矩的人，开始替她筹一条不能见光的生路。", "on_select_narrative": "这条路能不能走通，后面还要看很多人是否肯配合沉默。", "next": "ch17"}, {"id": "ch16_d", "text": "连夜私逃", "conditions": {}, "effects": {"affection": 3, "resentment": 4}, "tags": ["夜遁"], "result_text": "你选择了最像爱情、也最像失控的一条路。", "on_select_narrative": "若无足够代价来换，这一步往往不会通向自由，只会通向更乱。", "next": "ch17"}]}, {"id": "ch17", "volume": "vol5", "title": "军心已变", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "mutiny", "background": "mawei_mutiny", "accent": "blood"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "天还未亮，军中却已先乱。那些压了一路的怨，终于在马嵬坡下找到了出口。"}], "narrative": ["军心一旦变了，诏令就不再是诏令。", "到这里，所谓‘君王’二字，第一次显得如此空。"], "dialogue": [{"speaker": "军中将领", "text": "先除杨国忠，再论别事！"}], "choices": [{"id": "ch17_a", "text": "立诛杨国忠", "conditions": {}, "effects": {"resentment": -3, "fortune": 1}, "tags": ["先止众怒"], "result_text": "你先拿最显眼的祸首交代给了众人。", "on_select_narrative": "这让怒火暂时偏离了贵妃，也逼得局面出现一丝缓冲。", "next": "ch18"}, {"id": "ch17_b", "text": "试图保全杨国忠", "conditions": {}, "effects": {"resentment": 5}, "tags": ["误护权臣"], "result_text": "你仍想在崩裂时把所有人都保住。", "on_select_narrative": "可在已经失控的军心面前，这样的犹疑只会被看成偏私。", "next": "ch18"}, {"id": "ch17_c", "text": "让玉环现身安军", "conditions": {}, "effects": {"affection": 1, "resentment": -1}, "tags": ["以身平众"], "result_text": "她被推到了众怒正中央。", "on_select_narrative": "这一步会让她更具悲剧中心感，也会让她终于直接面对那些因她之名而来的仇意。", "next": "ch18"}, {"id": "ch17_d", "text": "以太子名义暂稳", "conditions": {}, "effects": {"fortune": 2}, "tags": ["借储君"], "result_text": "你借未来的皇权，勉强压住眼前的刀。", "on_select_narrative": "这能稳一时，却也意味着旧日的天子威信已在动摇。", "next": "ch18"}]}, {"id": "ch18", "volume": "vol5", "title": "君王失语", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "silent_king", "background": "mawei_decision", "accent": "white"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "众声喧然中，真正最安静的人反而是君王。不是因为镇定，而是因为他终于发现，自己每一句话都会失去一半力量。"}], "narrative": ["这是李隆基一生最难说出的决定。", "可越难说，越说明此前已经拖得太久。"], "dialogue": [{"speaker": "李隆基", "text": "朕若失她，尚可为君；朕若失天下，便连她也护不住。"}], "choices": [{"id": "ch18_a", "text": "忍痛赐死", "conditions": {}, "effects": {"fortune": 3, "affection": -6}, "tags": ["决绝"], "result_text": "你终于把帝王责任放回了最前面。", "on_select_narrative": "这不是胜利，而是迟来的清醒。", "next": "ch19"}, {"id": "ch18_b", "text": "抗命保人", "conditions": {}, "effects": {"affection": 6, "fortune": -5, "resentment": 4}, "tags": ["执爱"], "result_text": "你仍不肯把她交出去。", "on_select_narrative": "这样做最像情人，也最不像君王。", "next": "ch19"}, {"id": "ch18_c", "text": "借高力士行权宜之计", "conditions": {}, "effects": {"gaolishi_trust": 1}, "tags": ["权宜"], "result_text": "你没有正面作答，而是把决定交给最懂宫廷运作的人。", "on_select_narrative": "这会让真相变得模糊，也让故事有了另一种可能。", "next": "ch19"}, {"id": "ch18_d", "text": "自请退位", "conditions": {}, "effects": {"fortune": 1, "affection": -2}, "tags": ["退位救局"], "result_text": "你试图用放下皇位来换一种更少伤人的出路。", "on_select_narrative": "这很极端，也很晚，却会在某些路线里保住更多东西。", "next": "ch19"}]}, {"id": "ch19", "volume": "vol5", "title": "马前诀别", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "farewell", "background": "horse_front_farewell", "accent": "graywhite"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "到这一刻，所有旁人都退远了，像是天地有意，只给他们留下一小段容得下诀别的地方。"}], "narrative": ["这一章的重点不再是乱军，而是两人终于不得不正视彼此的代价。", "谁主动，谁沉默，都会改变她最后的形象。"], "dialogue": [{"speaker": "杨玉环", "text": "臣妾若死，可真能止得住这一路的怨么？"}], "choices": [{"id": "ch19_a", "text": "玉环主动赴死", "conditions": {}, "effects": {"fortune": 2, "affection": -4}, "tags": ["自尽成全"], "result_text": "她终于替自己做了最决绝的一次主。", "on_select_narrative": "这会把她从被动的受难者，推成主动完成悲剧的人。", "next": "ch20"}, {"id": "ch19_b", "text": "玉环请求流放", "conditions": {}, "effects": {"affection": -1}, "tags": ["求生不见"], "result_text": "她想活，却不是为了重回旧宠，而是为了不把死变成唯一解。", "on_select_narrative": "这条路未必真能通往生，也可能通向更冷的离散。", "next": "ch20"}, {"id": "ch19_c", "text": "玉环逼帝作决断", "conditions": {}, "effects": {"fortune": 1}, "tags": ["逼君醒"], "result_text": "她不再只等天子发落，而逼他正视自己究竟是谁。", "on_select_narrative": "这一刻，她比任何人都更像清醒者。", "next": "ch20"}, {"id": "ch19_d", "text": "玉环沉默受命", "conditions": {}, "effects": {"affection": -2}, "tags": ["正典诀别"], "result_text": "她什么也没再说，只把最后的体面留给沉默。", "on_select_narrative": "越是沉默，越让这场诀别接近《长恨歌》原有的痛意。", "next": "ch20"}]}, {"id": "ch20", "volume": "vol5", "title": "血色尘沙", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "dust_after", "background": "blood_dust", "accent": "sepia"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "风卷尘土，一切都显得不真切。有人死去，有人留下，而真正死掉的，往往不止一个人。"}], "narrative": ["马嵬之后，不论她生她死，这段关系都已无法回到旧样。", "接下来剩下的，只是如何命名这份失去。"], "dialogue": [{"speaker": "旁白", "text": "黄土最会掩埋真相，也最会留下传说。"}], "choices": [{"id": "ch20_a", "text": "秘葬不宣", "conditions": {}, "effects": {"suspicion": 1}, "tags": ["秘葬"], "result_text": "真相被埋进了土，也被埋进了许多人的心里。", "on_select_narrative": "这种处理最能留下后来的传闻与幻梦。", "next": "ch21"}, {"id": "ch20_b", "text": "厚葬留名", "conditions": {}, "effects": {"affection": 1}, "tags": ["留名"], "result_text": "你试着给这段关系保住最后一点可以被看见的体面。", "on_select_narrative": "这会让后来的追忆更明亮，也更伤人。", "next": "ch21"}, {"id": "ch20_c", "text": "假死送离", "conditions": {"all_tags": ["假死筹谋", "权宜"]}, "effects": {"gaolishi_trust": 1}, "tags": ["送走"], "result_text": "死被留下，生被偷偷送走。", "on_select_narrative": "这一刻之后，世上会有两个版本的她：死在史书里的，和活在人间角落里的。", "next": "ch21"}, {"id": "ch20_d", "text": "秘密封口", "conditions": {}, "effects": {"suspicion": -1}, "tags": ["灭迹"], "result_text": "你试图让这一切不再被继续追问。", "on_select_narrative": "只是事情越不许说，越容易变成后来最难散去的影子。", "next": "ch21"}]}, {"id": "ch21", "volume": "vol6", "title": "蜀中旧梦", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "late_regret", "background": "shu_moon", "accent": "paleblue"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "蜀山月冷，宫漏声长，旧梦比故人更早归来。"}], "narrative": ["真正的余生，不是继续活着，而是不断被过去召回。", "李隆基的晚年，从这里开始分成不同的样子。"], "dialogue": [{"speaker": "李隆基", "text": "朕只怕那一日并未过去，只是一直在夜里回来。"}], "choices": [{"id": "ch21_a", "text": "日日追忆", "conditions": {}, "effects": {"affection": 2}, "tags": ["执念不散"], "result_text": "你不再试着避开旧事。", "on_select_narrative": "这会让后文更像一场长久的怀念，也更像一种自罚。", "next": "ch22"}, {"id": "ch21_b", "text": "强迫自抑", "conditions": {}, "effects": {"fortune": 1}, "tags": ["冷醒"], "result_text": "你开始逼自己不要再被旧梦牵走。", "on_select_narrative": "这会让终局更冷，也更接近历史对帝王的要求。", "next": "ch22"}, {"id": "ch21_c", "text": "命人密查真相", "conditions": {}, "effects": {"suspicion": 2}, "tags": ["疑其未死"], "result_text": "你开始怀疑，埋下去的未必真是结局。", "on_select_narrative": "这种怀疑会让后面的传闻不再只像传闻。", "next": "ch22"}, {"id": "ch21_d", "text": "不再提旧事", "conditions": {}, "effects": {"affection": -2}, "tags": ["封恨"], "result_text": "你把这段旧事重新压回心里。", "on_select_narrative": "只是压住，不代表真的过去；它只会换一种更沉默的方式留着。", "next": "ch22"}]}, {"id": "ch22", "volume": "vol6", "title": "仙山有信", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "legend_or_truth", "background": "sea_mountain_or_road", "accent": "mist"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "有人说海上有仙山，有人说蜀中有道姑，有人说一切都只是上皇自己不肯醒的梦。"}], "narrative": ["这一章是全书现实与神话交叠最深的地方。", "她究竟仍在人间，还是只剩一个供追忆的影子，将由你来决定。"], "dialogue": [{"speaker": "沈辞", "text": "真相若真存在，往往不像传说那样好听。"}], "choices": [{"id": "ch22_a", "text": "玉环遁入道门", "conditions": {}, "effects": {"affection": 1}, "tags": ["入道"], "result_text": "她把旧名字与旧身份一同藏进了更冷的清静里。", "on_select_narrative": "这是最接近‘活着却已不再是从前那个人’的一条路。", "next": "ch23"}, {"id": "ch22_b", "text": "玉环流落民间", "conditions": {}, "effects": {}, "tags": ["流民"], "result_text": "她没有成仙，也没有再回宫，只在世间最不起眼的地方继续活下去。", "on_select_narrative": "这样的活法最现实，也最容易让长恨变得漫长。", "next": "ch23"}, {"id": "ch22_c", "text": "沈辞持信寻人", "conditions": {}, "effects": {}, "tags": ["寻香"], "result_text": "有人开始替这段旧事真正去寻一个答案。", "on_select_narrative": "这一找，会让传说和真相第一次彼此靠近。", "next": "ch23"}, {"id": "ch22_d", "text": "一切仅为梦中闻见", "conditions": {}, "effects": {"affection": 2}, "tags": ["幻线"], "result_text": "你选择让重逢只停在梦与传闻里。", "on_select_narrative": "这会让结尾更像诗，而不必像案卷。", "next": "ch23"}]}, {"id": "ch23", "volume": "vol6", "title": "临邛道士", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "searching_spirit", "background": "linqiong_night", "accent": "purple"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "临邛的夜总比别处更长，像是专门留给那些不肯散去的旧事。"}], "narrative": ["这里可以是真有消息，也可以只是人心自己造出的补偿。", "而最后要不要把这一切写成诗，也将决定这部作品最终的气质。"], "dialogue": [{"speaker": "道士", "text": "求魂易，求心更难。"}], "choices": [{"id": "ch23_a", "text": "信其有灵", "conditions": {}, "effects": {"affection": 2}, "tags": ["信魂"], "result_text": "你选择相信，至少还有一部分她仍在可抵达之处。", "on_select_narrative": "这样的相信会让结尾更接近神话的安慰。", "next": "ch24"}, {"id": "ch23_b", "text": "知其为妄仍甘受", "conditions": {}, "effects": {"affection": 1}, "tags": ["甘妄"], "result_text": "你未必真信，却愿意接受这一点虚妄来替自己续命。", "on_select_narrative": "这会让结尾更成熟，也更苦。", "next": "ch24"}, {"id": "ch23_c", "text": "派人彻查", "conditions": {}, "effects": {"fortune": 1, "suspicion": 1}, "tags": ["索实"], "result_text": "你不愿只停在传说里，而要把事情追到更实的地方。", "on_select_narrative": "这会让故事更贴近现实，也会减少一点诗的雾气。", "next": "ch24"}, {"id": "ch23_d", "text": "将一切写成诗", "conditions": {}, "effects": {"affection": 1}, "tags": ["成诗"], "result_text": "你决定让真相不再只是事实，而变成后世能记住的形式。", "on_select_narrative": "这一步会把故事从历史推向文学，也让长恨真正获得不绝的可能。", "next": "ch24"}]}, {"id": "ch24", "volume": "vol6", "title": "长恨无尽", "chapter_entry_conditions": {}, "default_scene": "default", "ui": {"bgm": "ending", "background": "final_moon", "accent": "whitegold"}, "scene_variants": [{"id": "default", "conditions": {}, "opening": "到了最后，真正留下来的不只是一个女子、一个君王，或一场兵乱，而是一整个时代在盛与衰之间发出的回声。"}], "narrative": ["这一章不再给玩家具体选项，而是根据此前的变量、标签与分支，输出不同终局。", "所谓长恨，并不只属于李杨二人。"], "dialogue": [{"speaker": "旁白", "text": "天长地久有时尽，此恨绵绵无绝期。"}], "ending_router": {"rules": [{"ending": "ending_a", "conditions": {"all_tags": ["决绝", "正典诀别"], "exclude_tags": ["假死筹谋", "自尽成全", "送走"]}}, {"ending": "ending_b", "conditions": {"all_tags": ["绝笔", "自尽成全"]}}, {"ending": "ending_c", "conditions": {"all_tags": ["假死筹谋", "权宜", "送走"], "min_values": {"gaolishi_trust": 3, "shen_ci_alive": 1}}}, {"ending": "ending_d", "conditions": {"required_groups": [["先国"], ["抑杨", "压杨", "再抑杨"], ["防禄山", "抑藩", "密整军政"]], "min_values": {"fortune": 70}, "exclude_tags": ["正典诀别", "送走"]}}, {"ending": "ending_e", "conditions": {"any_tags": ["先情", "偏护", "执爱"], "min_values": {"resentment": 35}}}, {"ending": "ending_g", "conditions": {"all_tags": ["夜遁", "执爱", "护杨到底"], "min_values": {"resentment": 45}, "max_values": {"fortune": 35}}}, {"ending": "ending_f", "conditions": {"fallback": true}}]}}], "endings": [{"id": "ending_a", "title": "正典长恨", "theme": "情深而不能回天", "ending_text": ["她终于死在马嵬坡前，乱军之后，黄尘之中。", "后来蜀山月冷，宫漏声长，李隆基每逢夜深，便疑那一日并未真正过去。", "于是人间只好替他编一个结尾：说海上有仙山，山中有玉容未改；说道士能通魂魄，能把旧梦从九重天上带回来。", "可他心里知道，若真有重逢，也不在人世了。"]}, {"id": "ending_b", "title": "玉环自请", "theme": "她终于做主，却是以赴死的方式", "ending_text": ["马嵬前夜，她先写好了那封信。", "待到军中哗然，她竟比众人都平静。", "她不是被时代吞没，而是在时代最黑的时候，自己走进了黑暗。", "后来所有传说都说她美，说她受宠，说她误国，却少有人知道，她曾在死前最后一刻，比满朝文武都更像一个清醒的人。"]}, {"id": "ending_c", "title": "假死流亡", "theme": "活下来的人，也未必拥有结局", "ending_text": ["世人都知道，贵妃死于马嵬。", "只有极少数人知道，那夜埋下的不过是一具替身与一段必须被严密封存的秘密。", "她后来入蜀，亦或入道，亦或流落在谁也认不出的荒村旧驿。", "李隆基晚年也曾起疑，却不敢深查，怕查到是真的，更怕查到是假的。"]}, {"id": "ending_d", "title": "保国失爱", "theme": "君王醒来之日，爱情退场之时", "ending_text": ["边报初入宫时，他终于先见了群臣。", "杨氏被早早压下，边镇也未被纵到无可收拾，安史之乱依旧来了，却没有来得那样骤、那样像一把一夜之间斩断盛世的刀。", "她被送离宫廷时，没有马嵬坡的黄尘，也没有六军围逼的死局，只是一道安静得近乎冷酷的旨意。", "很多年后，宫中再无人提及华清旧事；只有他自己知道，真正被留在旧岁月里的，不只是她，还有那个曾愿意为一人忘天下的自己。"]}, {"id": "ending_e", "title": "情深误国", "theme": "权力若只剩爱情，天下必亡", "ending_text": ["他终究不肯交出她。", "马嵬坡上，禁军逼得越来越近，刀出鞘，马嘶鸣，他却仍像相信自己只要还是天子，就能让所有人退下。", "可那一刻，他才真正发现，权力若失了民心与军心，不过是一件空袍。", "他曾以为深情可敌万物，后来才知，万物先碎，深情也只会跟着碎。"]}, {"id": "ending_f", "title": "长安不复", "theme": "长恨属于整个时代", "ending_text": ["马嵬之后，她未必死，他未必失位，可他们到底还是没能再见。", "乱世总会把人吹散。有人被吹进史书，有人被吹进传闻，有人被吹进再无人知晓的荒烟蔓草。", "长安还在，可早已不是旧长安；故人若在，也已不是旧故人。", "所以此恨不独属于李杨，也不独属于马嵬一夕，它属于那一代人的华年、错失、迟悟与回头无路。"]}, {"id": "ending_g", "title": "同坠尘寰", "theme": "若连体面都失去，悲剧将不再被歌咏", "ending_text": ["若你一路纵宠、纵杨、纵边患，又在马嵬前夜执意夜遁，不肯止乱，也不肯回头，那么最终到来的不会是《长恨歌》式的长久追思，而是一场更快、更乱、几乎无人能讲述清楚的覆灭。", "他们或许死在同一段逃亡路上，或许一个先死一个后死，甚至来不及留下任何足以被诗歌保存的诀别。", "这个结局没有仙山，没有道士，也没有人替他们把爱情抬高成传奇。", "因为当天下塌得太快时，连传说都来不及长成。"]}]};

window.__ASSET_MANIFEST__ = {"project": {"title": "长恨歌：未央残梦", "asset_manifest_version": "3.0.0", "style": "唐风工笔设色 + 国风草图感", "base_prompt": "唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "base_negative_prompt": "不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "pipeline_mode": "character_consistency_first", "reference_registry": "reference_registry.json"}, "assets": [{"id": "char_li_longji_main", "folder": "art_assets/characters/li_longji_portrait/", "type": "character", "title": "李隆基标准肖像", "chapter": null, "characters": ["li_longji"], "mood": "威严、沉稳、帝王气、轻微疲惫", "ratio": "4:5", "priority": "highest", "prompt": "李隆基，唐玄宗，中年帝王标准肖像，面容端正威严，长眉，眼神深沉，鼻梁挺直，短须与胡须修整整齐，帝王气但已有轻微疲惫感，身穿唐代皇帝冠服，赭金与玄色为主，站姿稳重，背景带淡淡宫殿与云纹元素，唐风重彩工笔，国风草图感，绢本设色质感，细致线描，东方古典审美，色彩沉稳典雅，赭石、朱红、石青、泥金、绢白为主，非照片级写实，非3D，避免恐怖谷，人物五官柔和自然，具有古画设色人物肖像感，4:5构图，半身像", "negative_prompt": "不要照片写实，不要3D，不要现代皇帝戏服感，不要塑料皮肤，不要网红脸，不要现代摄影棚布光", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/li_longji_portrait/image.webp", "thumb_path": "art_assets/characters/li_longji_portrait/image.webp"}, {"id": "char_li_longji_aged", "folder": "art_assets/characters/li_longji_portrait_alt_aged/", "type": "character", "title": "李隆基晚年变体", "chapter": "ch21", "characters": ["li_longji"], "mood": "苍凉、后悔、疲惫、仍有威严", "ratio": "4:5", "priority": "high", "prompt": "李隆基，唐玄宗晚年版本，仍是同一人物，面容较标准肖像更显消瘦与疲惫，眼神深沉有悔意，胡须略显苍老，帝王威严仍在但明显被旧梦与乱世压弯，唐代上皇服饰，色彩更暗，赭褐、黛青、灰金为主，背景是空寂宫苑与冷月，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，保留手绘痕迹，古典悲剧氛围，4:5半身像", "negative_prompt": "不要照片写实，不要3D，不要现代老人肖像，不要夸张皱纹特写，不要塑料皮肤", "generation_mode": "img2img", "reference_images": ["li_longji_ref"], "image_path": "art_assets/characters/li_longji_portrait_alt_aged/image.webp", "thumb_path": "art_assets/characters/li_longji_portrait_alt_aged/image.webp"}, {"id": "char_yang_yuhuan_main", "folder": "art_assets/characters/yang_yuhuan_portrait/", "type": "character", "title": "杨玉环标准肖像", "chapter": null, "characters": ["yang_yuhuan"], "mood": "端丽、雍容、温润、微含哀意", "ratio": "4:5", "priority": "highest", "prompt": "杨玉环，端丽雍容，丰润但不夸张，鹅蛋脸，眉眼柔和，目光清澈含愁，唐风高髻，华贵发饰，肤色温润，神态端庄中带幽微哀感，身穿唐代贵妃礼服，朱红、绢白、石青、泥金配色，手持团扇或轻拢衣袖，背景有牡丹与宫苑轮廓，唐风重彩工笔，国风草图感，绢本设色质感，细致线描，色彩沉稳典雅，非照片级写实，非3D，避免恐怖谷，古画人物肖像感，4:5构图，半身像", "negative_prompt": "不要照片写实，不要现代美妆，不要网红脸，不要夸张大眼，不要过强磨皮", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/yang_yuhuan_portrait/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_portrait/image.webp"}, {"id": "char_yang_yuhuan_sad", "folder": "art_assets/characters/yang_yuhuan_portrait_alt_sad/", "type": "character", "title": "杨玉环哀感变体", "chapter": "ch16", "characters": ["yang_yuhuan"], "mood": "安静、哀婉、克制、宿命感", "ratio": "4:5", "priority": "high", "prompt": "杨玉环，同一人物设定，神态更安静哀婉，目光含忧，嘴角不扬，唐风高髻稍显松动，衣饰仍华贵但色彩更收敛，绢白、淡朱、石青、灰金为主，背景有残花、冷月、远宫影，表现盛极将衰之前的微妙悲意，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，避免恐怖谷，4:5半身像", "negative_prompt": "不要照片写实，不要现代时装感，不要哭花妆，不要夸张表情", "generation_mode": "img2img", "reference_images": ["yang_yuhuan_ref"], "image_path": "art_assets/characters/yang_yuhuan_portrait_alt_sad/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_portrait_alt_sad/image.webp"}, {"id": "char_gao_lishi_main", "folder": "art_assets/characters/gao_lishi_portrait/", "type": "character", "title": "高力士标准肖像", "chapter": null, "characters": ["gao_lishi"], "mood": "谨慎、克制、稳、深宫现实感", "ratio": "4:5", "priority": "highest", "prompt": "?????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????4:5???", "negative_prompt": "??????????????????????????????????????????????????????", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/gao_lishi_portrait/image.webp", "thumb_path": "art_assets/characters/gao_lishi_portrait/image.webp"}, {"id": "char_shen_ci_main", "folder": "art_assets/characters/shen_ci_portrait/", "type": "character", "title": "沈辞标准肖像", "chapter": null, "characters": ["shen_ci"], "mood": "清瘦、沉静、观察者、文气", "ratio": "4:5", "priority": "highest", "prompt": "沈辞，年轻翰林待诏，清瘦文士，眉目清俊，气质沉静，眼神带观察者意味，文人衣冠，手持卷轴或札记，颜色偏月白、黛青、浅墨，背景为书案与宫灯，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，文人肖像感，4:5半身像", "negative_prompt": "不要现代古装偶像脸，不要过白磨皮，不要夸张动漫感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/shen_ci_portrait/image.webp", "thumb_path": "art_assets/characters/shen_ci_portrait/image.webp"}, {"id": "char_yang_guozhong_main", "folder": "art_assets/characters/yang_guozhong_portrait/", "type": "character", "title": "杨国忠标准肖像", "chapter": null, "characters": ["yang_guozhong"], "mood": "权势、急进、锋利", "ratio": "4:5", "priority": "high", "prompt": "杨国忠，中年男性权臣，单人标准参考像，半身像。面相锋利，眼神急进，神态有权势与不安并存。服装按高阶朝臣与权臣方向处理，主色为紫绯、赭红、黛青、浅金，幞头或高阶官员冠帽明确，不得误作帝王或武将。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要皇帝冠服，不要武将甲胄，不要清代补子官服，不要反派漫画脸。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "img2img", "reference_images": ["yang_guozhong_ref"], "image_path": "art_assets/characters/yang_guozhong_portrait/image.webp", "thumb_path": "art_assets/characters/yang_guozhong_portrait/image.webp"}, {"id": "char_an_lushan_main", "folder": "art_assets/characters/an_lushan_portrait/", "type": "character", "title": "安禄山标准肖像", "chapter": null, "characters": ["an_lushan"], "mood": "厚重、危险、边镇将领", "ratio": "4:5", "priority": "high", "prompt": "安禄山，单人标准参考像，半身像。体格厚重，边镇藩将气质明显，带节度使威压感。服装按唐代藩镇将领与军政人物方向处理，主色为黛青、革褐、赤褐、旧金，不得出现清代盔甲或现代蒙古影视感。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要清代盔甲，不要日本战国甲，不要现代蒙古影视化，不要卡通夸张邪气。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "img2img", "reference_images": ["an_lushan_ref"], "image_path": "art_assets/characters/an_lushan_portrait/image.webp", "thumb_path": "art_assets/characters/an_lushan_portrait/image.webp"}, {"id": "scene_ch01_huae_first_meeting", "folder": "art_assets/scenes/ch01_huae_first_meeting/", "type": "scene", "title": "花萼初见", "chapter": "ch1", "characters": ["li_longji", "yang_yuhuan"], "mood": "初见、克制、命运将启", "ratio": "16:9", "priority": "highest", "prompt": "花萼楼前夜色温润，宫灯映水，李隆基与杨玉环初见，二人隔着礼制与目光相望，命运感极强，杨玉环站在画面偏右，端丽雍容而克制，李隆基站在高处或画面左侧，威严又被吸引，周围有宫殿栏杆、春风、灯影、水面反光，画面重点是初见即改命的气氛，唐风重彩工笔，国风草图感，绢本设色质感，细致线描，非写实，古典叙事构图，16:9", "negative_prompt": "不要现代宫廷灯光，不要电影写实，不要现代面孔", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_casual", "yang_yuhuan_ref_v3_casual"], "image_path": "art_assets/scenes/ch01_huae_first_meeting/image.webp", "thumb_path": "art_assets/scenes/ch01_huae_first_meeting/image.webp"}, {"id": "scene_ch02_spring_banquet", "folder": "art_assets/scenes/ch02_spring_banquet/", "type": "scene", "title": "春夜赐宴", "chapter": "ch2", "characters": ["li_longji", "yang_yuhuan", "gao_lishi"], "mood": "繁华、偏爱初成、暗藏失衡", "ratio": "16:9", "priority": "high", "prompt": "唐代宫廷春夜宴会，灯火华丽，金杯、乐舞、宫人、帷幕，杨玉环在宴中受宠，李隆基目光明显偏向她，高力士立于侧后安静观察，画面呈现恩宠第一次公开的氛围，繁华但暗藏失衡，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代宴会，不要舞台聚光灯，不要写实电视剧剧照感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch02_spring_banquet/image.webp", "thumb_path": "art_assets/scenes/ch02_spring_banquet/image.webp"}, {"id": "scene_ch03_palace_rumors", "folder": "art_assets/scenes/ch03_palace_rumors/", "type": "scene", "title": "流言满宫", "chapter": "ch3", "characters": ["yang_yuhuan"], "mood": "压抑、被议论、宫廷危险", "ratio": "16:9", "priority": "medium", "prompt": "深宫长廊，几位宫人低声议论，杨玉环从远处走过或停在画面前景，听见流言却神色克制，帘影、宫灯、长廊、屏风制造压抑感，画面重点是被爱之后立刻被议论的局促与危险，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代办公室八卦感，不要夸张表情包式人物", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch03_palace_rumors/image.webp", "thumb_path": "art_assets/scenes/ch03_palace_rumors/image.webp"}, {"id": "scene_ch04_huaqing_pool_night", "folder": "art_assets/scenes/ch04_huaqing_pool_night/", "type": "scene", "title": "华清池夜", "chapter": "ch4", "characters": ["li_longji", "yang_yuhuan"], "mood": "亲密、沉醉、将失衡", "ratio": "16:9", "priority": "highest", "prompt": "华清池夜景，骊山月白，水殿灯深，温泉雾气轻起，李隆基与杨玉环在池边或水殿内近距离相处，画面极美但有危险预感，色彩以暖金、朱红、绢白、石青为主，氛围是亲密、沉醉、将失衡，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要沐浴露广告感，不要写实肉感，不要现代性感氛围", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_casual", "yang_yuhuan_ref_v3_casual"], "image_path": "art_assets/scenes/ch04_huaqing_pool_night/image.webp", "thumb_path": "art_assets/scenes/ch04_huaqing_pool_night/image.webp"}, {"id": "scene_ch05_nichang_dance", "folder": "art_assets/scenes/ch05_nichang_dance/", "type": "scene", "title": "霓裳羽衣", "chapter": "ch5", "characters": ["li_longji", "yang_yuhuan"], "mood": "盛极、华丽、审美巅峰", "ratio": "16:9", "priority": "highest", "prompt": "梨园盛景，杨玉环或舞者表演霓裳羽衣曲，李隆基端坐观看，殿中乐师、鼓瑟、长袖、灯火与云纹交织，画面极度华丽，表现盛唐审美顶点，同时埋下惊破前的盛极感，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代舞台剧，不要聚光灯，不要芭蕾感", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_formal", "yang_yuhuan_ref_v3_formal"], "image_path": "art_assets/scenes/ch05_nichang_dance/image.webp", "thumb_path": "art_assets/scenes/ch05_nichang_dance/image.webp"}, {"id": "scene_ch06_yang_family_honor", "folder": "art_assets/scenes/ch06_yang_family_honor/", "type": "scene", "title": "杨氏受封", "chapter": "ch6", "characters": ["yang_yuhuan", "yang_guozhong"], "mood": "权势外溢、复杂、朝局变化", "ratio": "16:9", "priority": "medium", "prompt": "宫中宣诏场景，杨氏一族受封，诏书、礼服、众人神色各异，杨玉环位于核心但面色复杂，画面突出恩宠从爱情外溢为政治的瞬间，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代颁奖礼感，不要群像过于杂乱", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch06_yang_family_honor/image.webp", "thumb_path": "art_assets/scenes/ch06_yang_family_honor/image.webp"}, {"id": "scene_ch07_an_lushan_enters_court", "folder": "art_assets/scenes/ch07_an_lushan_enters_court/", "type": "scene", "title": "安禄山入朝", "chapter": "ch7", "characters": ["li_longji", "yang_yuhuan", "an_lushan"], "mood": "表面和气、暗藏危险", "ratio": "16:9", "priority": "medium", "prompt": "安禄山入朝觐见，边将厚重身形与宫廷华丽空间形成强烈反差，李隆基在上位，杨玉环在一侧或屏风后若隐若现，安禄山表面恭顺带笑，实则有压迫感，画面重点是危险进入宫廷中心，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代民族风商业海报，不要搞笑表情", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch07_an_lushan_enters_court/image.webp", "thumb_path": "art_assets/scenes/ch07_an_lushan_enters_court/image.webp"}, {"id": "scene_ch08_yuyang_wind_rises", "folder": "art_assets/scenes/ch08_yuyang_wind_rises/", "type": "scene", "title": "渔阳风起", "chapter": "ch8", "characters": ["li_longji", "yang_yuhuan"], "mood": "对照、隐忧、风暴前夕", "ratio": "16:9", "priority": "medium", "prompt": "宫中仍有灯火丝竹，而远方边报已来，画面采用对照构图，一侧宫廷宴乐，一侧远方风尘驿骑或阴沉边塞意象，重点表现盛世仍在，裂缝已开，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要拼贴太乱，不要现代海报分屏感过强", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch08_yuyang_wind_rises/image.webp", "thumb_path": "art_assets/scenes/ch08_yuyang_wind_rises/image.webp"}, {"id": "scene_ch09_first_frontier_report", "folder": "art_assets/scenes/ch09_first_frontier_report/", "type": "scene", "title": "第一封边报", "chapter": "ch9", "characters": ["li_longji", "yang_yuhuan"], "mood": "骤变、冷意、责任与私情对撞", "ratio": "16:9", "priority": "highest", "prompt": "夜间宫殿内，急报入宫，驿使或内侍跪呈军报，李隆基神情骤变，杨玉环在侧或远处凝望，灯火仍亮但空气已冷，画面重点是天下与一人谁被先看见，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代办公室感，不要写实特写镜头风", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_formal", "yang_yuhuan_ref_v3_formal"], "image_path": "art_assets/scenes/ch09_first_frontier_report/image.webp", "thumb_path": "art_assets/scenes/ch09_first_frontier_report/image.webp"}, {"id": "scene_ch10_changan_night_ban", "folder": "art_assets/scenes/ch10_changan_night_ban/", "type": "scene", "title": "长安夜禁", "chapter": "ch10", "characters": [], "mood": "紧张、不安、城中浮动", "ratio": "16:9", "priority": "medium", "prompt": "长安夜市与城门夜禁场景，百姓、军士、宫廷使者、灯笼与关闭的城门，气氛紧张，众人表情不安，表现人心开始浮动的城市夜色，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代古镇夜景旅游照", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch10_changan_night_ban/image.webp", "thumb_path": "art_assets/scenes/ch10_changan_night_ban/image.webp"}, {"id": "scene_ch11_music_breaks", "folder": "art_assets/scenes/ch11_music_breaks/", "type": "scene", "title": "梨园歌断", "chapter": "ch11", "characters": ["li_longji", "yang_yuhuan"], "mood": "骤断、震动、盛景裂开", "ratio": "16:9", "priority": "high", "prompt": "梨园乐舞正在最华丽处骤然被打断，鼓声压过丝竹，舞者停步，众人惊惶回望，杨玉环与李隆基都意识到变化降临，画面强调惊破霓裳羽衣曲的瞬间冲击，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代舞台事故感，不要夸张惊悚", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch11_music_breaks/image.webp", "thumb_path": "art_assets/scenes/ch11_music_breaks/image.webp"}, {"id": "scene_ch12_fire_near_palace", "folder": "art_assets/scenes/ch12_fire_near_palace/", "type": "scene", "title": "兵火逼宫", "chapter": "ch12", "characters": ["li_longji", "yang_yuhuan", "gao_lishi"], "mood": "仓皇、压迫、失序", "ratio": "16:9", "priority": "high", "prompt": "宫门外火光逼近，兵乱已近，宫城灯火与远处火势并存，李隆基、高力士、杨玉环处于仓皇决断中，画面有压迫感与失序感，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要灾难片爆炸特效感，不要现代战争感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch12_fire_near_palace/image.webp", "thumb_path": "art_assets/scenes/ch12_fire_near_palace/image.webp"}, {"id": "scene_ch13_escape_from_palace", "folder": "art_assets/scenes/ch13_escape_from_palace/", "type": "scene", "title": "出宫之夜", "chapter": "ch13", "characters": ["li_longji", "yang_yuhuan", "gao_lishi"], "mood": "断裂、夜逃、失去中心", "ratio": "16:9", "priority": "high", "prompt": "夜色下御驾出宫，灯笼摇晃，车马仓皇，宫门在身后逐渐远去，杨玉环回望长安，李隆基神情沉重，画面表现离开盛世中心的断裂感，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代公路逃难感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch13_escape_from_palace/image.webp", "thumb_path": "art_assets/scenes/ch13_escape_from_palace/image.webp"}, {"id": "scene_ch14_xianyang_bridge", "folder": "art_assets/scenes/ch14_xianyang_bridge/", "type": "scene", "title": "雨过咸阳桥", "chapter": "ch14", "characters": ["li_longji", "yang_yuhuan"], "mood": "泥泞、疲惫、落难", "ratio": "16:9", "priority": "medium", "prompt": "泥泞道路与咸阳桥，雨后残冷，随行军士与宫人狼狈前行，杨玉环或李隆基第一次真正暴露在落难现实中，画面重点是疲惫、泥泞、尊贵失色，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要灾民纪实摄影感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch14_xianyang_bridge/image.webp", "thumb_path": "art_assets/scenes/ch14_xianyang_bridge/image.webp"}, {"id": "scene_ch15_army_resentment", "folder": "art_assets/scenes/ch15_army_resentment/", "type": "scene", "title": "六军怨声", "chapter": "ch15", "characters": ["yang_guozhong", "yang_yuhuan"], "mood": "压抑、怨愤、风暴将爆", "ratio": "16:9", "priority": "medium", "prompt": "??????????????????????????????????????????????? 7 ? 9 ??????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????16:9 ?????????", "negative_prompt": "????????????????????????????????????????????????????????????????????????????????????????????", "generation_mode": "img2img", "reference_images": ["yang_guozhong_ref", "art_assets/scenes/ch17_mutiny_begins/image.png"], "image_path": "art_assets/scenes/ch15_army_resentment/image.webp", "thumb_path": "art_assets/scenes/ch15_army_resentment/image.webp"}, {"id": "scene_ch16_mawei_eve", "folder": "art_assets/scenes/ch16_mawei_eve/", "type": "scene", "title": "马嵬前夜", "chapter": "ch16", "characters": ["li_longji", "yang_yuhuan", "gao_lishi"], "mood": "月夜、压抑、决断前夕", "ratio": "16:9", "priority": "highest", "prompt": "马嵬坡前夜，月色冷白，营火零落，杨玉环独坐或与高力士低声商议，李隆基神色失眠般沉重，整个画面充满将要诀别的压抑感，重点是命运即将落下，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要恐怖片感，不要黑暗过度", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_late", "yang_yuhuan_ref_v3_fall", "gao_lishi_ref_v2_main"], "image_path": "art_assets/scenes/ch16_mawei_eve/image.webp", "thumb_path": "art_assets/scenes/ch16_mawei_eve/image.webp"}, {"id": "scene_ch17_mutiny_begins", "folder": "art_assets/scenes/ch17_mutiny_begins/", "type": "scene", "title": "军心已变", "chapter": "ch17", "characters": ["li_longji", "yang_guozhong"], "mood": "哗变、失控、兵锋初起", "ratio": "16:9", "priority": "medium", "prompt": "马嵬哗变初起，军士情绪爆发，阵列混乱，刀兵出鞘，李隆基失去控制，杨国忠成为焦点，画面应有强烈冲突感但仍保持古画式构图秩序，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要血浆横飞，不要现代动作片", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch17_mutiny_begins/image.webp", "thumb_path": "art_assets/scenes/ch17_mutiny_begins/image.webp"}, {"id": "scene_ch18_king_silent", "folder": "art_assets/scenes/ch18_king_silent/", "type": "scene", "title": "君王失语", "chapter": "ch18", "characters": ["li_longji", "yang_yuhuan", "gao_lishi"], "mood": "孤立、迟疑、责任与深情对撞", "ratio": "16:9", "priority": "high", "prompt": "李隆基在乱军与众声中沉默失语，画面突出他的孤立、迟疑、责任与深情对撞，高力士在侧，杨玉环在不远处，画面中心是无法两全的帝王，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代悲情海报，不要夸张面部扭曲", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_late", "yang_yuhuan_ref_v3_fall", "gao_lishi_ref_v2_main"], "image_path": "art_assets/scenes/ch18_king_silent/image.webp", "thumb_path": "art_assets/scenes/ch18_king_silent/image.webp"}, {"id": "scene_ch19_farewell_before_horse", "folder": "art_assets/scenes/ch19_farewell_before_horse/", "type": "scene", "title": "马前诀别", "chapter": "ch19", "characters": ["li_longji", "yang_yuhuan"], "mood": "情感高潮、诀别、盛世终结", "ratio": "16:9", "priority": "highest", "prompt": "李隆基与杨玉环在马前最后诀别，周围人群退远，天地像只剩二人，杨玉环神态平静或含悲，李隆基痛而失措，画面重在情感高潮与盛世终结的象征感，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要狗血言情封面感，不要夸张哭脸", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_late", "yang_yuhuan_ref_v3_fall"], "image_path": "art_assets/scenes/ch19_farewell_before_horse/image.webp", "thumb_path": "art_assets/scenes/ch19_farewell_before_horse/image.webp"}, {"id": "scene_ch20_blood_and_dust", "folder": "art_assets/scenes/ch20_blood_and_dust/", "type": "scene", "title": "血色尘沙", "chapter": "ch20", "characters": [], "mood": "余震、掩埋、真相模糊", "ratio": "16:9", "priority": "medium", "prompt": "马嵬之后，风卷尘沙，血色与黄土混合，众人神色复杂，真相被掩埋，画面表现死别之后一切都回不去了的余震，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要血腥写实，不要现代战争废墟感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch20_blood_and_dust/image.webp", "thumb_path": "art_assets/scenes/ch20_blood_and_dust/image.webp"}, {"id": "scene_ch21_shu_memories", "folder": "art_assets/scenes/ch21_shu_memories/", "type": "scene", "title": "蜀中旧梦", "chapter": "ch21", "characters": ["li_longji"], "mood": "空寂、追忆、晚年悔意", "ratio": "16:9", "priority": "medium", "prompt": "蜀中冷月，宫室空寂，晚年李隆基独坐回忆旧梦，画面空旷，灯影微弱，重点表现旧梦比故人先归来的苍凉，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代孤独摄影感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch21_shu_memories/image.webp", "thumb_path": "art_assets/scenes/ch21_shu_memories/image.webp"}, {"id": "scene_ch22_message_from_fairy_mountain", "folder": "art_assets/scenes/ch22_message_from_fairy_mountain/", "type": "scene", "title": "仙山有信", "chapter": "ch22", "characters": ["yang_yuhuan", "shen_ci"], "mood": "真幻交错、传闻、空茫", "ratio": "16:9", "priority": "medium", "prompt": "真假难辨的传闻意象图，海上仙山、道门身影、远寄书信、薄雾与月色交织，现实与神话混合，重点表现她究竟仍在人间，还是只剩梦影，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要玄幻仙侠网游感，不要强特效", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch22_message_from_fairy_mountain/image.webp", "thumb_path": "art_assets/scenes/ch22_message_from_fairy_mountain/image.webp"}, {"id": "scene_ch23_linqiong_taoist", "folder": "art_assets/scenes/ch23_linqiong_taoist/", "type": "scene", "title": "临邛道士", "chapter": "ch23", "characters": ["shen_ci"], "mood": "神秘、补偿、追索", "ratio": "16:9", "priority": "high", "prompt": "临邛夜色，道士、卷轴、微灯、寻魂者与旧梦气息交织，画面带神秘感但不玄幻夸张，重点表现人心为自己制造补偿的气质，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要玄幻法术特效，不要恐怖感", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch23_linqiong_taoist/image.webp", "thumb_path": "art_assets/scenes/ch23_linqiong_taoist/image.webp"}, {"id": "scene_ch24_endless_regret", "folder": "art_assets/scenes/ch24_endless_regret/", "type": "scene", "title": "长恨无尽", "chapter": "ch24", "characters": ["li_longji", "yang_yuhuan"], "mood": "终章意象、个人之恨与时代之恨交叠", "ratio": "16:9", "priority": "high", "prompt": "终章意象图，冷月、旧宫、远山、残灯、花与尘同时存在，不一定出现完整人物，可用李杨若隐若现的背影或旧梦残影，画面重点是个人之恨与时代之恨交叠，唐风重彩工笔，国风草图感，绢本设色，细致线描，非写实，16:9", "negative_prompt": "不要现代概念海报，不要抽象到无法辨认", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/scenes/ch24_endless_regret/image.webp", "thumb_path": "art_assets/scenes/ch24_endless_regret/image.webp"}, {"id": "li_longji_ref_v2_main", "folder": "art_assets/characters/li_longji_ref_v2_main/", "type": "character", "title": "李隆基 v2 标准参考", "chapter": null, "characters": ["li_longji"], "mood": "威严、沉稳、略有疲色", "ratio": "4:5", "priority": "highest", "prompt": "李隆基，唐玄宗中年时期，单人标准参考像，半身像，面容端正威严，长眉，眼神深沉克制，鼻梁挺直，短须修整整齐，帝王气但已有轻微疲惫感。身着唐代帝王礼制常朝冠服，主色为赭金、玄青、黛墨，冠饰与衣领层次清晰，人物必须稳定、端正、可作为后续 img2img 角色基准。背景仅保留淡化宫殿轮廓与云纹，避免复杂环境抢戏。唐风工笔设色，国风草图感，降低纹理强度，降低绢布颗粒感，保留线描与设色分层，避免过强肌理，避免厚重材质噪点，非照片级写实，非3D", "negative_prompt": "不要照片写实，不要3D，不要现代影视戏服感，不要塑料皮肤，不要网红脸，不要过强打光，不要厚重颗粒噪点，不要夸张老化纹理", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/li_longji_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v2_main/image.webp"}, {"id": "li_longji_ref_v2_late", "folder": "art_assets/characters/li_longji_ref_v2_late/", "type": "character", "title": "李隆基 v2 晚年参考", "chapter": "ch21", "characters": ["li_longji"], "mood": "苍凉、疲惫、悔意", "ratio": "4:5", "priority": "high", "prompt": "李隆基晚年版本，保持与 v2 标准参考为同一人物。单人半身像，面容较标准像更显消瘦，眼神沉静而有悔意，胡须略显苍老但仍整洁，威严尚在而精神被乱世压低。服饰改为上皇阶段的收敛宫廷服装，赭褐、黛青、灰金为主，层次简化，避免过分破败。背景仅保留空寂殿影与冷月气息。唐风工笔设色，国风草图感，降低纹理强度，降低绢布颗粒感，保留线描与设色分层，避免过强肌理，避免厚重材质噪点，非照片级写实，非3D", "negative_prompt": "不要单纯老年写真，不要夸张皱纹特写，不要现代老人肖像感，不要塑料皮肤，不要过重绢布颗粒", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v2_main"], "image_path": "art_assets/characters/li_longji_ref_v2_late/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v2_late/image.webp"}, {"id": "yang_yuhuan_ref_v2_main", "folder": "art_assets/characters/yang_yuhuan_ref_v2_main/", "type": "character", "title": "杨玉环 v2 标准参考", "chapter": null, "characters": ["yang_yuhuan"], "mood": "端丽、雍容、温润", "ratio": "4:5", "priority": "highest", "prompt": "杨玉环，单人标准参考像，半身像。端丽雍容，丰润但不夸张，鹅蛋脸，眉眼柔和，目光清澈含愁，神态端庄克制。发髻高而稳定，发饰华贵但不堆砌，身着唐代贵妃正式礼服，朱红、绢白、石青、淡金为主，服装轮廓与发饰结构清晰，必须适合作为后续 img2img 角色基准。背景只保留淡化宫苑与花影，不让环境抢主角。唐风工笔设色，国风草图感，降低纹理强度，降低绢布颗粒感，保留线描与设色分层，避免过强肌理，避免厚重材质噪点，非照片级写实，非3D", "negative_prompt": "不要现代美妆，不要网红脸，不要夸张大眼，不要现代时装感，不要厚重颗粒，不要强磨皮，不要妖艳媚俗", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/yang_yuhuan_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v2_main/image.webp"}, {"id": "yang_yuhuan_ref_v2_fall", "folder": "art_assets/characters/yang_yuhuan_ref_v2_fall/", "type": "character", "title": "杨玉环 v2 落难参考", "chapter": "ch16", "characters": ["yang_yuhuan"], "mood": "安静、哀婉、宿命感", "ratio": "4:5", "priority": "high", "prompt": "杨玉环落难前后版本，保持与 v2 标准参考为同一人物。单人半身像，神态更安静哀婉，目光含忧，发髻略有松动但仍体面，服饰由盛装转为收敛的落难宫装，绢白、淡朱、石青、灰金为主，减少华艳感但保留身份余韵。背景只保留冷月、远营帐或空寂宫影。唐风工笔设色，国风草图感，降低纹理强度，降低绢布颗粒感，保留线描与设色分层，避免过强肌理，避免厚重材质噪点，非照片级写实，非3D", "negative_prompt": "不要哭花妆，不要夸张悲情表演，不要现代时装，不要塑料皮肤，不要过强颗粒和材质噪点", "generation_mode": "img2img", "reference_images": ["yang_yuhuan_ref_v2_main"], "image_path": "art_assets/characters/yang_yuhuan_ref_v2_fall/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v2_fall/image.webp"}, {"id": "gao_lishi_ref_v2_main", "folder": "art_assets/characters/gao_lishi_ref_v2_main/", "type": "character", "title": "高力士 v2 标准参考", "chapter": null, "characters": ["gao_lishi"], "mood": "谨慎、克制、内廷重臣", "ratio": "4:5", "priority": "highest", "prompt": "高力士，男性宦官，单人标准参考像，半身像。中老年男性内廷重臣，神情谨慎克制，面容消瘦，眼神极稳，嘴角不显喜怒，必须无须、无髭、无胡茬，上唇、下巴、下颌线必须完全光洁，不能有任何一点胡影或短毛。服装按唐代内廷常服、圆领袍方向、收袖拢手、低调权力感处理，主色为深青、黛黑、灰金，不得出现女性发髻或宫女感。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要女性，不要宫女，不要双人图，不要胡须，不要八字胡，不要山羊胡，不要胡茬，不要下巴黑影，不要唇上汗毛。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "img2img", "reference_images": ["gao_lishi_ref"], "image_path": "art_assets/characters/gao_lishi_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/gao_lishi_ref_v2_main/image.webp"}, {"id": "shen_ci_ref_v2_main", "folder": "art_assets/characters/shen_ci_ref_v2_main/", "type": "character", "title": "沈辞 v2 标准参考", "chapter": null, "characters": ["shen_ci"], "mood": "清瘦、沉静、观察者", "ratio": "4:5", "priority": "highest", "prompt": "沈辞，单人标准参考像，半身像。年轻翰林待诏，清瘦文士，眉目清俊，气质沉静，眼神带观察者意味。服装按唐代文臣常服方向处理，主色为月白、浅墨、黛青，文人衣冠明确，可持卷轴或札记，但不得偶像化。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要偶像男主脸，不要太监服，不要帝王冠饰，不要武将披挂。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "img2img", "reference_images": ["shen_ci_ref"], "image_path": "art_assets/characters/shen_ci_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/shen_ci_ref_v2_main/image.webp"}, {"id": "li_longji_ref_v3_formal", "folder": "art_assets/characters/li_longji_ref_v3_formal/", "type": "character", "title": "李隆基 v3 礼服参考", "chapter": null, "characters": ["li_longji"], "mood": "威严、礼制、帝王气", "ratio": "4:5", "priority": "highest", "prompt": "李隆基，唐玄宗中年时期，单人标准参考像，半身像。面容端正威严，长眉，眼神深沉克制，鼻梁挺直，短须整洁，帝王气稳定。服装严格按唐代帝王礼服方向处理，主色为赭金、玄青、绛红、黛墨，冠饰端正，服装层级与大带清晰，礼制感强但不做明清龙袍。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要清宫龙袍，不要满绣五爪龙，不要戏曲皇帝装，不要现代影视皇袍。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/li_longji_ref_v3_formal/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v3_formal/image.webp"}, {"id": "li_longji_ref_v3_casual", "folder": "art_assets/characters/li_longji_ref_v3_casual/", "type": "character", "title": "李隆基 v3 常服参考", "chapter": null, "characters": ["li_longji"], "mood": "沉稳、克制、日常威仪", "ratio": "4:5", "priority": "highest", "prompt": "李隆基，单人标准参考像，半身像。保持与礼服版为同一人物。服装改为唐代帝王常服方向，收敛礼制夸张度，仍保留皇室身份与稳重威仪。主色为赭褐、青黛、绢白，衣领、披覆与冠饰简化，适合宫中日常与私下会面场景。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要平民文士服，不要武将甲胄，不要清代官服。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/li_longji_ref_v3_casual/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v3_casual/image.webp"}, {"id": "li_longji_ref_v3_late", "folder": "art_assets/characters/li_longji_ref_v3_late/", "type": "character", "title": "李隆基 v3 晚年参考", "chapter": "ch21", "characters": ["li_longji"], "mood": "苍凉、疲惫、上皇余威", "ratio": "4:5", "priority": "highest", "prompt": "李隆基晚年上皇版本，保持与 v3 常服参考为同一人物。单人半身像，面容较中年版更消瘦，眼神有倦意与悔意，胡须略苍但仍整洁。服装按晚年上皇与逃亡后收敛阶段处理，主色为赭褐、灰金、黛青、旧绢白，层次简化但身份仍可读，不做破衣难民感。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要夸张皱纹，不要难民破衣，不要现代老人写真感。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "img2img", "reference_images": ["li_longji_ref_v3_casual"], "image_path": "art_assets/characters/li_longji_ref_v3_late/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v3_late/image.webp"}, {"id": "yang_yuhuan_ref_v3_formal", "folder": "art_assets/characters/yang_yuhuan_ref_v3_formal/", "type": "character", "title": "杨玉环 v3 礼服参考", "chapter": null, "characters": ["yang_yuhuan"], "mood": "雍容、礼制、盛宠", "ratio": "4:5", "priority": "highest", "prompt": "杨玉环，单人标准参考像，半身像。端丽雍容，丰润但不夸张，鹅蛋脸，眉眼柔和，神态端庄克制。服装严格按盛唐贵妃礼服方向处理，主色为朱红、绢白、石青、淡金，大袖、高腰裙与披帛结构清晰，发髻高而稳，金钗步摇层次分明。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要清宫旗头，不要现代低胸礼服，不要网红浓妆。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/yang_yuhuan_ref_v3_formal/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v3_formal/image.webp"}, {"id": "yang_yuhuan_ref_v3_casual", "folder": "art_assets/characters/yang_yuhuan_ref_v3_casual/", "type": "character", "title": "杨玉环 v3 常服参考", "chapter": null, "characters": ["yang_yuhuan"], "mood": "温润、端丽、内敛", "ratio": "4:5", "priority": "highest", "prompt": "杨玉环，单人标准参考像，半身像。保持与礼服版为同一人物，神态更温润内敛。服装按宫中常服方向处理，主色为淡朱、石青、绢白、柔金，可用半臂、简化披帛与高腰裙组合，保留贵妃身份但减少礼服堆叠。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要宫女制服化，不要家居睡衣感，不要现代汉元素摄影装。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "text2img", "reference_images": [], "image_path": "art_assets/characters/yang_yuhuan_ref_v3_casual/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v3_casual/image.webp"}, {"id": "yang_yuhuan_ref_v3_fall", "folder": "art_assets/characters/yang_yuhuan_ref_v3_fall/", "type": "character", "title": "杨玉环 v3 落难参考", "chapter": "ch16", "characters": ["yang_yuhuan"], "mood": "哀婉、克制、宿命感", "ratio": "4:5", "priority": "highest", "prompt": "杨玉环落难前后版本，保持与 v3 常服参考为同一人物。单人半身像，神态安静哀婉，目光含忧，发髻略松但体面。服装按失势前夕宫装处理，主色为绢白、淡朱、灰金、黛青，减少华艳感，保留身份余韵与命运压迫感。唐风工笔设色，国风草图感，保留清晰线描与淡层设色，降低纹理强度，降低绢布颗粒感，避免厚重材质噪点，避免过强肌理，强调人物身份、服饰层级、发饰结构与唐代空间氛围，非照片级写实，非3D，非现代影视戏服。", "negative_prompt": "不要哭花妆，不要破布难民感，不要现代时装拍摄感。不要照片写实，不要3D，不要现代影视戏服，不要现代摄影棚布光，不要塑料皮肤，不要网红脸，不要韩式美妆，不要厚重颗粒噪点，不要过强肌理，不要清宫服制，不要明清官帽。", "generation_mode": "img2img", "reference_images": ["yang_yuhuan_ref_v3_casual"], "image_path": "art_assets/characters/yang_yuhuan_ref_v3_fall/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v3_fall/image.webp"}]};

window.__REFERENCE_REGISTRY__ = {"version": "3.0.0", "description": "Character reference registry with legacy, v2, and costume-studied v3 baselines.", "references": {"li_longji_ref": {"asset_id": "char_li_longji_main", "character": "li_longji", "title": "李隆基标准肖像", "image_path": "art_assets/characters/li_longji_portrait/image.webp", "thumb_path": "art_assets/characters/li_longji_portrait/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "yang_yuhuan_ref": {"asset_id": "char_yang_yuhuan_main", "character": "yang_yuhuan", "title": "杨玉环标准肖像", "image_path": "art_assets/characters/yang_yuhuan_portrait/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_portrait/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "gao_lishi_ref": {"asset_id": "char_gao_lishi_main", "character": "gao_lishi", "title": "高力士标准肖像", "image_path": "art_assets/characters/gao_lishi_portrait/image.webp", "thumb_path": "art_assets/characters/gao_lishi_portrait/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "shen_ci_ref": {"asset_id": "char_shen_ci_main", "character": "shen_ci", "title": "沈辞标准肖像", "image_path": "art_assets/characters/shen_ci_portrait/image.webp", "thumb_path": "art_assets/characters/shen_ci_portrait/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "yang_guozhong_ref": {"asset_id": "char_yang_guozhong_main", "character": "yang_guozhong", "title": "杨国忠标准肖像", "image_path": "art_assets/characters/yang_guozhong_portrait/image.webp", "thumb_path": "art_assets/characters/yang_guozhong_portrait/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "an_lushan_ref": {"asset_id": "char_an_lushan_main", "character": "an_lushan", "title": "安禄山标准肖像", "image_path": "art_assets/characters/an_lushan_portrait/image.webp", "thumb_path": "art_assets/characters/an_lushan_portrait/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "li_longji_ref_v2_main": {"asset_id": "li_longji_ref_v2_main", "character": "li_longji", "title": "李隆基 v2 标准参考", "image_path": "art_assets/characters/li_longji_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v2_main/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "li_longji_ref_v2_late": {"asset_id": "li_longji_ref_v2_late", "character": "li_longji", "title": "李隆基 v2 晚年参考", "image_path": "art_assets/characters/li_longji_ref_v2_late/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v2_late/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "yang_yuhuan_ref_v2_main": {"asset_id": "yang_yuhuan_ref_v2_main", "character": "yang_yuhuan", "title": "杨玉环 v2 标准参考", "image_path": "art_assets/characters/yang_yuhuan_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v2_main/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "yang_yuhuan_ref_v2_fall": {"asset_id": "yang_yuhuan_ref_v2_fall", "character": "yang_yuhuan", "title": "杨玉环 v2 落难参考", "image_path": "art_assets/characters/yang_yuhuan_ref_v2_fall/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v2_fall/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "gao_lishi_ref_v2_main": {"asset_id": "gao_lishi_ref_v2_main", "character": "gao_lishi", "title": "高力士 v2 标准参考", "image_path": "art_assets/characters/gao_lishi_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/gao_lishi_ref_v2_main/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "shen_ci_ref_v2_main": {"asset_id": "shen_ci_ref_v2_main", "character": "shen_ci", "title": "沈辞 v2 标准参考", "image_path": "art_assets/characters/shen_ci_ref_v2_main/image.webp", "thumb_path": "art_assets/characters/shen_ci_ref_v2_main/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "li_longji_ref_v3_formal": {"asset_id": "li_longji_ref_v3_formal", "character": "li_longji", "title": "李隆基 v3 礼服参考", "image_path": "art_assets/characters/li_longji_ref_v3_formal/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v3_formal/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "li_longji_ref_v3_casual": {"asset_id": "li_longji_ref_v3_casual", "character": "li_longji", "title": "李隆基 v3 常服参考", "image_path": "art_assets/characters/li_longji_ref_v3_casual/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v3_casual/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "li_longji_ref_v3_late": {"asset_id": "li_longji_ref_v3_late", "character": "li_longji", "title": "李隆基 v3 晚年参考", "image_path": "art_assets/characters/li_longji_ref_v3_late/image.webp", "thumb_path": "art_assets/characters/li_longji_ref_v3_late/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "yang_yuhuan_ref_v3_formal": {"asset_id": "yang_yuhuan_ref_v3_formal", "character": "yang_yuhuan", "title": "杨玉环 v3 礼服参考", "image_path": "art_assets/characters/yang_yuhuan_ref_v3_formal/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v3_formal/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "yang_yuhuan_ref_v3_casual": {"asset_id": "yang_yuhuan_ref_v3_casual", "character": "yang_yuhuan", "title": "杨玉环 v3 常服参考", "image_path": "art_assets/characters/yang_yuhuan_ref_v3_casual/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v3_casual/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}, "yang_yuhuan_ref_v3_fall": {"asset_id": "yang_yuhuan_ref_v3_fall", "character": "yang_yuhuan", "title": "杨玉环 v3 落难参考", "image_path": "art_assets/characters/yang_yuhuan_ref_v3_fall/image.webp", "thumb_path": "art_assets/characters/yang_yuhuan_ref_v3_fall/image.webp", "review_status": "", "approved": false, "usable_for_pipeline": true}}};

window.__COMIC_PANEL_MAP__ = {"version": "2.0.0", "description": "Storyboard mapping for the fullscreen act-based story mode. Unlisted chapters fall back to automatic three-act generation.", "chapters": {"ch1": {"structure": "manual_4", "cover_asset_id": "scene_ch01_huae_first_meeting", "choice_prompt": "这场初见会更像守礼、试探，还是主动靠近？", "acts": [{"id": "ch1-act-1", "title": "花萼楼春灯", "kind": "scene", "asset_id": "scene_ch01_huae_first_meeting", "caption": "春风先到，命运随后而来。", "caption_refs": ["opening"], "dialogue_refs": [], "transition": "drift"}, {"id": "ch1-act-2", "title": "旧日将尽", "kind": "character", "asset_id": "yang_yuhuan_ref_v3_casual", "caption": "她知道，自己再也回不到从前。", "caption_refs": ["narrative[0]", "narrative[1]"], "dialogue_refs": [], "transition": "push"}, {"id": "ch1-act-3", "title": "帝王目光", "kind": "character", "asset_id": "li_longji_ref_v3_casual", "caption": "这一眼像相见，也像册封。", "caption_refs": ["narrative[2]"], "dialogue_refs": ["dialogue[0]", "dialogue[1]"], "transition": "zoom"}, {"id": "ch1-act-4", "title": "命运开端", "kind": "scene", "asset_id": "scene_ch01_huae_first_meeting", "caption": "你将替她决定，这场初见最先向哪边倾斜。", "caption_refs": ["narrative[2]"], "dialogue_refs": ["dialogue[1]"], "transition": "hold"}]}, "ch5": {"structure": "manual_4", "cover_asset_id": "scene_ch05_nichang_dance", "choice_prompt": "这一夜要让繁华更高，还是让它提前留下裂纹？", "acts": [{"id": "ch5-act-1", "title": "新曲初成", "kind": "scene", "asset_id": "scene_ch05_nichang_dance", "caption": "所有人都以为，这只是盛世应有的声色。", "caption_refs": ["opening"], "dialogue_refs": [], "transition": "drift"}, {"id": "ch5-act-2", "title": "霓裳羽衣", "kind": "character", "asset_id": "yang_yuhuan_ref_v3_formal", "caption": "极盛之美，往往先于崩塌一步抵达。", "caption_refs": ["narrative[0]"], "dialogue_refs": [], "transition": "push"}, {"id": "ch5-act-3", "title": "君王沉醉", "kind": "character", "asset_id": "li_longji_ref_v3_formal", "caption": "他在舞乐里看见盛世，也暂时忘记了风暴。", "caption_refs": ["narrative[1]"], "dialogue_refs": ["dialogue[0]"], "transition": "zoom"}, {"id": "ch5-act-4", "title": "繁华之后", "kind": "scene", "asset_id": "scene_ch05_nichang_dance", "caption": "你要让这一夜只停在欢娱里，还是让它先长出预兆？", "caption_refs": ["narrative[1]"], "dialogue_refs": ["dialogue[0]"], "transition": "hold"}]}, "ch16": {"structure": "manual_4", "cover_asset_id": "scene_ch16_mawei_eve", "choice_prompt": "今夜的决定，会决定明日有人活成传说，还是死成史实。", "acts": [{"id": "ch16-act-1", "title": "马嵬前夜", "kind": "scene", "asset_id": "scene_ch16_mawei_eve", "caption": "这一夜越安静，越像风暴落下前的屏息。", "caption_refs": ["opening"], "dialogue_refs": [], "transition": "drift"}, {"id": "ch16-act-2", "title": "玉环知命", "kind": "character", "asset_id": "yang_yuhuan_ref_v3_fall", "caption": "盛装已远，她仍竭力保住最后一点体面。", "caption_refs": ["narrative[0]"], "dialogue_refs": [], "transition": "push"}, {"id": "ch16-act-3", "title": "君王与近臣", "kind": "character", "asset_id": "gao_lishi_ref_v2_main", "caption": "真正的分岔，从来不是刀落下时才开始。", "caption_refs": ["narrative[1]"], "dialogue_refs": ["dialogue[0]"], "transition": "zoom"}, {"id": "ch16-act-4", "title": "夜还未尽", "kind": "scene", "asset_id": "scene_ch16_mawei_eve", "caption": "你在今晚做的选择，会替所有人决定明天的姿势。", "caption_refs": ["narrative[1]"], "dialogue_refs": ["dialogue[0]"], "transition": "hold"}]}, "ch24": {"structure": "manual_4", "cover_asset_id": "scene_ch24_endless_regret", "choice_prompt": "终章不再需要点选，故事会根据此前的积累自行结算。", "acts": [{"id": "ch24-act-1", "title": "长恨之始", "kind": "scene", "asset_id": "scene_ch24_endless_regret", "caption": "到了最后，留下来的已不只是两个人。", "caption_refs": ["opening"], "dialogue_refs": [], "transition": "drift"}, {"id": "ch24-act-2", "title": "帝王回望", "kind": "character", "asset_id": "li_longji_ref_v3_late", "caption": "所谓回望，是把旧梦越看越近，也越看越迟。", "caption_refs": ["narrative[0]"], "dialogue_refs": [], "transition": "push"}, {"id": "ch24-act-3", "title": "故人不在", "kind": "character", "asset_id": "yang_yuhuan_ref_v3_fall", "caption": "她或许不在了，但整部故事都绕着她留下的空缺运行。", "caption_refs": ["narrative[1]"], "dialogue_refs": ["dialogue[0]"], "transition": "zoom"}, {"id": "ch24-act-4", "title": "无尽回声", "kind": "scene", "asset_id": "scene_ch24_endless_regret", "caption": "此恨不止属于李杨，也属于那个被盛世与兵火共同掏空的时代。", "caption_refs": ["ending_all"], "dialogue_refs": ["dialogue[0]"], "transition": "hold"}]}}};

window.__ACT_CHARACTER_MAP__ = {"version": "1.0.0", "generatedAt": "2026-03-11", "chapters": {"ch1": {"acts": [{"chapterId": "ch1", "actId": "ch1-act-1", "actTitle": "花萼楼春灯", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch01_huae_first_meeting", "configuredAssetId": "scene_ch01_huae_first_meeting", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["花萼楼前春风微动，宫灯映水，乐声轻浮于夜色之上。杨玉环第一次真正站在帝王的目光里，知道从此以后，自己不再只是杨家之女。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch1", "actId": "ch1-act-2", "actTitle": "旧日将尽", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch01_huae_first_meeting", "configuredAssetId": "yang_yuhuan_ref_v3_casual", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["她曾有过别的名字，也曾在别的身份里度过一段并不算长的清静时日。", "可一入花萼楼，旧日便像退到身后的轻烟，再也抓不住了。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch1", "actId": "ch1-act-3", "actTitle": "帝王目光", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_casual", "configuredAssetId": "li_longji_ref_v3_casual", "mismatchFromConfigured": false, "assetCharacter": "li_longji", "captionTexts": ["眼前这一场相遇，不只是情事的起点，也是盛世裂缝初开的时刻。"], "dialogueSpeakers": ["李隆基", "旁白"], "sceneOnly": false}, {"chapterId": "ch1", "actId": "ch1-act-4", "actTitle": "命运开端", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch01_huae_first_meeting", "configuredAssetId": "scene_ch01_huae_first_meeting", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["眼前这一场相遇，不只是情事的起点，也是盛世裂缝初开的时刻。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}]}, "ch2": {"acts": [{"chapterId": "ch2", "actId": "ch2-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch02_spring_banquet", "configuredAssetId": "scene_ch02_spring_banquet", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["春夜宴起，水殿灯深，金杯未空，赏赐已重。宫中人都看得分明，这不是寻常一夜。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch2", "actId": "ch2-act-2", "actTitle": "人物幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch02_spring_banquet", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["从这一夜起，偶然的注意变成了公开的恩宠。", "高力士站在灯影之下，安静看着这一切，像是在替宫廷先记下一笔。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch2", "actId": "ch2-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch02_spring_banquet", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["而真正危险的，从来不是被看见，而是被偏爱。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}]}, "ch3": {"acts": [{"chapterId": "ch3", "actId": "ch3-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch03_palace_rumors", "configuredAssetId": "scene_ch03_palace_rumors", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["流言总比春风更早穿过宫墙。还未等她完全适应恩宠，关于她的低语已在各殿之间来回游走。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch3", "actId": "ch3-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch03_palace_rumors", "configuredAssetId": "scene_ch03_palace_rumors", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["一个女子被宠爱，原本只是一桩宫中故事。", "可当她身后站着家族、朝局与众人的猜测时，情意就不再只是情意。"], "dialogueSpeakers": ["宫人"], "sceneOnly": true}, {"chapterId": "ch3", "actId": "ch3-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch03_palace_rumors", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["从这一刻开始，她既是被爱之人，也是被指认之人。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}]}, "ch4": {"acts": [{"chapterId": "ch4", "actId": "ch4-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch04_huaqing_pool_night", "configuredAssetId": "scene_ch04_huaqing_pool_night", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["春寒未尽，池水先暖。骊山月白，灯火沉在水殿深处，像一场只供两人分享的梦。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch4", "actId": "ch4-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_casual", "configuredAssetId": "scene_ch04_huaqing_pool_night", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["华清池把盛唐的美推到了极处，也把危险藏得更深。", "自此以后，天下与一人，越来越难被清楚地区分开来。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch4", "actId": "ch4-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch04_huaqing_pool_night", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["这一夜的每一句话，都可能决定往后许多年的方向。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}]}, "ch5": {"acts": [{"chapterId": "ch5", "actId": "ch5-act-1", "actTitle": "新曲初成", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch05_nichang_dance", "configuredAssetId": "scene_ch05_nichang_dance", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["新曲初成，宫中上下都以为，这是太平年月里最配得上的声音。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch5", "actId": "ch5-act-2", "actTitle": "霓裳羽衣", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch05_nichang_dance", "configuredAssetId": "yang_yuhuan_ref_v3_formal", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["《霓裳羽衣曲》是盛唐华彩的顶峰，也是后半苍凉最锋利的反衬。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch5", "actId": "ch5-act-3", "actTitle": "君王沉醉", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "li_longji_ref_v3_formal", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["越是极美，越经不起后来那一声鼓响。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch5", "actId": "ch5-act-4", "actTitle": "繁华之后", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch05_nichang_dance", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["越是极美，越经不起后来那一声鼓响。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}]}, "ch6": {"acts": [{"chapterId": "ch6", "actId": "ch6-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch06_yang_family_honor", "configuredAssetId": "scene_ch06_yang_family_honor", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["恩宠一旦外溢，最先得到回响的，从来不是诗，而是家族。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch6", "actId": "ch6-act-2", "actTitle": "人物幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch06_yang_family_honor", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["杨家的名字开始在诏令里反复出现。", "一切看起来都顺理成章，可顺理成章的，往往也最容易叫人忘记代价。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch6", "actId": "ch6-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch06_yang_family_honor", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["一切看起来都顺理成章，可顺理成章的，往往也最容易叫人忘记代价。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}]}, "ch7": {"acts": [{"chapterId": "ch7", "actId": "ch7-act-1", "actTitle": "开场幕", "resolvedCharacters": ["an_lushan"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch07_an_lushan_enters_court", "configuredAssetId": "scene_ch07_an_lushan_enters_court", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["边将入朝时总带着边风。安禄山笑得太满，反倒叫人更难看清他的心。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch7", "actId": "ch7-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_casual", "configuredAssetId": "scene_ch07_an_lushan_enters_court", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["所有人都把这次入朝看成宠信与安抚。", "可真正的危险，常常就长在‘安抚’两个字的影子里。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch7", "actId": "ch7-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch07_an_lushan_enters_court", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["可真正的危险，常常就长在‘安抚’两个字的影子里。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}]}, "ch8": {"acts": [{"chapterId": "ch8", "actId": "ch8-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch08_yuyang_wind_rises", "configuredAssetId": "scene_ch08_yuyang_wind_rises", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["宫中仍闻丝竹，边地却已有消息断续传来，像远雷隔水而鸣。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch8", "actId": "ch8-act-2", "actTitle": "人物幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch08_yuyang_wind_rises", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["最可怕的时候，不是风暴真正到来，而是所有人都知道它可能会来，却仍假装无事。", "盛世此刻还在，只是脚下已空。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch8", "actId": "ch8-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch08_yuyang_wind_rises", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["盛世此刻还在，只是脚下已空。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}]}, "ch9": {"acts": [{"chapterId": "ch9", "actId": "ch9-act-1", "actTitle": "开场幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch09_first_frontier_report", "configuredAssetId": "scene_ch09_first_frontier_report", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["急报入宫时，灯火尚明，乐声尚未断。所有人都在等君王先看向哪里。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch9", "actId": "ch9-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch09_first_frontier_report", "configuredAssetId": "scene_ch09_first_frontier_report", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["这一刻决定的不只是政务先后，而是一个帝王究竟还剩下多少帝王的本能。", "先国，或先情，往后都会留下痕。"], "dialogueSpeakers": ["内侍"], "sceneOnly": true}, {"chapterId": "ch9", "actId": "ch9-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch09_first_frontier_report", "configuredAssetId": "scene_ch09_first_frontier_report", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["先国，或先情，往后都会留下痕。"], "dialogueSpeakers": ["内侍"], "sceneOnly": true}]}, "ch10": {"acts": [{"chapterId": "ch10", "actId": "ch10-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch10_changan_night_ban", "configuredAssetId": "scene_ch10_changan_night_ban", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["长安夜市未尽，人心却已先乱。谁都知道，真正要紧的不是城门，而是消息。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch10", "actId": "ch10-act-2", "actTitle": "人物幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch10_changan_night_ban", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["民心从来最先感知王朝失衡。", "这一夜若稳不住，后面的路只会更难走。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch10", "actId": "ch10-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch10_changan_night_ban", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["这一夜若稳不住，后面的路只会更难走。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}]}, "ch11": {"acts": [{"chapterId": "ch11", "actId": "ch11-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch11_music_breaks", "configuredAssetId": "scene_ch11_music_breaks", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["歌声方转到最软的一折，远处却有更硬的声音压了上来。宫中人起初不信，后来才知，那是鼓。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch11", "actId": "ch11-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch11_music_breaks", "configuredAssetId": "scene_ch11_music_breaks", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["“惊破霓裳羽衣曲”不是一句描写，而是一整个时代的骤裂。", "此前所有极尽铺张的华美，都在替这一刻蓄势。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch11", "actId": "ch11-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch11_music_breaks", "configuredAssetId": "scene_ch11_music_breaks", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["此前所有极尽铺张的华美，都在替这一刻蓄势。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}]}, "ch12": {"acts": [{"chapterId": "ch12", "actId": "ch12-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch12_fire_near_palace", "configuredAssetId": "scene_ch12_fire_near_palace", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["兵火已近，宫门不再只是门，而成了最后一道仍需假装完整的边界。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch12", "actId": "ch12-act-2", "actTitle": "人物幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch12_fire_near_palace", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["到了这时，任何一份偏爱都可能被看成偏废。", "护谁、弃谁、先救谁，都将成为历史的证词。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch12", "actId": "ch12-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch12_fire_near_palace", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["护谁、弃谁、先救谁，都将成为历史的证词。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}]}, "ch13": {"acts": [{"chapterId": "ch13", "actId": "ch13-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch13_escape_from_palace", "configuredAssetId": "scene_ch13_escape_from_palace", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["宫门一开，旧日的秩序便再也收不回去。灯火在身后，尘沙在前面。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch13", "actId": "ch13-act-2", "actTitle": "人物幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch13_escape_from_palace", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["这一夜不只是离开长安，更像是离开从前那种可以慢慢犹疑的日子。", "从这里开始，命运会变得越来越短，越来越急。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch13", "actId": "ch13-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch13_escape_from_palace", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["从这里开始，命运会变得越来越短，越来越急。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}]}, "ch14": {"acts": [{"chapterId": "ch14", "actId": "ch14-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch14_xianyang_bridge", "configuredAssetId": "scene_ch14_xianyang_bridge", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["桥上泥泞，桥下水寒，随驾的人第一次真正与战乱撞在一起。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch14", "actId": "ch14-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch14_xianyang_bridge", "configuredAssetId": "scene_ch14_xianyang_bridge", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["从前的骊宫与华清都太远了。", "此刻人人只想知道，谁还肯顾念他们，谁又只顾自己。"], "dialogueSpeakers": ["军士"], "sceneOnly": true}, {"chapterId": "ch14", "actId": "ch14-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch14_xianyang_bridge", "configuredAssetId": "scene_ch14_xianyang_bridge", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["此刻人人只想知道，谁还肯顾念他们，谁又只顾自己。"], "dialogueSpeakers": ["军士"], "sceneOnly": true}]}, "ch15": {"acts": [{"chapterId": "ch15", "actId": "ch15-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch15_army_resentment", "configuredAssetId": "scene_ch15_army_resentment", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["怨声最初只是几句压低的咒骂，后来便开始有了名字，有了方向。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch15", "actId": "ch15-act-2", "actTitle": "人物幕", "resolvedCharacters": ["shen_ci", "yang_yuhuan", "yang_guozhong"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch15_army_resentment", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["当军心找到了怨恨的对象，事情就已经不只是情绪。", "杨国忠的名字走在前面，杨玉环的名字紧跟在后。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch15", "actId": "ch15-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci", "yang_yuhuan", "yang_guozhong"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch15_army_resentment", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["杨国忠的名字走在前面，杨玉环的名字紧跟在后。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}]}, "ch16": {"acts": [{"chapterId": "ch16", "actId": "ch16-act-1", "actTitle": "马嵬前夜", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch16_mawei_eve", "configuredAssetId": "scene_ch16_mawei_eve", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["这一夜看似安静，实则人人都知道，明日必有事起。只是没人知道，先碎的是谁。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch16", "actId": "ch16-act-2", "actTitle": "玉环知命", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch16_mawei_eve", "configuredAssetId": "yang_yuhuan_ref_v3_fall", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["有些结局其实不是在刀落时决定的，而是在刀还未举起时。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch16", "actId": "ch16-act-3", "actTitle": "君王与近臣", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "gao_lishi_ref_v2_main", "mismatchFromConfigured": false, "assetCharacter": "gao_lishi", "captionTexts": ["马嵬前夜，是整部小说真正的分岔口。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch16", "actId": "ch16-act-4", "actTitle": "夜还未尽", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch16_mawei_eve", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["马嵬前夜，是整部小说真正的分岔口。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}]}, "ch17": {"acts": [{"chapterId": "ch17", "actId": "ch17-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch17_mutiny_begins", "configuredAssetId": "scene_ch17_mutiny_begins", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["天还未亮，军中却已先乱。那些压了一路的怨，终于在马嵬坡下找到了出口。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch17", "actId": "ch17-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch17_mutiny_begins", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["军心一旦变了，诏令就不再是诏令。", "到这里，所谓‘君王’二字，第一次显得如此空。"], "dialogueSpeakers": ["军中将领"], "sceneOnly": false}, {"chapterId": "ch17", "actId": "ch17-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch17_mutiny_begins", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["到这里，所谓‘君王’二字，第一次显得如此空。"], "dialogueSpeakers": ["军中将领"], "sceneOnly": false}]}, "ch18": {"acts": [{"chapterId": "ch18", "actId": "ch18-act-1", "actTitle": "开场幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch18_king_silent", "configuredAssetId": "scene_ch18_king_silent", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["众声喧然中，真正最安静的人反而是君王。不是因为镇定，而是因为他终于发现，自己每一句话都会失去一半力量。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch18", "actId": "ch18-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch18_king_silent", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["这是李隆基一生最难说出的决定。", "可越难说，越说明此前已经拖得太久。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch18", "actId": "ch18-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch18_king_silent", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["可越难说，越说明此前已经拖得太久。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}]}, "ch19": {"acts": [{"chapterId": "ch19", "actId": "ch19-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch19_farewell_before_horse", "configuredAssetId": "scene_ch19_farewell_before_horse", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["到这一刻，所有旁人都退远了，像是天地有意，只给他们留下一小段容得下诀别的地方。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch19", "actId": "ch19-act-2", "actTitle": "人物幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_fall", "configuredAssetId": "scene_ch19_farewell_before_horse", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["这一章的重点不再是乱军，而是两人终于不得不正视彼此的代价。", "谁主动，谁沉默，都会改变她最后的形象。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch19", "actId": "ch19-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_fall", "configuredAssetId": "scene_ch19_farewell_before_horse", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["谁主动，谁沉默，都会改变她最后的形象。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}]}, "ch20": {"acts": [{"chapterId": "ch20", "actId": "ch20-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch20_blood_and_dust", "configuredAssetId": "scene_ch20_blood_and_dust", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["风卷尘土，一切都显得不真切。有人死去，有人留下，而真正死掉的，往往不止一个人。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch20", "actId": "ch20-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch20_blood_and_dust", "configuredAssetId": "scene_ch20_blood_and_dust", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["马嵬之后，不论她生她死，这段关系都已无法回到旧样。", "接下来剩下的，只是如何命名这份失去。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch20", "actId": "ch20-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch20_blood_and_dust", "configuredAssetId": "scene_ch20_blood_and_dust", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["接下来剩下的，只是如何命名这份失去。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}]}, "ch21": {"acts": [{"chapterId": "ch21", "actId": "ch21-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch21_shu_memories", "configuredAssetId": "scene_ch21_shu_memories", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["蜀山月冷，宫漏声长，旧梦比故人更早归来。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch21", "actId": "ch21-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch21_shu_memories", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["真正的余生，不是继续活着，而是不断被过去召回。", "李隆基的晚年，从这里开始分成不同的样子。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch21", "actId": "ch21-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch21_shu_memories", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["李隆基的晚年，从这里开始分成不同的样子。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}]}, "ch22": {"acts": [{"chapterId": "ch22", "actId": "ch22-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch22_message_from_fairy_mountain", "configuredAssetId": "scene_ch22_message_from_fairy_mountain", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["有人说海上有仙山，有人说蜀中有道姑，有人说一切都只是上皇自己不肯醒的梦。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch22", "actId": "ch22-act-2", "actTitle": "人物幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch22_message_from_fairy_mountain", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["这一章是全书现实与神话交叠最深的地方。", "她究竟仍在人间，还是只剩一个供追忆的影子，将由你来决定。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch22", "actId": "ch22-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch22_message_from_fairy_mountain", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["她究竟仍在人间，还是只剩一个供追忆的影子，将由你来决定。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}]}, "ch23": {"acts": [{"chapterId": "ch23", "actId": "ch23-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch23_linqiong_taoist", "configuredAssetId": "scene_ch23_linqiong_taoist", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["临邛的夜总比别处更长，像是专门留给那些不肯散去的旧事。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch23", "actId": "ch23-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch23_linqiong_taoist", "configuredAssetId": "scene_ch23_linqiong_taoist", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["这里可以是真有消息，也可以只是人心自己造出的补偿。", "而最后要不要把这一切写成诗，也将决定这部作品最终的气质。"], "dialogueSpeakers": ["道士"], "sceneOnly": true}, {"chapterId": "ch23", "actId": "ch23-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch23_linqiong_taoist", "configuredAssetId": "scene_ch23_linqiong_taoist", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["而最后要不要把这一切写成诗，也将决定这部作品最终的气质。"], "dialogueSpeakers": ["道士"], "sceneOnly": true}]}, "ch24": {"acts": [{"chapterId": "ch24", "actId": "ch24-act-1", "actTitle": "长恨之始", "resolvedCharacters": ["li_longji"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "scene_ch24_endless_regret", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["到了最后，真正留下来的不只是一个女子、一个君王，或一场兵乱，而是一整个时代在盛与衰之间发出的回声。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch24", "actId": "ch24-act-2", "actTitle": "帝王回望", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "li_longji_ref_v3_late", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["这一章不再给玩家具体选项，而是根据此前的变量、标签与分支，输出不同终局。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch24", "actId": "ch24-act-3", "actTitle": "故人不在", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "yang_yuhuan_ref_v3_fall", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["所谓长恨，并不只属于李杨二人。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch24", "actId": "ch24-act-4", "actTitle": "无尽回声", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "scene_ch24_endless_regret", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": [], "dialogueSpeakers": ["旁白"], "sceneOnly": true}]}}, "acts": [{"chapterId": "ch1", "actId": "ch1-act-1", "actTitle": "花萼楼春灯", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch01_huae_first_meeting", "configuredAssetId": "scene_ch01_huae_first_meeting", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["花萼楼前春风微动，宫灯映水，乐声轻浮于夜色之上。杨玉环第一次真正站在帝王的目光里，知道从此以后，自己不再只是杨家之女。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch1", "actId": "ch1-act-2", "actTitle": "旧日将尽", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch01_huae_first_meeting", "configuredAssetId": "yang_yuhuan_ref_v3_casual", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["她曾有过别的名字，也曾在别的身份里度过一段并不算长的清静时日。", "可一入花萼楼，旧日便像退到身后的轻烟，再也抓不住了。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch1", "actId": "ch1-act-3", "actTitle": "帝王目光", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_casual", "configuredAssetId": "li_longji_ref_v3_casual", "mismatchFromConfigured": false, "assetCharacter": "li_longji", "captionTexts": ["眼前这一场相遇，不只是情事的起点，也是盛世裂缝初开的时刻。"], "dialogueSpeakers": ["李隆基", "旁白"], "sceneOnly": false}, {"chapterId": "ch1", "actId": "ch1-act-4", "actTitle": "命运开端", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch01_huae_first_meeting", "configuredAssetId": "scene_ch01_huae_first_meeting", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["眼前这一场相遇，不只是情事的起点，也是盛世裂缝初开的时刻。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch2", "actId": "ch2-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch02_spring_banquet", "configuredAssetId": "scene_ch02_spring_banquet", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["春夜宴起，水殿灯深，金杯未空，赏赐已重。宫中人都看得分明，这不是寻常一夜。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch2", "actId": "ch2-act-2", "actTitle": "人物幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch02_spring_banquet", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["从这一夜起，偶然的注意变成了公开的恩宠。", "高力士站在灯影之下，安静看着这一切，像是在替宫廷先记下一笔。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch2", "actId": "ch2-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch02_spring_banquet", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["而真正危险的，从来不是被看见，而是被偏爱。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch3", "actId": "ch3-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch03_palace_rumors", "configuredAssetId": "scene_ch03_palace_rumors", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["流言总比春风更早穿过宫墙。还未等她完全适应恩宠，关于她的低语已在各殿之间来回游走。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch3", "actId": "ch3-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch03_palace_rumors", "configuredAssetId": "scene_ch03_palace_rumors", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["一个女子被宠爱，原本只是一桩宫中故事。", "可当她身后站着家族、朝局与众人的猜测时，情意就不再只是情意。"], "dialogueSpeakers": ["宫人"], "sceneOnly": true}, {"chapterId": "ch3", "actId": "ch3-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch03_palace_rumors", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["从这一刻开始，她既是被爱之人，也是被指认之人。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch4", "actId": "ch4-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch04_huaqing_pool_night", "configuredAssetId": "scene_ch04_huaqing_pool_night", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["春寒未尽，池水先暖。骊山月白，灯火沉在水殿深处，像一场只供两人分享的梦。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch4", "actId": "ch4-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_casual", "configuredAssetId": "scene_ch04_huaqing_pool_night", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["华清池把盛唐的美推到了极处，也把危险藏得更深。", "自此以后，天下与一人，越来越难被清楚地区分开来。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch4", "actId": "ch4-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch04_huaqing_pool_night", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["这一夜的每一句话，都可能决定往后许多年的方向。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch5", "actId": "ch5-act-1", "actTitle": "新曲初成", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch05_nichang_dance", "configuredAssetId": "scene_ch05_nichang_dance", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["新曲初成，宫中上下都以为，这是太平年月里最配得上的声音。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch5", "actId": "ch5-act-2", "actTitle": "霓裳羽衣", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch05_nichang_dance", "configuredAssetId": "yang_yuhuan_ref_v3_formal", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["《霓裳羽衣曲》是盛唐华彩的顶峰，也是后半苍凉最锋利的反衬。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch5", "actId": "ch5-act-3", "actTitle": "君王沉醉", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "li_longji_ref_v3_formal", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["越是极美，越经不起后来那一声鼓响。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch5", "actId": "ch5-act-4", "actTitle": "繁华之后", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch05_nichang_dance", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["越是极美，越经不起后来那一声鼓响。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch6", "actId": "ch6-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch06_yang_family_honor", "configuredAssetId": "scene_ch06_yang_family_honor", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["恩宠一旦外溢，最先得到回响的，从来不是诗，而是家族。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch6", "actId": "ch6-act-2", "actTitle": "人物幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch06_yang_family_honor", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["杨家的名字开始在诏令里反复出现。", "一切看起来都顺理成章，可顺理成章的，往往也最容易叫人忘记代价。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch6", "actId": "ch6-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch06_yang_family_honor", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["一切看起来都顺理成章，可顺理成章的，往往也最容易叫人忘记代价。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch7", "actId": "ch7-act-1", "actTitle": "开场幕", "resolvedCharacters": ["an_lushan"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch07_an_lushan_enters_court", "configuredAssetId": "scene_ch07_an_lushan_enters_court", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["边将入朝时总带着边风。安禄山笑得太满，反倒叫人更难看清他的心。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch7", "actId": "ch7-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_casual", "configuredAssetId": "scene_ch07_an_lushan_enters_court", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["所有人都把这次入朝看成宠信与安抚。", "可真正的危险，常常就长在‘安抚’两个字的影子里。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch7", "actId": "ch7-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch07_an_lushan_enters_court", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["可真正的危险，常常就长在‘安抚’两个字的影子里。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch8", "actId": "ch8-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch08_yuyang_wind_rises", "configuredAssetId": "scene_ch08_yuyang_wind_rises", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["宫中仍闻丝竹，边地却已有消息断续传来，像远雷隔水而鸣。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch8", "actId": "ch8-act-2", "actTitle": "人物幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch08_yuyang_wind_rises", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["最可怕的时候，不是风暴真正到来，而是所有人都知道它可能会来，却仍假装无事。", "盛世此刻还在，只是脚下已空。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch8", "actId": "ch8-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch08_yuyang_wind_rises", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["盛世此刻还在，只是脚下已空。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch9", "actId": "ch9-act-1", "actTitle": "开场幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch09_first_frontier_report", "configuredAssetId": "scene_ch09_first_frontier_report", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["急报入宫时，灯火尚明，乐声尚未断。所有人都在等君王先看向哪里。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch9", "actId": "ch9-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch09_first_frontier_report", "configuredAssetId": "scene_ch09_first_frontier_report", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["这一刻决定的不只是政务先后，而是一个帝王究竟还剩下多少帝王的本能。", "先国，或先情，往后都会留下痕。"], "dialogueSpeakers": ["内侍"], "sceneOnly": true}, {"chapterId": "ch9", "actId": "ch9-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch09_first_frontier_report", "configuredAssetId": "scene_ch09_first_frontier_report", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["先国，或先情，往后都会留下痕。"], "dialogueSpeakers": ["内侍"], "sceneOnly": true}, {"chapterId": "ch10", "actId": "ch10-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch10_changan_night_ban", "configuredAssetId": "scene_ch10_changan_night_ban", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["长安夜市未尽，人心却已先乱。谁都知道，真正要紧的不是城门，而是消息。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch10", "actId": "ch10-act-2", "actTitle": "人物幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch10_changan_night_ban", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["民心从来最先感知王朝失衡。", "这一夜若稳不住，后面的路只会更难走。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch10", "actId": "ch10-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch10_changan_night_ban", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["这一夜若稳不住，后面的路只会更难走。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch11", "actId": "ch11-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch11_music_breaks", "configuredAssetId": "scene_ch11_music_breaks", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["歌声方转到最软的一折，远处却有更硬的声音压了上来。宫中人起初不信，后来才知，那是鼓。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch11", "actId": "ch11-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch11_music_breaks", "configuredAssetId": "scene_ch11_music_breaks", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["“惊破霓裳羽衣曲”不是一句描写，而是一整个时代的骤裂。", "此前所有极尽铺张的华美，都在替这一刻蓄势。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch11", "actId": "ch11-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch11_music_breaks", "configuredAssetId": "scene_ch11_music_breaks", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["此前所有极尽铺张的华美，都在替这一刻蓄势。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch12", "actId": "ch12-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch12_fire_near_palace", "configuredAssetId": "scene_ch12_fire_near_palace", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["兵火已近，宫门不再只是门，而成了最后一道仍需假装完整的边界。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch12", "actId": "ch12-act-2", "actTitle": "人物幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch12_fire_near_palace", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["到了这时，任何一份偏爱都可能被看成偏废。", "护谁、弃谁、先救谁，都将成为历史的证词。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch12", "actId": "ch12-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch12_fire_near_palace", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["护谁、弃谁、先救谁，都将成为历史的证词。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch13", "actId": "ch13-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch13_escape_from_palace", "configuredAssetId": "scene_ch13_escape_from_palace", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["宫门一开，旧日的秩序便再也收不回去。灯火在身后，尘沙在前面。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch13", "actId": "ch13-act-2", "actTitle": "人物幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch13_escape_from_palace", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["这一夜不只是离开长安，更像是离开从前那种可以慢慢犹疑的日子。", "从这里开始，命运会变得越来越短，越来越急。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch13", "actId": "ch13-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_casual", "configuredAssetId": "scene_ch13_escape_from_palace", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["从这里开始，命运会变得越来越短，越来越急。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch14", "actId": "ch14-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch14_xianyang_bridge", "configuredAssetId": "scene_ch14_xianyang_bridge", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["桥上泥泞，桥下水寒，随驾的人第一次真正与战乱撞在一起。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch14", "actId": "ch14-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch14_xianyang_bridge", "configuredAssetId": "scene_ch14_xianyang_bridge", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["从前的骊宫与华清都太远了。", "此刻人人只想知道，谁还肯顾念他们，谁又只顾自己。"], "dialogueSpeakers": ["军士"], "sceneOnly": true}, {"chapterId": "ch14", "actId": "ch14-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch14_xianyang_bridge", "configuredAssetId": "scene_ch14_xianyang_bridge", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["此刻人人只想知道，谁还肯顾念他们，谁又只顾自己。"], "dialogueSpeakers": ["军士"], "sceneOnly": true}, {"chapterId": "ch15", "actId": "ch15-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch15_army_resentment", "configuredAssetId": "scene_ch15_army_resentment", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["怨声最初只是几句压低的咒骂，后来便开始有了名字，有了方向。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch15", "actId": "ch15-act-2", "actTitle": "人物幕", "resolvedCharacters": ["shen_ci", "yang_yuhuan", "yang_guozhong"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch15_army_resentment", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["当军心找到了怨恨的对象，事情就已经不只是情绪。", "杨国忠的名字走在前面，杨玉环的名字紧跟在后。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch15", "actId": "ch15-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci", "yang_yuhuan", "yang_guozhong"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch15_army_resentment", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["杨国忠的名字走在前面，杨玉环的名字紧跟在后。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch16", "actId": "ch16-act-1", "actTitle": "马嵬前夜", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch16_mawei_eve", "configuredAssetId": "scene_ch16_mawei_eve", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["这一夜看似安静，实则人人都知道，明日必有事起。只是没人知道，先碎的是谁。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch16", "actId": "ch16-act-2", "actTitle": "玉环知命", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch16_mawei_eve", "configuredAssetId": "yang_yuhuan_ref_v3_fall", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["有些结局其实不是在刀落时决定的，而是在刀还未举起时。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch16", "actId": "ch16-act-3", "actTitle": "君王与近臣", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "gao_lishi_ref_v2_main", "mismatchFromConfigured": false, "assetCharacter": "gao_lishi", "captionTexts": ["马嵬前夜，是整部小说真正的分岔口。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch16", "actId": "ch16-act-4", "actTitle": "夜还未尽", "resolvedCharacters": ["gao_lishi"], "primaryCharacter": "gao_lishi", "expectedAssetType": "character", "expectedAssetId": "gao_lishi_ref_v2_main", "configuredAssetId": "scene_ch16_mawei_eve", "mismatchFromConfigured": true, "assetCharacter": "gao_lishi", "captionTexts": ["马嵬前夜，是整部小说真正的分岔口。"], "dialogueSpeakers": ["高力士"], "sceneOnly": false}, {"chapterId": "ch17", "actId": "ch17-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch17_mutiny_begins", "configuredAssetId": "scene_ch17_mutiny_begins", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["天还未亮，军中却已先乱。那些压了一路的怨，终于在马嵬坡下找到了出口。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch17", "actId": "ch17-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch17_mutiny_begins", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["军心一旦变了，诏令就不再是诏令。", "到这里，所谓‘君王’二字，第一次显得如此空。"], "dialogueSpeakers": ["军中将领"], "sceneOnly": false}, {"chapterId": "ch17", "actId": "ch17-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch17_mutiny_begins", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["到这里，所谓‘君王’二字，第一次显得如此空。"], "dialogueSpeakers": ["军中将领"], "sceneOnly": false}, {"chapterId": "ch18", "actId": "ch18-act-1", "actTitle": "开场幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch18_king_silent", "configuredAssetId": "scene_ch18_king_silent", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["众声喧然中，真正最安静的人反而是君王。不是因为镇定，而是因为他终于发现，自己每一句话都会失去一半力量。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch18", "actId": "ch18-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch18_king_silent", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["这是李隆基一生最难说出的决定。", "可越难说，越说明此前已经拖得太久。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch18", "actId": "ch18-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch18_king_silent", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["可越难说，越说明此前已经拖得太久。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch19", "actId": "ch19-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch19_farewell_before_horse", "configuredAssetId": "scene_ch19_farewell_before_horse", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["到这一刻，所有旁人都退远了，像是天地有意，只给他们留下一小段容得下诀别的地方。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch19", "actId": "ch19-act-2", "actTitle": "人物幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_fall", "configuredAssetId": "scene_ch19_farewell_before_horse", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["这一章的重点不再是乱军，而是两人终于不得不正视彼此的代价。", "谁主动，谁沉默，都会改变她最后的形象。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch19", "actId": "ch19-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["yang_yuhuan"], "primaryCharacter": "yang_yuhuan", "expectedAssetType": "character", "expectedAssetId": "yang_yuhuan_ref_v3_fall", "configuredAssetId": "scene_ch19_farewell_before_horse", "mismatchFromConfigured": true, "assetCharacter": "yang_yuhuan", "captionTexts": ["谁主动，谁沉默，都会改变她最后的形象。"], "dialogueSpeakers": ["杨玉环"], "sceneOnly": false}, {"chapterId": "ch20", "actId": "ch20-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch20_blood_and_dust", "configuredAssetId": "scene_ch20_blood_and_dust", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["风卷尘土，一切都显得不真切。有人死去，有人留下，而真正死掉的，往往不止一个人。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch20", "actId": "ch20-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch20_blood_and_dust", "configuredAssetId": "scene_ch20_blood_and_dust", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["马嵬之后，不论她生她死，这段关系都已无法回到旧样。", "接下来剩下的，只是如何命名这份失去。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch20", "actId": "ch20-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch20_blood_and_dust", "configuredAssetId": "scene_ch20_blood_and_dust", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["接下来剩下的，只是如何命名这份失去。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch21", "actId": "ch21-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch21_shu_memories", "configuredAssetId": "scene_ch21_shu_memories", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["蜀山月冷，宫漏声长，旧梦比故人更早归来。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch21", "actId": "ch21-act-2", "actTitle": "人物幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch21_shu_memories", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["真正的余生，不是继续活着，而是不断被过去召回。", "李隆基的晚年，从这里开始分成不同的样子。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch21", "actId": "ch21-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["li_longji"], "primaryCharacter": "li_longji", "expectedAssetType": "character", "expectedAssetId": "li_longji_ref_v3_late", "configuredAssetId": "scene_ch21_shu_memories", "mismatchFromConfigured": true, "assetCharacter": "li_longji", "captionTexts": ["李隆基的晚年，从这里开始分成不同的样子。"], "dialogueSpeakers": ["李隆基"], "sceneOnly": false}, {"chapterId": "ch22", "actId": "ch22-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch22_message_from_fairy_mountain", "configuredAssetId": "scene_ch22_message_from_fairy_mountain", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["有人说海上有仙山，有人说蜀中有道姑，有人说一切都只是上皇自己不肯醒的梦。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch22", "actId": "ch22-act-2", "actTitle": "人物幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch22_message_from_fairy_mountain", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["这一章是全书现实与神话交叠最深的地方。", "她究竟仍在人间，还是只剩一个供追忆的影子，将由你来决定。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch22", "actId": "ch22-act-3", "actTitle": "抉择幕", "resolvedCharacters": ["shen_ci"], "primaryCharacter": "shen_ci", "expectedAssetType": "character", "expectedAssetId": "shen_ci_ref_v2_main", "configuredAssetId": "scene_ch22_message_from_fairy_mountain", "mismatchFromConfigured": true, "assetCharacter": "shen_ci", "captionTexts": ["她究竟仍在人间，还是只剩一个供追忆的影子，将由你来决定。"], "dialogueSpeakers": ["沈辞"], "sceneOnly": false}, {"chapterId": "ch23", "actId": "ch23-act-1", "actTitle": "开场幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch23_linqiong_taoist", "configuredAssetId": "scene_ch23_linqiong_taoist", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["临邛的夜总比别处更长，像是专门留给那些不肯散去的旧事。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch23", "actId": "ch23-act-2", "actTitle": "人物幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch23_linqiong_taoist", "configuredAssetId": "scene_ch23_linqiong_taoist", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["这里可以是真有消息，也可以只是人心自己造出的补偿。", "而最后要不要把这一切写成诗，也将决定这部作品最终的气质。"], "dialogueSpeakers": ["道士"], "sceneOnly": true}, {"chapterId": "ch23", "actId": "ch23-act-3", "actTitle": "抉择幕", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch23_linqiong_taoist", "configuredAssetId": "scene_ch23_linqiong_taoist", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["而最后要不要把这一切写成诗，也将决定这部作品最终的气质。"], "dialogueSpeakers": ["道士"], "sceneOnly": true}, {"chapterId": "ch24", "actId": "ch24-act-1", "actTitle": "长恨之始", "resolvedCharacters": ["li_longji"], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "scene_ch24_endless_regret", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": ["到了最后，真正留下来的不只是一个女子、一个君王，或一场兵乱，而是一整个时代在盛与衰之间发出的回声。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch24", "actId": "ch24-act-2", "actTitle": "帝王回望", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "li_longji_ref_v3_late", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["这一章不再给玩家具体选项，而是根据此前的变量、标签与分支，输出不同终局。"], "dialogueSpeakers": [], "sceneOnly": true}, {"chapterId": "ch24", "actId": "ch24-act-3", "actTitle": "故人不在", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "yang_yuhuan_ref_v3_fall", "mismatchFromConfigured": true, "assetCharacter": "", "captionTexts": ["所谓长恨，并不只属于李杨二人。"], "dialogueSpeakers": ["旁白"], "sceneOnly": true}, {"chapterId": "ch24", "actId": "ch24-act-4", "actTitle": "无尽回声", "resolvedCharacters": [], "primaryCharacter": "", "expectedAssetType": "scene", "expectedAssetId": "scene_ch24_endless_regret", "configuredAssetId": "scene_ch24_endless_regret", "mismatchFromConfigured": false, "assetCharacter": "", "captionTexts": [], "dialogueSpeakers": ["旁白"], "sceneOnly": true}]};

window.__VOICE_MANIFEST__ = {"version": "1.1.0", "generatedAt": "2026-03-11", "profiles": {"narrator": {"speaker": "旁白", "speakerType": "narrator", "presentationMode": "voice_only", "stylePrompt": "克制、诗性、平稳，不做夸张演绎", "volume": 0.98, "doubaoVoiceType": "zh_female_gaolengyujie_moon_bigtts"}, "yang_yuhuan": {"speaker": "杨玉环", "speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "年轻女性，柔而稳，不做甜腻少女感", "volume": 1.0, "doubaoVoiceType": "zh_female_tianmeixiaoyuan_moon_bigtts"}, "li_longji": {"speaker": "李隆基", "speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "成熟男性，威仪中带疲惫感", "volume": 1.0, "doubaoVoiceType": "zh_male_aojiaobazong_moon_bigtts"}, "gao_lishi": {"speaker": "高力士", "speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "年长男性，稳、低、收，略带劝诫感", "volume": 1.0, "doubaoVoiceType": "zh_male_wennuanahu_moon_bigtts"}, "shen_ci": {"speaker": "沈辞", "speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "青年文臣，清朗、理性", "volume": 1.0, "doubaoVoiceType": "zh_male_shaonianzixin_moon_bigtts"}, "court_lady": {"speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "年轻宫人，语气谨慎", "volume": 0.96, "doubaoVoiceType": "zh_female_shuangkuaisisi_moon_bigtts"}, "attendant": {"speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "内侍语气收束，谨慎恭敬", "volume": 0.96, "doubaoVoiceType": "zh_male_yangguangqingnian_moon_bigtts"}, "soldier": {"speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "军士粗粝直接", "volume": 1.0, "doubaoVoiceType": "zh_male_jingqiangkanye_moon_bigtts"}, "general": {"speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "将领干脆压迫，短句清晰", "volume": 1.0, "doubaoVoiceType": "BV002_streaming"}, "taoist": {"speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "道士空灵但不缥缈", "volume": 0.96, "doubaoVoiceType": "BV701_streaming"}, "fallback": {"speakerType": "character", "presentationMode": "subtitle", "stylePrompt": "中文叙事清晰自然", "volume": 1.0, "doubaoVoiceType": "zh_female_gaolengyujie_moon_bigtts"}}, "entries": [{"line_id": "ch1__scene__default__opening", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "花萼楼前春风微动，宫灯映水，乐声轻浮于夜色之上。杨玉环第一次真正站在帝王的目光里，知道从此以后，自己不再只是杨家之女。", "text": "花萼楼前春风微动，宫灯映水，乐声轻浮于夜色之上。杨玉环第一次真正站在帝王的目光里，知道从此以后，自己不再只是杨家之女。", "audioSrc": "assets/voice/ch1/ch1__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch1__narrative__0", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "她曾有过别的名字，也曾在别的身份里度过一段并不算长的清静时日。", "text": "她曾有过别的名字，也曾在别的身份里度过一段并不算长的清静时日。", "audioSrc": "assets/voice/ch1/ch1__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch1__narrative__1", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "可一入花萼楼，旧日便像退到身后的轻烟，再也抓不住了。", "text": "可一入花萼楼，旧日便像退到身后的轻烟，再也抓不住了。", "audioSrc": "assets/voice/ch1/ch1__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch1__narrative__2", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "眼前这一场相遇，不只是情事的起点，也是盛世裂缝初开的时刻。", "text": "眼前这一场相遇，不只是情事的起点，也是盛世裂缝初开的时刻。", "audioSrc": "assets/voice/ch1/ch1__narrative__2.ogg", "hasAudio": true}, {"line_id": "ch1__dialogue__0", "chapterId": "ch1", "endingId": "", "speaker": "李隆基", "speakerType": "character", "voiceProfile": "li_longji", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "抬起头来，让朕看看。", "text": "抬起头来，让朕看看。", "audioSrc": "assets/voice/ch1/ch1__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch1__dialogue__1", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "dialogue", "presentationMode": "voice_only", "subtitleText": "那句话不重，却像把她整个人推向了命运中央。", "text": "那句话不重，却像把她整个人推向了命运中央。", "audioSrc": "assets/voice/ch1/ch1__dialogue__1.ogg", "hasAudio": true}, {"line_id": "ch1__choice__ch1_a__narrative", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "帝王记住了她的稳，不是因为她不够耀眼，而是因为她将耀眼藏了起来。", "text": "帝王记住了她的稳，不是因为她不够耀眼，而是因为她将耀眼藏了起来。", "audioSrc": "assets/voice/ch1/ch1__choice__ch1_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch1__choice__ch1_b__narrative", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一步让她更快被看见，也更快被议论。", "text": "这一步让她更快被看见，也更快被议论。", "audioSrc": "assets/voice/ch1/ch1__choice__ch1_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch1__choice__ch1_c__narrative", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "李隆基看她的眼神因此多了一层不同：不只像看美人，更像看一个能听懂他的人。", "text": "李隆基看她的眼神因此多了一层不同：不只像看美人，更像看一个能听懂他的人。", "audioSrc": "assets/voice/ch1/ch1__choice__ch1_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch1__choice__ch1_d__narrative", "chapterId": "ch1", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "疏离没有让帝王退开，反而让这场相遇更难结束。", "text": "疏离没有让帝王退开，反而让这场相遇更难结束。", "audioSrc": "assets/voice/ch1/ch1__choice__ch1_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch2__scene__default__opening", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "春夜宴起，水殿灯深，金杯未空，赏赐已重。宫中人都看得分明，这不是寻常一夜。", "text": "春夜宴起，水殿灯深，金杯未空，赏赐已重。宫中人都看得分明，这不是寻常一夜。", "audioSrc": "assets/voice/ch2/ch2__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch2__scene__shouli__opening", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "她行礼极稳，连受宠都像带着几分疏淡，反倒叫人更难移目。", "text": "她行礼极稳，连受宠都像带着几分疏淡，反倒叫人更难移目。", "audioSrc": "assets/voice/ch2/ch2__scene__shouli__opening.ogg", "hasAudio": true}, {"line_id": "ch2__scene__zhiyin__opening", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "这一夜的热闹之外，真正被记住的，是她与帝王之间几句只需半句便能接上的话。", "text": "这一夜的热闹之外，真正被记住的，是她与帝王之间几句只需半句便能接上的话。", "audioSrc": "assets/voice/ch2/ch2__scene__zhiyin__opening.ogg", "hasAudio": true}, {"line_id": "ch2__narrative__0", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "从这一夜起，偶然的注意变成了公开的恩宠。", "text": "从这一夜起，偶然的注意变成了公开的恩宠。", "audioSrc": "assets/voice/ch2/ch2__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch2__narrative__1", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "高力士站在灯影之下，安静看着这一切，像是在替宫廷先记下一笔。", "text": "高力士站在灯影之下，安静看着这一切，像是在替宫廷先记下一笔。", "audioSrc": "assets/voice/ch2/ch2__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch2__narrative__2", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "而真正危险的，从来不是被看见，而是被偏爱。", "text": "而真正危险的，从来不是被看见，而是被偏爱。", "audioSrc": "assets/voice/ch2/ch2__narrative__2.ogg", "hasAudio": true}, {"line_id": "ch2__dialogue__0", "chapterId": "ch2", "endingId": "", "speaker": "高力士", "speakerType": "character", "voiceProfile": "gao_lishi", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "娘子今日受恩，往后每一步都要更慎。", "text": "娘子今日受恩，往后每一步都要更慎。", "audioSrc": "assets/voice/ch2/ch2__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch2__dialogue__1", "chapterId": "ch2", "endingId": "", "speaker": "杨玉环", "speakerType": "character", "voiceProfile": "yang_yuhuan", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "公公是在提醒我，还是替我担忧？", "text": "公公是在提醒我，还是替我担忧？", "audioSrc": "assets/voice/ch2/ch2__dialogue__1.ogg", "hasAudio": true}, {"line_id": "ch2__choice__ch2_a__narrative", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "越是坦然受宠，越会让整个宫廷更早看见这段关系的失衡。", "text": "越是坦然受宠，越会让整个宫廷更早看见这段关系的失衡。", "audioSrc": "assets/voice/ch2/ch2__choice__ch2_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch2__choice__ch2_b__narrative", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "高力士因此对她多了一点好感：她并不只是会受宠的女子。", "text": "高力士因此对她多了一点好感：她并不只是会受宠的女子。", "audioSrc": "assets/voice/ch2/ch2__choice__ch2_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch2__choice__ch2_c__narrative", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一步很险，却也让她第一次显出与众不同的清醒。", "text": "这一步很险，却也让她第一次显出与众不同的清醒。", "audioSrc": "assets/voice/ch2/ch2__choice__ch2_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch2__choice__ch2_d__narrative", "chapterId": "ch2", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "在真正的风暴到来前，这样的温度未必无用。", "text": "在真正的风暴到来前，这样的温度未必无用。", "audioSrc": "assets/voice/ch2/ch2__choice__ch2_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch3__scene__default__opening", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "流言总比春风更早穿过宫墙。还未等她完全适应恩宠，关于她的低语已在各殿之间来回游走。", "text": "流言总比春风更早穿过宫墙。还未等她完全适应恩宠，关于她的低语已在各殿之间来回游走。", "audioSrc": "assets/voice/ch3/ch3__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch3__narrative__0", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "一个女子被宠爱，原本只是一桩宫中故事。", "text": "一个女子被宠爱，原本只是一桩宫中故事。", "audioSrc": "assets/voice/ch3/ch3__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch3__narrative__1", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "可当她身后站着家族、朝局与众人的猜测时，情意就不再只是情意。", "text": "可当她身后站着家族、朝局与众人的猜测时，情意就不再只是情意。", "audioSrc": "assets/voice/ch3/ch3__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch3__narrative__2", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "从这一刻开始，她既是被爱之人，也是被指认之人。", "text": "从这一刻开始，她既是被爱之人，也是被指认之人。", "audioSrc": "assets/voice/ch3/ch3__narrative__2.ogg", "hasAudio": true}, {"line_id": "ch3__dialogue__0", "chapterId": "ch3", "endingId": "", "speaker": "宫人", "speakerType": "character", "voiceProfile": "court_lady", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "如今谁不说，花萼楼那一眼，已经改了宫里的风向。", "text": "如今谁不说，花萼楼那一眼，已经改了宫里的风向。", "audioSrc": "assets/voice/ch3/ch3__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch3__dialogue__1", "chapterId": "ch3", "endingId": "", "speaker": "杨玉环", "speakerType": "character", "voiceProfile": "yang_yuhuan", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "风向若真会改，怕就不只是宫里的事了。", "text": "风向若真会改，怕就不只是宫里的事了。", "audioSrc": "assets/voice/ch3/ch3__dialogue__1.ogg", "hasAudio": true}, {"line_id": "ch3__choice__ch3_a__narrative", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "沉默让她显得更稳，却也让许多人以为她只会承受。", "text": "沉默让她显得更稳，却也让许多人以为她只会承受。", "audioSrc": "assets/voice/ch3/ch3__choice__ch3_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch3__choice__ch3_b__narrative", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "流言因此低了一阵，却也让她与高力士之间多了一层默契。", "text": "流言因此低了一阵，却也让她与高力士之间多了一层默契。", "audioSrc": "assets/voice/ch3/ch3__choice__ch3_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch3__choice__ch3_c__narrative", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让她更安全，也会让所有人更快把她视为风暴中心。", "text": "这会让她更安全，也会让所有人更快把她视为风暴中心。", "audioSrc": "assets/voice/ch3/ch3__choice__ch3_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch3__choice__ch3_d__narrative", "chapterId": "ch3", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这条线是否来得及守住，还要看往后更多选择。", "text": "这条线是否来得及守住，还要看往后更多选择。", "audioSrc": "assets/voice/ch3/ch3__choice__ch3_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch4__scene__default__opening", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "春寒未尽，池水先暖。骊山月白，灯火沉在水殿深处，像一场只供两人分享的梦。", "text": "春寒未尽，池水先暖。骊山月白，灯火沉在水殿深处，像一场只供两人分享的梦。", "audioSrc": "assets/voice/ch4/ch4__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch4__narrative__0", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "华清池把盛唐的美推到了极处，也把危险藏得更深。", "text": "华清池把盛唐的美推到了极处，也把危险藏得更深。", "audioSrc": "assets/voice/ch4/ch4__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch4__narrative__1", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "自此以后，天下与一人，越来越难被清楚地区分开来。", "text": "自此以后，天下与一人，越来越难被清楚地区分开来。", "audioSrc": "assets/voice/ch4/ch4__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch4__narrative__2", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这一夜的每一句话，都可能决定往后许多年的方向。", "text": "这一夜的每一句话，都可能决定往后许多年的方向。", "audioSrc": "assets/voice/ch4/ch4__narrative__2.ogg", "hasAudio": true}, {"line_id": "ch4__dialogue__0", "chapterId": "ch4", "endingId": "", "speaker": "李隆基", "speakerType": "character", "voiceProfile": "li_longji", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "今夜不必说别的。", "text": "今夜不必说别的。", "audioSrc": "assets/voice/ch4/ch4__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch4__dialogue__1", "chapterId": "ch4", "endingId": "", "speaker": "杨玉环", "speakerType": "character", "voiceProfile": "yang_yuhuan", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "可有些话，越迟说，越像来不及。", "text": "可有些话，越迟说，越像来不及。", "audioSrc": "assets/voice/ch4/ch4__dialogue__1.ogg", "hasAudio": true}, {"line_id": "ch4__choice__ch4_a__narrative", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "梦越完整，醒来的时候往往越冷。", "text": "梦越完整，醒来的时候往往越冷。", "audioSrc": "assets/voice/ch4/ch4__choice__ch4_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch4__choice__ch4_b__narrative", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让她显得更清醒，也会让这份情意多出一道隐痛。", "text": "这会让她显得更清醒，也会让这份情意多出一道隐痛。", "audioSrc": "assets/voice/ch4/ch4__choice__ch4_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch4__choice__ch4_c__narrative", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "柔情未必不能劝君，只是这样的劝，更像一场试探。", "text": "柔情未必不能劝君，只是这样的劝，更像一场试探。", "audioSrc": "assets/voice/ch4/ch4__choice__ch4_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch4__choice__ch4_d__narrative", "chapterId": "ch4", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一夜因此更美，也更危险。", "text": "这一夜因此更美，也更危险。", "audioSrc": "assets/voice/ch4/ch4__choice__ch4_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch5__scene__default__opening", "chapterId": "ch5", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "新曲初成，宫中上下都以为，这是太平年月里最配得上的声音。", "text": "新曲初成，宫中上下都以为，这是太平年月里最配得上的声音。", "audioSrc": "assets/voice/ch5/ch5__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch5__narrative__0", "chapterId": "ch5", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "《霓裳羽衣曲》是盛唐华彩的顶峰，也是后半苍凉最锋利的反衬。", "text": "《霓裳羽衣曲》是盛唐华彩的顶峰，也是后半苍凉最锋利的反衬。", "audioSrc": "assets/voice/ch5/ch5__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch5__narrative__1", "chapterId": "ch5", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "越是极美，越经不起后来那一声鼓响。", "text": "越是极美，越经不起后来那一声鼓响。", "audioSrc": "assets/voice/ch5/ch5__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch5__dialogue__0", "chapterId": "ch5", "endingId": "", "speaker": "沈辞", "speakerType": "character", "voiceProfile": "shen_ci", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "臣愿记下此夜，只怕来日再无人肯信，盛世也曾这样亮过。", "text": "臣愿记下此夜，只怕来日再无人肯信，盛世也曾这样亮过。", "audioSrc": "assets/voice/ch5/ch5__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch5__choice__ch5_a__narrative", "chapterId": "ch5", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是越高，坠下来时越显得冷。", "text": "只是越高，坠下来时越显得冷。", "audioSrc": "assets/voice/ch5/ch5__choice__ch5_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch5__choice__ch5_b__narrative", "chapterId": "ch5", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "在人人看不见节制价值的时候，这样的收束反而最难得。", "text": "在人人看不见节制价值的时候，这样的收束反而最难得。", "audioSrc": "assets/voice/ch5/ch5__choice__ch5_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch5__choice__ch5_c__narrative", "chapterId": "ch5", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "并非所有人都听懂，但有的人从此不会再彻底装聋。", "text": "并非所有人都听懂，但有的人从此不会再彻底装聋。", "audioSrc": "assets/voice/ch5/ch5__choice__ch5_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch5__choice__ch5_d__narrative", "chapterId": "ch5", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "有些事一旦被写下，就不再只是享乐，而会成为证词。", "text": "有些事一旦被写下，就不再只是享乐，而会成为证词。", "audioSrc": "assets/voice/ch5/ch5__choice__ch5_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch6__scene__default__opening", "chapterId": "ch6", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "恩宠一旦外溢，最先得到回响的，从来不是诗，而是家族。", "text": "恩宠一旦外溢，最先得到回响的，从来不是诗，而是家族。", "audioSrc": "assets/voice/ch6/ch6__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch6__narrative__0", "chapterId": "ch6", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "杨家的名字开始在诏令里反复出现。", "text": "杨家的名字开始在诏令里反复出现。", "audioSrc": "assets/voice/ch6/ch6__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch6__narrative__1", "chapterId": "ch6", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "一切看起来都顺理成章，可顺理成章的，往往也最容易叫人忘记代价。", "text": "一切看起来都顺理成章，可顺理成章的，往往也最容易叫人忘记代价。", "audioSrc": "assets/voice/ch6/ch6__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch6__dialogue__0", "chapterId": "ch6", "endingId": "", "speaker": "高力士", "speakerType": "character", "voiceProfile": "gao_lishi", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "宠归宠，若牵动一家门楣，事就不再小了。", "text": "宠归宠，若牵动一家门楣，事就不再小了。", "audioSrc": "assets/voice/ch6/ch6__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch6__choice__ch6_a__narrative", "chapterId": "ch6", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一时的稳妥，往后会变成许多人嘴里的‘祸源’。", "text": "这一时的稳妥，往后会变成许多人嘴里的‘祸源’。", "audioSrc": "assets/voice/ch6/ch6__choice__ch6_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch6__choice__ch6_b__narrative", "chapterId": "ch6", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让她失去一些家族依靠，却为未来留下一丝转圜。", "text": "这会让她失去一些家族依靠，却为未来留下一丝转圜。", "audioSrc": "assets/voice/ch6/ch6__choice__ch6_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch6__choice__ch6_c__narrative", "chapterId": "ch6", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这种折中最像人情，也最容易在后面变得模糊。", "text": "这种折中最像人情，也最容易在后面变得模糊。", "audioSrc": "assets/voice/ch6/ch6__choice__ch6_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch6__choice__ch6_d__narrative", "chapterId": "ch6", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是表面的退，未必真能止住后面的推波助澜。", "text": "只是表面的退，未必真能止住后面的推波助澜。", "audioSrc": "assets/voice/ch6/ch6__choice__ch6_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch7__scene__default__opening", "chapterId": "ch7", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "边将入朝时总带着边风。安禄山笑得太满，反倒叫人更难看清他的心。", "text": "边将入朝时总带着边风。安禄山笑得太满，反倒叫人更难看清他的心。", "audioSrc": "assets/voice/ch7/ch7__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch7__narrative__0", "chapterId": "ch7", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "所有人都把这次入朝看成宠信与安抚。", "text": "所有人都把这次入朝看成宠信与安抚。", "audioSrc": "assets/voice/ch7/ch7__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch7__narrative__1", "chapterId": "ch7", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "可真正的危险，常常就长在‘安抚’两个字的影子里。", "text": "可真正的危险，常常就长在‘安抚’两个字的影子里。", "audioSrc": "assets/voice/ch7/ch7__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch7__dialogue__0", "chapterId": "ch7", "endingId": "", "speaker": "李隆基", "speakerType": "character", "voiceProfile": "li_longji", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "边将若肯入京，便是忠心。", "text": "边将若肯入京，便是忠心。", "audioSrc": "assets/voice/ch7/ch7__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch7__dialogue__1", "chapterId": "ch7", "endingId": "", "speaker": "沈辞", "speakerType": "character", "voiceProfile": "shen_ci", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "忠心若需这样反复证明，怕就已经不稳了。", "text": "忠心若需这样反复证明，怕就已经不稳了。", "audioSrc": "assets/voice/ch7/ch7__dialogue__1.ogg", "hasAudio": true}, {"line_id": "ch7__choice__ch7_a__narrative", "chapterId": "ch7", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "有些人会因恩而服，有些人却会因恩而更敢妄想。", "text": "有些人会因恩而服，有些人却会因恩而更敢妄想。", "audioSrc": "assets/voice/ch7/ch7__choice__ch7_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch7__choice__ch7_b__narrative", "chapterId": "ch7", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "防备来得不算早，但总比全无防备要好。", "text": "防备来得不算早，但总比全无防备要好。", "audioSrc": "assets/voice/ch7/ch7__choice__ch7_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch7__choice__ch7_c__narrative", "chapterId": "ch7", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让表面更平，也让内里的裂缝更隐秘。", "text": "这会让表面更平，也让内里的裂缝更隐秘。", "audioSrc": "assets/voice/ch7/ch7__choice__ch7_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch7__choice__ch7_d__narrative", "chapterId": "ch7", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一步会得罪人，却也最像真正的治国之举。", "text": "这一步会得罪人，却也最像真正的治国之举。", "audioSrc": "assets/voice/ch7/ch7__choice__ch7_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch8__scene__default__opening", "chapterId": "ch8", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "宫中仍闻丝竹，边地却已有消息断续传来，像远雷隔水而鸣。", "text": "宫中仍闻丝竹，边地却已有消息断续传来，像远雷隔水而鸣。", "audioSrc": "assets/voice/ch8/ch8__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch8__narrative__0", "chapterId": "ch8", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "最可怕的时候，不是风暴真正到来，而是所有人都知道它可能会来，却仍假装无事。", "text": "最可怕的时候，不是风暴真正到来，而是所有人都知道它可能会来，却仍假装无事。", "audioSrc": "assets/voice/ch8/ch8__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch8__narrative__1", "chapterId": "ch8", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "盛世此刻还在，只是脚下已空。", "text": "盛世此刻还在，只是脚下已空。", "audioSrc": "assets/voice/ch8/ch8__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch8__dialogue__0", "chapterId": "ch8", "endingId": "", "speaker": "杨玉环", "speakerType": "character", "voiceProfile": "yang_yuhuan", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "风若真从渔阳起，长安还听得见曲吗？", "text": "风若真从渔阳起，长安还听得见曲吗？", "audioSrc": "assets/voice/ch8/ch8__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch8__choice__ch8_a__narrative", "chapterId": "ch8", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让眼前更像盛世，也会让明日更像塌陷。", "text": "这会让眼前更像盛世，也会让明日更像塌陷。", "audioSrc": "assets/voice/ch8/ch8__choice__ch8_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch8__choice__ch8_b__narrative", "chapterId": "ch8", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "有时迟来的整顿，仍比继续沉醉要好。", "text": "有时迟来的整顿，仍比继续沉醉要好。", "audioSrc": "assets/voice/ch8/ch8__choice__ch8_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch8__choice__ch8_c__narrative", "chapterId": "ch8", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是帝国太大，一段深情往往挡不住它的裂口。", "text": "只是帝国太大，一段深情往往挡不住它的裂口。", "audioSrc": "assets/voice/ch8/ch8__choice__ch8_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch8__choice__ch8_d__narrative", "chapterId": "ch8", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一步晚了些，却仍有价值。", "text": "这一步晚了些，却仍有价值。", "audioSrc": "assets/voice/ch8/ch8__choice__ch8_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch9__scene__default__opening", "chapterId": "ch9", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "急报入宫时，灯火尚明，乐声尚未断。所有人都在等君王先看向哪里。", "text": "急报入宫时，灯火尚明，乐声尚未断。所有人都在等君王先看向哪里。", "audioSrc": "assets/voice/ch9/ch9__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch9__narrative__0", "chapterId": "ch9", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这一刻决定的不只是政务先后，而是一个帝王究竟还剩下多少帝王的本能。", "text": "这一刻决定的不只是政务先后，而是一个帝王究竟还剩下多少帝王的本能。", "audioSrc": "assets/voice/ch9/ch9__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch9__narrative__1", "chapterId": "ch9", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "先国，或先情，往后都会留下痕。", "text": "先国，或先情，往后都会留下痕。", "audioSrc": "assets/voice/ch9/ch9__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch9__dialogue__0", "chapterId": "ch9", "endingId": "", "speaker": "内侍", "speakerType": "character", "voiceProfile": "attendant", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "渔阳急报，须立时回奏。", "text": "渔阳急报，须立时回奏。", "audioSrc": "assets/voice/ch9/ch9__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch9__choice__ch9_a__narrative", "chapterId": "ch9", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这并不代表你已彻底清醒，但至少这一刻，帝王还在。", "text": "这并不代表你已彻底清醒，但至少这一刻，帝王还在。", "audioSrc": "assets/voice/ch9/ch9__choice__ch9_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch9__choice__ch9_b__narrative", "chapterId": "ch9", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "消息没被送进来，不代表现实就会停在那里。", "text": "消息没被送进来，不代表现实就会停在那里。", "audioSrc": "assets/voice/ch9/ch9__choice__ch9_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch9__choice__ch9_c__narrative", "chapterId": "ch9", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "迟疑有时是谨慎，有时也是失机。", "text": "迟疑有时是谨慎，有时也是失机。", "audioSrc": "assets/voice/ch9/ch9__choice__ch9_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch9__choice__ch9_d__narrative", "chapterId": "ch9", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一刻，情意赢了责任；后面的每一步，都会替这次先后付出代价。", "text": "这一刻，情意赢了责任；后面的每一步，都会替这次先后付出代价。", "audioSrc": "assets/voice/ch9/ch9__choice__ch9_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch10__scene__default__opening", "chapterId": "ch10", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "长安夜市未尽，人心却已先乱。谁都知道，真正要紧的不是城门，而是消息。", "text": "长安夜市未尽，人心却已先乱。谁都知道，真正要紧的不是城门，而是消息。", "audioSrc": "assets/voice/ch10/ch10__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch10__narrative__0", "chapterId": "ch10", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "民心从来最先感知王朝失衡。", "text": "民心从来最先感知王朝失衡。", "audioSrc": "assets/voice/ch10/ch10__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch10__narrative__1", "chapterId": "ch10", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这一夜若稳不住，后面的路只会更难走。", "text": "这一夜若稳不住，后面的路只会更难走。", "audioSrc": "assets/voice/ch10/ch10__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch10__dialogue__0", "chapterId": "ch10", "endingId": "", "speaker": "沈辞", "speakerType": "character", "voiceProfile": "shen_ci", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "臣以为，城中百姓要的不是安静，是实话。", "text": "臣以为，城中百姓要的不是安静，是实话。", "audioSrc": "assets/voice/ch10/ch10__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch10__choice__ch10_a__narrative", "chapterId": "ch10", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让很多人记住：君王至少还知道百姓在怕什么。", "text": "这会让很多人记住：君王至少还知道百姓在怕什么。", "audioSrc": "assets/voice/ch10/ch10__choice__ch10_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch10__choice__ch10_b__narrative", "chapterId": "ch10", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "安静不等于安稳，沉下去的声音往往会在更糟的时候一起爆出来。", "text": "安静不等于安稳，沉下去的声音往往会在更糟的时候一起爆出来。", "audioSrc": "assets/voice/ch10/ch10__choice__ch10_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch10__choice__ch10_c__narrative", "chapterId": "ch10", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是越遮，越容易把人心逼成另一种猜测。", "text": "只是越遮，越容易把人心逼成另一种猜测。", "audioSrc": "assets/voice/ch10/ch10__choice__ch10_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch10__choice__ch10_d__narrative", "chapterId": "ch10", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会很快在军民之间留下更坏的印象。", "text": "这会很快在军民之间留下更坏的印象。", "audioSrc": "assets/voice/ch10/ch10__choice__ch10_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch11__scene__default__opening", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "歌声方转到最软的一折，远处却有更硬的声音压了上来。宫中人起初不信，后来才知，那是鼓。", "text": "歌声方转到最软的一折，远处却有更硬的声音压了上来。宫中人起初不信，后来才知，那是鼓。", "audioSrc": "assets/voice/ch11/ch11__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch11__narrative__0", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "“惊破霓裳羽衣曲”不是一句描写，而是一整个时代的骤裂。", "text": "“惊破霓裳羽衣曲”不是一句描写，而是一整个时代的骤裂。", "audioSrc": "assets/voice/ch11/ch11__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch11__narrative__1", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "此前所有极尽铺张的华美，都在替这一刻蓄势。", "text": "此前所有极尽铺张的华美，都在替这一刻蓄势。", "audioSrc": "assets/voice/ch11/ch11__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch11__dialogue__0", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "dialogue", "presentationMode": "voice_only", "subtitleText": "从前丝竹能遮住很多声音，今晚却第一次遮不住了。", "text": "从前丝竹能遮住很多声音，今晚却第一次遮不住了。", "audioSrc": "assets/voice/ch11/ch11__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch11__choice__ch11_a__narrative", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一步来得不算太早，也不算太晚。", "text": "这一步来得不算太早，也不算太晚。", "audioSrc": "assets/voice/ch11/ch11__choice__ch11_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch11__choice__ch11_b__narrative", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "越强撑，越说明这一层盛世已经摇晃得厉害。", "text": "越强撑，越说明这一层盛世已经摇晃得厉害。", "audioSrc": "assets/voice/ch11/ch11__choice__ch11_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch11__choice__ch11_c__narrative", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让她在后面不再只是‘被宠爱的人’。", "text": "这会让她在后面不再只是‘被宠爱的人’。", "audioSrc": "assets/voice/ch11/ch11__choice__ch11_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch11__choice__ch11_d__narrative", "chapterId": "ch11", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是有些时候，维持表面就是拖延崩裂。", "text": "只是有些时候，维持表面就是拖延崩裂。", "audioSrc": "assets/voice/ch11/ch11__choice__ch11_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch12__scene__default__opening", "chapterId": "ch12", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "兵火已近，宫门不再只是门，而成了最后一道仍需假装完整的边界。", "text": "兵火已近，宫门不再只是门，而成了最后一道仍需假装完整的边界。", "audioSrc": "assets/voice/ch12/ch12__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch12__narrative__0", "chapterId": "ch12", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "到了这时，任何一份偏爱都可能被看成偏废。", "text": "到了这时，任何一份偏爱都可能被看成偏废。", "audioSrc": "assets/voice/ch12/ch12__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch12__narrative__1", "chapterId": "ch12", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "护谁、弃谁、先救谁，都将成为历史的证词。", "text": "护谁、弃谁、先救谁，都将成为历史的证词。", "audioSrc": "assets/voice/ch12/ch12__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch12__dialogue__0", "chapterId": "ch12", "endingId": "", "speaker": "高力士", "speakerType": "character", "voiceProfile": "gao_lishi", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "陛下，此刻先后，只差一步，便是十年。", "text": "陛下，此刻先后，只差一步，便是十年。", "audioSrc": "assets/voice/ch12/ch12__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch12__choice__ch12_a__narrative", "chapterId": "ch12", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "有些事只有天子亲身出现，才像还没完全崩塌。", "text": "有些事只有天子亲身出现，才像还没完全崩塌。", "audioSrc": "assets/voice/ch12/ch12__choice__ch12_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch12__choice__ch12_b__narrative", "chapterId": "ch12", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这很像政治上的清醒，却也意味着你开始默认长安守不住了。", "text": "这很像政治上的清醒，却也意味着你开始默认长安守不住了。", "audioSrc": "assets/voice/ch12/ch12__choice__ch12_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch12__choice__ch12_c__narrative", "chapterId": "ch12", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这样做很深情，也会让后面的军心更快失去耐心。", "text": "这样做很深情，也会让后面的军心更快失去耐心。", "audioSrc": "assets/voice/ch12/ch12__choice__ch12_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch12__choice__ch12_d__narrative", "chapterId": "ch12", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这条暗线未必能救全局，却可能在最后救下某一个真相。", "text": "这条暗线未必能救全局，却可能在最后救下某一个真相。", "audioSrc": "assets/voice/ch12/ch12__choice__ch12_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch13__scene__default__opening", "chapterId": "ch13", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "宫门一开，旧日的秩序便再也收不回去。灯火在身后，尘沙在前面。", "text": "宫门一开，旧日的秩序便再也收不回去。灯火在身后，尘沙在前面。", "audioSrc": "assets/voice/ch13/ch13__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch13__narrative__0", "chapterId": "ch13", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这一夜不只是离开长安，更像是离开从前那种可以慢慢犹疑的日子。", "text": "这一夜不只是离开长安，更像是离开从前那种可以慢慢犹疑的日子。", "audioSrc": "assets/voice/ch13/ch13__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch13__narrative__1", "chapterId": "ch13", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "从这里开始，命运会变得越来越短，越来越急。", "text": "从这里开始，命运会变得越来越短，越来越急。", "audioSrc": "assets/voice/ch13/ch13__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch13__dialogue__0", "chapterId": "ch13", "endingId": "", "speaker": "杨玉环", "speakerType": "character", "voiceProfile": "yang_yuhuan", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "臣妾从前只觉宫深，如今才知，宫外更深。", "text": "臣妾从前只觉宫深，如今才知，宫外更深。", "audioSrc": "assets/voice/ch13/ch13__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch13__choice__ch13_a__narrative", "chapterId": "ch13", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是每一份秩序，都意味着有人会被留在更坏的地方。", "text": "只是每一份秩序，都意味着有人会被留在更坏的地方。", "audioSrc": "assets/voice/ch13/ch13__choice__ch13_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch13__choice__ch13_b__narrative", "chapterId": "ch13", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "有时不是快，才显得无情；恰恰是拖重，才最伤人心。", "text": "有时不是快，才显得无情；恰恰是拖重，才最伤人心。", "audioSrc": "assets/voice/ch13/ch13__choice__ch13_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch13__choice__ch13_c__narrative", "chapterId": "ch13", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这些体面，会在后面的路上变成负累。", "text": "这些体面，会在后面的路上变成负累。", "audioSrc": "assets/voice/ch13/ch13__choice__ch13_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch13__choice__ch13_d__narrative", "chapterId": "ch13", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "深情因此更明显，危险也因此更集中。", "text": "深情因此更明显，危险也因此更集中。", "audioSrc": "assets/voice/ch13/ch13__choice__ch13_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch14__scene__default__opening", "chapterId": "ch14", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "桥上泥泞，桥下水寒，随驾的人第一次真正与战乱撞在一起。", "text": "桥上泥泞，桥下水寒，随驾的人第一次真正与战乱撞在一起。", "audioSrc": "assets/voice/ch14/ch14__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch14__narrative__0", "chapterId": "ch14", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "从前的骊宫与华清都太远了。", "text": "从前的骊宫与华清都太远了。", "audioSrc": "assets/voice/ch14/ch14__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch14__narrative__1", "chapterId": "ch14", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "此刻人人只想知道，谁还肯顾念他们，谁又只顾自己。", "text": "此刻人人只想知道，谁还肯顾念他们，谁又只顾自己。", "audioSrc": "assets/voice/ch14/ch14__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch14__dialogue__0", "chapterId": "ch14", "endingId": "", "speaker": "军士", "speakerType": "character", "voiceProfile": "soldier", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "往日宫里那么多锦绣，如今可有一寸能当饭吃？", "text": "往日宫里那么多锦绣，如今可有一寸能当饭吃？", "audioSrc": "assets/voice/ch14/ch14__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch14__choice__ch14_a__narrative", "chapterId": "ch14", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让一些人重新看她，也会让她更清楚地看见乱世的样子。", "text": "这会让一些人重新看她，也会让她更清楚地看见乱世的样子。", "audioSrc": "assets/voice/ch14/ch14__choice__ch14_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch14__choice__ch14_b__narrative", "chapterId": "ch14", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "很多时候，真正能止怨的不是诏书，而是一口粮。", "text": "很多时候，真正能止怨的不是诏书，而是一口粮。", "audioSrc": "assets/voice/ch14/ch14__choice__ch14_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch14__choice__ch14_c__narrative", "chapterId": "ch14", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是越靠强压维持，越说明人心已经松动。", "text": "只是越靠强压维持，越说明人心已经松动。", "audioSrc": "assets/voice/ch14/ch14__choice__ch14_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch14__choice__ch14_d__narrative", "chapterId": "ch14", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "从这一刻起，马嵬的风已经不是风，而是刃。", "text": "从这一刻起，马嵬的风已经不是风，而是刃。", "audioSrc": "assets/voice/ch14/ch14__choice__ch14_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch15__scene__default__opening", "chapterId": "ch15", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "怨声最初只是几句压低的咒骂，后来便开始有了名字，有了方向。", "text": "怨声最初只是几句压低的咒骂，后来便开始有了名字，有了方向。", "audioSrc": "assets/voice/ch15/ch15__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch15__narrative__0", "chapterId": "ch15", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "当军心找到了怨恨的对象，事情就已经不只是情绪。", "text": "当军心找到了怨恨的对象，事情就已经不只是情绪。", "audioSrc": "assets/voice/ch15/ch15__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch15__narrative__1", "chapterId": "ch15", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "杨国忠的名字走在前面，杨玉环的名字紧跟在后。", "text": "杨国忠的名字走在前面，杨玉环的名字紧跟在后。", "audioSrc": "assets/voice/ch15/ch15__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch15__dialogue__0", "chapterId": "ch15", "endingId": "", "speaker": "沈辞", "speakerType": "character", "voiceProfile": "shen_ci", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "若再不割舍，明日便没人替谁说话了。", "text": "若再不割舍，明日便没人替谁说话了。", "audioSrc": "assets/voice/ch15/ch15__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch15__choice__ch15_a__narrative", "chapterId": "ch15", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这不一定能救下所有人，但至少能让后面的怒火少烧一点。", "text": "这不一定能救下所有人，但至少能让后面的怒火少烧一点。", "audioSrc": "assets/voice/ch15/ch15__choice__ch15_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch15__choice__ch15_b__narrative", "chapterId": "ch15", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这样的袒护会被看成偏私，也会让贵妃更难从杨氏之祸中抽身。", "text": "这样的袒护会被看成偏私，也会让贵妃更难从杨氏之祸中抽身。", "audioSrc": "assets/voice/ch15/ch15__choice__ch15_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch15__choice__ch15_c__narrative", "chapterId": "ch15", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让她在最后关头拥有更多主动权，也会让她更显悲哀。", "text": "这会让她在最后关头拥有更多主动权，也会让她更显悲哀。", "audioSrc": "assets/voice/ch15/ch15__choice__ch15_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch15__choice__ch15_d__narrative", "chapterId": "ch15", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这条暗线在后面也许不能改天命，却可能改一人的命。", "text": "这条暗线在后面也许不能改天命，却可能改一人的命。", "audioSrc": "assets/voice/ch15/ch15__choice__ch15_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch16__scene__default__opening", "chapterId": "ch16", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "这一夜看似安静，实则人人都知道，明日必有事起。只是没人知道，先碎的是谁。", "text": "这一夜看似安静，实则人人都知道，明日必有事起。只是没人知道，先碎的是谁。", "audioSrc": "assets/voice/ch16/ch16__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch16__narrative__0", "chapterId": "ch16", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "有些结局其实不是在刀落时决定的，而是在刀还未举起时。", "text": "有些结局其实不是在刀落时决定的，而是在刀还未举起时。", "audioSrc": "assets/voice/ch16/ch16__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch16__narrative__1", "chapterId": "ch16", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "马嵬前夜，是整部小说真正的分岔口。", "text": "马嵬前夜，是整部小说真正的分岔口。", "audioSrc": "assets/voice/ch16/ch16__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch16__dialogue__0", "chapterId": "ch16", "endingId": "", "speaker": "高力士", "speakerType": "character", "voiceProfile": "gao_lishi", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "娘子若还想留住什么，今夜便该想清楚。", "text": "娘子若还想留住什么，今夜便该想清楚。", "audioSrc": "assets/voice/ch16/ch16__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch16__choice__ch16_a__narrative", "chapterId": "ch16", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一举动会让她在后文更像一个主动承担者，而非单纯受难者。", "text": "这一举动会让她在后文更像一个主动承担者，而非单纯受难者。", "audioSrc": "assets/voice/ch16/ch16__choice__ch16_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch16__choice__ch16_b__narrative", "chapterId": "ch16", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "从这一刻开始，自请赴死线已被打开。", "text": "从这一刻开始，自请赴死线已被打开。", "audioSrc": "assets/voice/ch16/ch16__choice__ch16_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch16__choice__ch16_c__narrative", "chapterId": "ch16", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这条路能不能走通，后面还要看很多人是否肯配合沉默。", "text": "这条路能不能走通，后面还要看很多人是否肯配合沉默。", "audioSrc": "assets/voice/ch16/ch16__choice__ch16_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch16__choice__ch16_d__narrative", "chapterId": "ch16", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "若无足够代价来换，这一步往往不会通向自由，只会通向更乱。", "text": "若无足够代价来换，这一步往往不会通向自由，只会通向更乱。", "audioSrc": "assets/voice/ch16/ch16__choice__ch16_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch17__scene__default__opening", "chapterId": "ch17", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "天还未亮，军中却已先乱。那些压了一路的怨，终于在马嵬坡下找到了出口。", "text": "天还未亮，军中却已先乱。那些压了一路的怨，终于在马嵬坡下找到了出口。", "audioSrc": "assets/voice/ch17/ch17__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch17__narrative__0", "chapterId": "ch17", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "军心一旦变了，诏令就不再是诏令。", "text": "军心一旦变了，诏令就不再是诏令。", "audioSrc": "assets/voice/ch17/ch17__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch17__narrative__1", "chapterId": "ch17", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "到这里，所谓‘君王’二字，第一次显得如此空。", "text": "到这里，所谓‘君王’二字，第一次显得如此空。", "audioSrc": "assets/voice/ch17/ch17__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch17__dialogue__0", "chapterId": "ch17", "endingId": "", "speaker": "军中将领", "speakerType": "character", "voiceProfile": "general", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "先除杨国忠，再论别事！", "text": "先除杨国忠，再论别事！", "audioSrc": "assets/voice/ch17/ch17__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch17__choice__ch17_a__narrative", "chapterId": "ch17", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这让怒火暂时偏离了贵妃，也逼得局面出现一丝缓冲。", "text": "这让怒火暂时偏离了贵妃，也逼得局面出现一丝缓冲。", "audioSrc": "assets/voice/ch17/ch17__choice__ch17_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch17__choice__ch17_b__narrative", "chapterId": "ch17", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "可在已经失控的军心面前，这样的犹疑只会被看成偏私。", "text": "可在已经失控的军心面前，这样的犹疑只会被看成偏私。", "audioSrc": "assets/voice/ch17/ch17__choice__ch17_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch17__choice__ch17_c__narrative", "chapterId": "ch17", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一步会让她更具悲剧中心感，也会让她终于直接面对那些因她之名而来的仇意。", "text": "这一步会让她更具悲剧中心感，也会让她终于直接面对那些因她之名而来的仇意。", "audioSrc": "assets/voice/ch17/ch17__choice__ch17_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch17__choice__ch17_d__narrative", "chapterId": "ch17", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这能稳一时，却也意味着旧日的天子威信已在动摇。", "text": "这能稳一时，却也意味着旧日的天子威信已在动摇。", "audioSrc": "assets/voice/ch17/ch17__choice__ch17_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch18__scene__default__opening", "chapterId": "ch18", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "众声喧然中，真正最安静的人反而是君王。不是因为镇定，而是因为他终于发现，自己每一句话都会失去一半力量。", "text": "众声喧然中，真正最安静的人反而是君王。不是因为镇定，而是因为他终于发现，自己每一句话都会失去一半力量。", "audioSrc": "assets/voice/ch18/ch18__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch18__narrative__0", "chapterId": "ch18", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这是李隆基一生最难说出的决定。", "text": "这是李隆基一生最难说出的决定。", "audioSrc": "assets/voice/ch18/ch18__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch18__narrative__1", "chapterId": "ch18", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "可越难说，越说明此前已经拖得太久。", "text": "可越难说，越说明此前已经拖得太久。", "audioSrc": "assets/voice/ch18/ch18__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch18__dialogue__0", "chapterId": "ch18", "endingId": "", "speaker": "李隆基", "speakerType": "character", "voiceProfile": "li_longji", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "朕若失她，尚可为君；朕若失天下，便连她也护不住。", "text": "朕若失她，尚可为君；朕若失天下，便连她也护不住。", "audioSrc": "assets/voice/ch18/ch18__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch18__choice__ch18_a__narrative", "chapterId": "ch18", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这不是胜利，而是迟来的清醒。", "text": "这不是胜利，而是迟来的清醒。", "audioSrc": "assets/voice/ch18/ch18__choice__ch18_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch18__choice__ch18_b__narrative", "chapterId": "ch18", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这样做最像情人，也最不像君王。", "text": "这样做最像情人，也最不像君王。", "audioSrc": "assets/voice/ch18/ch18__choice__ch18_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch18__choice__ch18_c__narrative", "chapterId": "ch18", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让真相变得模糊，也让故事有了另一种可能。", "text": "这会让真相变得模糊，也让故事有了另一种可能。", "audioSrc": "assets/voice/ch18/ch18__choice__ch18_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch18__choice__ch18_d__narrative", "chapterId": "ch18", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这很极端，也很晚，却会在某些路线里保住更多东西。", "text": "这很极端，也很晚，却会在某些路线里保住更多东西。", "audioSrc": "assets/voice/ch18/ch18__choice__ch18_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch19__scene__default__opening", "chapterId": "ch19", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "到这一刻，所有旁人都退远了，像是天地有意，只给他们留下一小段容得下诀别的地方。", "text": "到这一刻，所有旁人都退远了，像是天地有意，只给他们留下一小段容得下诀别的地方。", "audioSrc": "assets/voice/ch19/ch19__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch19__narrative__0", "chapterId": "ch19", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这一章的重点不再是乱军，而是两人终于不得不正视彼此的代价。", "text": "这一章的重点不再是乱军，而是两人终于不得不正视彼此的代价。", "audioSrc": "assets/voice/ch19/ch19__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch19__narrative__1", "chapterId": "ch19", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "谁主动，谁沉默，都会改变她最后的形象。", "text": "谁主动，谁沉默，都会改变她最后的形象。", "audioSrc": "assets/voice/ch19/ch19__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch19__dialogue__0", "chapterId": "ch19", "endingId": "", "speaker": "杨玉环", "speakerType": "character", "voiceProfile": "yang_yuhuan", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "臣妾若死，可真能止得住这一路的怨么？", "text": "臣妾若死，可真能止得住这一路的怨么？", "audioSrc": "assets/voice/ch19/ch19__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch19__choice__ch19_a__narrative", "chapterId": "ch19", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会把她从被动的受难者，推成主动完成悲剧的人。", "text": "这会把她从被动的受难者，推成主动完成悲剧的人。", "audioSrc": "assets/voice/ch19/ch19__choice__ch19_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch19__choice__ch19_b__narrative", "chapterId": "ch19", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这条路未必真能通往生，也可能通向更冷的离散。", "text": "这条路未必真能通往生，也可能通向更冷的离散。", "audioSrc": "assets/voice/ch19/ch19__choice__ch19_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch19__choice__ch19_c__narrative", "chapterId": "ch19", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一刻，她比任何人都更像清醒者。", "text": "这一刻，她比任何人都更像清醒者。", "audioSrc": "assets/voice/ch19/ch19__choice__ch19_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch19__choice__ch19_d__narrative", "chapterId": "ch19", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "越是沉默，越让这场诀别接近《长恨歌》原有的痛意。", "text": "越是沉默，越让这场诀别接近《长恨歌》原有的痛意。", "audioSrc": "assets/voice/ch19/ch19__choice__ch19_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch20__scene__default__opening", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "风卷尘土，一切都显得不真切。有人死去，有人留下，而真正死掉的，往往不止一个人。", "text": "风卷尘土，一切都显得不真切。有人死去，有人留下，而真正死掉的，往往不止一个人。", "audioSrc": "assets/voice/ch20/ch20__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch20__narrative__0", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "马嵬之后，不论她生她死，这段关系都已无法回到旧样。", "text": "马嵬之后，不论她生她死，这段关系都已无法回到旧样。", "audioSrc": "assets/voice/ch20/ch20__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch20__narrative__1", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "接下来剩下的，只是如何命名这份失去。", "text": "接下来剩下的，只是如何命名这份失去。", "audioSrc": "assets/voice/ch20/ch20__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch20__dialogue__0", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "dialogue", "presentationMode": "voice_only", "subtitleText": "黄土最会掩埋真相，也最会留下传说。", "text": "黄土最会掩埋真相，也最会留下传说。", "audioSrc": "assets/voice/ch20/ch20__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch20__choice__ch20_a__narrative", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这种处理最能留下后来的传闻与幻梦。", "text": "这种处理最能留下后来的传闻与幻梦。", "audioSrc": "assets/voice/ch20/ch20__choice__ch20_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch20__choice__ch20_b__narrative", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让后来的追忆更明亮，也更伤人。", "text": "这会让后来的追忆更明亮，也更伤人。", "audioSrc": "assets/voice/ch20/ch20__choice__ch20_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch20__choice__ch20_c__narrative", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一刻之后，世上会有两个版本的她：死在史书里的，和活在人间角落里的。", "text": "这一刻之后，世上会有两个版本的她：死在史书里的，和活在人间角落里的。", "audioSrc": "assets/voice/ch20/ch20__choice__ch20_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch20__choice__ch20_d__narrative", "chapterId": "ch20", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是事情越不许说，越容易变成后来最难散去的影子。", "text": "只是事情越不许说，越容易变成后来最难散去的影子。", "audioSrc": "assets/voice/ch20/ch20__choice__ch20_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch21__scene__default__opening", "chapterId": "ch21", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "蜀山月冷，宫漏声长，旧梦比故人更早归来。", "text": "蜀山月冷，宫漏声长，旧梦比故人更早归来。", "audioSrc": "assets/voice/ch21/ch21__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch21__narrative__0", "chapterId": "ch21", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "真正的余生，不是继续活着，而是不断被过去召回。", "text": "真正的余生，不是继续活着，而是不断被过去召回。", "audioSrc": "assets/voice/ch21/ch21__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch21__narrative__1", "chapterId": "ch21", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "李隆基的晚年，从这里开始分成不同的样子。", "text": "李隆基的晚年，从这里开始分成不同的样子。", "audioSrc": "assets/voice/ch21/ch21__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch21__dialogue__0", "chapterId": "ch21", "endingId": "", "speaker": "李隆基", "speakerType": "character", "voiceProfile": "li_longji", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "朕只怕那一日并未过去，只是一直在夜里回来。", "text": "朕只怕那一日并未过去，只是一直在夜里回来。", "audioSrc": "assets/voice/ch21/ch21__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch21__choice__ch21_a__narrative", "chapterId": "ch21", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让后文更像一场长久的怀念，也更像一种自罚。", "text": "这会让后文更像一场长久的怀念，也更像一种自罚。", "audioSrc": "assets/voice/ch21/ch21__choice__ch21_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch21__choice__ch21_b__narrative", "chapterId": "ch21", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让终局更冷，也更接近历史对帝王的要求。", "text": "这会让终局更冷，也更接近历史对帝王的要求。", "audioSrc": "assets/voice/ch21/ch21__choice__ch21_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch21__choice__ch21_c__narrative", "chapterId": "ch21", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这种怀疑会让后面的传闻不再只像传闻。", "text": "这种怀疑会让后面的传闻不再只像传闻。", "audioSrc": "assets/voice/ch21/ch21__choice__ch21_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch21__choice__ch21_d__narrative", "chapterId": "ch21", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "只是压住，不代表真的过去；它只会换一种更沉默的方式留着。", "text": "只是压住，不代表真的过去；它只会换一种更沉默的方式留着。", "audioSrc": "assets/voice/ch21/ch21__choice__ch21_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch22__scene__default__opening", "chapterId": "ch22", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "有人说海上有仙山，有人说蜀中有道姑，有人说一切都只是上皇自己不肯醒的梦。", "text": "有人说海上有仙山，有人说蜀中有道姑，有人说一切都只是上皇自己不肯醒的梦。", "audioSrc": "assets/voice/ch22/ch22__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch22__narrative__0", "chapterId": "ch22", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这一章是全书现实与神话交叠最深的地方。", "text": "这一章是全书现实与神话交叠最深的地方。", "audioSrc": "assets/voice/ch22/ch22__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch22__narrative__1", "chapterId": "ch22", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "她究竟仍在人间，还是只剩一个供追忆的影子，将由你来决定。", "text": "她究竟仍在人间，还是只剩一个供追忆的影子，将由你来决定。", "audioSrc": "assets/voice/ch22/ch22__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch22__dialogue__0", "chapterId": "ch22", "endingId": "", "speaker": "沈辞", "speakerType": "character", "voiceProfile": "shen_ci", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "真相若真存在，往往不像传说那样好听。", "text": "真相若真存在，往往不像传说那样好听。", "audioSrc": "assets/voice/ch22/ch22__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch22__choice__ch22_a__narrative", "chapterId": "ch22", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这是最接近‘活着却已不再是从前那个人’的一条路。", "text": "这是最接近‘活着却已不再是从前那个人’的一条路。", "audioSrc": "assets/voice/ch22/ch22__choice__ch22_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch22__choice__ch22_b__narrative", "chapterId": "ch22", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这样的活法最现实，也最容易让长恨变得漫长。", "text": "这样的活法最现实，也最容易让长恨变得漫长。", "audioSrc": "assets/voice/ch22/ch22__choice__ch22_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch22__choice__ch22_c__narrative", "chapterId": "ch22", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一找，会让传说和真相第一次彼此靠近。", "text": "这一找，会让传说和真相第一次彼此靠近。", "audioSrc": "assets/voice/ch22/ch22__choice__ch22_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch22__choice__ch22_d__narrative", "chapterId": "ch22", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让结尾更像诗，而不必像案卷。", "text": "这会让结尾更像诗，而不必像案卷。", "audioSrc": "assets/voice/ch22/ch22__choice__ch22_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch23__scene__default__opening", "chapterId": "ch23", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "临邛的夜总比别处更长，像是专门留给那些不肯散去的旧事。", "text": "临邛的夜总比别处更长，像是专门留给那些不肯散去的旧事。", "audioSrc": "assets/voice/ch23/ch23__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch23__narrative__0", "chapterId": "ch23", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这里可以是真有消息，也可以只是人心自己造出的补偿。", "text": "这里可以是真有消息，也可以只是人心自己造出的补偿。", "audioSrc": "assets/voice/ch23/ch23__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch23__narrative__1", "chapterId": "ch23", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "而最后要不要把这一切写成诗，也将决定这部作品最终的气质。", "text": "而最后要不要把这一切写成诗，也将决定这部作品最终的气质。", "audioSrc": "assets/voice/ch23/ch23__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch23__dialogue__0", "chapterId": "ch23", "endingId": "", "speaker": "道士", "speakerType": "character", "voiceProfile": "taoist", "sourceType": "dialogue", "presentationMode": "subtitle", "subtitleText": "求魂易，求心更难。", "text": "求魂易，求心更难。", "audioSrc": "assets/voice/ch23/ch23__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ch23__choice__ch23_a__narrative", "chapterId": "ch23", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这样的相信会让结尾更接近神话的安慰。", "text": "这样的相信会让结尾更接近神话的安慰。", "audioSrc": "assets/voice/ch23/ch23__choice__ch23_a__narrative.ogg", "hasAudio": true}, {"line_id": "ch23__choice__ch23_b__narrative", "chapterId": "ch23", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让结尾更成熟，也更苦。", "text": "这会让结尾更成熟，也更苦。", "audioSrc": "assets/voice/ch23/ch23__choice__ch23_b__narrative.ogg", "hasAudio": true}, {"line_id": "ch23__choice__ch23_c__narrative", "chapterId": "ch23", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这会让故事更贴近现实，也会减少一点诗的雾气。", "text": "这会让故事更贴近现实，也会减少一点诗的雾气。", "audioSrc": "assets/voice/ch23/ch23__choice__ch23_c__narrative.ogg", "hasAudio": true}, {"line_id": "ch23__choice__ch23_d__narrative", "chapterId": "ch23", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "choice_narrative", "presentationMode": "voice_only", "subtitleText": "这一步会把故事从历史推向文学，也让长恨真正获得不绝的可能。", "text": "这一步会把故事从历史推向文学，也让长恨真正获得不绝的可能。", "audioSrc": "assets/voice/ch23/ch23__choice__ch23_d__narrative.ogg", "hasAudio": true}, {"line_id": "ch24__scene__default__opening", "chapterId": "ch24", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "opening", "presentationMode": "voice_only", "subtitleText": "到了最后，真正留下来的不只是一个女子、一个君王，或一场兵乱，而是一整个时代在盛与衰之间发出的回声。", "text": "到了最后，真正留下来的不只是一个女子、一个君王，或一场兵乱，而是一整个时代在盛与衰之间发出的回声。", "audioSrc": "assets/voice/ch24/ch24__scene__default__opening.ogg", "hasAudio": true}, {"line_id": "ch24__narrative__0", "chapterId": "ch24", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "这一章不再给玩家具体选项，而是根据此前的变量、标签与分支，输出不同终局。", "text": "这一章不再给玩家具体选项，而是根据此前的变量、标签与分支，输出不同终局。", "audioSrc": "assets/voice/ch24/ch24__narrative__0.ogg", "hasAudio": true}, {"line_id": "ch24__narrative__1", "chapterId": "ch24", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "narrative", "presentationMode": "voice_only", "subtitleText": "所谓长恨，并不只属于李杨二人。", "text": "所谓长恨，并不只属于李杨二人。", "audioSrc": "assets/voice/ch24/ch24__narrative__1.ogg", "hasAudio": true}, {"line_id": "ch24__dialogue__0", "chapterId": "ch24", "endingId": "", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "dialogue", "presentationMode": "voice_only", "subtitleText": "天长地久有时尽，此恨绵绵无绝期。", "text": "天长地久有时尽，此恨绵绵无绝期。", "audioSrc": "assets/voice/ch24/ch24__dialogue__0.ogg", "hasAudio": true}, {"line_id": "ending_a__ending_text__0", "chapterId": "", "endingId": "ending_a", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "她终于死在马嵬坡前，乱军之后，黄尘之中。", "text": "她终于死在马嵬坡前，乱军之后，黄尘之中。", "audioSrc": "assets/voice/endings/ending_a/ending_a__ending_text__0.ogg", "hasAudio": true}, {"line_id": "ending_a__ending_text__1", "chapterId": "", "endingId": "ending_a", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "后来蜀山月冷，宫漏声长，李隆基每逢夜深，便疑那一日并未真正过去。", "text": "后来蜀山月冷，宫漏声长，李隆基每逢夜深，便疑那一日并未真正过去。", "audioSrc": "assets/voice/endings/ending_a/ending_a__ending_text__1.ogg", "hasAudio": true}, {"line_id": "ending_a__ending_text__2", "chapterId": "", "endingId": "ending_a", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "于是人间只好替他编一个结尾：说海上有仙山，山中有玉容未改；说道士能通魂魄，能把旧梦从九重天上带回来。", "text": "于是人间只好替他编一个结尾：说海上有仙山，山中有玉容未改；说道士能通魂魄，能把旧梦从九重天上带回来。", "audioSrc": "assets/voice/endings/ending_a/ending_a__ending_text__2.ogg", "hasAudio": true}, {"line_id": "ending_a__ending_text__3", "chapterId": "", "endingId": "ending_a", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "可他心里知道，若真有重逢，也不在人世了。", "text": "可他心里知道，若真有重逢，也不在人世了。", "audioSrc": "assets/voice/endings/ending_a/ending_a__ending_text__3.ogg", "hasAudio": true}, {"line_id": "ending_b__ending_text__0", "chapterId": "", "endingId": "ending_b", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "马嵬前夜，她先写好了那封信。", "text": "马嵬前夜，她先写好了那封信。", "audioSrc": "assets/voice/endings/ending_b/ending_b__ending_text__0.ogg", "hasAudio": true}, {"line_id": "ending_b__ending_text__1", "chapterId": "", "endingId": "ending_b", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "待到军中哗然，她竟比众人都平静。", "text": "待到军中哗然，她竟比众人都平静。", "audioSrc": "assets/voice/endings/ending_b/ending_b__ending_text__1.ogg", "hasAudio": true}, {"line_id": "ending_b__ending_text__2", "chapterId": "", "endingId": "ending_b", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "她不是被时代吞没，而是在时代最黑的时候，自己走进了黑暗。", "text": "她不是被时代吞没，而是在时代最黑的时候，自己走进了黑暗。", "audioSrc": "assets/voice/endings/ending_b/ending_b__ending_text__2.ogg", "hasAudio": true}, {"line_id": "ending_b__ending_text__3", "chapterId": "", "endingId": "ending_b", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "后来所有传说都说她美，说她受宠，说她误国，却少有人知道，她曾在死前最后一刻，比满朝文武都更像一个清醒的人。", "text": "后来所有传说都说她美，说她受宠，说她误国，却少有人知道，她曾在死前最后一刻，比满朝文武都更像一个清醒的人。", "audioSrc": "assets/voice/endings/ending_b/ending_b__ending_text__3.ogg", "hasAudio": true}, {"line_id": "ending_c__ending_text__0", "chapterId": "", "endingId": "ending_c", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "世人都知道，贵妃死于马嵬。", "text": "世人都知道，贵妃死于马嵬。", "audioSrc": "assets/voice/endings/ending_c/ending_c__ending_text__0.ogg", "hasAudio": true}, {"line_id": "ending_c__ending_text__1", "chapterId": "", "endingId": "ending_c", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "只有极少数人知道，那夜埋下的不过是一具替身与一段必须被严密封存的秘密。", "text": "只有极少数人知道，那夜埋下的不过是一具替身与一段必须被严密封存的秘密。", "audioSrc": "assets/voice/endings/ending_c/ending_c__ending_text__1.ogg", "hasAudio": true}, {"line_id": "ending_c__ending_text__2", "chapterId": "", "endingId": "ending_c", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "她后来入蜀，亦或入道，亦或流落在谁也认不出的荒村旧驿。", "text": "她后来入蜀，亦或入道，亦或流落在谁也认不出的荒村旧驿。", "audioSrc": "assets/voice/endings/ending_c/ending_c__ending_text__2.ogg", "hasAudio": true}, {"line_id": "ending_c__ending_text__3", "chapterId": "", "endingId": "ending_c", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "李隆基晚年也曾起疑，却不敢深查，怕查到是真的，更怕查到是假的。", "text": "李隆基晚年也曾起疑，却不敢深查，怕查到是真的，更怕查到是假的。", "audioSrc": "assets/voice/endings/ending_c/ending_c__ending_text__3.ogg", "hasAudio": true}, {"line_id": "ending_d__ending_text__0", "chapterId": "", "endingId": "ending_d", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "边报初入宫时，他终于先见了群臣。", "text": "边报初入宫时，他终于先见了群臣。", "audioSrc": "assets/voice/endings/ending_d/ending_d__ending_text__0.ogg", "hasAudio": true}, {"line_id": "ending_d__ending_text__1", "chapterId": "", "endingId": "ending_d", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "杨氏被早早压下，边镇也未被纵到无可收拾，安史之乱依旧来了，却没有来得那样骤、那样像一把一夜之间斩断盛世的刀。", "text": "杨氏被早早压下，边镇也未被纵到无可收拾，安史之乱依旧来了，却没有来得那样骤、那样像一把一夜之间斩断盛世的刀。", "audioSrc": "assets/voice/endings/ending_d/ending_d__ending_text__1.ogg", "hasAudio": true}, {"line_id": "ending_d__ending_text__2", "chapterId": "", "endingId": "ending_d", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "她被送离宫廷时，没有马嵬坡的黄尘，也没有六军围逼的死局，只是一道安静得近乎冷酷的旨意。", "text": "她被送离宫廷时，没有马嵬坡的黄尘，也没有六军围逼的死局，只是一道安静得近乎冷酷的旨意。", "audioSrc": "assets/voice/endings/ending_d/ending_d__ending_text__2.ogg", "hasAudio": true}, {"line_id": "ending_d__ending_text__3", "chapterId": "", "endingId": "ending_d", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "很多年后，宫中再无人提及华清旧事；只有他自己知道，真正被留在旧岁月里的，不只是她，还有那个曾愿意为一人忘天下的自己。", "text": "很多年后，宫中再无人提及华清旧事；只有他自己知道，真正被留在旧岁月里的，不只是她，还有那个曾愿意为一人忘天下的自己。", "audioSrc": "assets/voice/endings/ending_d/ending_d__ending_text__3.ogg", "hasAudio": true}, {"line_id": "ending_e__ending_text__0", "chapterId": "", "endingId": "ending_e", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "他终究不肯交出她。", "text": "他终究不肯交出她。", "audioSrc": "assets/voice/endings/ending_e/ending_e__ending_text__0.ogg", "hasAudio": true}, {"line_id": "ending_e__ending_text__1", "chapterId": "", "endingId": "ending_e", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "马嵬坡上，禁军逼得越来越近，刀出鞘，马嘶鸣，他却仍像相信自己只要还是天子，就能让所有人退下。", "text": "马嵬坡上，禁军逼得越来越近，刀出鞘，马嘶鸣，他却仍像相信自己只要还是天子，就能让所有人退下。", "audioSrc": "assets/voice/endings/ending_e/ending_e__ending_text__1.ogg", "hasAudio": true}, {"line_id": "ending_e__ending_text__2", "chapterId": "", "endingId": "ending_e", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "可那一刻，他才真正发现，权力若失了民心与军心，不过是一件空袍。", "text": "可那一刻，他才真正发现，权力若失了民心与军心，不过是一件空袍。", "audioSrc": "assets/voice/endings/ending_e/ending_e__ending_text__2.ogg", "hasAudio": true}, {"line_id": "ending_e__ending_text__3", "chapterId": "", "endingId": "ending_e", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "他曾以为深情可敌万物，后来才知，万物先碎，深情也只会跟着碎。", "text": "他曾以为深情可敌万物，后来才知，万物先碎，深情也只会跟着碎。", "audioSrc": "assets/voice/endings/ending_e/ending_e__ending_text__3.ogg", "hasAudio": true}, {"line_id": "ending_f__ending_text__0", "chapterId": "", "endingId": "ending_f", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "马嵬之后，她未必死，他未必失位，可他们到底还是没能再见。", "text": "马嵬之后，她未必死，他未必失位，可他们到底还是没能再见。", "audioSrc": "assets/voice/endings/ending_f/ending_f__ending_text__0.ogg", "hasAudio": true}, {"line_id": "ending_f__ending_text__1", "chapterId": "", "endingId": "ending_f", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "乱世总会把人吹散。有人被吹进史书，有人被吹进传闻，有人被吹进再无人知晓的荒烟蔓草。", "text": "乱世总会把人吹散。有人被吹进史书，有人被吹进传闻，有人被吹进再无人知晓的荒烟蔓草。", "audioSrc": "assets/voice/endings/ending_f/ending_f__ending_text__1.ogg", "hasAudio": true}, {"line_id": "ending_f__ending_text__2", "chapterId": "", "endingId": "ending_f", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "长安还在，可早已不是旧长安；故人若在，也已不是旧故人。", "text": "长安还在，可早已不是旧长安；故人若在，也已不是旧故人。", "audioSrc": "assets/voice/endings/ending_f/ending_f__ending_text__2.ogg", "hasAudio": true}, {"line_id": "ending_f__ending_text__3", "chapterId": "", "endingId": "ending_f", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "所以此恨不独属于李杨，也不独属于马嵬一夕，它属于那一代人的华年、错失、迟悟与回头无路。", "text": "所以此恨不独属于李杨，也不独属于马嵬一夕，它属于那一代人的华年、错失、迟悟与回头无路。", "audioSrc": "assets/voice/endings/ending_f/ending_f__ending_text__3.ogg", "hasAudio": true}, {"line_id": "ending_g__ending_text__0", "chapterId": "", "endingId": "ending_g", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "若你一路纵宠、纵杨、纵边患，又在马嵬前夜执意夜遁，不肯止乱，也不肯回头，那么最终到来的不会是《长恨歌》式的长久追思，而是一场更快、更乱、几乎无人能讲述清楚的覆灭。", "text": "若你一路纵宠、纵杨、纵边患，又在马嵬前夜执意夜遁，不肯止乱，也不肯回头，那么最终到来的不会是《长恨歌》式的长久追思，而是一场更快、更乱、几乎无人能讲述清楚的覆灭。", "audioSrc": "assets/voice/endings/ending_g/ending_g__ending_text__0.ogg", "hasAudio": true}, {"line_id": "ending_g__ending_text__1", "chapterId": "", "endingId": "ending_g", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "他们或许死在同一段逃亡路上，或许一个先死一个后死，甚至来不及留下任何足以被诗歌保存的诀别。", "text": "他们或许死在同一段逃亡路上，或许一个先死一个后死，甚至来不及留下任何足以被诗歌保存的诀别。", "audioSrc": "assets/voice/endings/ending_g/ending_g__ending_text__1.ogg", "hasAudio": true}, {"line_id": "ending_g__ending_text__2", "chapterId": "", "endingId": "ending_g", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "这个结局没有仙山，没有道士，也没有人替他们把爱情抬高成传奇。", "text": "这个结局没有仙山，没有道士，也没有人替他们把爱情抬高成传奇。", "audioSrc": "assets/voice/endings/ending_g/ending_g__ending_text__2.ogg", "hasAudio": true}, {"line_id": "ending_g__ending_text__3", "chapterId": "", "endingId": "ending_g", "speaker": "旁白", "speakerType": "narrator", "voiceProfile": "narrator", "sourceType": "ending_text", "presentationMode": "voice_only", "subtitleText": "因为当天下塌得太快时，连传说都来不及长成。", "text": "因为当天下塌得太快时，连传说都来不及长成。", "audioSrc": "assets/voice/endings/ending_g/ending_g__ending_text__3.ogg", "hasAudio": true}]};

(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = (ComicGame.utils = ComicGame.utils || {});

  utils.safeArray = function safeArray(value) {
    return Array.isArray(value) ? value : [];
  };

  utils.safeText = function safeText(value) {
    return typeof value === "string" ? value : "";
  };

  utils.safeObject = function safeObject(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  };

  utils.escapeHtml = function escapeHtml(value) {
    return utils
      .safeText(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  utils.clamp = function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  };

  utils.unique = function unique(values) {
    return Array.from(new Set(utils.safeArray(values).filter(Boolean)));
  };

  utils.parseChapterNumber = function parseChapterNumber(chapterId) {
    const match = utils.safeText(chapterId).match(/ch(\d+)/i);
    return match ? Number(match[1]) : 0;
  };

  utils.priorityRank = function priorityRank(priority) {
    const lookup = { highest: 4, high: 3, medium: 2, low: 1 };
    return lookup[utils.safeText(priority)] || 0;
  };

  ComicGame.createStateContainer = function createStateContainer(gameData) {
    const chapters = utils.safeArray(gameData?.chapters);
    const baseState = utils.safeObject(gameData?.state);
    return {
      gameData,
      chapterMap: new Map(chapters.map((chapter) => [chapter.id, chapter])),
      currentChapterId: chapters[0] ? chapters[0].id : null,
      variables: { ...utils.safeObject(baseState.variables) },
      tags: [...utils.safeArray(baseState.tags)],
      pathLog: [],
      lastOutcome: null,
      currentEnding: null,
      systemMessage: "",
    };
  };

  ComicGame.resetState = function resetState(state) {
    const baseState = utils.safeObject(state.gameData?.state);
    const chapters = utils.safeArray(state.gameData?.chapters);
    state.variables = { ...utils.safeObject(baseState.variables) };
    state.tags = [...utils.safeArray(baseState.tags)];
    state.pathLog = [];
    state.lastOutcome = null;
    state.currentEnding = null;
    state.currentChapterId = chapters[0] ? chapters[0].id : null;
    state.systemMessage = "";
    return state;
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = ComicGame.utils;

  function createFallbackEnding(text) {
    return {
      title: text.fallbackEndingTitle,
      theme: text.fallbackEndingTheme,
      ending_text: [text.fallbackEndingText],
    };
  }

  ComicGame.createGameEngine = function createGameEngine(gameData, text) {
    const state = ComicGame.createStateContainer(gameData);
    const fallbackEnding = createFallbackEnding(text);

    function getProject() {
      return utils.safeObject(state.gameData?.project);
    }

    function getChapter(chapterId) {
      return state.chapterMap.get(chapterId || state.currentChapterId) || null;
    }

    function getStatusConfig() {
      return utils.safeArray(getProject().ui?.status_bar_config);
    }

    function hasAllTags(allTags) {
      return utils.safeArray(allTags).every((tag) => state.tags.includes(tag));
    }

    function hasAnyTags(anyTags) {
      const values = utils.safeArray(anyTags);
      return values.length === 0 || values.some((tag) => state.tags.includes(tag));
    }

    function excludesTags(excludeTags) {
      return !utils.safeArray(excludeTags).some((tag) => state.tags.includes(tag));
    }

    function matchNumericBounds(minValues, maxValues) {
      const meetsMin = Object.entries(utils.safeObject(minValues)).every(([key, min]) => {
        return Number(state.variables[key] ?? 0) >= Number(min);
      });
      const meetsMax = Object.entries(utils.safeObject(maxValues)).every(([key, max]) => {
        return Number(state.variables[key] ?? 0) <= Number(max);
      });
      return meetsMin && meetsMax;
    }

    function matchRequiredGroups(groups) {
      return utils.safeArray(groups).every((group) => {
        return utils.safeArray(group).some((tag) => state.tags.includes(tag));
      });
    }

    function matchConditions(conditions) {
      const rule = utils.safeObject(conditions);
      if (rule.fallback) {
        return true;
      }
      return (
        hasAllTags(rule.all_tags) &&
        hasAnyTags(rule.any_tags) &&
        excludesTags(rule.exclude_tags) &&
        matchNumericBounds(rule.min_values, rule.max_values) &&
        matchRequiredGroups(rule.required_groups)
      );
    }

    function resolveScene(chapter) {
      const variants = utils.safeArray(chapter?.scene_variants);
      const matched = variants.find((variant) => matchConditions(variant.conditions));
      if (matched) {
        return matched;
      }
      const defaultScene = variants.find((variant) => variant.id === utils.safeText(chapter?.default_scene));
      return defaultScene || variants[0] || { opening: "" };
    }

    function getAvailableChoices(chapter) {
      return utils.safeArray(chapter?.choices).filter((choice) => matchConditions(choice.conditions));
    }

    function resolveEnding(chapter) {
      const rules = utils.safeArray(chapter?.ending_router?.rules);
      const matchedRule = rules.find((rule) => matchConditions(rule.conditions));
      const endingId = utils.safeText(matchedRule?.ending);
      const ending = utils.safeArray(state.gameData?.endings).find((item) => item.id === endingId);
      return ending || fallbackEnding;
    }

    function getCurrentEnding(chapter) {
      if (!chapter || !utils.safeObject(chapter.ending_router).rules) {
        state.currentEnding = null;
        return null;
      }
      state.currentEnding = state.currentEnding || resolveEnding(chapter);
      return state.currentEnding;
    }

    function setSystemMessage(message) {
      state.systemMessage = utils.safeText(message);
    }

    function restart(message) {
      ComicGame.resetState(state);
      if (message) {
        setSystemMessage(message);
      }
    }

    function applyChoice(choiceId) {
      const chapter = getChapter();
      const choice = getAvailableChoices(chapter).find((item) => item.id === choiceId);
      if (!chapter || !choice) {
        return false;
      }

      Object.entries(utils.safeObject(choice.effects)).forEach(([key, delta]) => {
        const currentValue = Number(state.variables[key] ?? 0);
        state.variables[key] = currentValue + Number(delta);
      });

      utils.safeArray(choice.tags).forEach((tag) => {
        if (!state.tags.includes(tag)) {
          state.tags.push(tag);
        }
      });

      state.pathLog.push({
        chapterId: utils.safeText(chapter.id),
        chapterTitle: utils.safeText(chapter.title) || utils.safeText(chapter.id),
        choiceText: utils.safeText(choice.text) || text.unnamedChoice,
        tags: utils.safeArray(choice.tags),
      });

      state.lastOutcome = {
        resultText: utils.safeText(choice.result_text),
        resultNarrative: utils.safeText(choice.on_select_narrative),
      };

      const nextChapterId = utils.safeText(choice.next);
      state.currentEnding = null;
      if (!nextChapterId) {
        state.currentChapterId = null;
        setSystemMessage(text.missingNext);
        return true;
      }

      state.currentChapterId = nextChapterId;
      setSystemMessage("");
      return true;
    }

    function getRenderState() {
      const chapter = getChapter();
      const scene = chapter ? resolveScene(chapter) : null;
      const availableChoices = chapter ? getAvailableChoices(chapter) : [];
      const ending = chapter ? getCurrentEnding(chapter) : null;
      return {
        project: getProject(),
        chapter,
        scene,
        availableChoices,
        ending,
        statusConfig: getStatusConfig(),
        variables: { ...state.variables },
        tags: [...state.tags],
        pathLog: [...state.pathLog],
        lastOutcome: state.lastOutcome ? { ...state.lastOutcome } : null,
        systemMessage: state.systemMessage,
        currentChapterId: state.currentChapterId,
        isFlowEnded: !chapter,
      };
    }

    return {
      state,
      getRenderState,
      applyChoice,
      restart,
    };
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});

  async function fetchJson(paths) {
    const errors = [];
    for (const path of paths) {
      try {
        const response = await fetch(path, { cache: "no-store" });
        if (!response.ok) {
          errors.push(`${path}: HTTP ${response.status}`);
          continue;
        }
        return await response.json();
      } catch (error) {
        errors.push(`${path}: ${error.message}`);
      }
    }
    throw new Error(errors.join(" | "));
  }

  ComicGame.loadGameData = async function loadGameData() {
    if (window.__GAME_DATA__) {
      return window.__GAME_DATA__;
    }
    return fetchJson(["data/game.json", "data/script.json"]);
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = ComicGame.utils;

  const CHARACTER_PROFILES = {
    li_longji: {
      display_name: "李隆基",
      summary: "大唐天子。盛世由他开启，也由他亲手看着裂缝一点点张开。",
    },
    yang_yuhuan: {
      display_name: "杨玉环",
      summary: "贵妃。她既是帝王挚爱，也是整部故事里最难被命运放过的人。",
    },
    gao_lishi: {
      display_name: "高力士",
      summary: "内廷重臣。谨慎、克制，总在风暴逼近时替众人收束残局。",
    },
    shen_ci: {
      display_name: "沈辞",
      summary: "文臣与记录者。他像旁观者，却总在关键处为时代留下证词。",
    },
    yang_guozhong: {
      display_name: "杨国忠",
      summary: "权臣。杨氏外溢的权势在他身上最锋利，也最容易招来众怒。",
    },
    an_lushan: {
      display_name: "安禄山",
      summary: "边镇重将。表面的恭顺之下，始终埋着更大的危险。",
    },
  };

  async function fetchJson(paths) {
    const errors = [];
    for (const path of paths) {
      try {
        const response = await fetch(path, { cache: "no-store" });
        if (!response.ok) {
          errors.push(`${path}: HTTP ${response.status}`);
          continue;
        }
        return await response.json();
      } catch (error) {
        errors.push(`${path}: ${error.message}`);
      }
    }
    throw new Error(errors.join(" | "));
  }

  function normalizeAsset(asset) {
    const folder = utils.safeText(asset.folder);
    return {
      ...asset,
      image_path: utils.safeText(asset.image_path) || (folder ? `${folder}image.png` : ""),
      thumb_path: utils.safeText(asset.thumb_path) || (folder ? `${folder}thumb.png` : ""),
    };
  }

  function resolveReferenceAsset(reference, assetMap) {
    const assetId = utils.safeText(reference.asset_id);
    const manifestAsset = assetMap.get(assetId);
    if (manifestAsset) {
      return manifestAsset;
    }

    return {
      id: assetId || utils.safeText(reference.image_path),
      title: utils.safeText(reference.title) || assetId,
      type: "character",
      chapter: null,
      characters: [utils.safeText(reference.character)].filter(Boolean),
      image_path: utils.safeText(reference.image_path),
      thumb_path: utils.safeText(reference.thumb_path) || utils.safeText(reference.image_path),
      reference_key: "",
    };
  }

  function createRegistry(manifest, referenceRegistry) {
    const assets = utils.safeArray(manifest.assets).map(normalizeAsset);
    const assetMap = new Map(assets.map((asset) => [asset.id, asset]));
    const references = utils.safeObject(referenceRegistry.references);
    const characterAssets = assets.filter((asset) => asset.type === "character");
    const scenesByChapter = new Map();

    assets
      .filter((asset) => asset.type === "scene")
      .forEach((asset) => {
        const chapterKey = utils.safeText(asset.chapter);
        if (!chapterKey) {
          return;
        }
        const bucket = scenesByChapter.get(chapterKey) || [];
        bucket.push(asset);
        scenesByChapter.set(chapterKey, bucket);
      });

    scenesByChapter.forEach((bucket) => {
      bucket.sort((left, right) => utils.priorityRank(right.priority) - utils.priorityRank(left.priority));
    });

    function resolveAsset(assetIdOrPath) {
      const key = utils.safeText(assetIdOrPath);
      if (!key) {
        return null;
      }
      if (assetMap.has(key)) {
        return assetMap.get(key);
      }
      if (references[key]) {
        return { ...resolveReferenceAsset(references[key], assetMap), reference_key: key };
      }
      if (/[\\/]/.test(key) || /\.(png|jpe?g|webp)$/i.test(key)) {
        return {
          id: key,
          title: key.split(/[\\/]/).pop(),
          type: "external",
          chapter: null,
          characters: [],
          image_path: key,
          thumb_path: key,
          reference_key: "",
        };
      }
      return null;
    }

    function findSceneAsset(chapterId) {
      const bucket = scenesByChapter.get(utils.safeText(chapterId)) || [];
      return bucket[0] || null;
    }

    function preferredReferenceKeys(character, chapterId) {
      const chapterNo = utils.parseChapterNumber(chapterId);
      switch (character) {
        case "li_longji":
          if (chapterNo >= 16) {
            return [
              "li_longji_ref_v3_late",
              "li_longji_ref_v2_late",
              "char_li_longji_aged",
              "li_longji_ref_v3_casual",
              "li_longji_ref",
            ];
          }
          if (chapterNo === 5 || chapterNo === 9) {
            return [
              "li_longji_ref_v3_formal",
              "li_longji_ref_v3_casual",
              "li_longji_ref_v2_main",
              "li_longji_ref",
            ];
          }
          return [
            "li_longji_ref_v3_casual",
            "li_longji_ref_v3_formal",
            "li_longji_ref_v2_main",
            "li_longji_ref",
          ];
        case "yang_yuhuan":
          if (chapterNo >= 16) {
            return [
              "yang_yuhuan_ref_v3_fall",
              "yang_yuhuan_ref_v2_fall",
              "char_yang_yuhuan_sad",
              "yang_yuhuan_ref",
            ];
          }
          if (chapterNo === 5 || chapterNo === 9) {
            return [
              "yang_yuhuan_ref_v3_formal",
              "yang_yuhuan_ref_v3_casual",
              "yang_yuhuan_ref_v2_main",
              "yang_yuhuan_ref",
            ];
          }
          return [
            "yang_yuhuan_ref_v3_casual",
            "yang_yuhuan_ref_v3_formal",
            "yang_yuhuan_ref_v2_main",
            "yang_yuhuan_ref",
          ];
        case "gao_lishi":
          return ["gao_lishi_ref_v2_main", "gao_lishi_ref"];
        case "shen_ci":
          return ["shen_ci_ref_v2_main", "shen_ci_ref"];
        case "yang_guozhong":
          return ["yang_guozhong_ref"];
        case "an_lushan":
          return ["an_lushan_ref"];
        default:
          return [];
      }
    }

    function fallbackCharacterAsset(character) {
      return (
        characterAssets
          .filter((asset) => utils.safeArray(asset.characters).includes(character))
          .sort((left, right) => utils.priorityRank(right.priority) - utils.priorityRank(left.priority))[0] || null
      );
    }

    function pickCharacterAsset(character, chapterId) {
      const keys = preferredReferenceKeys(character, chapterId);
      for (const key of keys) {
        const reference = references[key];
        if (!reference) {
          continue;
        }
        const asset = resolveReferenceAsset(reference, assetMap);
        if (asset) {
          return { ...asset, reference_key: key };
        }
      }
      return fallbackCharacterAsset(character);
    }

    function getChapterCharacters(chapterId) {
      const sceneAsset = findSceneAsset(chapterId);
      return utils.unique(sceneAsset?.characters || []);
    }

    function getCharacterProfile(characterId, chapterId) {
      const profile = CHARACTER_PROFILES[characterId] || {
        display_name: characterId,
        summary: "该角色已经进入故事，但暂未补充人物摘要。",
      };
      const portrait = pickCharacterAsset(characterId, chapterId);
      return {
        character_id: characterId,
        display_name: profile.display_name,
        summary: profile.summary,
        portrait_asset_id: utils.safeText(portrait?.id),
        image_path: utils.safeText(portrait?.image_path),
        thumb_path: utils.safeText(portrait?.thumb_path || portrait?.image_path),
      };
    }

    return {
      assets,
      resolveAsset,
      findSceneAsset,
      pickCharacterAsset,
      getChapterCharacters,
      getCharacterProfile,
    };
  }

  ComicGame.loadAssetRegistry = async function loadAssetRegistry() {
    const manifest =
      window.__ASSET_MANIFEST__ ||
      (await fetchJson(["data/art_assets_manifest_v2.json", "data/art_assets_manifest.json"]));
    const referenceRegistry =
      window.__REFERENCE_REGISTRY__ || (await fetchJson(["data/reference_registry.json"]));
    return createRegistry(manifest, referenceRegistry);
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = ComicGame.utils;

  async function fetchJson(paths) {
    const errors = [];
    for (const path of paths) {
      try {
        const response = await fetch(path, { cache: "no-store" });
        if (!response.ok) {
          errors.push(`${path}: HTTP ${response.status}`);
          continue;
        }
        return await response.json();
      } catch (error) {
        errors.push(`${path}: ${error.message}`);
      }
    }
    throw new Error(errors.join(" | "));
  }

  const CHARACTER_LABELS = {
    li_longji: ["李隆基", "玄宗", "皇帝", "君王", "陛下", "圣人"],
    yang_yuhuan: ["杨玉环", "贵妃", "玉环", "娘子"],
    gao_lishi: ["高力士", "高公公", "公公"],
    shen_ci: ["沈辞"],
    yang_guozhong: ["杨国忠"],
    an_lushan: ["安禄山"],
  };

  function speakerToCharacterId(speaker) {
    const value = utils.safeText(speaker);
    const mapping = {
      李隆基: "li_longji",
      杨玉环: "yang_yuhuan",
      高力士: "gao_lishi",
      沈辞: "shen_ci",
      杨国忠: "yang_guozhong",
      安禄山: "an_lushan",
    };
    return mapping[value] || "";
  }

  function inferCharactersFromText(text) {
    const content = utils.safeText(text);
    return Object.entries(CHARACTER_LABELS)
      .filter(([, labels]) => labels.some((label) => content.includes(label)))
      .map(([characterId]) => characterId);
  }

  function getSpeakerType(speaker) {
    return utils.safeText(speaker) === "旁白" ? "narrator" : "character";
  }

  function getPresentationMode(sourceType, speaker) {
    if (sourceType === "dialogue") {
      return getSpeakerType(speaker) === "narrator" ? "voice_only" : "subtitle";
    }
    return "voice_only";
  }

  function createLineEntry(options) {
    const text = utils.safeText(options.text);
    if (!text) {
      return null;
    }

    const speaker = utils.safeText(options.speaker) || "旁白";
    const sourceType = utils.safeText(options.sourceType) || "narrative";
    const speakerType = getSpeakerType(speaker);
    const presentationMode =
      utils.safeText(options.presentationMode) || getPresentationMode(sourceType, speaker);

    return {
      line_id: utils.safeText(options.lineId),
      text,
      subtitleText: utils.safeText(options.subtitleText) || text,
      speaker,
      speakerType,
      sourceType,
      presentationMode,
    };
  }

  function resolveTextRefs(ref, renderState) {
    const key = utils.safeText(ref);
    const chapterId = utils.safeText(renderState.chapter?.id);
    if (!key) {
      return [];
    }

    if (key === "opening") {
      const sceneId = utils.safeText(renderState.scene?.id) || "default_scene";
      return [
        createLineEntry({
          lineId: `${chapterId}__scene__${sceneId}__opening`,
          text: utils.safeText(renderState.scene?.opening),
          sourceType: "opening",
        }),
      ].filter(Boolean);
    }

    if (key === "choice_result") {
      return [
        createLineEntry({
          lineId: `${chapterId}__last_outcome__result`,
          text: utils.safeText(renderState.lastOutcome?.resultText),
          sourceType: "choice_result",
        }),
      ].filter(Boolean);
    }

    if (key === "choice_narrative") {
      return [
        createLineEntry({
          lineId: `${chapterId}__last_outcome__narrative`,
          text: utils.safeText(renderState.lastOutcome?.resultNarrative),
          sourceType: "choice_narrative",
        }),
      ].filter(Boolean);
    }

    if (key === "ending_all") {
      const endingId = utils.safeText(renderState.ending?.id) || chapterId;
      return utils.safeArray(renderState.ending?.ending_text)
        .map((text, index) =>
          createLineEntry({
            lineId: `${endingId}__ending_text__${index}`,
            text,
            sourceType: "ending_text",
          })
        )
        .filter(Boolean);
    }

    const narrativeMatch = key.match(/^narrative\[(\d+)\]$/i);
    if (narrativeMatch) {
      const index = Number(narrativeMatch[1]);
      return [
        createLineEntry({
          lineId: `${chapterId}__narrative__${index}`,
          text: utils.safeText(utils.safeArray(renderState.chapter?.narrative)[index]),
          sourceType: "narrative",
        }),
      ].filter(Boolean);
    }

    const endingMatch = key.match(/^ending_text\[(\d+)\]$/i);
    if (endingMatch) {
      const index = Number(endingMatch[1]);
      const endingId = utils.safeText(renderState.ending?.id) || chapterId;
      return [
        createLineEntry({
          lineId: `${endingId}__ending_text__${index}`,
          text: utils.safeText(utils.safeArray(renderState.ending?.ending_text)[index]),
          sourceType: "ending_text",
        }),
      ].filter(Boolean);
    }

    return [];
  }

  function resolveDialogueRefs(ref, renderState) {
    const key = utils.safeText(ref);
    const chapterId = utils.safeText(renderState.chapter?.id);
    if (!key) {
      return [];
    }

    if (key === "dialogue_all") {
      return utils.safeArray(renderState.chapter?.dialogue)
        .map((item, index) =>
          createLineEntry({
            lineId: `${chapterId}__dialogue__${index}`,
            speaker: utils.safeText(item?.speaker) || "旁白",
            text: utils.safeText(item?.text),
            sourceType: "dialogue",
          })
        )
        .filter(Boolean);
    }

    const dialogueMatch = key.match(/^dialogue\[(\d+)\]$/i);
    if (!dialogueMatch) {
      return [];
    }

    const index = Number(dialogueMatch[1]);
    const item = utils.safeArray(renderState.chapter?.dialogue)[index];
    if (!item) {
      return [];
    }

    return [
      createLineEntry({
        lineId: `${chapterId}__dialogue__${index}`,
        speaker: utils.safeText(item.speaker) || "旁白",
        text: utils.safeText(item.text),
        sourceType: "dialogue",
      }),
    ].filter(Boolean);
  }

  function collectCaptionEntries(refs, renderState) {
    return utils.safeArray(refs)
      .flatMap((ref) => resolveTextRefs(ref, renderState))
      .filter(Boolean);
  }

  function collectDialogues(refs, renderState) {
    return utils.safeArray(refs)
      .flatMap((ref) => resolveDialogueRefs(ref, renderState))
      .filter((item) => item && item.text);
  }

  function inferActCharacters(captionEntries, dialogueEntries, descriptor) {
    const dialogueCharacters = utils
      .safeArray(dialogueEntries)
      .map((entry) => speakerToCharacterId(entry.speaker))
      .filter(Boolean);
    const mentionCharacters = utils.unique(
      utils
        .safeArray(captionEntries)
        .flatMap((entry) => inferCharactersFromText(entry.text || entry.subtitleText))
        .filter(Boolean)
    );
    const forcedSceneOnly = utils.safeText(descriptor?.kind) === "scene" && dialogueCharacters.length === 0;
    return {
      resolvedCharacters: utils.unique(dialogueCharacters.concat(mentionCharacters)),
      primaryCharacter: forcedSceneOnly
        ? ""
        : dialogueCharacters[0] || (mentionCharacters.length === 1 ? mentionCharacters[0] : ""),
      sceneOnly: forcedSceneOnly,
    };
  }

  function resolveExpectedAsset(chapterId, sceneAsset, primaryCharacter, assetRegistry) {
    if (primaryCharacter) {
      return assetRegistry.pickCharacterAsset(primaryCharacter, chapterId) || sceneAsset || null;
    }
    return sceneAsset || null;
  }

  function getActMapEntry(actCharacterMap, chapterId, actId) {
    return utils.safeArray(actCharacterMap?.chapters?.[chapterId]?.acts).find((entry) => {
      return utils.safeText(entry.actId) === utils.safeText(actId);
    });
  }

  function normalizeAct(descriptor, index, renderState, assetRegistry, sceneAsset, chapterId, actCharacterMap) {
    const captionEntries = collectCaptionEntries(descriptor.caption_refs, renderState);
    const dialogueEntries = collectDialogues(descriptor.dialogue_refs, renderState);
    const inferred = inferActCharacters(captionEntries, dialogueEntries, descriptor);
    const mapEntry = getActMapEntry(actCharacterMap, chapterId, descriptor.id);
    const expectedAsset =
      assetRegistry.resolveAsset(mapEntry?.expectedAssetId) ||
      resolveExpectedAsset(
        chapterId,
        sceneAsset,
        utils.safeText(mapEntry?.expectedAssetType) === "scene" ? "" : mapEntry?.primaryCharacter || inferred.primaryCharacter,
        assetRegistry
      ) ||
      assetRegistry.resolveAsset(descriptor.asset_id) ||
      sceneAsset ||
      assetRegistry.pickCharacterAsset(utils.safeArray(sceneAsset?.characters)[0], chapterId);
    const fallbackCaptionText =
      !utils.safeArray(descriptor.caption_refs).length && !utils.safeArray(descriptor.dialogue_refs).length
        ? utils.safeText(descriptor.caption)
        : "";

    return {
      id: utils.safeText(descriptor.id) || `${chapterId}-act-${index + 1}`,
      title: utils.safeText(descriptor.title) || `第 ${index + 1} 幕`,
      kind:
        utils.safeText(mapEntry?.expectedAssetType) ||
        utils.safeText(descriptor.kind) ||
        (inferred.sceneOnly ? "scene" : expectedAsset?.type === "character" ? "character" : "scene"),
      asset_id: utils.safeText(mapEntry?.expectedAssetId) || utils.safeText(expectedAsset?.id),
      image_path: utils.safeText(expectedAsset?.image_path),
      thumb_path: utils.safeText(expectedAsset?.thumb_path || expectedAsset?.image_path),
      caption: utils.safeText(descriptor.caption),
      caption_refs: utils.safeArray(descriptor.caption_refs),
      dialogue_refs: utils.safeArray(descriptor.dialogue_refs),
      caption_entries: captionEntries,
      caption_texts: captionEntries
        .filter((entry) => entry.presentationMode === "subtitle")
        .map((entry) => entry.subtitleText)
        .filter(Boolean),
      fallback_caption_texts: fallbackCaptionText ? [fallbackCaptionText] : [],
      dialogue: dialogueEntries.filter((entry) => entry.presentationMode === "subtitle"),
      voice_entries: captionEntries.concat(dialogueEntries),
      transition: utils.safeText(descriptor.transition) || "drift",
      auto_advance_ms: Number(descriptor.auto_advance_ms || 0),
      resolved_characters: utils.safeArray(mapEntry?.resolvedCharacters).length
        ? utils.safeArray(mapEntry.resolvedCharacters)
        : inferred.resolvedCharacters,
      primary_character: utils.safeText(mapEntry?.primaryCharacter) || inferred.primaryCharacter,
      expected_asset_type:
        utils.safeText(mapEntry?.expectedAssetType) ||
        (inferred.sceneOnly ? "scene" : expectedAsset?.type === "character" ? "character" : "scene"),
      resolved_asset_id: utils.safeText(mapEntry?.expectedAssetId) || utils.safeText(expectedAsset?.id),
    };
  }

  function buildAutoDescriptors(renderState, assetRegistry, config) {
    const chapterId = utils.safeText(renderState.chapter?.id);
    const sceneAsset = assetRegistry.findSceneAsset(chapterId);
    const narrativeCount = utils.safeArray(renderState.chapter?.narrative).length;
    const dialogueCount = utils.safeArray(renderState.chapter?.dialogue).length;
    const firstNarrativeIndex = 0;
    const midNarrativeIndex = narrativeCount > 1 ? 1 : 0;
    const lastNarrativeIndex = Math.max(0, narrativeCount - 1);
    const lastDialogueIndex = Math.max(0, dialogueCount - 1);

    return [
      {
        id: `${chapterId}-act-1`,
        title: "开场幕",
        kind: "scene",
        asset_id: utils.safeText(sceneAsset?.id),
        caption: "故事先从这一眼、这一帧、这一阵风开始。",
        caption_refs: ["opening"],
        dialogue_refs: [],
        transition: "drift",
      },
      {
        id: `${chapterId}-act-2`,
        title: dialogueCount ? "人物幕" : "推进幕",
        kind: dialogueCount ? "character" : "scene",
        asset_id: utils.safeText(sceneAsset?.id),
        caption: "人物心意开始显形，局势也顺着这一刻转向。",
        caption_refs:
          narrativeCount > 1
            ? [`narrative[${firstNarrativeIndex}]`, `narrative[${midNarrativeIndex}]`]
            : ["narrative[0]"],
        dialogue_refs: dialogueCount ? ["dialogue[0]"] : [],
        transition: "push",
      },
      {
        id: `${chapterId}-act-3`,
        title: renderState.ending ? "终幕" : "抉择幕",
        kind: dialogueCount ? "character" : "scene",
        asset_id: utils.safeText(sceneAsset?.id),
        caption: renderState.ending ? "所有选择都会在这里回响。" : "故事已经来到你必须作答的地方。",
        caption_refs: renderState.ending ? ["ending_all"] : [`narrative[${lastNarrativeIndex}]`],
        dialogue_refs: dialogueCount > 1 ? [`dialogue[${lastDialogueIndex}]`] : dialogueCount ? ["dialogue[0]"] : [],
        transition: renderState.ending ? "hold" : "zoom",
      },
    ];
  }

  function createChoicePrompt(renderState, config) {
    if (renderState.ending) {
      return "终章不再由你点选，而会根据此前的倾斜自动结算。";
    }
    return utils.safeText(config.choice_prompt) || "轻触选项，让这一章向你愿意承担的方向倾斜。";
  }

  ComicGame.loadComicPanelMap = async function loadComicPanelMap() {
    return window.__COMIC_PANEL_MAP__ || (await fetchJson(["data/comic_panel_map.json"]));
  };

  ComicGame.loadActCharacterMap = async function loadActCharacterMap() {
    return window.__ACT_CHARACTER_MAP__ || (await fetchJson(["data/act-character-map.json"]));
  };

  ComicGame.createStoryDeck = function createStoryDeck(renderState, assetRegistry, panelMap, actCharacterMap) {
    if (!renderState.chapter) {
      return {
        structure: "ended",
        coverAssetId: "",
        choicePrompt: "",
        acts: [],
      };
    }

    const chapterId = utils.safeText(renderState.chapter.id);
    const sceneAsset = assetRegistry.findSceneAsset(chapterId);
    const config = utils.safeObject(panelMap?.chapters?.[chapterId]);
    const descriptors = utils.safeArray(config.acts).length
      ? utils.safeArray(config.acts)
      : buildAutoDescriptors(renderState, assetRegistry, config);

    const acts = descriptors
      .map((descriptor, index) =>
        normalizeAct(descriptor, index, renderState, assetRegistry, sceneAsset, chapterId, actCharacterMap)
      )
      .slice(0, 4);

    return {
      structure: utils.safeText(config.structure) || (utils.safeArray(config.acts).length ? "manual_4" : "auto_3"),
      coverAssetId: utils.safeText(config.cover_asset_id) || utils.safeText(sceneAsset?.id),
      choicePrompt: createChoicePrompt(renderState, config),
      acts,
    };
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});

  const TONE_FALLBACKS = [
    "https://cdn.staticfile.net/tone/14.8.49/Tone.min.js",
    "https://cdn.bootcdn.net/ajax/libs/tone/14.8.49/Tone.min.js",
    "https://unpkg.com/tone@14.8.49/build/Tone.js",
  ];

  function loadScriptSequentially(urls, index, resolve, reject) {
    if (window.Tone) {
      resolve("already-loaded");
      return;
    }
    if (index >= urls.length) {
      reject(new Error("Tone.js failed to load from all CDN sources."));
      return;
    }

    const script = document.createElement("script");
    script.src = urls[index];
    script.async = true;
    script.dataset.codexAudio = "tone";
    script.onload = function onload() {
      if (window.Tone) {
        console.info("[audio] Tone.js loaded from", urls[index]);
        resolve(urls[index]);
        return;
      }
      script.remove();
      loadScriptSequentially(urls, index + 1, resolve, reject);
    };
    script.onerror = function onerror() {
      console.warn("[audio] failed loading Tone.js from", urls[index]);
      script.remove();
      loadScriptSequentially(urls, index + 1, resolve, reject);
    };
    document.head.appendChild(script);
  }

  ComicGame.loadToneLibrary = function loadToneLibrary() {
    if (window.Tone) {
      return Promise.resolve("already-loaded");
    }
    if (ComicGame.__tonePromise) {
      return ComicGame.__tonePromise;
    }

    ComicGame.__tonePromise = new Promise((resolve, reject) => {
      loadScriptSequentially(TONE_FALLBACKS, 0, resolve, reject);
    }).catch((error) => {
      console.warn("[audio] Tone.js unavailable, BGM disabled.", error.message);
      throw error;
    });

    return ComicGame.__tonePromise;
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = ComicGame.utils;

  const TRACKS = {
    guanqin: {
      label: "古琴清引",
      src: "assets/audio/guanqin.ogg",
      volume: 0.34,
    },
    yangguan: {
      label: "阳关三叠",
      src: "assets/audio/guqin-yangguan-sandie.ogg",
      volume: 0.38,
    },
  };

  const BGM_MAP = {
    soft_guqin: "guanqin",
    court_banquet: "guanqin",
    whispers: "guanqin",
    hot_spring_night: "guanqin",
    nichang: "yangguan",
    court_edict: "guanqin",
    drum_far: "yangguan",
    uneasy_night: "guanqin",
    urgent_report: "yangguan",
    city_tension: "yangguan",
    music_breaks: "yangguan",
    war_close: "yangguan",
    escape_night: "yangguan",
    muddy_road: "guanqin",
    military_grudge: "yangguan",
    before_dawn: "guanqin",
    mutiny: "yangguan",
    silent_king: "guanqin",
    farewell: "yangguan",
    dust_after: "guanqin",
    late_regret: "yangguan",
    legend_or_truth: "guanqin",
    searching_spirit: "guanqin",
    ending: "yangguan",
  };

  function setButtonState(button, status, themeLabel) {
    if (!button) {
      return;
    }

    button.dataset.audioState = status;
    button.setAttribute("aria-pressed", String(status === "乐开"));

    const labelNode = button.querySelector(".audio-toggle-label");
    if (labelNode) {
      labelNode.textContent = status;
    }

    const themeNode = button.querySelector(".audio-toggle-theme");
    if (themeNode) {
      themeNode.textContent = themeLabel || "古风纯乐";
    }
  }

  ComicGame.createBgmManager = function createBgmManager() {
    let button = null;
    let audio = null;
    let isMuted = false;
    let unlocked = false;
    let duckFactor = 1;
    let desiredTrackId = "";
    let currentTrackId = "";
    let currentTheme = "古风纯乐";

    function ensureAudio() {
      if (audio) {
        return audio;
      }

      audio = document.createElement("audio");
      audio.loop = true;
      audio.preload = "auto";
      audio.playsInline = true;
      audio.crossOrigin = "anonymous";
      audio.style.display = "none";
      document.body.appendChild(audio);
      return audio;
    }

    function applyVolume() {
      if (!audio || !currentTrackId || !TRACKS[currentTrackId]) {
        return;
      }
      audio.volume = TRACKS[currentTrackId].volume * duckFactor;
    }

    function syncButton() {
      if (!button) {
        return;
      }

      if (isMuted) {
        setButtonState(button, "静音", currentTheme);
      } else if (!unlocked) {
        setButtonState(button, "启乐", currentTheme);
      } else if (currentTrackId) {
        setButtonState(button, "乐开", currentTheme);
      } else {
        setButtonState(button, "候乐", currentTheme);
      }
    }

    async function playDesiredTrack() {
      if (isMuted || !unlocked || !desiredTrackId) {
        syncButton();
        return;
      }

      const track = TRACKS[desiredTrackId];
      if (!track) {
        currentTrackId = "";
        syncButton();
        return;
      }

      const player = ensureAudio();
      if (currentTrackId !== desiredTrackId || !player.src) {
        player.src = track.src;
        currentTrackId = desiredTrackId;
      }
      applyVolume();

      try {
        await player.play();
      } catch (error) {
        console.warn("[audio] local BGM play failed:", error.message);
        unlocked = false;
      }
      syncButton();
    }

    return {
      attachToggle(target) {
        button = target;
        syncButton();
      },
      async notifyInteraction() {
        if (unlocked || isMuted) {
          return;
        }
        unlocked = true;
        await playDesiredTrack();
      },
      async updateChapter(chapter) {
        const bgmKey = utils.safeText(chapter?.ui?.bgm) || "soft_guqin";
        desiredTrackId = BGM_MAP[bgmKey] || "guanqin";
        currentTheme = TRACKS[desiredTrackId]?.label || "古风纯乐";
        if (unlocked && !isMuted) {
          await playDesiredTrack();
        } else {
          syncButton();
        }
      },
      async toggleMute() {
        isMuted = !isMuted;
        const player = ensureAudio();
        if (isMuted) {
          player.pause();
        } else {
          unlocked = true;
          await playDesiredTrack();
        }
        syncButton();
      },
      setDucking(active) {
        duckFactor = active ? 0.35 : 1;
        applyVolume();
      },
      getThemeLabel() {
        return currentTheme;
      },
      isAvailable() {
        return true;
      },
    };
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});

  const DEFAULT_MANIFEST = {
    version: "1.0.0",
    profiles: {
      narrator: { volume: 0.98 },
      yang_yuhuan: { volume: 1 },
      li_longji: { volume: 1 },
      gao_lishi: { volume: 1 },
      shen_ci: { volume: 1 },
      court_lady: { volume: 0.96 },
      attendant: { volume: 0.96 },
      soldier: { volume: 1 },
      general: { volume: 1 },
      taoist: { volume: 0.96 },
      fallback: { volume: 1 },
    },
    entries: [],
  };

  function safeArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function safeObject(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }

  function safeText(value) {
    if (value === null || value === undefined) {
      return "";
    }
    return String(value).trim();
  }

  async function fetchManifest(paths) {
    const errors = [];
    for (const path of paths) {
      try {
        const response = await fetch(path, { cache: "no-store" });
        if (!response.ok) {
          errors.push(`${path}: HTTP ${response.status}`);
          continue;
        }
        return await response.json();
      } catch (error) {
        errors.push(`${path}: ${error.message}`);
      }
    }
    throw new Error(errors.join(" | "));
  }

  function normalizeKey(value) {
    return safeText(value).toLowerCase().replace(/[^a-z0-9]+/g, "_");
  }

  function speakerToProfileKey(speaker) {
    const normalized = normalizeKey(speaker);
    const aliases = {
      "": "fallback",
      narrator: "narrator",
      "旁白": "narrator",
      yang_yuhuan: "yang_yuhuan",
      li_longji: "li_longji",
      gao_lishi: "gao_lishi",
      shen_ci: "shen_ci",
      "宫人": "court_lady",
      "内侍": "attendant",
      "军士": "soldier",
      "军中将领": "general",
      "道士": "taoist",
    };
    return aliases[safeText(speaker)] || aliases[normalized] || normalized || "fallback";
  }

  ComicGame.loadVoiceManifest = async function loadVoiceManifest() {
    try {
      return await fetchManifest(["data/voice-manifest.json"]);
    } catch (_error) {
      return window.__VOICE_MANIFEST__ || DEFAULT_MANIFEST;
    }
  };

  ComicGame.createVoiceManager = function createVoiceManager() {
    let manifest = DEFAULT_MANIFEST;
    let entryMap = new Map();
    let bgmManager = null;
    let audio = null;
    let enabled = true;
    let autoPlay = true;
    let unlocked = false;
    let showNarrationSubtitles = false;
    let currentLineId = "";
    let currentSpeaker = "";
    let queueKey = "";
    let queue = [];
    let queueIndex = 0;
    let playToken = 0;
    let isPlaying = false;
    let controlRefs = {};

    function ensureAudio() {
      if (audio) {
        return audio;
      }

      audio = document.createElement("audio");
      audio.preload = "auto";
      audio.style.display = "none";
      audio.playsInline = true;
      document.body.appendChild(audio);
      return audio;
    }

    function rebuildEntryMap() {
      entryMap = new Map();
      safeArray(manifest.entries).forEach((entry) => {
        const lineId = safeText(entry.line_id);
        if (lineId) {
          entryMap.set(lineId, entry);
        }
      });
    }

    function syncControls() {
      if (controlRefs.voiceEnabled) {
        controlRefs.voiceEnabled.checked = enabled;
      }
      if (controlRefs.narrationSubtitles) {
        controlRefs.narrationSubtitles.checked = showNarrationSubtitles;
      }
    }

    function setBgmDucking(active) {
      if (bgmManager && typeof bgmManager.setDucking === "function") {
        bgmManager.setDucking(active);
      }
    }

    function getProfileForEntry(entry) {
      const profiles = safeObject(manifest.profiles);
      const key = speakerToProfileKey(entry.speaker);
      return profiles[key] || profiles.fallback || DEFAULT_MANIFEST.profiles.fallback;
    }

    function getManifestEntry(entry) {
      return entryMap.get(safeText(entry.line_id)) || {};
    }

    function stopAudio() {
      if (!audio) {
        return;
      }
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }

    function clearPlaybackState() {
      isPlaying = false;
      currentLineId = "";
      currentSpeaker = "";
      setBgmDucking(false);
    }

    function stopCurrentPlayback(resetQueue) {
      playToken += 1;
      stopAudio();
      if (resetQueue) {
        queue = [];
        queueIndex = 0;
        queueKey = "";
      }
      clearPlaybackState();
    }

    function playAudioSource(src, entry, token) {
      const player = ensureAudio();
      const profile = getProfileForEntry(entry);
      player.onended = () => {
        if (token !== playToken) {
          return;
        }
        playNext(token);
      };
      player.onerror = () => {
        if (token !== playToken) {
          return;
        }
        playNext(token);
      };
      player.src = src;
      player.volume = Number(profile.volume || 1);
      player.play().catch(() => playNext(token));
    }

    function playNext(token) {
      if (token !== playToken || !enabled || !unlocked || !autoPlay) {
        clearPlaybackState();
        return;
      }

      const entry = queue[queueIndex];
      if (!entry) {
        clearPlaybackState();
        return;
      }

      currentLineId = safeText(entry.line_id);
      currentSpeaker = safeText(entry.speaker);
      isPlaying = true;
      setBgmDucking(true);
      queueIndex += 1;

      const manifestEntry = getManifestEntry(entry);
      const audioSrc = safeText(manifestEntry.audioSrc || manifestEntry.audio_src);
      const hasAudio = Boolean(manifestEntry.hasAudio || manifestEntry.has_audio);
      if (!audioSrc || !hasAudio) {
        playNext(token);
        return;
      }

      playAudioSource(audioSrc, entry, token);
    }

    function buildSceneQueue(payload) {
      const renderState = safeObject(payload.renderState);
      const currentAct = safeObject(payload.currentAct);
      const items = [];
      const isFirstAct = Number(payload.currentActIndex || 0) === 0;

      if (isFirstAct) {
        const outcomeNarrative = safeText(renderState.lastOutcome?.resultNarrative);
        if (outcomeNarrative) {
          items.push({
            line_id: `${safeText(renderState.chapter?.id)}__choice__${safeArray(renderState.pathLog).length}__narrative`,
            speaker: "旁白",
            speakerType: "narrator",
            sourceType: "choice_narrative",
            presentationMode: "voice_only",
            subtitleText: outcomeNarrative,
            text: outcomeNarrative,
          });
        }
      }

      return items.concat(safeArray(currentAct.voice_entries));
    }

    return {
      attachControls(controls) {
        controlRefs = controls || {};
        syncControls();
      },
      attachBgmManager(manager) {
        bgmManager = manager;
      },
      async setManifest(nextManifest) {
        manifest = Object.assign({}, DEFAULT_MANIFEST, safeObject(nextManifest));
        manifest.profiles = Object.assign({}, DEFAULT_MANIFEST.profiles, safeObject(manifest.profiles));
        manifest.entries = safeArray(manifest.entries);
        rebuildEntryMap();
      },
      async notifyInteraction() {
        unlocked = true;
        if (enabled && autoPlay && queue.length && !isPlaying) {
          const token = playToken;
          playNext(token);
        }
      },
      async updateScene(payload) {
        const entries = buildSceneQueue(payload);
        const nextQueueKey = `${safeText(payload.renderState?.chapter?.id)}::${safeText(payload.currentAct?.id)}::${safeArray(payload.renderState?.pathLog).length}`;

        if (!enabled || !autoPlay) {
          stopCurrentPlayback(false);
          queueKey = nextQueueKey;
          return;
        }

        if (!unlocked) {
          queueKey = nextQueueKey;
          queue = entries;
          return;
        }

        if (queueKey === nextQueueKey) {
          return;
        }

        queueKey = nextQueueKey;
        queue = entries;
        queueIndex = 0;
        stopCurrentPlayback(false);
        if (!queue.length) {
          return;
        }
        const token = playToken;
        playNext(token);
      },
      stop() {
        stopCurrentPlayback(true);
      },
      setEnabled(nextValue) {
        enabled = Boolean(nextValue);
        syncControls();
        if (!enabled) {
          stopCurrentPlayback(false);
        }
      },
      setShowNarrationSubtitles(nextValue) {
        showNarrationSubtitles = Boolean(nextValue);
        syncControls();
      },
      shouldShowNarrationSubtitles() {
        return showNarrationSubtitles;
      },
      getUiState() {
        return {
          enabled,
          unlocked,
          isPlaying,
          currentLineId,
          currentSpeaker,
          showNarrationSubtitles,
        };
      },
      isAvailable() {
        return safeArray(manifest.entries).some(
          (entry) => Boolean(entry.hasAudio || entry.has_audio) && safeText(entry.audioSrc || entry.audio_src)
        );
      },
    };
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = ComicGame.utils;

  function clearTransition(card, state) {
    if (state.transitionTimer) {
      window.clearTimeout(state.transitionTimer);
      state.transitionTimer = null;
    }
    card.classList.remove(
      "stage-transition--drift",
      "stage-transition--push",
      "stage-transition--zoom",
      "stage-transition--hold"
    );
  }

  function playTransition(card, transition, state) {
    clearTransition(card, state);
    const name = utils.safeText(transition) || "drift";
    card.classList.add(`stage-transition--${name}`);
    state.transitionTimer = window.setTimeout(() => clearTransition(card, state), 900);
  }

  function renderDialogueBubbles(dialogueItems) {
    return utils
      .safeArray(dialogueItems)
      .map((item, index) => {
        return `
          <article class="dialogue-bubble dialogue-bubble--${index % 2 === 0 ? "left" : "right"}">
            <span class="dialogue-speaker">${utils.escapeHtml(item.speaker)}</span>
            <p>${utils.escapeHtml(item.text)}</p>
          </article>
        `;
      })
      .join("");
  }

  function renderCaptionParagraphs(texts) {
    return texts.map((text) => `<p class="stage-caption-line">${utils.escapeHtml(text)}</p>`).join("");
  }

  function ensureStage(container) {
    if (container.__stageRefs) {
      return container.__stageRefs;
    }

    container.innerHTML = `
      <article class="story-stage-card">
        <div class="story-stage-frame">
          <div class="stage-corner stage-corner--tl"></div>
          <div class="stage-corner stage-corner--tr"></div>
          <div class="stage-corner stage-corner--bl"></div>
          <div class="stage-corner stage-corner--br"></div>
          <div class="story-stage-media">
            <div class="story-stage-media-shell">
              <img class="story-stage-image story-stage-image--a is-active" alt="">
              <img class="story-stage-image story-stage-image--b" alt="">
              <div class="stage-fallback-art"></div>
            </div>
            <div class="story-stage-vignette"></div>
            <div class="story-stage-inkwash"></div>
            <div class="story-stage-grain"></div>
            <div class="story-stage-meta">
              <div class="stage-placard">
                <p class="stage-placard-kicker"></p>
                <h2 class="stage-placard-title"></h2>
              </div>
              <div class="stage-seals">
                <span class="stage-seal stage-seal--chapter"></span>
                <span class="stage-seal stage-seal--act"></span>
              </div>
            </div>
            <aside class="stage-toast stage-toast--outcome hidden">
              <p class="stage-toast-kicker">上一幕余波</p>
              <p class="stage-toast-result"></p>
              <p class="stage-toast-narrative hidden"></p>
            </aside>
            <aside class="stage-toast stage-toast--system hidden">
              <p class="stage-toast-system-text"></p>
            </aside>
            <div class="story-stage-copy">
              <div class="stage-copy-header">
                <p class="stage-kicker"></p>
                <div class="stage-divider"></div>
              </div>
              <h3 class="stage-title"></h3>
              <div class="stage-caption-stack"></div>
              <p class="stage-prompt hidden"></p>
            </div>
            <div class="stage-dialogues hidden"></div>
          </div>
        </div>
      </article>
    `;

    const refs = {
      card: container.querySelector(".story-stage-card"),
      imageA: container.querySelector(".story-stage-image--a"),
      imageB: container.querySelector(".story-stage-image--b"),
      fallback: container.querySelector(".stage-fallback-art"),
      placardKicker: container.querySelector(".stage-placard-kicker"),
      placardTitle: container.querySelector(".stage-placard-title"),
      chapterSeal: container.querySelector(".stage-seal--chapter"),
      actSeal: container.querySelector(".stage-seal--act"),
      outcomeToast: container.querySelector(".stage-toast--outcome"),
      outcomeResult: container.querySelector(".stage-toast-result"),
      outcomeNarrative: container.querySelector(".stage-toast-narrative"),
      systemToast: container.querySelector(".stage-toast--system"),
      systemText: container.querySelector(".stage-toast-system-text"),
      stageCopy: container.querySelector(".story-stage-copy"),
      stageKicker: container.querySelector(".stage-kicker"),
      stageTitle: container.querySelector(".stage-title"),
      captionStack: container.querySelector(".stage-caption-stack"),
      prompt: container.querySelector(".stage-prompt"),
      dialogueBox: container.querySelector(".stage-dialogues"),
    };

    container.__stageRefs = refs;
    container.__stageState = {
      activeSlot: "a",
      currentActKey: "",
      currentImagePath: "",
      transitionTimer: null,
      swapToken: 0,
      empty: false,
    };
    return refs;
  }

  function setVisibleImage(refs, state, path, alt) {
    const activeImage = state.activeSlot === "a" ? refs.imageA : refs.imageB;
    const inactiveImage = state.activeSlot === "a" ? refs.imageB : refs.imageA;

    if (!path) {
      refs.fallback.classList.remove("hidden");
      refs.imageA.classList.remove("is-active");
      refs.imageB.classList.remove("is-active");
      state.currentImagePath = "";
      return;
    }

    if (state.currentImagePath === path) {
      refs.fallback.classList.add("hidden");
      activeImage.alt = alt;
      return;
    }

    const token = state.swapToken + 1;
    state.swapToken = token;
    const preload = new Image();
    preload.decoding = "async";

    preload.onload = function onload() {
      if (token !== state.swapToken) {
        return;
      }
      refs.fallback.classList.add("hidden");
      inactiveImage.src = path;
      inactiveImage.alt = alt;
      inactiveImage.classList.add("is-active");
      activeImage.classList.remove("is-active");
      state.activeSlot = state.activeSlot === "a" ? "b" : "a";
      state.currentImagePath = path;
    };

    preload.onerror = function onerror() {
      if (token !== state.swapToken) {
        return;
      }
      refs.fallback.classList.remove("hidden");
      refs.imageA.classList.remove("is-active");
      refs.imageB.classList.remove("is-active");
      state.currentImagePath = "";
    };

    preload.src = path;
  }

  ComicGame.renderStoryStage = function renderStoryStage(container, payload) {
    const { renderState, deck, currentActIndex, currentAct, stagePrompt, showNarrationSubtitles } = payload;
    const refs = ensureStage(container);
    const state = container.__stageState;

    if (!renderState.chapter || !currentAct) {
      refs.card.classList.add("story-stage-card--empty");
      refs.placardKicker.textContent = "故事暂歇";
      refs.placardTitle.textContent = "这一段旅程已经走到尽头";
      refs.chapterSeal.textContent = "终章";
      refs.actSeal.textContent = "回望";
      refs.outcomeToast.classList.add("hidden");
      refs.systemToast.classList.add("hidden");
      refs.stageCopy.classList.remove("hidden");
      refs.stageKicker.textContent = "落卷";
      refs.stageTitle.textContent = "你可以重新开启这一阙长恨";
      refs.captionStack.innerHTML =
        '<p class="stage-caption-line">打开菜单即可重新开始，再看一次命运如何在不同抉择里偏转。</p>';
      refs.captionStack.classList.remove("hidden");
      refs.prompt.classList.add("hidden");
      refs.dialogueBox.innerHTML = "";
      refs.dialogueBox.classList.add("hidden");
      setVisibleImage(refs, state, "", "");
      state.empty = true;
      return;
    }

    refs.card.classList.remove("story-stage-card--empty");
    const chapterNumber = utils.parseChapterNumber(renderState.chapter.id);
    const visibleCaptions = utils.safeArray(currentAct.caption_texts).filter(Boolean);
    const narratorCaptions = showNarrationSubtitles
      ? utils
          .safeArray(currentAct.caption_entries)
          .filter((entry) => entry.presentationMode === "voice_only")
          .map((entry) => utils.safeText(entry.subtitleText || entry.text))
          .filter(Boolean)
      : [];
    const fallbackCaptions = utils.safeArray(currentAct.fallback_caption_texts).filter(Boolean);
    const resolvedCaptions = visibleCaptions.concat(narratorCaptions).length
      ? visibleCaptions.concat(narratorCaptions)
      : fallbackCaptions;
    const dialogueMarkup = renderDialogueBubbles(currentAct.dialogue);
    const actKey = `${utils.safeText(renderState.chapter.id)}::${utils.safeText(currentAct.id)}`;
    const didActChange = state.currentActKey !== actKey;

    refs.placardKicker.textContent =
      currentAct.kind === "character" ? "人物幅" : currentAct.kind === "caption" ? "叙事幅" : "场景卷";
    refs.placardTitle.textContent = utils.safeText(currentAct.title) || utils.safeText(renderState.chapter.title);
    refs.chapterSeal.textContent = chapterNumber ? `第 ${chapterNumber} 章` : utils.safeText(renderState.chapter.id);
    refs.actSeal.textContent = `第 ${currentActIndex + 1} 幕`;

    refs.stageKicker.textContent =
      currentAct.kind === "character" ? "宫中人心" : currentAct.kind === "caption" ? "叙事回响" : "画境铺陈";
    refs.stageTitle.textContent = utils.safeText(currentAct.title) || utils.safeText(renderState.chapter.title);
    refs.captionStack.innerHTML = renderCaptionParagraphs(resolvedCaptions);
    refs.captionStack.classList.toggle("hidden", !resolvedCaptions.length);

    const showPrompt = Boolean(stagePrompt) && currentActIndex === utils.safeArray(deck.acts).length - 1;
    refs.prompt.textContent = stagePrompt || "";
    refs.prompt.classList.toggle("hidden", !showPrompt);
    refs.stageCopy.classList.toggle("hidden", !resolvedCaptions.length && !showPrompt);

    const outcome = renderState.lastOutcome;
    const showOutcome = currentActIndex === 0 && outcome;
    refs.outcomeToast.classList.toggle("hidden", !showOutcome);
    refs.outcomeResult.textContent = utils.safeText(outcome?.resultText || "命运已经被你悄悄拨动。");
    refs.outcomeNarrative.textContent = utils.safeText(outcome?.resultNarrative);
    refs.outcomeNarrative.classList.toggle(
      "hidden",
      !showNarrationSubtitles || !utils.safeText(outcome?.resultNarrative)
    );

    const systemMessage = utils.safeText(renderState.systemMessage);
    refs.systemToast.classList.toggle("hidden", !systemMessage);
    refs.systemText.textContent = systemMessage;

    refs.dialogueBox.innerHTML = dialogueMarkup;
    refs.dialogueBox.classList.toggle("hidden", !dialogueMarkup);

    setVisibleImage(
      refs,
      state,
      utils.safeText(currentAct.image_path),
      utils.safeText(currentAct.title || renderState.chapter.title)
    );

    if (didActChange || state.empty) {
      playTransition(refs.card, currentAct.transition, state);
      state.currentActKey = actKey;
    }

    state.empty = false;
  };

  function ensureHud(container) {
    if (container.__hudRefs) {
      return container.__hudRefs;
    }

    container.innerHTML = `
      <div class="hud-bar">
        <div class="hud-copy">
          <div class="hud-copy-main">
            <span class="hud-kicker">章回</span>
            <strong class="hud-chapter"></strong>
          </div>
          <span class="hud-act"></span>
        </div>
        <div class="hud-track">
          <div class="hud-track-fill"></div>
          <div class="hud-dots"></div>
        </div>
      </div>
    `;

    container.__hudRefs = {
      chapter: container.querySelector(".hud-chapter"),
      act: container.querySelector(".hud-act"),
      dots: container.querySelector(".hud-dots"),
      fill: container.querySelector(".hud-track-fill"),
    };
    container.__hudState = { totalActs: 0 };
    return container.__hudRefs;
  }

  ComicGame.renderStageHud = function renderStageHud(container, payload) {
    const { renderState, deck, currentActIndex, hudVisible } = payload;
    if (!renderState.chapter || !utils.safeArray(deck.acts).length) {
      container.classList.remove("is-visible");
      container.innerHTML = "";
      container.__hudRefs = null;
      container.__hudState = null;
      return;
    }

    const refs = ensureHud(container);
    const state = container.__hudState;
    const acts = utils.safeArray(deck.acts);

    if (state.totalActs !== acts.length) {
      refs.dots.innerHTML = acts.map(() => '<span class="hud-dot"></span>').join("");
      state.totalActs = acts.length;
    }

    refs.chapter.textContent = utils.safeText(renderState.chapter.title);
    refs.act.textContent = `${currentActIndex + 1} / ${acts.length}`;
    refs.fill.style.width = `${((currentActIndex + 1) / acts.length) * 100}%`;
    Array.from(refs.dots.children).forEach((dot, index) => {
      dot.classList.toggle("is-active", index <= currentActIndex);
      dot.classList.toggle("is-current", index === currentActIndex);
    });

    container.classList.toggle("is-visible", Boolean(hudVisible));
  };

  ComicGame.renderInstructionHint = function renderInstructionHint(container, visible, text) {
    container.classList.toggle("hidden", !visible);
    container.textContent = text;
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = ComicGame.utils;

  function ensureChoices(container) {
    if (container.__choiceRefs) {
      return container.__choiceRefs;
    }

    container.innerHTML = `
      <div class="choice-sheet">
        <div class="choice-sheet-head">
          <p class="choice-kicker">御前裁断</p>
          <h3 class="choice-heading">请定此章走向</h3>
        </div>
        <p class="choice-prompt"></p>
        <div class="choice-list"></div>
      </div>
    `;

    const refs = {
      sheet: container.querySelector(".choice-sheet"),
      kicker: container.querySelector(".choice-kicker"),
      heading: container.querySelector(".choice-heading"),
      prompt: container.querySelector(".choice-prompt"),
      list: container.querySelector(".choice-list"),
    };
    container.__choiceRefs = refs;
    return refs;
  }

  ComicGame.renderChoices = function renderChoices(container, payload, text, onSelect) {
    const { renderState, showChoices, choicePrompt } = payload;
    const refs = ensureChoices(container);

    container.classList.toggle("hidden", !showChoices);
    if (!showChoices || !renderState.chapter) {
      refs.list.innerHTML = "";
      return;
    }

    refs.prompt.textContent = utils.safeText(choicePrompt || "轻触选项，让这一章向你愿意承担的方向倾斜。");

    if (renderState.ending) {
      refs.sheet.classList.add("choice-sheet--ending");
      refs.kicker.textContent = "终章判词";
      refs.heading.textContent = "结局将依前缘而定";
      refs.list.innerHTML = "";
      return;
    }

    refs.sheet.classList.remove("choice-sheet--ending");
    refs.kicker.textContent = "御前裁断";
    refs.heading.textContent = "请定此章走向";

    const choices = utils.safeArray(renderState.availableChoices);
    if (!choices.length) {
      refs.list.innerHTML = `<p class="choice-empty">${utils.escapeHtml(text.noAvailableChoices)}</p>`;
      return;
    }

    refs.list.innerHTML = "";
    choices.forEach((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-button";
      button.dataset.choiceId = utils.safeText(choice.id);
      button.innerHTML = `
        <span class="choice-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="choice-copy">
          <span class="choice-title">${utils.escapeHtml(utils.safeText(choice.text) || text.unnamedChoice)}</span>
          <span class="choice-meta">轻点落子，命势即偏。</span>
        </span>
      `;
      button.addEventListener("click", () => onSelect(button.dataset.choiceId));
      refs.list.appendChild(button);
    });
  };
})();


(function () {
  const ComicGame = (window.ComicGame = window.ComicGame || {});
  const utils = ComicGame.utils;

  const TEXT = {
    fallbackEndingTitle: "故事暂歇",
    fallbackEndingTheme: "当前数据没有提供可用结局。",
    fallbackEndingText: "流程已经结束，但这一段故事没有写下更完整的回声。",
    unnamedChoice: "未命名选项",
    missingNext: "这个选项没有配置下一章，故事在这里停住了。",
    noAvailableChoices: "这一幕没有可用选项。",
    noTags: "暂无标签",
    projectTitle: "长恨歌：未央残梦",
    projectSubtitle: "宫廷叙事游戏",
    loadFailedTitle: "加载失败",
    restartDone: "已重新开始。",
    rootFilesHint1: "请确认 `data/game.json`、`data/art_assets_manifest_v2.json` 和 `data/comic_panel_map.json` 存在。",
    rootFilesHint2: "页面支持直接双击打开；如果浏览器阻止本地资源，再改用静态服务器访问。",
    endingAutoResolve: "终章会根据此前的变量与标签自动结算。",
    menuButton: "菜单",
    closeButton: "收卷",
    restartButton: "重新开始",
    instructionHint: "点击画面继续，方向键左右翻幕",
  };

  const els = {};
  const uiState = {
    menuOpen: false,
    currentChapterId: "",
    currentActIndex: 0,
    hudVisible: true,
    hudRemaining: 2200,
    instructionVisible: true,
    instructionRemaining: 4200,
    autoAdvanceRemaining: null,
    lastFrameAt: 0,
    lastWakeAt: 0,
  };

  let engine = null;
  let assetRegistry = null;
  let panelMap = null;
  let actCharacterMap = null;
  let latestRenderState = null;
  let latestStoryDeck = null;
  let animationFrameId = null;
  let bgmManager = null;
  let voiceManager = null;

  function buildShell() {
    const root = document.querySelector("#app");
    root.innerHTML = `
      <div class="story-shell">
        <div class="story-shell-decor story-shell-decor--top"></div>
        <div class="story-shell-decor story-shell-decor--bottom"></div>

        <button id="menu-toggle" class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu-drawer">
          <span class="menu-toggle-kicker">藏卷阁</span>
          <span class="menu-toggle-label">${TEXT.menuButton}</span>
        </button>

        <button id="audio-toggle" class="audio-toggle" type="button" aria-pressed="true">
          <span class="audio-toggle-kicker">梨园曲</span>
          <span class="audio-toggle-label">候乐</span>
          <span class="audio-toggle-theme">古风纯乐</span>
        </button>

        <main class="story-main">
          <section id="story-stage" class="story-stage-wrap"></section>
          <section id="choice-layer" class="choice-layer hidden"></section>
          <div id="story-hud" class="story-hud"></div>
          <div id="instruction-hint" class="instruction-hint"></div>
        </main>

        <div id="menu-backdrop" class="menu-backdrop hidden"></div>
        <aside id="menu-drawer" class="menu-drawer hidden" aria-hidden="true">
          <div class="menu-head">
            <div class="menu-title-block">
              <p class="menu-kicker">${TEXT.projectSubtitle}</p>
              <h2>${TEXT.projectTitle}</h2>
            </div>
            <button id="menu-close" class="menu-close" type="button">${TEXT.closeButton}</button>
          </div>

          <section class="menu-section">
            <h3>章回信息</h3>
            <div id="menu-chapter-info" class="menu-copy"></div>
          </section>

          <section class="menu-section">
            <h3>配音与字幕</h3>
            <label class="menu-toggle-row">
              <input id="voice-enabled-toggle" type="checkbox" checked>
              <span>开启配音</span>
            </label>
            <label class="menu-toggle-row">
              <input id="narration-subtitles-toggle" type="checkbox">
              <span>显示旁白字幕</span>
            </label>
          </section>

          <section class="menu-section">
            <h3>出场人物</h3>
            <div id="menu-characters" class="journal-grid"></div>
          </section>

          <section class="menu-section">
            <h3>命势簿</h3>
            <div id="menu-stats" class="menu-stats"></div>
          </section>

          <div class="menu-actions">
            <button id="restart-button" class="restart-button" type="button">${TEXT.restartButton}</button>
          </div>
          <div id="menu-system-message" class="menu-system-message hidden"></div>
        </aside>
      </div>
    `;

    els.storyStage = document.querySelector("#story-stage");
    els.choiceLayer = document.querySelector("#choice-layer");
    els.storyHud = document.querySelector("#story-hud");
    els.instructionHint = document.querySelector("#instruction-hint");
    els.menuToggle = document.querySelector("#menu-toggle");
    els.menuClose = document.querySelector("#menu-close");
    els.audioToggle = document.querySelector("#audio-toggle");
    els.menuDrawer = document.querySelector("#menu-drawer");
    els.menuBackdrop = document.querySelector("#menu-backdrop");
    els.menuChapterInfo = document.querySelector("#menu-chapter-info");
    els.menuCharacters = document.querySelector("#menu-characters");
    els.menuStats = document.querySelector("#menu-stats");
    els.menuSystemMessage = document.querySelector("#menu-system-message");
    els.restartButton = document.querySelector("#restart-button");
    els.voiceEnabledToggle = document.querySelector("#voice-enabled-toggle");
    els.narrationSubtitlesToggle = document.querySelector("#narration-subtitles-toggle");
  }

  function getCurrentAct() {
    if (!latestStoryDeck) {
      return null;
    }
    const acts = utils.safeArray(latestStoryDeck.acts);
    return acts[uiState.currentActIndex] || acts[0] || null;
  }

  function isLastAct() {
    const acts = utils.safeArray(latestStoryDeck?.acts);
    return Boolean(acts.length) && uiState.currentActIndex >= acts.length - 1;
  }

  function setMenuOpen(isOpen) {
    uiState.menuOpen = Boolean(isOpen);
    els.menuDrawer.classList.toggle("hidden", !uiState.menuOpen);
    els.menuBackdrop.classList.toggle("hidden", !uiState.menuOpen);
    els.menuDrawer.setAttribute("aria-hidden", String(!uiState.menuOpen));
    els.menuToggle.setAttribute("aria-expanded", String(uiState.menuOpen));
    if (uiState.menuOpen) {
      uiState.hudVisible = true;
      uiState.hudRemaining = 2400;
    }
    syncAutoAdvanceTimer();
    render();
  }

  function showHudTemporarily(duration) {
    uiState.hudVisible = true;
    uiState.hudRemaining = Number(duration || 2200);
  }

  function wakeHud(duration) {
    const now = Date.now();
    if (now - uiState.lastWakeAt < 160) {
      return;
    }
    uiState.lastWakeAt = now;
    const wasHidden = !uiState.hudVisible;
    showHudTemporarily(duration);
    if (wasHidden && engine) {
      renderHud();
    }
    if (bgmManager) {
      bgmManager.notifyInteraction();
    }
    if (voiceManager) {
      voiceManager.notifyInteraction();
    }
  }

  function dismissInstructionSoon() {
    uiState.instructionVisible = false;
    uiState.instructionRemaining = 0;
  }

  function syncAutoAdvanceTimer() {
    uiState.autoAdvanceRemaining = null;
  }

  function advanceAct() {
    if (!latestStoryDeck || isLastAct()) {
      return false;
    }
    uiState.currentActIndex += 1;
    dismissInstructionSoon();
    showHudTemporarily();
    syncAutoAdvanceTimer();
    return true;
  }

  function rewindAct() {
    if (!latestStoryDeck || uiState.currentActIndex <= 0) {
      return false;
    }
    uiState.currentActIndex -= 1;
    dismissInstructionSoon();
    showHudTemporarily();
    syncAutoAdvanceTimer();
    return true;
  }

  function stepUi(ms) {
    let changed = false;
    const delta = Math.max(0, Number(ms || 0));

    if (uiState.hudRemaining > 0) {
      uiState.hudRemaining = Math.max(0, uiState.hudRemaining - delta);
      if (uiState.hudRemaining === 0 && !uiState.menuOpen) {
        uiState.hudVisible = false;
        changed = true;
      }
    }

    if (uiState.instructionVisible && uiState.instructionRemaining > 0) {
      uiState.instructionRemaining = Math.max(0, uiState.instructionRemaining - delta);
      if (uiState.instructionRemaining === 0) {
        uiState.instructionVisible = false;
        changed = true;
      }
    }

    if (uiState.autoAdvanceRemaining !== null && !uiState.menuOpen) {
      uiState.autoAdvanceRemaining -= delta;
      while (uiState.autoAdvanceRemaining !== null && uiState.autoAdvanceRemaining <= 0) {
        if (!advanceAct()) {
          uiState.autoAdvanceRemaining = null;
          break;
        }
        changed = true;
      }
    }

    return changed;
  }

  function startUiLoop() {
    function frame(now) {
      if (!uiState.lastFrameAt) {
        uiState.lastFrameAt = now;
      }
      const delta = Math.min(120, now - uiState.lastFrameAt);
      uiState.lastFrameAt = now;
      if (stepUi(delta)) {
        renderHud();
        renderInstructionHint();
      }
      animationFrameId = window.requestAnimationFrame(frame);
    }

    animationFrameId = window.requestAnimationFrame(frame);
  }

  function stopUiLoop() {
    if (animationFrameId) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function collectUnlockedCharacters(renderState) {
    const chapterIds = new Set(utils.safeArray(renderState.pathLog).map((entry) => utils.safeText(entry.chapterId)));
    if (renderState.chapter?.id) {
      chapterIds.add(utils.safeText(renderState.chapter.id));
    }

    const characters = new Map();
    Array.from(chapterIds).forEach((chapterId) => {
      assetRegistry.getChapterCharacters(chapterId).forEach((characterId) => {
        if (!characters.has(characterId)) {
          characters.set(characterId, assetRegistry.getCharacterProfile(characterId, chapterId));
        }
      });
    });

    return Array.from(characters.values());
  }

  function renderMenu(renderState) {
    if (renderState.chapter) {
      const chapterNumber = utils.parseChapterNumber(renderState.chapter.id);
      els.menuChapterInfo.innerHTML = `
        <p><strong>${utils.escapeHtml(renderState.chapter.title)}</strong></p>
        <p>${utils.escapeHtml(chapterNumber ? `第 ${chapterNumber} 章` : renderState.chapter.id)}</p>
        <p>${utils.escapeHtml(renderState.scene?.opening || "这一章会以新的画面开始。")}</p>
      `;
    } else {
      els.menuChapterInfo.innerHTML = "<p>当前流程已经结束，你可以重新开始。</p>";
    }

    const characters = collectUnlockedCharacters(renderState);
    els.menuCharacters.innerHTML = characters.length
      ? characters
          .map((character) => {
            const image = character.thumb_path || character.image_path;
            return `
              <article class="journal-card">
                <div class="journal-thumb">${image ? `<img src="${utils.escapeHtml(image)}" alt="${utils.escapeHtml(character.display_name)}">` : ""}</div>
                <div class="journal-copy">
                  <h4>${utils.escapeHtml(character.display_name)}</h4>
                  <p>${utils.escapeHtml(character.summary)}</p>
                </div>
              </article>
            `;
          })
          .join("")
      : '<p class="menu-empty">人物会随着剧情推进逐步进入你的视野。</p>';

    const statusChips = utils
      .safeArray(renderState.statusConfig)
      .map((item) => {
        const key = utils.safeText(item.key);
        const label = utils.safeText(item.label) || key;
        const value = Number(renderState.variables[key] ?? 0);
        return `<span class="stat-chip">${utils.escapeHtml(`${label} ${value}`)}</span>`;
      })
      .join("");

    els.menuStats.innerHTML = `
      <p>已做选择：${utils.safeArray(renderState.pathLog).length}</p>
      <p>当前标签：${utils.escapeHtml(utils.safeArray(renderState.tags).length ? renderState.tags.join(" / ") : TEXT.noTags)}</p>
      <div class="stat-chip-list">${statusChips}</div>
    `;

    const systemMessage = utils.safeText(renderState.systemMessage);
    els.menuSystemMessage.textContent = systemMessage;
    els.menuSystemMessage.classList.toggle("hidden", !systemMessage);
  }

  function updateWindowHooks() {
    window.render_game_to_text = function renderGameToText() {
      const renderState = latestRenderState || {};
      const storyDeck = latestStoryDeck || { acts: [] };
      const currentAct = storyDeck.acts?.[uiState.currentActIndex] || null;
      const voiceState = voiceManager ? voiceManager.getUiState() : {};
      return JSON.stringify({
        coordinate_system: "UI only; single-stage immersive story view, top-left origin.",
        mode: "story_stage",
        title: utils.safeText(renderState.project?.title),
        chapter_id: utils.safeText(renderState.chapter?.id),
        chapter_title: utils.safeText(renderState.chapter?.title),
        act_index: uiState.currentActIndex,
        act_total: utils.safeArray(storyDeck.acts).length,
        act_id: utils.safeText(currentAct?.id),
        act_title: utils.safeText(currentAct?.title),
        act_kind: utils.safeText(currentAct?.kind),
        asset_id: utils.safeText(currentAct?.asset_id),
        resolved_act_characters: utils.safeArray(currentAct?.resolved_characters),
        resolved_primary_character: utils.safeText(currentAct?.primary_character),
        resolved_asset_id: utils.safeText(currentAct?.resolved_asset_id),
        caption_count: utils.safeArray(currentAct?.caption_texts).length,
        dialogue_count: utils.safeArray(currentAct?.dialogue).length,
        voice_only: Boolean(voiceState.currentLineId && voiceState.currentSpeaker === "旁白" && !voiceState.showNarrationSubtitles),
        voice_current_speaker: utils.safeText(voiceState.currentSpeaker),
        voice_current_line_id: utils.safeText(voiceState.currentLineId),
        voice_playing: Boolean(voiceState.isPlaying),
        visible_choices: isLastAct()
          ? utils.safeArray(renderState.availableChoices).map((choice) => utils.safeText(choice.text))
          : [],
        ending_title: utils.safeText(renderState.ending?.title),
        tags: utils.safeArray(renderState.tags),
        variables: utils.safeObject(renderState.variables),
        menu_open: uiState.menuOpen,
        bgm_theme: bgmManager ? bgmManager.getThemeLabel() : "",
        transition_state: {
          chapter_id: utils.safeText(renderState.chapter?.id),
          act_id: utils.safeText(currentAct?.id),
          hud_visible: uiState.hudVisible || uiState.menuOpen,
        },
      });
    };

    window.advanceTime = function advanceTime(ms) {
      stepUi(Number(ms || 16));
      renderHud();
      renderInstructionHint();
    };
  }

  function syncStoryState() {
    latestRenderState = engine.getRenderState();
    latestStoryDeck = ComicGame.createStoryDeck(latestRenderState, assetRegistry, panelMap, actCharacterMap);

    const nextChapterId = utils.safeText(latestRenderState.chapter?.id);
    if (nextChapterId !== uiState.currentChapterId) {
      uiState.currentChapterId = nextChapterId;
      uiState.currentActIndex = 0;
      syncAutoAdvanceTimer();
    } else {
      const maxIndex = Math.max(0, utils.safeArray(latestStoryDeck.acts).length - 1);
      uiState.currentActIndex = Math.min(uiState.currentActIndex, maxIndex);
    }
  }

  function renderStage() {
    const currentAct = getCurrentAct();
    ComicGame.renderStoryStage(els.storyStage, {
      renderState: latestRenderState,
      deck: latestStoryDeck,
      currentActIndex: uiState.currentActIndex,
      currentAct,
      stagePrompt: latestStoryDeck.choicePrompt,
      showNarrationSubtitles: voiceManager ? voiceManager.shouldShowNarrationSubtitles() : false,
      text: TEXT,
    });
  }

  function renderChoices() {
    const currentAct = getCurrentAct();
    ComicGame.renderChoices(
      els.choiceLayer,
      {
        renderState: latestRenderState,
        showChoices: Boolean(currentAct) && isLastAct(),
        choicePrompt: latestStoryDeck.choicePrompt,
      },
      TEXT,
      handleChoice
    );
  }

  function renderHud() {
    ComicGame.renderStageHud(els.storyHud, {
      renderState: latestRenderState,
      deck: latestStoryDeck,
      currentActIndex: uiState.currentActIndex,
      hudVisible: uiState.hudVisible || uiState.menuOpen,
    });
  }

  function renderInstructionHint() {
    ComicGame.renderInstructionHint(els.instructionHint, uiState.instructionVisible, TEXT.instructionHint);
  }

  function updateVoiceScene() {
    if (!voiceManager) {
      return;
    }
    voiceManager.updateScene({
      renderState: latestRenderState,
      currentAct: getCurrentAct(),
      currentActIndex: uiState.currentActIndex,
    });
  }

  function render() {
    syncStoryState();
    renderMenu(latestRenderState);
    renderStage();
    renderChoices();
    renderHud();
    renderInstructionHint();

    if (bgmManager && latestRenderState?.chapter) {
      bgmManager.updateChapter(latestRenderState.chapter).catch(() => {});
      const theme = els.audioToggle?.querySelector(".audio-toggle-theme");
      if (theme) {
        theme.textContent = bgmManager.getThemeLabel();
      }
    }

    updateVoiceScene();
  }

  function handleChoice(choiceId) {
    if (!engine.applyChoice(choiceId)) {
      return;
    }
    if (bgmManager) {
      bgmManager.notifyInteraction();
    }
    if (voiceManager) {
      voiceManager.notifyInteraction();
      voiceManager.stop();
    }
    dismissInstructionSoon();
    showHudTemporarily();
    render();
  }

  function rerenderStageOnly() {
    renderStage();
    renderChoices();
    renderHud();
    renderInstructionHint();
    updateVoiceScene();
  }

  function handleStageClick(event) {
    if (uiState.menuOpen || !latestRenderState?.chapter) {
      return;
    }
    if (event.target.closest(".choice-button")) {
      return;
    }
    if (bgmManager) {
      bgmManager.notifyInteraction();
    }
    if (voiceManager) {
      voiceManager.notifyInteraction();
      voiceManager.stop();
    }
    showHudTemporarily();
    if (advanceAct()) {
      rerenderStageOnly();
    }
  }

  function handleKeydown(event) {
    if (!engine) {
      return;
    }

    if (event.key === "Escape" && uiState.menuOpen) {
      event.preventDefault();
      setMenuOpen(false);
      return;
    }

    if (uiState.menuOpen) {
      return;
    }

    if (event.key === "ArrowRight" || event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (bgmManager) {
        bgmManager.notifyInteraction();
      }
      if (voiceManager) {
        voiceManager.notifyInteraction();
        voiceManager.stop();
      }
      showHudTemporarily();
      if (advanceAct()) {
        rerenderStageOnly();
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (bgmManager) {
        bgmManager.notifyInteraction();
      }
      if (voiceManager) {
        voiceManager.notifyInteraction();
        voiceManager.stop();
      }
      showHudTemporarily();
      if (rewindAct()) {
        rerenderStageOnly();
      }
    }
  }

  function renderLoadError(error) {
    els.storyStage.innerHTML = `
      <article class="story-stage-card story-stage-card--empty">
        <div class="story-stage-empty">
          <p class="stage-kicker">加载提示</p>
          <h2>${TEXT.loadFailedTitle}</h2>
          <p>${TEXT.rootFilesHint1}</p>
          <p>${TEXT.rootFilesHint2}</p>
          <p>加载错误：${utils.escapeHtml(error.message)}</p>
        </div>
      </article>
    `;
    els.choiceLayer.innerHTML = "";
    els.choiceLayer.classList.add("hidden");
    els.storyHud.innerHTML = "";
    ComicGame.renderInstructionHint(els.instructionHint, false, TEXT.instructionHint);
    els.menuChapterInfo.innerHTML = `<p>${TEXT.rootFilesHint1}</p>`;
    els.menuCharacters.innerHTML = '<p class="menu-empty">当前未能读取人物数据。</p>';
    els.menuStats.innerHTML = `<p>加载错误：${utils.escapeHtml(error.message)}</p>`;
    els.menuSystemMessage.textContent = `加载错误：${error.message}`;
    els.menuSystemMessage.classList.remove("hidden");
  }

  async function boot() {
    buildShell();
    updateWindowHooks();
    bgmManager = typeof ComicGame.createBgmManager === "function" ? ComicGame.createBgmManager() : null;
    voiceManager = typeof ComicGame.createVoiceManager === "function" ? ComicGame.createVoiceManager() : null;
    if (bgmManager) {
      bgmManager.attachToggle(els.audioToggle);
    }
    if (voiceManager) {
      voiceManager.attachControls({
        voiceEnabled: els.voiceEnabledToggle,
        narrationSubtitles: els.narrationSubtitlesToggle,
      });
      voiceManager.attachBgmManager(bgmManager);
    }

    els.menuToggle.addEventListener("click", () => setMenuOpen(true));
    els.menuClose.addEventListener("click", () => setMenuOpen(false));
    els.audioToggle.addEventListener("click", async () => {
      if (!bgmManager) {
        return;
      }
      await bgmManager.toggleMute();
    });
    els.voiceEnabledToggle.addEventListener("change", () => {
      if (!voiceManager) {
        return;
      }
      voiceManager.setEnabled(els.voiceEnabledToggle.checked);
      renderStage();
    });
    els.narrationSubtitlesToggle.addEventListener("change", () => {
      if (!voiceManager) {
        return;
      }
      voiceManager.setShowNarrationSubtitles(els.narrationSubtitlesToggle.checked);
      renderStage();
    });
    els.menuBackdrop.addEventListener("click", () => setMenuOpen(false));
    els.storyStage.addEventListener("click", handleStageClick);
    els.restartButton.addEventListener("click", () => {
      engine.restart(TEXT.restartDone);
      uiState.currentChapterId = "";
      uiState.currentActIndex = 0;
      uiState.instructionVisible = false;
      uiState.instructionRemaining = 0;
      showHudTemporarily(2600);
      if (voiceManager) {
        voiceManager.stop();
      }
      setMenuOpen(false);
      render();
    });

    window.addEventListener("keydown", handleKeydown);
    window.addEventListener("mousemove", () => wakeHud(1800), { passive: true });
    window.addEventListener("touchstart", () => wakeHud(1800), { passive: true });

    try {
      const [gameData, assetData, panelData, actMapData, voiceManifest] = await Promise.all([
        ComicGame.loadGameData(),
        ComicGame.loadAssetRegistry(),
        ComicGame.loadComicPanelMap(),
        ComicGame.loadActCharacterMap().catch(() => ({ chapters: {}, acts: [] })),
        voiceManager ? ComicGame.loadVoiceManifest().catch(() => ({ entries: [], profiles: {} })) : Promise.resolve(null),
      ]);
      assetRegistry = assetData;
      panelMap = panelData;
      actCharacterMap = actMapData;
      engine = ComicGame.createGameEngine(gameData, TEXT);
      if (voiceManager && voiceManifest) {
        await voiceManager.setManifest(voiceManifest);
      }

      render();
      startUiLoop();
    } catch (error) {
      renderLoadError(error);
    }
  }

  window.addEventListener("beforeunload", stopUiLoop);
  boot();
})();

