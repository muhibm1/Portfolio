import { prefersReducedMotion } from '../../prefersReducedMotion';
import { Flip, Stream, StreamNode, Tick, Wipe } from './filmParts';

// The scene each step of the recorded run first shows in, for the agent log under the panel.
const LOG_FROM = { alert: 1, triage: 2, evidence: 3, merge: 4, rca: 5, approval: 6, execute: 7, verify: 8, postmortem: 9 };
// The step of the run the panel's row of dots marks in each scene.
const STEP_AT = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8];
// The film's scenes, by number.
const S = { release: 0, alert: 1, triage: 2, evidence: 3, merge: 4, rca: 5, approval: 6, execute: 7, verify: 8, report: 9 };

const CHART = { left: 44, right: 596, top: 26, bottom: 196, minutes: 45, peak: 0.125 };
const BEFORE = [[0, 0.002], [10, 0.002], [15, 0.07], [20, 0.11], [25, 0.12], [30, 0.12]];
const HOLD = [[30, 0.12], [38, 0.12]];
const AFTER = [[38, 0.12], [40, 0.004], [45, 0.002]];

/**
 * The shop's operations dashboard with the AgentOps incident panel beside it, drawn at 1280 by
 * 720 for the AgentOps film. `scene` is the film's scene (minus one before it starts); every
 * number, log line and release comes from `replay` (the recorded run), and every label from
 * `screen` (the film block in portfolioData).
 */
export default function AgentOpsScreen({ scene, screen, replay }) {
  const broken = scene >= 0 && scene < S.verify;
  const fixed = scene >= S.verify;
  const pill = scene < 1 ? screen.pill.ok : fixed ? screen.pill.done : screen.pill.bad;
  const logLines = replay.evidence.logs.lines;
  const streaming = scene === S.alert || scene === S.evidence || scene === S.execute;
  const still = streaming && prefersReducedMotion();
  const agentLog = Object.entries(LOG_FROM)
    .filter(([, from]) => scene >= from)
    .flatMap(([step]) => replay.log[step] ?? []);

  return (
    <div className="fm-screen" data-scene={scene}>
      <header className="fm-top">
        <span className="fm-brand"><i />{screen.app}</span>
        <span className="fm-crumb">{screen.service}</span>
        <span className={`fm-pill${scene >= 1 && !fixed ? ' fm-pill-bad' : ' fm-pill-ok'}`}>{pill}</span>
        <span className="fm-clock">{screen.clock[Math.max(0, scene)]}</span>
      </header>

      <nav className="fm-side">
        {screen.nav.map((item, i) => (
          <span key={item} className={i === 1 ? 'fm-side-on' : undefined}>{item}</span>
        ))}
      </nav>

      <section className={`fm-board${scene === S.evidence ? ' fm-board-dim' : ''}`}>
        <div className="fm-kpis">
          {screen.kpis.map((kpi) => (
            <div key={kpi.label} className="fm-kpi">
              <p>{kpi.label}</p>
              {scene <= 0 ? (
                <Flip from={kpi.values[0]} to={kpi.values[1]} run={scene === 0} tone={kpi.values[0] === kpi.values[1] ? '' : 'bad'} />
              ) : scene < S.verify ? (
                <strong className={kpi.values[0] === kpi.values[1] ? undefined : 'fm-bad'}>{kpi.values[1]}</strong>
              ) : (
                <Flip from={kpi.values[1]} to={kpi.values[2]} run={scene === S.verify} tone={kpi.values[1] === kpi.values[2] ? '' : 'good'} done={scene > S.verify} />
              )}
            </div>
          ))}
        </div>

        <div className={`fm-card fm-chart${scene === S.evidence ? ' fm-scan' : ''}`}>
          <p className="fm-card-title">{screen.chart.title}</p>
          <svg viewBox="0 0 620 226" className="fm-chart-svg">
            {[0, 0.5, 1].map((part) => (
              <path key={part} d={`M${CHART.left} ${CHART.bottom - part * (CHART.bottom - CHART.top)}H${CHART.right}`} className="fm-grid" />
            ))}
            <text x={CHART.left - 8} y={px(0.12)[1] + 4} textAnchor="end" className="fm-axis">{screen.chart.top}</text>
            <text x={CHART.left - 8} y={CHART.bottom + 4} textAnchor="end" className="fm-axis">{screen.chart.base}</text>
            {screen.chart.ticks.map((tick, i) => (
              <text key={tick} x={CHART.left + (i * (CHART.right - CHART.left)) / (screen.chart.ticks.length - 1)} y="218" textAnchor="middle" className="fm-axis">{tick}</text>
            ))}
            <g className={`fm-mark${scene >= 0 ? ' fm-in' : ''}`}>
              <path d={`M${px(0, 12)[0]} ${CHART.top - 4}V${CHART.bottom}`} />
              <text x={px(0, 12)[0] + 6} y={CHART.top + 6}>{replay.evidence.deploys.to}</text>
            </g>
            <g className={`fm-mark fm-mark-good${fixed ? ' fm-in' : ''}`}>
              <path d={`M${px(0, 38)[0]} ${CHART.top - 4}V${CHART.bottom}`} />
              <text x={px(0, 38)[0] - 6} y={CHART.top + 6} textAnchor="end">{replay.evidence.deploys.from}</text>
            </g>
            <path d={line(BEFORE.slice(0, 2))} className="fm-line" />
            <path d={line(BEFORE.slice(1))} pathLength="1" className={`fm-line fm-line-bad fm-draw${scene === 0 ? ' fm-draw-run' : scene > 0 ? ' fm-draw-done' : ''}`} />
            <path d={line(AFTER)} pathLength="1" className={`fm-line fm-line-good fm-draw${scene === S.verify ? ' fm-draw-run' : scene > S.verify ? ' fm-draw-done' : ''}`} />
            <path d={line(HOLD)} className={`fm-line fm-line-bad fm-hold${fixed ? ' fm-in' : ''}`} />
          </svg>
        </div>

        <div className={`fm-card fm-releases${scene === S.evidence ? ' fm-scan fm-scan-2' : ''}`}>
          <p className="fm-card-title">{screen.releases.title}</p>
          <div className={`fm-release${scene >= 0 ? ' fm-in' : ''}${broken ? ' fm-release-bad' : ''}`}>
            <strong>{replay.evidence.deploys.to}</strong>
            <span>{replay.evidence.deploys.at} · {replay.evidence.deploys.author}</span>
            <em>{replay.evidence.deploys.id}</em>
          </div>
          <div className={`fm-release fm-release-good${fixed ? ' fm-in' : ''}`}>
            <strong>{replay.evidence.deploys.from}</strong>
            <span>{screen.releases.rollback}</span>
          </div>
          <div className="fm-release fm-in fm-release-old">
            <strong>{replay.evidence.deploys.from}</strong>
            <span>{screen.releases.previous}</span>
          </div>
        </div>

        <div className={`fm-card fm-logs${scene === S.evidence ? ' fm-scan fm-scan-3' : ''}`}>
          <p className="fm-card-title">{screen.logs.title}</p>
          <div className="fm-loglines">
            {logLines.map((entry, i) => (
              <p key={entry.id} className={`fm-logline${entry.level === 'ERROR' ? ' fm-logline-bad' : ''}${scene > 0 || (scene === 0 && i < 2) ? ' fm-in' : ''}`} style={scene === 0 ? { transitionDelay: `${2.2 + i * 1.3}s` } : undefined}>
                <span>{entry.at}</span>
                {entry.message}
              </p>
            ))}
            <p className={`fm-logline fm-logline-good${fixed ? ' fm-in' : ''}`}>
              <span>{replay.verify.logLine.at}</span>
              {replay.verify.logLine.message}
            </p>
          </div>
        </div>
      </section>

      <aside className={`fm-panel${scene >= 1 ? ' fm-panel-live' : ''}${streaming ? ' fm-panel-fed' : ''}`}>
        <div className="fm-panel-head">
          <p className="fm-panel-name"><i />{screen.panel.name}</p>
          <p className="fm-panel-state">{screen.panel.states[Math.max(0, scene)]}</p>
          <ol className="fm-steps">
            {replay.steps.map((step, i) => (
              <li key={step.id} className={i < STEP_AT[Math.max(0, scene)] ? 'fm-step-done' : i === STEP_AT[Math.max(0, scene)] ? 'fm-step-on' : undefined} />
            ))}
          </ol>
        </div>

        <div className="fm-body" key={scene}>
          {scene < 1 && <p className="fm-idle">{screen.panel.idle}</p>}

          {scene === 1 && (
            <>
              <p className="fm-label">{replay.alert.stamp}</p>
              <p className="fm-big">{screen.panel.alertTitle}</p>
              <ul className="fm-list">
                {replay.alert.symptoms.map((symptom, i) => (
                  <li key={symptom} style={{ animationDelay: `${0.8 + i * 0.7}s` }}>{symptom}</li>
                ))}
              </ul>
            </>
          )}

          {(scene === S.triage || scene === S.rca) && (
            <>
              <p className="fm-label">{scene === S.triage ? screen.panel.guesses : screen.panel.afterEvidence}</p>
              {replay.rca.hypotheses.map((hypothesis, i) => (
                <div key={hypothesis.name} className="fm-hyp" style={{ animationDelay: `${0.4 + i * 0.5}s` }}>
                  <p>
                    {screen.panel.causes[hypothesis.name]}
                    <strong>{(scene === S.triage ? hypothesis.from : hypothesis.score).toFixed(2)}</strong>
                  </p>
                  <span>
                    <i style={{ '--fm-from': scene === S.triage ? 0 : hypothesis.from, '--fm-to': scene === S.triage ? hypothesis.from : hypothesis.score }} />
                  </span>
                </div>
              ))}
              {scene === S.rca && (
                <>
                  <Wipe className="fm-cause" text={replay.rca.cause} start={1.6} />
                  <p className="fm-cites" style={{ animationDelay: '5.4s' }}>
                    {replay.rca.citedLabel}
                    {replay.rca.cites.map((cite) => <em key={cite}>{cite}</em>)}
                  </p>
                </>
              )}
            </>
          )}

          {(scene === S.evidence || scene === S.merge) && (
            <>
              <p className="fm-label">{screen.panel.reading}</p>
              {replay.merge.chips.map((chip, i) => (
                <p key={chip} className="fm-reader">
                  <Tick at={scene === S.merge ? 0 : 2.4 + i * 1.2} />
                  {screen.panel.readers[chip]}
                </p>
              ))}
              {scene === S.merge && (
                <>
                  <p className="fm-count" style={{ animationDelay: '1s' }}>
                    <strong>{replay.merge.count}</strong>
                    {replay.merge.countLabel}
                  </p>
                  <p className="fm-small" style={{ animationDelay: '2.4s' }}>{replay.approval.budgetLabel}: {replay.approval.budget}</p>
                </>
              )}
            </>
          )}

          {scene === S.approval && (
            <>
              <p className="fm-label fm-label-warn">{screen.panel.stopped}</p>
              <div className="fm-proposal">
                <p className="fm-label">{replay.approval.proposedLabel}</p>
                <p className="fm-big">{replay.approval.action}</p>
                <p className="fm-small">{screen.panel.untilApproved}</p>
              </div>
              <div className="fm-actions">
                <span className="fm-approve">
                  <b>{replay.controls.approve}</b>
                  <b>{screen.panel.approved}</b>
                </span>
                <span className="fm-reject">{replay.controls.reject}</span>
                <svg className="fm-cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" /></svg>
              </div>
            </>
          )}

          {scene === S.execute && (
            <>
              <p className="fm-label">{screen.panel.runbook}</p>
              {replay.execute.checks.map((check, i) => (
                <p key={check.text} className="fm-reader fm-reader-text">
                  <Tick at={0.9 + i * 1.5} />
                  {check.text}
                </p>
              ))}
              <p className="fm-stamp" style={{ animationDelay: '5s' }}>{screen.panel.once}</p>
            </>
          )}

          {scene === S.verify && (
            <>
              <p className="fm-label">{screen.panel.verify}</p>
              <p className="fm-big fm-mono">{replay.verify.sequence}</p>
              <p className="fm-small">{replay.verify.p99}</p>
              <p className="fm-stamp fm-stamp-good" style={{ animationDelay: '4.2s' }}>{screen.panel.cleared}</p>
            </>
          )}

          {scene === S.report && (
            <>
              <p className="fm-label fm-label-good">{screen.panel.report}</p>
              <Wipe className="fm-cause" text={replay.postmortem.summary} start={0.6} />
              <p className="fm-cites" style={{ animationDelay: '3.6s' }}>
                {screen.panel.kept.map((item) => <em key={item}>{item}</em>)}
              </p>
            </>
          )}
        </div>

        <div className="fm-feed">
          <p className="fm-card-title">{replay.logHeading}</p>
          <div className="fm-feed-lines">
            {agentLog.map((entry, i) => (
              <p key={i} className={entry.type === 'audit' ? 'fm-feed-audit' : undefined}>
                <span>{replay.logPrefix[entry.type]}</span>
                {entry.key} · {entry.value}
              </p>
            ))}
          </div>
        </div>
      </aside>

      {streaming && (
        <svg className="fm-streams" viewBox="0 0 1280 720" key={scene}>
          {scene === S.alert && (
            <Stream id="fm-lane-alert" tone="bad" d="M440 254 H600 C680 254 690 290 740 290 H770" fade={[430, 770]} text={replay.alert.symptoms.join('  ·  ')} still={still} />
          )}
          {scene === S.evidence && (
            <>
              <Stream id="fm-lane-metrics" d="M196 150 H470 C600 150 620 290 740 290 H770" fade={[196, 770]} label={replay.evidence.metrics.label} labelAt={[200, 172]} still={still}
                text={`${replay.alert.metric} ${replay.alert.change}  ·  ${replay.evidence.metrics.p99Label} ${replay.metrics.p99Before.from} → ${replay.metrics.p99Before.to}  ·  ${replay.metrics.poolUtilisation.name} ${replay.metrics.poolUtilisation.from} → ${replay.metrics.poolUtilisation.to}`} />
              <Stream id="fm-lane-deploys" d="M196 290 H770" fade={[196, 770]} label={replay.evidence.deploys.label} labelAt={[200, 312]} still={still} speed={58}
                text={`${replay.evidence.deploys.id}  ${replay.evidence.deploys.from} → ${replay.evidence.deploys.to}  ${replay.evidence.deploys.at}  ${replay.evidence.deploys.author}`} />
              <Stream id="fm-lane-logs" tone="bad" d="M196 430 H470 C600 430 620 290 740 290 H770" fade={[196, 770]} label={replay.evidence.logs.label} labelAt={[200, 452]} still={still} speed={82}
                text={logLines.map((entry) => `${entry.at} ${entry.level} ${entry.message}`).join('  ·  ')} />
            </>
          )}
          {scene === S.execute && (
            <Stream id="fm-lane-apply" tone="good" d="M330 500 H470 C600 500 620 290 740 290 H770" fade={[300, 800]} text={`${replay.execute.checks[2].text}  ${screen.panel.onceShort}`} back still={still} />
          )}
          <StreamNode x={796} y={290} />
        </svg>
      )}
    </div>
  );
}

// A chart point for a value at a minute past 10:00.
function px(value, minute = 0) {
  return [
    CHART.left + (minute / CHART.minutes) * (CHART.right - CHART.left),
    CHART.bottom - (value / CHART.peak) * (CHART.bottom - CHART.top),
  ];
}

// The line through [minute, value] points.
function line(points) {
  return points.map(([minute, value], i) => `${i ? 'L' : 'M'}${px(value, minute).map((n) => n.toFixed(1)).join(' ')}`).join(' ');
}
