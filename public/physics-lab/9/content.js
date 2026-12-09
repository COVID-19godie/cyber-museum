export const chapters = [
  {
    id: "mechanics",
    title: "第一章：抛体运动——让游戏里的球“活”过来",
    summary: "只需要几个简单的物理公式，就能让游戏角色的动作像真的一样流畅。",
    storyIntro:
      "小伙伴们，你们玩游戏时有没有注意过，扔出去的手雷或者篮球，飞行的弧线是不是特别自然？其实，电脑并不知道什么是“重力”，它只是在不停地做一道简单的加法题。让我们来看看，怎么用代码教电脑“模拟”真实的物理世界吧！",
    whyItMatters:
      "这里的秘密在于“时间步长”。我们在纸上算物理题是算出“最终结果”，但电脑是在“一帧一帧”地画画。理解了这个，你就懂了游戏引擎背后的核心秘密哦！",
    codeBridge:
      "我们主要用到三个小伙伴：力(F)、速度(v)和位置(x)。代码里每一轮循环，就是让时间往前走一小步(dt)。步子迈得太大，轨迹会像锯齿一样粗糙；步子太小，电脑又会累得喘不过气。关键就是找到那个平衡点！",
    conceptPoints: [
      "你知道吗？电脑眼里的运动，其实是一连串静止的画面拼起来的。",
      "重力、速度和时间步长，是控制轨迹的三大魔术师。",
      "碰撞检测？其实就是告诉球：‘撞墙啦，快反弹！’"
    ],
    observeTips: [
      "试着只调整 dt，看看轨迹会不会像帕金森一样抖动？",
      "把反弹系数调低，球是不是像泄了气的皮球？",
      "改变发射角度，猜猜看哪种角度飞得最远？"
    ],
    taskPrompt: "挑战任务：调整参数，帮这个球画出一条最完美的抛物线！",
    statusHint: "悄悄告诉你：dt 如果设得不好，球可能会‘瞬移’哦！",
    defaultParams: {
      speed: 22,
      angleDeg: 48,
      gravity: 9.8,
      dt: 0.03,
      bounce: 0.56
    },
    paramSchema: [
      { key: "speed", label: "初速度", min: 8, max: 36, step: 0.5, unit: "m/s" },
      { key: "angleDeg", label: "发射角度", min: 12, max: 78, step: 1, unit: "deg" },
      { key: "gravity", label: "重力加速度", min: 2, max: 18, step: 0.1, unit: "m/s²" },
      { key: "dt", label: "时间步长", min: 0.01, max: 0.08, step: 0.005, unit: "s" },
      { key: "bounce", label: "反弹系数", min: 0, max: 0.95, step: 0.01, unit: "" }
    ],
    defaultCode: `const deg = (params.angleDeg * Math.PI) / 180;
let x = 0;
let y = 0;
let vx = params.speed * Math.cos(deg);
let vy = params.speed * Math.sin(deg);
const points = [];

for (let i = 0; i < 420; i += 1) {
  if (y < 0 && vy < 0) {
    y = 0;
    vy = -vy * params.bounce;
  }
  points.push([x, y]);
  vy -= params.gravity * params.dt;
  x += vx * params.dt;
  y += vy * params.dt;
  if (x > 82) break;
}

api.plot(points);
api.setMetric("轨迹点数", points.length);
api.setMetric(
  "最大高度(m)",
  Math.max(...points.map((p) => p[1])).toFixed(2)
);
api.setText("看！橙色线就是你创造的轨迹。试着调整一下 dt，看看会发生什么神奇的变化？");`
  },
  {
    id: "vector",
    title: "第二章：向量点积——给3D世界打盏灯",
    summary: "游戏里的光影为什么那么真实？全靠一个简单的数学运算——点积。",
    storyIntro:
      "想象一下，你拿着手电筒照墙壁。直着照最亮，斜着照就变暗了，对吧？在3D游戏里，电脑也是这样想的！它用“向量”这个工具，算出光线和物体表面的夹角，从而决定哪里亮、哪里暗。",
    whyItMatters:
      "别被“向量”这个词吓跑啦！它其实就是指路标。掌握了它，你不需要成为大画家，也能用代码“画”出逼真的光影效果。这可是图形学里的入门必修课哦！",
    codeBridge:
      "代码里的 dot 就是点积，它在问：“光线和脸庞的朝向有多一致？”。如果 dot 是 1，说明正对着光，最亮；如果是 0，就是侧光；如果是负数，那就背光啦。我们用 max(0, dot) 只是为了把背光的负数变成 0，毕竟不会有“负亮度”嘛。",
    conceptPoints: [
      "你知道吗？点积就像在问：‘咱们俩的方向有多像？’",
      "背光的地方看不见，所以要用 max(0, ...) 把负值过滤掉。",
      "加一点环境光，是为了不让阴影里黑得伸手不见五指。"
    ],
    observeTips: [
      "把环境光调高，是不是感觉像开了全图挂？",
      "转动光线角度，找找看什么时候光完全消失了？",
      "你知道吗？改一下计算公式，光斑的形状也会变哦！"
    ],
    taskPrompt: "我是灯光师：修改亮度公式，调出你觉得最舒服的柔光效果。",
    statusHint: "注意哦：光照强度和角度的关系，并不是简单的直线变化。",
    defaultParams: {
      lightAngleDeg: 34,
      ambient: 0.18
    },
    paramSchema: [
      { key: "lightAngleDeg", label: "光线角度", min: -85, max: 85, step: 1, unit: "deg" },
      { key: "ambient", label: "环境光", min: 0, max: 0.8, step: 0.01, unit: "" }
    ],
    defaultCode: `const a = (params.lightAngleDeg * Math.PI) / 180;
const light = [Math.cos(a), Math.sin(a)];
const normal = [0, 1];
const dot = light[0] * normal[0] + light[1] * normal[1];
const brightness = params.ambient + Math.max(0, dot) * (1 - params.ambient);

api.drawVector(light);
api.setMetric("dot", dot.toFixed(3));
api.setMetric("brightness", brightness.toFixed(3));
api.setText("你可以试着把 max(0, dot) 换成别的写法，看看光影会怎么变？");`
  },
  {
    id: "electric",
    title: "第三章：分压电路——传感器怎么“说话”？",
    summary: "温度、光照这些物理量，是怎么变成电脑能懂的数字的？",
    storyIntro:
      "我们的手机能感应光线强弱，空调能知道室温多少，它们是怎么做到的？其实，传感器就像一个会变魔术的电阻，它把光和热的变化变成了电压的变化。分压电路，就是这个魔术的舞台。",
    whyItMatters:
      "这一关能让你理解硬件和软件的桥梁。你知道吗？你看到的每一个数字传感器读数，最初都只是一段变化的电压。懂了这个，你就打通了软硬件的任督二脉！",
    codeBridge:
      "公式 Vout = Vin * R2 / (R1 + R2) 看起来有点长？其实它就在说一件事：R2 这个电阻占了多大便宜（电压）。我们在代码里扫描 R2，就是为了看看：在什么范围内，电压变化最明显，最容易被检测到。",
    conceptPoints: [
      "你知道吗？电脑只认0和1，但世界是连续的，电压就是翻译官。",
      "电阻变了，分到的电压就变了，这就是分压原理。",
      "扫描参数，是为了找到传感器最‘敏感’的工作区。"
    ],
    observeTips: [
      "固定 Vin，动动 R1，看看曲线是变陡了还是变平了？",
      "把扫描范围缩小，就像拿放大镜看局部的变化。",
      "观察一下，曲线哪一段最陡？那里就是灵敏度最高的地方。"
    ],
    taskPrompt: "小小工程师：设计一个扫描区间，找到传感器最灵敏的那一段！",
    statusHint: "小贴士：电阻变化一样，但电压变化可不一定一样哦！",
    defaultParams: {
      vin: 5,
      r1: 1000,
      r2: 2200,
      r2Min: 100,
      r2Max: 10000
    },
    paramSchema: [
      { key: "vin", label: "输入电压 Vin", min: 1, max: 12, step: 0.1, unit: "V" },
      { key: "r1", label: "固定电阻 R1", min: 100, max: 10000, step: 50, unit: "Ω" },
      { key: "r2", label: "当前传感器 R2", min: 100, max: 10000, step: 50, unit: "Ω" },
      { key: "r2Min", label: "扫描最小 R2", min: 50, max: 5000, step: 50, unit: "Ω" },
      { key: "r2Max", label: "扫描最大 R2", min: 1000, max: 20000, step: 100, unit: "Ω" }
    ],
    defaultCode: `const points = [];
const sampleN = 140;
for (let i = 0; i < sampleN; i += 1) {
  const t = i / (sampleN - 1);
  const r2 = params.r2Min + t * (params.r2Max - params.r2Min);
  const vout = params.vin * (r2 / (params.r1 + r2));
  points.push([r2, vout]);
}

const now = params.vin * (params.r2 / (params.r1 + params.r2));
api.plot(points);
api.setMetric("当前Vout(V)", now.toFixed(3));
api.setMetric("采样点", points.length);
api.setText("橙线是你设计的扫描方案。试着改改范围，看看有什么不同？");`
  },
  {
    id: "ai",
    title: "第四章：梯度下降——蒙着眼也能下山",
    summary: "AI 训练听起来高大上，其实就是在玩“下山游戏”。",
    storyIntro:
      "假如你被蒙住眼睛放在一座山上，想下山该怎么办？肯定是用脚探一探，哪边是下坡就往哪边走一步，对吧？AI 训练模型也是这个道理！它不断地“探路”，寻找误差最小的那个“山谷”。",
    whyItMatters:
      "这就是大名鼎鼎的“梯度下降”！无论是识别猫狗，还是生成对话，AI 背后的核心逻辑都是这个。理解了它，你就揭开了 AI 神秘面纱的一角。",
    codeBridge:
      "代码里的 dL(x) 就是在问：“现在脚下有多陡？” eta (学习率) 就是你一步敢跨多大。循环里的 x = x - eta * dL(x)，翻译成人话就是：朝着下坡的方向，迈出一步。",
    conceptPoints: [
      "你知道吗？梯度就是坡度，告诉我们往哪走能下山。",
      "步子太大容易扯着蛋（震荡），步子太小下山慢。",
      "看路径图，比只看结果更能明白它是怎么‘思考’的。"
    ],
    observeTips: [
      "只改 eta，看看步子迈大了会发生什么好玩的事？",
      "把小人（初始点）放到山的另一边，它还能走下来吗？",
      "对比一下，走10步和走50步，结果差多少？"
    ],
    taskPrompt: "AI训练师挑战：找到那个最完美的步长，让它又快又稳地到达谷底。",
    statusHint: "经验之谈：太快了容易翻车，太慢了会急死人，平衡最重要！",
    defaultParams: {
      startX: 6.5,
      eta: 0.22,
      steps: 22
    },
    paramSchema: [
      { key: "startX", label: "初始参数 x0", min: -4, max: 8, step: 0.1, unit: "" },
      { key: "eta", label: "学习率 η", min: 0.01, max: 0.6, step: 0.01, unit: "" },
      { key: "steps", label: "迭代步数", min: 4, max: 60, step: 1, unit: "" }
    ],
    defaultCode: `const L = (x) => 0.2 * (x - 2) ** 4 + 0.8 * (x - 2) ** 2 + 0.5;
const dL = (x) => 0.8 * (x - 2) ** 3 + 1.6 * (x - 2);
let x = params.startX;
const path = [[x, L(x)]];

for (let i = 0; i < params.steps; i += 1) {
  x -= params.eta * dL(x);
  path.push([x, L(x)]);
}

api.plot(path);
api.setMetric("最终x", x.toFixed(3));
api.setMetric("最终Loss", L(x).toFixed(3));
api.setText("试试把 eta 加倍，看看小人会不会在山谷里跳来跳去？");`
  },
  {
    id: "stats",
    title: "第五章：模拟退火——不要怕犯错",
    summary: "有时候，退一步是为了进两步。来看看算法是怎么“以退为进”的。",
    storyIntro:
      "如果下山时遇到了一个小坑，单纯的“下坡法”可能会卡在坑里出不来。这时候，我们需要一点“冒险精神”！模拟退火算法告诉我们：刚开始可以偶尔往上爬（接受坏结果），保持探索欲，等到后期再慢慢变得稳重。",
    whyItMatters:
      "这不仅仅是算法，更像是一种人生智慧。在寻找最优解的路上，过早地追求完美反而会让你错过真正的顶峰。这种“先试错，后收敛”的策略，在很多复杂问题里都超级管用！",
    codeBridge:
      "我们有个叫“温度 T”的变量。刚开始温度高，算法像喝醉了酒，容易接受“坏主意”（往高处走）；随着循环进行，温度慢慢降低，它就变得越来越清醒，只接受“好主意”了。",
    conceptPoints: [
      "高温时大胆探索，甚至允许‘犯错’跳出陷阱。",
      "低温时小心翼翼，确保稳稳地落在谷底。",
      "你知道吗？温度下降的快慢，决定了你是‘急躁’还是‘耐心’。"
    ],
    observeTips: [
      "改改 alpha，看看降温太快会发生什么？",
      "增加步数，看看最后温度是不是足够低了？",
      "把初始温度 T0 调大，看看前期的探索是不是更疯狂？"
    ],
    taskPrompt: "算法调优师：调整温度计划，让它既有探索精神，又能最后收心。",
    statusHint: "关键点：降温太快容易卡住，降温太慢又浪费时间哦。",
    defaultParams: {
      t0: 1.2,
      alpha: 0.97,
      steps: 120,
      deltaE: 0.28
    },
    paramSchema: [
      { key: "t0", label: "初始温度 T0", min: 0.2, max: 3, step: 0.05, unit: "" },
      { key: "alpha", label: "衰减系数 α", min: 0.8, max: 0.999, step: 0.001, unit: "" },
      { key: "steps", label: "迭代步数", min: 20, max: 280, step: 1, unit: "" },
      { key: "deltaE", label: "能量差 ΔE", min: 0.02, max: 1.2, step: 0.01, unit: "" }
    ],
    defaultCode: `const rng = api.random(42);
const curve = [];
let accepted = 0;

for (let i = 0; i < params.steps; i += 1) {
  const T = params.t0 * params.alpha ** i;
  const p = Math.exp(-params.deltaE / Math.max(T, 1e-6));
  if (rng() < p) accepted += 1;
  curve.push([i, T]);
}

api.plot(curve);
api.setMetric("末温度", curve[curve.length - 1][1].toFixed(4));
api.setMetric("接受率", (accepted / params.steps).toFixed(3));
api.setText("如果降温太快，它可能就‘冻’在一个小坑里出不来了。");`
  },
  {
    id: "robot",
    title: "第六章：滤波算法——给数据戴上降噪耳机",
    summary: "真实世界充满了噪点，怎么从抖动的数据里看清真相？",
    storyIntro:
      "想象你在颠簸的车上写字，手肯定会抖，字也会歪歪扭扭。机器人的传感器也是一样，读回来的数据总是在乱跳。这时候，我们就需要一个“滤网”，把抖动的噪声过滤掉，留下真实的轨迹。",
    whyItMatters:
      "没有“滤波”，自动驾驶的车可能会因为一个颠簸就以为路歪了！学会处理噪声，是从“写代码”进阶到“做系统”的关键一步。我们要做的，就是在“准”和“快”之间找到平衡。",
    codeBridge:
      "这里用的是“移动平均”法，就像是取最近几次成绩的平均分。窗口(window)越大，参考的历史成绩越多，分数越稳定，但对新变化的反应也越慢。",
    conceptPoints: [
      "你知道吗？传感器的数据从来不是完美的，总带着噪声。",
      "滤波就是取平均，把偶然的抖动抹平。",
      "滤波太狠，反应会变慢；滤波太轻，抖动压不住。"
    ],
    observeTips: [
      "固定噪声，把窗口开大，看看橙线是不是变迟钝了？",
      "加大噪声，看看滤波能不能把它们都按住？",
      "比较一下，滤波前后的轨迹，哪个更像真实的？"
    ],
    taskPrompt: "首席架构师：找一个最合适的窗口值，既要稳，又要快！",
    statusHint: "你会发现：想要平滑，就得忍受一点点延迟，这就是代价。",
    defaultParams: {
      noise: 1.7,
      window: 9,
      samples: 180
    },
    paramSchema: [
      { key: "noise", label: "噪声幅度", min: 0.1, max: 4, step: 0.1, unit: "" },
      { key: "window", label: "滤波窗口", min: 2, max: 30, step: 1, unit: "" },
      { key: "samples", label: "采样数", min: 60, max: 300, step: 1, unit: "" }
    ],
    defaultCode: `const rng = api.random(7);
const n = Math.round(params.samples);
const history = [];
const smooth = [];

for (let i = 0; i < n; i += 1) {
  const t = (i / (n - 1)) * Math.PI * 4;
  const x = (i / (n - 1)) * 100;
  const y = Math.sin(t) * 10;
  const noisy = y + (rng() * 2 - 1) * params.noise;
  history.push(noisy);
  if (history.length > params.window) history.shift();
  const avg = history.reduce((a, b) => a + b, 0) / history.length;
  smooth.push([x, avg]);
}

api.plot(smooth);
api.setMetric("样本点", n);
api.setMetric("窗口", params.window);
api.setText("橙线是你算出的滤波轨迹。试着改改窗口大小比比看。");`
  }
];
