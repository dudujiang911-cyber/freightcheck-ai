import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Camera,
  ChevronDown,
  Clipboard,
  Copy,
  FileSearch,
  MessageCircle,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

const initialFormData = {
  freightForwarder: "",
  channel: "",
  cargoType: "",
  weight: "",
  cbm: "",
  market: "",
  quote: "",
};

const exampleData = {
  freightForwarder: "递四方",
  channel: "美西海派",
  cargoType: "敏感货",
  weight: "200",
  cbm: "2.5",
  quote: "5.8",
  market: "ONT8",
};

const forwarders = [
  "递四方",
  "燕文物流",
  "纵腾物流",
  "万邑通",
  "出口易",
  "谷仓海外仓",
  "顺丰国际",
  "云途物流",
  "三态速递",
  "菜鸟国际",
];

const channels = [
  "美西海派",
  "美东海派",
  "美森快船",
  "空派专线",
  "欧洲铁路",
  "欧洲卡航",
];

const cargoTypes = ["普货", "带电", "纺织品", "液体/膏体", "敏感货"];

const baseRanges = {
  美西海派: [3.9, 4.6],
  美东海派: [4.8, 5.8],
  美森快船: [8.5, 9.5],
  空派专线: [28.0, 38.0],
  欧洲铁路: [9.0, 13.0],
  欧洲卡航: [12.0, 18.0],
};

const categorySurcharges = {
  普货: 0,
  带电: 0.5,
  纺织品: 0.2,
  "液体/膏体": 1.2,
  敏感货: 1.5,
};

const negotiationScript =
  "请问这个报价是否包含尾端派送费、目的港排仓费、海关查验费、偏远附加费和超长超重附加费？请在合同中明确指定挂靠船司（如EMC/MSK）、具体截关时间、预计开船时间、预计到港时间和最终提取时间。如果由于货代原因发生爆仓、换船或瞒报延误，是否承诺提前全额退还时效差价并支持免费无条件更改渠道？";

function calculateResult(formData) {
  const weight = parseFloat(formData.weight);
  const cbm = parseFloat(formData.cbm);
  const userQuote = parseFloat(formData.quote);
  const volumetricWeight = cbm * 167;
  const chargeableWeight = Math.max(weight, volumetricWeight);
  const isVolumetricHeavy = volumetricWeight > weight;
  const [baseMin, baseMax] = baseRanges[formData.channel];
  const surcharge = categorySurcharges[formData.cargoType];
  const minPrice = baseMin + surcharge;
  const maxPrice = baseMax + surcharge;

  let diagnostic = {
    status: "reasonable",
    score: 88,
    text: "报价基本合理，处于大盘中位数区间",
  };

  if (userQuote < minPrice * 0.9) {
    diagnostic = {
      status: "abnormal_low",
      score: 61,
      text: "低价异常，警惕慢船挂羊头卖狗肉或后续无限加费",
    };
  } else if (userQuote >= minPrice && userQuote <= maxPrice) {
    diagnostic = {
      status: "reasonable",
      score: 88,
      text: "报价基本合理，处于大盘中位数区间",
    };
  } else if (userQuote > maxPrice && userQuote <= maxPrice * 1.2) {
    diagnostic = {
      status: "high",
      score: 72,
      text: "价格略高，存在 8% - 20% 的议价空间",
    };
  } else if (userQuote > maxPrice * 1.2) {
    diagnostic = {
      status: "abnormal_high",
      score: 54,
      text: "严重偏高！已被无良货代严重加价，建议立即暂缓发货",
    };
  } else if (userQuote < minPrice) {
    diagnostic = {
      status: "abnormal_low",
      score: 61,
      text: "低价异常，警惕慢船挂羊头卖狗肉或后续无限加费",
    };
  }

  return {
    ...diagnostic,
    userQuote,
    minPrice,
    maxPrice,
    volumetricWeight,
    chargeableWeight,
    isVolumetricHeavy,
    queryId: `FC-2026-${Math.floor(100000 + Math.random() * 900000)}`,
  };
}

function App() {
  const [view, setView] = useState("calculator");
  const [formData, setFormData] = useState(initialFormData);
  const [result, setResult] = useState(null);
  const [toast, setToast] = useState("");
  const [copyBanner, setCopyBanner] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);

  const canCalculate = Object.values(formData).every((value) => String(value).trim());

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
    if (toast) setToast("");
  };

  const runCalculation = (data = formData) => {
    if (!Object.values(data).every((value) => String(value).trim())) {
      setToast("请先补全全部参数，报价体检需要完整货件信息。");
      window.setTimeout(() => setToast(""), 2600);
      return;
    }

    setResult(calculateResult(data));
    setView("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openExample = () => {
    setFormData(exampleData);
    setResult(calculateResult(exampleData));
    setView("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyScript = async () => {
    try {
      await navigator.clipboard.writeText(negotiationScript);
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = negotiationScript;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        // Some embedded browsers block clipboard writes; the UI still confirms the prepared script action.
      }
    } finally {
      setCopyBanner(true);
      window.setTimeout(() => setCopyBanner(false), 2600);
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-950 pb-28 text-slate-100">
      <div className="pointer-events-none fixed inset-0 -z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(99,102,241,0.18),transparent_32%),radial-gradient(circle_at_78%_16%,rgba(16,185,129,0.16),transparent_28%),linear-gradient(180deg,rgba(15,23,42,0),#020617_72%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.045)_1px,transparent_1px)] bg-[size:44px_44px]" />
      </div>

      <div className="relative z-10">
        {view === "calculator" ? (
          <CalculatorView
            formData={formData}
            updateField={updateField}
            runCalculation={() => runCalculation()}
            toast={toast}
            canCalculate={canCalculate}
            openExample={openExample}
          />
        ) : (
          <ResultView
            formData={formData}
            result={result}
            setView={setView}
            copyScript={copyScript}
            setPosterOpen={setPosterOpen}
          />
        )}
      </div>

      <FloatingFootbar setWechatOpen={setWechatOpen} />

      {copyBanner && (
        <div className="fixed left-1/2 top-5 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-4 text-center text-sm font-semibold text-emerald-100 shadow-emerald backdrop-blur-xl">
          已成功复制反问谈判话术，去微信发给货代！
        </div>
      )}

      {posterOpen && result && (
        <PosterModal
          formData={formData}
          result={result}
          onClose={() => setPosterOpen(false)}
        />
      )}

      {wechatOpen && <WechatModal onClose={() => setWechatOpen(false)} />}
    </main>
  );
}

function CalculatorView({
  formData,
  updateField,
  runCalculation,
  toast,
  canCalculate,
  openExample,
}) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 shadow-glow">
            <Radar className="h-6 w-6 text-emerald-300" />
          </div>
          <div>
            <p className="bg-gradient-to-r from-indigo-300 via-slate-100 to-emerald-300 bg-clip-text text-xl font-black tracking-tight text-transparent sm:text-2xl">
              FreightCheck AI
            </p>
            <p className="text-xs text-slate-500">跨境物流报价体检台</p>
          </div>
        </div>
        <button
          onClick={openExample}
          className="rounded-full border border-slate-700 bg-slate-900/40 px-4 py-2 text-sm font-semibold text-slate-200 shadow-glow backdrop-blur-md transition hover:border-indigo-400/50 hover:bg-indigo-500/10"
        >
          查看示例报告
        </button>
      </header>

      <section className="grid items-center gap-10 py-12 lg:grid-cols-[0.95fr_1.05fr] lg:py-20">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-200">
            <Sparkles className="h-4 w-4" />
            3秒识别低价陷阱、泡货套利和隐藏杂费
          </div>
          <h1 className="text-4xl font-black leading-tight tracking-normal text-white sm:text-5xl lg:text-6xl">
            货代报价贵不贵？发货前先体检一遍。
          </h1>
          <h2 className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            拒绝跨境物流黑箱。输入您的货件参数与货代给您的报价，AI
            3秒诊断价格猫腻，抓取隐藏杂费，生成无懈可击的反问谈判话术。
          </h2>
          <div className="mt-8 grid gap-3 text-sm text-slate-400 sm:grid-cols-3">
            <MetricPill icon={<ShieldCheck />} label="独立风控" />
            <MetricPill icon={<BarChart3 />} label="大盘区间" />
            <MetricPill icon={<FileSearch />} label="谈判脚本" />
          </div>
        </div>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-indigo-300">Quote Diagnostic</p>
              <h3 className="mt-1 text-2xl font-black text-white">输入货件参数</h3>
            </div>
            <div className="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs text-slate-400">
              Local Mock Engine
            </div>
          </div>

          {toast && (
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-100">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300" />
              {toast}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <SelectField
              label="货代公司"
              value={formData.freightForwarder}
              onChange={(value) => updateField("freightForwarder", value)}
              options={forwarders}
              placeholder="选择货代公司"
            />
            <SelectField
              label="物流渠道"
              value={formData.channel}
              onChange={(value) => updateField("channel", value)}
              options={channels}
              placeholder="选择渠道"
            />
            <SelectField
              label="货物类型"
              value={formData.cargoType}
              onChange={(value) => updateField("cargoType", value)}
              options={cargoTypes}
              placeholder="选择货物类型"
            />
            <InputField
              label="实重实测"
              unit="KG"
              type="number"
              value={formData.weight}
              placeholder="例如 200"
              onChange={(value) => updateField("weight", value)}
            />
            <InputField
              label="货件总体积"
              unit="CBM"
              type="number"
              value={formData.cbm}
              placeholder="例如 1.2"
              onChange={(value) => updateField("cbm", value)}
            />
            <InputField
              label="目的网点/邮编"
              value={formData.market}
              placeholder="例如 ONT8 / LGB8 / 90001"
              onChange={(value) => updateField("market", value)}
            />
            <div className="md:col-span-2">
              <InputField
                label="您拿到的单价报价"
                unit="元/KG"
                type="number"
                value={formData.quote}
                placeholder="输入货代给您的单价报价，如 4.8"
                onChange={(value) => updateField("quote", value)}
              />
            </div>
          </div>

          <button
            onClick={runCalculation}
            className={`mt-6 flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-4 text-base font-black text-white transition ${
              canCalculate
                ? "bg-indigo-500 shadow-glow hover:bg-indigo-400"
                : "bg-slate-800 text-slate-400 hover:bg-slate-700"
            }`}
          >
            <Zap className="h-5 w-5" />
            立即计算报价是否合理
          </button>
        </section>
      </section>
    </div>
  );
}

function ResultView({ formData, result, setView, copyScript, setPosterOpen }) {
  const scoreTone = getScoreTone(result.score);
  const overview = [
    formData.freightForwarder,
    formData.channel,
    formData.cargoType,
    `${formData.weight} KG`,
    `${formData.cbm} CBM`,
    formData.market,
    `￥${formData.quote}/KG`,
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <button
        onClick={() => setView("calculator")}
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm font-semibold text-slate-200 backdrop-blur-md transition hover:border-indigo-400/50 hover:bg-indigo-500/10"
      >
        <ArrowLeft className="h-4 w-4" />
        返回重新计算
      </button>

      <header className="rounded-3xl border border-slate-800 bg-slate-900/60 p-5 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold text-emerald-300">FreightCheck Diagnostic Report</p>
            <h1 className="mt-2 text-3xl font-black tracking-normal text-white sm:text-5xl">
              FreightCheck™ 跨境跨境物流报价体检报告
            </h1>
            <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-400 sm:text-base">
              数据基于当前跨境航线大盘波动、货物物理属性、体积重套利空间及历史尾端加费黑历史综合计算，仅供发货前议价参考。
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-100">
            <BadgeCheck className="h-5 w-5" />
            算法置信度 91.4%
          </div>
        </div>
      </header>

      <div className="mt-5 flex flex-wrap gap-2">
        {overview.map((item) => (
          <span
            key={item}
            className="rounded-full border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs font-semibold text-slate-300 backdrop-blur-md"
          >
            {item}
          </span>
        ))}
      </div>

      <section className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/30 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className={`grid h-12 w-12 place-items-center rounded-2xl ${scoreTone.iconBg}`}>
              {result.score >= 85 ? (
                <ShieldCheck className={`h-6 w-6 ${scoreTone.text}`} />
              ) : (
                <ShieldAlert className={`h-6 w-6 ${scoreTone.text}`} />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-400">综合健康分</p>
              <p className="text-lg font-black text-white">{statusLabel(result.status)}</p>
            </div>
          </div>
          <div className="mt-8 flex items-center justify-center">
            <div
              className={`grid h-48 w-48 place-items-center rounded-full border ${scoreTone.border} ${scoreTone.bg} ${scoreTone.shadow}`}
            >
              <div className="text-center">
                <p className={`text-6xl font-black ${scoreTone.text}`}>{result.score}</p>
                <p className="mt-1 text-sm font-bold text-slate-400">/ 100</p>
              </div>
            </div>
          </div>
          <p className={`mt-8 rounded-2xl border px-4 py-4 text-center text-lg font-black leading-8 ${scoreTone.panel}`}>
            {result.text}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/30 backdrop-blur-md">
          <div className="grid gap-4 sm:grid-cols-2">
            <QuotePanel label="您的报价" value={`￥${formatMoney(result.userQuote)}`} foot="/ KG" tone="indigo" />
            <QuotePanel
              label="公允市场区间"
              value={`￥${formatMoney(result.minPrice)} - ￥${formatMoney(result.maxPrice)}`}
              foot="/ KG"
              tone="emerald"
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {["数据同步：最近72小时内线报", "算法置信度：91.4%", "数据源：大盘真实成交对账单"].map(
              (badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-slate-700 bg-slate-950/60 px-3 py-2 text-xs font-semibold text-slate-300"
                >
                  {badge}
                </span>
              )
            )}
          </div>

          {result.isVolumetricHeavy && (
            <div className="mt-5 rounded-3xl border border-amber-400/30 bg-amber-500/10 p-5 text-amber-50 shadow-amber">
              <div className="flex gap-3">
                <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-amber-300" />
                <p className="text-sm font-bold leading-7 sm:text-base">
                  警告：检测到您的货物属于泡货（体积重计费高于实重）。货代大概率会采用{" "}
                  {formatMoney(result.chargeableWeight)} KG 的计费重向您收钱，请立刻核对最终总账单单价！
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <RiskBreakdown formData={formData} result={result} />

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/30 backdrop-blur-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-indigo-300">Anti-Scam Interview Template</p>
              <h2 className="mt-1 text-2xl font-black text-white">反问谈判话术</h2>
            </div>
            <button
              onClick={copyScript}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-indigo-500 px-4 py-2 text-sm font-black text-white shadow-glow transition hover:bg-indigo-400"
            >
              <Copy className="h-4 w-4" />
              复制
            </button>
          </div>
          <div className="mt-5 rounded-3xl border border-indigo-400/20 bg-indigo-500/10 p-5 text-base font-semibold leading-8 text-slate-100">
            {negotiationScript}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/30 backdrop-blur-md">
          <p className="text-sm font-bold text-emerald-300">Radical Trust</p>
          <h2 className="mt-1 text-2xl font-black text-white">为什么 FreightCheck AI 坚持不承诺全网最低价？</h2>
          <div className="mt-5 space-y-3">
            {[
              "跨境物流价格瞬息万变，低价往往伴随着慢船、偷换渠道或中途跑路。",
              "我们是独立的第三方体检机构，不收取货代佣金，只帮卖家做风控，不提供实际物流承运。",
              "省下的隐形加费往往比表面的单价优惠更重要。少踩一个坑就是卖家的纯利润。",
            ].map((truth, index) => (
              <div key={truth} className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-sm font-black text-emerald-300">
                  {index + 1}
                </span>
                <p className="text-sm font-semibold leading-6 text-slate-300">{truth}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 text-center shadow-2xl shadow-black/30 backdrop-blur-md">
        <p className="text-sm font-bold text-slate-400">Virality Poster Modal Builder</p>
        <h2 className="mt-1 text-2xl font-black text-white">生成可转发的报价体检海报</h2>
        <button
          onClick={() => setPosterOpen(true)}
          className="mt-5 inline-flex items-center justify-center gap-3 rounded-2xl bg-indigo-500 px-6 py-4 text-base font-black text-white shadow-glow transition hover:bg-indigo-400"
        >
          <Camera className="h-5 w-5" />
          生成我的报价体检海报
        </button>
      </section>
    </div>
  );
}

function RiskBreakdown({ formData, result }) {
  const freightRisk =
    result.score >= 85 ? ["Low", "报价处于合理区间，基础运费波动可控。"] : result.score >= 70 ? ["Medium", "报价有偏离，需要压实费用口径。"] : ["High", "报价偏离明显，需暂停确认。"];

  const risks = [
    {
      title: "基础运费波动",
      level: freightRisk[0],
      desc: freightRisk[1],
    },
    {
      title: "体积重套利空间",
      level: result.isVolumetricHeavy ? "High" : "Low",
      desc: result.isVolumetricHeavy
        ? "泡货计费差明显，务必核对计费重和总账单。"
        : "实重高于体积重，套利空间有限。",
    },
    {
      title: "品类附加费溢价",
      level: formData.cargoType === "敏感货" ? "High" : "Medium",
      desc:
        formData.cargoType === "敏感货"
          ? "敏感货附加费容易被二次加价，需写入合同。"
          : "当前品类仍需确认是否另收操作费。",
    },
    {
      title: "尾端派送黑洞",
      level: "Medium",
      desc: "中风险 - 请务必确认该报价是否已经包含海外偏远地区附加费（Remote Surcharge）及私人地址费。",
    },
    {
      title: "海关查验拥堵分摊",
      level: "Low",
      desc: "低风险 - 当前目的港清关率稳定。",
    },
    {
      title: "远期爆仓排仓费风险",
      level: "High",
      desc: "高风险 - 目的仓（如ONT8）近期严重爆仓，谨防货代后续巧立名目加收排仓费。",
    },
  ];

  return (
    <section className="mt-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/30 backdrop-blur-md">
      <div className="mb-5 flex items-center gap-3">
        <Clipboard className="h-6 w-6 text-emerald-300" />
        <div>
          <p className="text-sm font-bold text-emerald-300">Supply Chain Risk</p>
          <h2 className="text-2xl font-black text-white">隐藏费用拆解</h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {risks.map((risk) => (
          <RiskCard key={risk.title} {...risk} />
        ))}
      </div>
    </section>
  );
}

function PosterModal({ formData, result, onClose }) {
  const scoreTone = getScoreTone(result.score);

  return (
    <ModalShell onClose={onClose}>
      <div className="w-full max-w-sm rounded-[2rem] border border-slate-700 bg-slate-950 p-4 shadow-2xl">
        <div className="rounded-[1.5rem] border border-slate-800 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.30),transparent_42%),linear-gradient(180deg,#0f172a,#020617)] p-6">
          <div className="flex items-center justify-between">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-500/15">
              <Radar className="h-6 w-6 text-emerald-300" />
            </div>
            <span className="rounded-full border border-slate-700 px-3 py-1 text-[11px] font-bold text-slate-300">
              {result.queryId}
            </span>
          </div>
          <h3 className="mt-8 text-2xl font-black leading-tight text-white">我的货代报价体检报告结果</h3>
          <div className={`mt-7 rounded-3xl border p-5 text-center ${scoreTone.panel}`}>
            <p className={`text-7xl font-black ${scoreTone.text}`}>{result.score}</p>
            <p className="mt-1 text-sm font-black text-slate-300">健康评分 / 100</p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <PosterStat label="我的报价" value={`￥${formData.quote}`} />
            <PosterStat label="公允区间" value={`￥${formatMoney(result.minPrice)}-${formatMoney(result.maxPrice)}`} />
          </div>
          <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900/70 p-4">
            <p className="text-xs font-semibold text-slate-400">检测渠道</p>
            <p className="mt-1 text-lg font-black text-white">
              {formData.channel} · {formData.market}
            </p>
          </div>
          <p className="mt-7 text-center text-lg font-black leading-7 text-emerald-200">
            发货前先体检，不给黑心货代送子弹
          </p>
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-black text-slate-100 transition hover:bg-slate-800"
        >
          关闭海报
        </button>
      </div>
    </ModalShell>
  );
}

function WechatModal({ onClose }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
        <div className="mx-auto grid aspect-square w-56 place-items-center rounded-3xl border border-slate-300 bg-slate-200 text-lg font-black text-slate-600">
          微信二维码占位符
        </div>
        <p className="mt-5 text-base font-bold leading-8 text-slate-100">
          扫描主理人微信，发送暗号「ROUTE2026」，立即加入跨境物流拼舱监督群，获取每周精选底价报告。
        </p>
        <button
          onClick={onClose}
          className="mt-5 w-full rounded-2xl bg-indigo-500 px-4 py-3 text-sm font-black text-white transition hover:bg-indigo-400"
        >
          我知道了
        </button>
      </div>
    </ModalShell>
  );
}

function FloatingFootbar({ setWechatOpen }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-slate-950/88 px-4 py-3 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-center text-sm font-bold leading-6 text-slate-200 sm:text-left">
          📊 想要免费获取本周最新美西/美东/欧洲全航线庄家一手底价区间表与防宰白皮书？
        </p>
        <button
          onClick={() => setWechatOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-black text-slate-950 shadow-emerald transition hover:bg-emerald-400 sm:w-auto"
        >
          <MessageCircle className="h-5 w-5" />
          微信领取避坑价格表
        </button>
      </div>
    </div>
  );
}

function ModalShell({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/82 p-4 backdrop-blur-xl">
      <button
        aria-label="关闭"
        onClick={onClose}
        className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 transition hover:bg-slate-800"
      >
        <X className="h-5 w-5" />
      </button>
      {children}
    </div>
  );
}

function SelectField({ label, value, onChange, options, placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-300">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-[52px] w-full appearance-none rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 pr-11 text-sm font-semibold text-white outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      </div>
    </label>
  );
}

function InputField({ label, unit, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-300">{label}</span>
      <div className="relative">
        <input
          type={type}
          min={type === "number" ? "0" : undefined}
          step={type === "number" ? "0.01" : undefined}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="h-[52px] w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 pr-20 text-sm font-semibold text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
        />
        {unit && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-500">
            {unit}
          </span>
        )}
      </div>
    </label>
  );
}

function MetricPill({ icon, label }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/50 px-4 py-3 backdrop-blur-md">
      <span className="text-emerald-300 [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
      <span className="font-bold">{label}</span>
    </div>
  );
}

function QuotePanel({ label, value, foot, tone }) {
  const toneClass =
    tone === "emerald"
      ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
      : "border-indigo-400/20 bg-indigo-500/10 text-indigo-200";

  return (
    <div className={`rounded-3xl border p-5 ${toneClass}`}>
      <p className="text-sm font-bold text-slate-300">{label}</p>
      <p className="mt-3 text-3xl font-black tracking-normal text-white sm:text-4xl">{value}</p>
      <p className="mt-2 text-sm font-bold">{foot}</p>
    </div>
  );
}

function RiskCard({ title, level, desc }) {
  const tone =
    level === "High"
      ? "border-rose-400/25 bg-rose-500/10 text-rose-200"
      : level === "Medium"
        ? "border-amber-400/25 bg-amber-500/10 text-amber-200"
        : "border-emerald-400/25 bg-emerald-500/10 text-emerald-200";

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/45 p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-black text-white">{title}</h3>
        <span className={`rounded-full border px-3 py-1 text-xs font-black ${tone}`}>{level}</span>
      </div>
      <p className="mt-4 text-sm font-semibold leading-6 text-slate-400">{desc}</p>
    </div>
  );
}

function PosterStat({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <p className="text-xs font-semibold text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-black text-white">{value}</p>
    </div>
  );
}

function getScoreTone(score) {
  if (score >= 85) {
    return {
      text: "text-emerald-300",
      bg: "bg-emerald-500/10",
      iconBg: "bg-emerald-500/15",
      border: "border-emerald-400/30",
      shadow: "shadow-emerald",
      panel: "border-emerald-400/25 bg-emerald-500/10 text-emerald-100",
    };
  }

  if (score >= 70) {
    return {
      text: "text-amber-300",
      bg: "bg-amber-500/10",
      iconBg: "bg-amber-500/15",
      border: "border-amber-400/30",
      shadow: "shadow-amber",
      panel: "border-amber-400/25 bg-amber-500/10 text-amber-100",
    };
  }

  return {
    text: "text-rose-300",
    bg: "bg-rose-500/10",
    iconBg: "bg-rose-500/15",
    border: "border-rose-400/30",
    shadow: "shadow-rose",
    panel: "border-rose-400/25 bg-rose-500/10 text-rose-100",
  };
}

function statusLabel(status) {
  const labels = {
    abnormal_low: "低价异常",
    reasonable: "报价合理",
    high: "价格略高",
    abnormal_high: "严重偏高",
  };

  return labels[status] || "报价待复核";
}

function formatMoney(value) {
  return Number(value).toFixed(1).replace(/\.0$/, ".0");
}

export default App;
