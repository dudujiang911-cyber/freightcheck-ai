import React, { useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  Copy,
  Image as ImageIcon,
  MessageCircle,
  Percent,
  QrCode,
  Route,
  Send,
  Sparkles,
  X,
  JapaneseYen,
} from "lucide-react";

const tabs = ["首页", "体检", "报价", "分享", "后台"];

const features = [
  {
    title: "报价体检",
    icon: JapaneseYen,
    desc: "输入线路和报价，判断贵不贵、坑不坑。",
    color: "from-blue-500 to-cyan-400",
  },
  {
    title: "利润影响测试",
    icon: Percent,
    desc: "粗填6个数字，看看物流成本吃掉多少利润。",
    color: "from-emerald-500 to-teal-400",
  },
  {
    title: "客服报告底稿",
    icon: Bot,
    desc: "后台自动生成跟进摘要、风险标签和话术。",
    color: "from-indigo-500 to-blue-400",
  },
  {
    title: "朋友圈分享图",
    icon: ImageIcon,
    desc: "只显示称号和等级，不展示客户真实金额。",
    color: "from-cyan-500 to-sky-400",
  },
];

const journey = [
  ["微信入口", "销售发“测测这票货贵不贵”引导进入。"],
  ["60秒填写", "填线路、重量、体积、当前报价。"],
  ["结果页", "显示健康分、合理区间、风险标签。"],
  ["分享图", "不显示隐私金额，只显示等级和建议。"],
  ["加客服", "提交截图，承接人工复核和方案转化。"],
];

const keepList = [
  "报价计算、利润测试、结果页、分享图。",
  "客户提交记录、渠道来源、客服二维码。",
  "后台 AI 跟进底稿，不替代人工判断。",
  "话术模板和截图收集入口。",
];

const skipList = [
  "不做复杂登录、会员、在线支付。",
  "不做自动对接货代报价 API。",
  "不做正式财税/金融建议。",
  "货代 AI 审计先留作人工增强服务。",
];

const posterText =
  "我的货代报价体检结果：报价健康等级中风险，健康分 72/100。建议确认尾端派送、排仓费、查验费。查询 ID：FC-2026-7821。";

function App() {
  const [activeTab, setActiveTab] = useState("首页");
  const [posterOpen, setPosterOpen] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [highlightResult, setHighlightResult] = useState(false);
  const resultRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2200);
  };

  const copyText = async (text, successMessage) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    } finally {
      showToast(successMessage);
    }
  };

  const focusResultCard = () => {
    setActiveTab("体检");
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightResult(true);
    window.setTimeout(() => setHighlightResult(false), 1600);
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_15%_10%,rgba(125,211,252,0.34),transparent_28%),linear-gradient(135deg,#eff6ff_0%,#f8fafc_44%,#dff7f4_100%)] px-4 py-6 text-slate-950 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[390px_minmax(0,1fr)] lg:items-start">
        <PhoneMockup
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onStart={focusResultCard}
          onPoster={() => setPosterOpen(true)}
          resultRef={resultRef}
          highlightResult={highlightResult}
        />

        <ProductBrief onWechat={() => setWechatOpen(true)} />
      </div>

      <BottomCta onWechat={() => setWechatOpen(true)} />

      {posterOpen && (
        <PosterModal
          onClose={() => setPosterOpen(false)}
          onCopy={() => copyText(posterText, "海报文案已复制")}
        />
      )}

      {wechatOpen && <WechatModal onClose={() => setWechatOpen(false)} />}

      {toast && (
        <div className="fixed left-1/2 top-5 z-[70] w-[calc(100%-32px)] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-950 px-5 py-3 text-center text-sm font-bold text-white shadow-2xl">
          {toast}
        </div>
      )}
    </main>
  );
}

function PhoneMockup({
  activeTab,
  setActiveTab,
  onStart,
  onPoster,
  resultRef,
  highlightResult,
}) {
  return (
    <section className="mx-auto w-full max-w-[390px] lg:sticky lg:top-8">
      <div className="rounded-[36px] bg-white p-3 shadow-[0_24px_70px_rgba(15,23,42,0.20)] ring-1 ring-slate-200/80">
        <div className="overflow-hidden rounded-[30px] border border-slate-100 bg-slate-50">
          <div className="flex items-center justify-between bg-white px-5 py-3 text-[13px] font-bold text-slate-900">
            <span>9:41</span>
            <span className="tracking-tight">5G&nbsp;&nbsp;100%</span>
          </div>

          <div className="max-h-[760px] overflow-y-auto px-4 pb-5 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <MiniProgramHeader />
            <TabNav activeTab={activeTab} setActiveTab={setActiveTab} />
            <MiniProgramContent activeTab={activeTab} onStart={onStart} />

            <ResultCard
              ref={resultRef}
              highlight={highlightResult}
              onPoster={onPoster}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function MiniProgramHeader() {
  return (
    <header className="flex items-center justify-between gap-3 rounded-3xl bg-white p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-lg font-black text-white shadow-lg shadow-cyan-500/20">
          检
        </div>
        <div>
          <h2 className="text-[17px] font-black text-slate-950">货代报价体检站</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">少踩一个坑，多留一笔利润</p>
        </div>
      </div>
      <button className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:text-blue-600 active:scale-95">
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </header>
  );
}

function TabNav({ activeTab, setActiveTab }) {
  return (
    <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-black transition active:scale-95 ${
            activeTab === tab
              ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-500/25"
              : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600"
          }`}
        >
          {tab}
        </button>
      ))}
    </nav>
  );
}

function MiniProgramContent({ activeTab, onStart }) {
  if (activeTab !== "首页") {
    return (
      <section className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            {activeTab === "体检" && <ClipboardList className="h-5 w-5" />}
            {activeTab === "报价" && <Route className="h-5 w-5" />}
            {activeTab === "分享" && <ImageIcon className="h-5 w-5" />}
            {activeTab === "后台" && <Bot className="h-5 w-5" />}
          </div>
          <div>
            <h3 className="text-base font-black text-slate-950">{activeTab}模块</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              MVP 阶段先展示核心路径，完整录入与后台流转留到下一步产品化。
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="mt-4 rounded-[28px] bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 p-5 text-white shadow-xl shadow-blue-500/25">
        <div className="inline-flex rounded-full bg-white/20 px-3 py-1 text-[11px] font-black backdrop-blur">
          今日主推 · AI报价体检入口
        </div>
        <h1 className="mt-4 text-[25px] font-black leading-tight tracking-tight">
          测测你的货代报价，正在被哪个坑偷走利润
        </h1>
        <p className="mt-3 text-sm font-medium leading-6 text-blue-50/95">
          先用60秒测报价，不用绑定平台账号。结果可生成不暴露隐私的分享图，再引导加客服复核。
        </p>
        <div className="mt-5 flex gap-2">
          <button
            onClick={onStart}
            className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-black text-blue-700 shadow-sm transition hover:bg-blue-50 active:scale-[0.98]"
          >
            先测一票报价
          </button>
          <button
            onClick={onStart}
            className="flex-1 rounded-2xl border border-white/35 bg-white/10 px-4 py-3 text-sm font-black text-white transition hover:bg-white/15 active:scale-[0.98]"
          >
            看报价区间
          </button>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3">
        {features.map((feature) => (
          <FeatureTile key={feature.title} {...feature} />
        ))}
      </section>
    </>
  );
}

function FeatureTile({ title, icon: Icon, desc, color }) {
  return (
    <article className="rounded-[22px] bg-white p-3.5 shadow-sm ring-1 ring-slate-100">
      <div className={`grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br ${color} text-white shadow-md`}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-sm font-black text-slate-950">{title}</h3>
      <p className="mt-1.5 text-[11px] font-medium leading-5 text-slate-500">{desc}</p>
    </article>
  );
}

const ResultCard = React.forwardRef(function ResultCard({ highlight, onPoster }, ref) {
  return (
    <section
      ref={ref}
      className={`mt-4 rounded-[26px] bg-white p-4 shadow-sm ring-1 transition duration-500 ${
        highlight
          ? "scale-[1.02] ring-4 ring-cyan-300 shadow-[0_18px_44px_rgba(6,182,212,0.22)]"
          : "ring-slate-100"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-black text-slate-950">本次报价体检结果</h2>
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-black text-amber-700">
          中风险
        </span>
      </div>

      <div className="mt-4 space-y-2.5 text-sm font-semibold text-slate-700">
        <ResultLine label="当前报价" value="￥4.8 / KG" />
        <ResultLine label="合理区间" value="￥3.9 - ￥4.6 / KG" />
        <ResultLine label="健康分" value="72 / 100" />
        <ResultLine label="结论" value="价格略高，建议确认隐藏费用" />
      </div>

      <button
        onClick={onPoster}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white shadow-lg shadow-slate-900/20 transition hover:bg-blue-700 active:scale-[0.98]"
      >
        <ImageIcon className="h-4 w-4" />
        生成分享图
      </button>
    </section>
  );
});

function ResultLine({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl bg-slate-50 px-3 py-2.5">
      <span className="shrink-0 text-slate-500">{label}</span>
      <span className="text-right font-black text-slate-950">{value}</span>
    </div>
  );
}

function ProductBrief({ onWechat }) {
  return (
    <section className="pb-28 lg:pb-6">
      <div className="rounded-[32px] bg-white/72 p-5 shadow-[0_24px_80px_rgba(37,99,235,0.10)] ring-1 ring-white/70 backdrop-blur-xl sm:p-8 lg:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-sm font-black text-cyan-700 ring-1 ring-cyan-100">
          <Sparkles className="h-4 w-4" />
          FreightCheck AI · 微信小程序 MVP
        </div>

        <h1 className="mt-6 max-w-4xl text-4xl font-black leading-[1.05] tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-6xl">
          小程序 MVP：先测“物流坑”，再承接支付与物流转化。
        </h1>

        <p className="mt-5 max-w-3xl text-base font-medium leading-8 text-slate-600 sm:text-lg">
          这个 Demo 把第一版压到两个入口：货代报价体检和利润影响测试。前台只做轻量计算和分享，后台 AI 生成客服跟进底稿，核心计算先由规则完成。
        </p>

        <JourneyCard onWechat={onWechat} />

        <section className="mt-5 grid gap-5 xl:grid-cols-2">
          <ListCard title="第一版应该保留" tone="keep" items={keepList} />
          <ListCard title="第一版暂时不做" tone="skip" items={skipList} />
        </section>

        <AiMethodCard />
      </div>
    </section>
  );
}

function JourneyCard({ onWechat }) {
  return (
    <section className="mt-8 rounded-[28px] bg-white p-5 shadow-[0_14px_46px_rgba(15,23,42,0.08)] ring-1 ring-slate-100 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-black text-blue-600">USER JOURNEY</p>
          <h2 className="mt-1 text-2xl font-black text-slate-950">客户路径</h2>
        </div>
        <button
          onClick={onWechat}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700 active:scale-95"
        >
          <MessageCircle className="h-4 w-4" />
          加客服
        </button>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-5">
        {journey.map(([title, desc], index) => (
          <article
            key={title}
            className="relative rounded-3xl border border-slate-100 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-black text-white">
              {index + 1}
            </span>
            <h3 className="mt-4 text-sm font-black text-slate-950">{title}</h3>
            <p className="mt-2 text-xs font-medium leading-5 text-slate-500">{desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ListCard({ title, tone, items }) {
  const isKeep = tone === "keep";
  return (
    <section className="rounded-[28px] bg-white p-5 shadow-[0_14px_46px_rgba(15,23,42,0.08)] ring-1 ring-slate-100 sm:p-6">
      <div className="flex items-center gap-3">
        <div
          className={`grid h-10 w-10 place-items-center rounded-2xl ${
            isKeep ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-600"
          }`}
        >
          {isKeep ? <CheckCircle2 className="h-5 w-5" /> : <X className="h-5 w-5" />}
        </div>
        <h2 className="text-xl font-black text-slate-950">{title}</h2>
      </div>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm font-semibold leading-6 text-slate-600">
            <span
              className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                isKeep ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AiMethodCard() {
  return (
    <section className="mt-5 rounded-[28px] bg-slate-950 p-5 text-white shadow-[0_18px_60px_rgba(15,23,42,0.20)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 shadow-lg shadow-cyan-500/20">
          <Bot className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-black text-cyan-300">AI BACK OFFICE</p>
          <h2 className="mt-1 text-2xl font-black">后台 AI 的真实做法</h2>
          <p className="mt-4 max-w-4xl text-sm font-medium leading-7 text-slate-300 sm:text-base">
            上线时后端先用固定公式生成结构化指标，再把指标、标签和客服策略传给模型生成报告文案。这样既有“AI感”，又不会让模型乱算数字。
          </p>
        </div>
      </div>
    </section>
  );
}

function BottomCta({ onWechat }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/60 bg-white/82 px-4 py-3 shadow-[0_-12px_40px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-center text-sm font-black text-slate-700 sm:text-left">
          需要给销售团队演示？先用这个 MVP 路径承接第一批客户咨询。
        </p>
        <button
          onClick={onWechat}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-xl shadow-slate-900/15 transition hover:bg-blue-700 active:scale-95 sm:w-auto"
        >
          <Send className="h-4 w-4" />
          领取本周报价避坑表
        </button>
      </div>
    </div>
  );
}

function PosterModal({ onClose, onCopy }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="w-full max-w-sm rounded-[32px] bg-white p-4 shadow-2xl">
        <div className="rounded-[26px] bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/18 text-xl font-black backdrop-blur">
              检
            </div>
            <span className="rounded-full bg-white/18 px-3 py-1 text-xs font-black backdrop-blur">
              FC-2026-7821
            </span>
          </div>
          <h3 className="mt-8 text-2xl font-black leading-tight">我的货代报价体检结果</h3>

          <div className="mt-6 rounded-3xl bg-white p-5 text-slate-950 shadow-xl">
            <PosterLine label="报价健康等级" value="中风险" />
            <PosterLine label="健康分" value="72 / 100" />
            <PosterLine label="建议" value="确认尾端派送、排仓费、查验费" />
            <PosterLine label="查询 ID" value="FC-2026-7821" />
          </div>

          <p className="mt-6 text-center text-base font-black leading-7">
            发货前先体检报价，少踩一个坑就是利润。
          </p>

          <div className="mx-auto mt-5 grid h-20 w-20 place-items-center rounded-2xl bg-white/20">
            <QrCode className="h-9 w-9" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            onClick={onCopy}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-black text-white transition hover:bg-blue-700 active:scale-95"
          >
            <Copy className="h-4 w-4" />
            复制海报文案
          </button>
          <button
            onClick={onClose}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-100 active:scale-95"
          >
            关闭
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function PosterLine({ label, value }) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs font-black text-slate-400">{label}</p>
      <p className="mt-1 text-base font-black text-slate-950">{value}</p>
    </div>
  );
}

function WechatModal({ onClose }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="w-full max-w-md rounded-[32px] bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
          <MessageCircle className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl font-black text-slate-950">领取本周货代报价避坑表</h2>
        <p className="mt-3 text-sm font-semibold leading-7 text-slate-600">
          添加主理人微信，发送：
          <span className="mx-1 rounded-lg bg-slate-100 px-2 py-1 font-black text-slate-950">
            ROUTE2026
          </span>
          领取：
        </p>

        <div className="mt-4 space-y-2 text-left">
          {["美西 / 美东 / 欧洲报价区间", "隐藏费用清单", "反问货代模板"].map((item) => (
            <div key={item} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-black text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              {item}
            </div>
          ))}
        </div>

        <div className="mx-auto mt-5 grid h-[150px] w-[150px] place-items-center rounded-3xl bg-slate-100 text-sm font-black text-slate-400 ring-1 ring-slate-200">
          [微信二维码]
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:bg-blue-700 active:scale-95"
        >
          我知道了
        </button>
      </div>
    </ModalShell>
  );
}

function ModalShell({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-md">
      <button
        aria-label="关闭弹窗"
        onClick={onClose}
        className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-slate-700 shadow-lg transition hover:bg-slate-100 active:scale-95"
      >
        <X className="h-5 w-5" />
      </button>
      {children}
    </div>
  );
}

export default App;
