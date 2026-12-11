import { Flip, Tick, Wipe } from './filmParts';

/**
 * A Salesforce style case console with the CasePilot panel beside it, drawn at 1280 by 720 for
 * the CasePilot film. `scene` is the film's scene (minus one before it starts); every word on
 * it comes from `screen` (the film block in portfolioData).
 */
export default function CasePilotScreen({ scene, screen }) {
  const { queue, record, panel } = screen;
  const open = scene >= 0;
  const written = scene >= 8;

  return (
    <div className="fm-screen fm-crm" data-scene={scene}>
      <header className="fm-top">
        <span className="fm-brand"><i />{screen.app}</span>
        <span className="fm-crumb">{screen.org}</span>
        <span className="fm-tabs">
          {screen.tabs.map((tab, i) => <b key={tab} className={i === 0 ? 'fm-tab-on' : undefined}>{tab}</b>)}
        </span>
        <span className="fm-clock">{screen.user}</span>
      </header>

      <section className="fm-queue">
        <p className="fm-card-title">{queue.title}</p>
        <div className={`fm-case fm-case-new${open ? ' fm-in' : ''}${scene === 0 ? ' fm-case-arrive' : ''}`}>
          <p><strong>{queue.fresh.subject}</strong></p>
          <p>{queue.fresh.number} · {queue.fresh.account}</p>
          {written ? <em className="fm-chip fm-chip-critical">{record.priority.to}</em> : <em className="fm-chip fm-chip-new">{queue.freshTag}</em>}
        </div>
        {queue.rows.map((row) => (
          <div key={row.number} className="fm-case fm-in">
            <p><strong>{row.subject}</strong></p>
            <p>{row.number} · {row.account}</p>
            <em className="fm-chip">{row.priority}</em>
          </div>
        ))}
      </section>

      <section className={`fm-record${open ? ' fm-record-open' : ''}${scene === 0 ? ' fm-record-opening' : ''}`}>
        <p className="fm-record-empty">{record.empty}</p>
        <div className="fm-record-in">
          <p className="fm-label">{queue.fresh.number}</p>
          <h4>{queue.fresh.subject}</h4>
          <dl className={`fm-fields${scene === 1 ? ' fm-scan' : ''}`}>
            <div><dt>{record.statusLabel}</dt><dd>{record.status}</dd></div>
            <div className={written ? 'fm-field-hit' : undefined}>
              <dt>{record.priority.label}</dt>
              <dd><Flip from={record.priority.from} to={record.priority.to} run={scene === 8} done={scene > 8} tone="hot" /></dd>
            </div>
            <div><dt>{record.accountLabel}</dt><dd>{queue.fresh.account}</dd></div>
            <div><dt>{record.contactLabel}</dt><dd>{record.contact}</dd></div>
          </dl>
          <div className={`fm-message${scene === 1 ? ' fm-fenced' : ''}`}>
            <p className="fm-label">{record.messageLabel}</p>
            <p>{record.message}</p>
            <i className="fm-fence">{record.fence}</i>
          </div>
          <div className={`fm-related${scene === 1 ? ' fm-scan fm-scan-2' : ''}`}>
            {record.related.map((item) => (
              <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>
            ))}
          </div>
          <div className="fm-activity">
            <p className="fm-card-title">{record.activityLabel}</p>
            <p className={`fm-act${written ? ' fm-in' : ''}`} style={{ transitionDelay: '2.6s' }}><i />{record.activity.reply}</p>
            <p className={`fm-act${written ? ' fm-in' : ''}`} style={{ transitionDelay: '3.6s' }}><i />{record.activity.audit}</p>
            <p className="fm-act fm-in"><i />{record.activity.opened}</p>
          </div>
        </div>
      </section>

      <aside className={`fm-panel${scene >= 1 ? ' fm-panel-live' : ''}`}>
        <div className="fm-panel-head">
          <p className="fm-panel-name"><i />{panel.name}</p>
          <p className="fm-panel-state">{panel.states[Math.max(0, scene)]}</p>
          <ol className="fm-steps">
            {panel.states.slice(1).map((state, i) => (
              <li key={state} className={i < scene - 1 ? 'fm-step-done' : i === scene - 1 ? 'fm-step-on' : undefined} />
            ))}
          </ol>
        </div>

        <div className="fm-body" key={scene}>
          {scene < 1 && <p className="fm-idle">{panel.idle}</p>}

          {scene === 1 && (
            <>
              <p className="fm-label">{panel.reading}</p>
              {panel.sources.map((source, i) => (
                <p key={source} className="fm-reader"><Tick at={1 + i * 0.9} />{source}</p>
              ))}
              <p className="fm-stamp" style={{ animationDelay: '5s' }}>{panel.fenced}</p>
            </>
          )}

          {scene === 2 && (
            <>
              <p className="fm-label">{panel.sorting}</p>
              <div className="fm-votes">
                {panel.votes.map((vote, i) => (
                  <span key={i} style={{ animationDelay: `${0.7 + i * 0.8}s` }}><b>{i + 1}</b>{vote}</span>
                ))}
              </div>
              <dl className="fm-facts" style={{ animationDelay: '3.4s' }}>
                <div><dt>{panel.kindLabel}</dt><dd>{panel.votes[0]}</dd></div>
                <div><dt>{panel.ruleLabel}</dt><dd>{panel.rule}</dd></div>
              </dl>
            </>
          )}

          {scene === 3 && (
            <>
              <p className="fm-label">{panel.rulesFile}</p>
              <div className="fm-file">
                <i /><i />
                <p className="fm-file-hit">{panel.rule}</p>
                <i /><i /><i />
              </div>
              <div className="fm-set" style={{ animationDelay: '3s' }}>
                <span>{record.priority.label}</span>
                <em className="fm-chip fm-chip-critical">{record.priority.to}</em>
                <small>{panel.setBy}</small>
              </div>
            </>
          )}

          {scene === 4 && (
            <>
              <p className="fm-label">{panel.draftLabel}</p>
              <Wipe className="fm-draft" text={panel.draft} start={0.6} />
              <p className="fm-reader" style={{ marginTop: 12 }}><Tick at={5.2} />{panel.selfCheck}</p>
            </>
          )}

          {scene === 5 && (
            <>
              <p className="fm-label">{panel.policy}</p>
              {panel.checks.map((check, i) => (
                <p key={check.text} className={`fm-reader fm-reader-text${check.ok ? '' : ' fm-reader-no'}`}>
                  <Tick at={0.8 + i * 1.3} refused={!check.ok} />
                  {check.text}
                </p>
              ))}
            </>
          )}

          {scene === 6 && (
            <>
              <p className="fm-label">{panel.toolsLabel}</p>
              <div className="fm-tools">
                {panel.tools.map((tool, i) => (
                  <div key={tool.label} className={tool.none ? 'fm-tool-none' : undefined} style={{ animationDelay: `${0.5 + i * 0.7}s` }}>
                    <strong>{tool.value}</strong>
                    <span>{tool.label}</span>
                  </div>
                ))}
              </div>
              <p className="fm-stamp" style={{ animationDelay: '3.4s' }}>{panel.waits}</p>
            </>
          )}

          {scene === 7 && (
            <>
              <p className="fm-label fm-label-warn">{panel.needsRep}</p>
              <div className="fm-proposal">
                <p className="fm-label">{panel.proposalLabel}</p>
                <p className="fm-big">{panel.proposal}</p>
                <p className="fm-small">{panel.ruleLabel}: {panel.rule}</p>
              </div>
              <div className="fm-actions">
                <span className="fm-approve"><b>{panel.approve}</b><b>{panel.approved}</b></span>
                <span className="fm-reject">{panel.reject}</span>
                <svg className="fm-cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" /></svg>
              </div>
            </>
          )}

          {scene === 8 && (
            <>
              <p className="fm-label">{panel.writing}</p>
              {panel.writeChecks.map((check, i) => (
                <p key={check} className="fm-reader fm-reader-text"><Tick at={0.8 + i * 1.3} />{check}</p>
              ))}
              <p className="fm-stamp fm-stamp-good" style={{ animationDelay: '4s' }}>{panel.audit}</p>
            </>
          )}

          {scene === 9 && (
            <>
              <p className="fm-label fm-label-good">{panel.resultsLabel}</p>
              <dl className="fm-facts fm-facts-big" style={{ animationDelay: '.4s' }}>
                {panel.results.map((result) => (
                  <div key={result.label}><dt>{result.label}</dt><dd>{result.value}</dd></div>
                ))}
              </dl>
            </>
          )}
        </div>

        <div className="fm-feed">
          <p className="fm-card-title">{panel.queueTitle}</p>
          <div className={`fm-waiting${scene >= 6 ? ' fm-in' : ''}${scene >= 8 ? ' fm-waiting-done' : ''}`}>
            <p><strong>{panel.proposal}</strong></p>
            <p>{queue.fresh.number} · {panel.ruleLabel}: {panel.rule}</p>
            <em className="fm-chip">{scene >= 8 ? panel.approved : panel.waiting}</em>
          </div>
          <p className="fm-feed-empty">{panel.queueNote}</p>
        </div>
      </aside>
    </div>
  );
}
