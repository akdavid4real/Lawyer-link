import { ArrowUpRight, Handshake, MessagesSquare, Shield, TrendingUp } from "lucide-react";
import Xarrow, { Xwrapper } from "react-xarrows";

export function ProcessSection() {
  return (
    <section className="process-section">
      <div className="process-top">
        <div className="section-label process-label">PROCESS</div>
        <h2>Simple Legal <br /><span>Process</span></h2>
        <p className="process-desc">
          I follow a clear, structured approach to ensure each case is handled with precision, transparency, and care.
          From the initial consultation to final resolution, my process is designed to protect your interests and deliver
          confident legal outcomes.
        </p>
        <button className="gold-btn">
          Get A Free Quote
          <span className="arrow-circle"><ArrowUpRight size={16} /></span>
        </button>
      </div>

      <Xwrapper>
        <div className="process-stage">
          <div id="process-node-1" className="process-node process-node-1" />
          <div id="process-node-2" className="process-node process-node-2" />
          <div id="process-node-3" className="process-node process-node-3" />
          <div id="process-node-4" className="process-node process-node-4" />
          <div id="process-node-5" className="process-node process-node-5" />

          <div className="process-card process-card-1">
            <div className="step-number">01.</div>
            <div className="step-icon"><MessagesSquare size={16} /></div>
            <h3>Initial<br />Consultation</h3>
          </div>

          <div className="process-card process-card-2 dark-card">
            <div className="step-number">02.</div>
            <div className="step-icon"><TrendingUp size={16} /></div>
            <h3>Strategy<br />Development</h3>
            <p>Our team drafts a bespoke legal roadmap tailored to your specific industry or personal needs.</p>
          </div>

          <div className="process-card process-card-3">
            <div className="step-number">03.</div>
            <div className="step-icon"><Shield size={16} /></div>
            <h3>Execution &amp;<br />Advocacy</h3>
          </div>

          <div className="process-card process-card-4">
            <div className="step-number">04.</div>
            <div className="step-icon"><Handshake size={16} /></div>
            <h3>Case<br />Resolution</h3>
          </div>

          <Xarrow start="process-node-1" end="process-node-2" color="#C8A450" strokeWidth={4} curveness={0.55} showHead={false} />
          <Xarrow start="process-node-2" end="process-node-3" color="#C8A450" strokeWidth={4} curveness={0.6} showHead={false} />
          <Xarrow start="process-node-3" end="process-node-4" color="#C8A450" strokeWidth={4} curveness={0.42} showHead={false} />
          <Xarrow start="process-node-4" end="process-node-5" color="#C8A450" strokeWidth={4} curveness={0.32} showHead={false} />
        </div>
      </Xwrapper>
    </section>
  );
}
