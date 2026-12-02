import { PERSPECTIVE } from '../lib/content'

export default function Methodology() {
  return (
    <div className="page prose">
      <h1>How it's scored</h1>
      <blockquote>{PERSPECTIVE}</blockquote>
      <p className="small">This page is a short beta version; a full methodology page will follow.</p>

      <h2>The answers</h2>
      <p>Every statement has five answers plus "don't know": strongly agree (+2), agree (+1), neutral (0), disagree (−1), strongly disagree (−2). Neutral is a real middle position. "Don't know" is no answer: it is left out of every average.</p>

      <h2>From answers to scores</h2>
      <ol>
        <li>Each statement points toward one pole of its axis. Your answer is multiplied by that direction (+1 or −1).</li>
        <li>Each axis is split into facets (for example, Society: sexuality, gender and family, customs, history). A facet's score is the average of its statements.</li>
        <li>The axis score is the average of its facets, from −2 to +2.</li>
        <li>The bar shows (score + 2) ÷ 4 × 100 % toward the first pole, and the rest toward the second.</li>
      </ol>
      <p>Example: five answers of −2, −1, +1, 0, −1 average −0.6, which is 35% toward the first pole and 65% toward the second.</p>
      <p>The short test asks one question per axis instead, and that answer is the axis score. The long test shows the facets under each axis; the medium test does not, because it has too few answers per facet.</p>

      <h2>Who rules: the regime name</h2>
      <p>The test never asks you to pick a regime. It scores three axes (who holds power, how rulers are chosen, whether they can be removed) and works out the name: for example "Representative democracy", "One-party democracy", "Illiberal democracy" or "Absolute monarchy". "Illiberal democracy" means elected rulers who cannot really be removed, or several parties with weak checks on power and weak civil liberties.</p>

      <h2>Matching ideologies</h2>
      <p>Each of the 139 ideologies answered every statement too. Your match with an ideology is 100 × (1 − average distance between your axis scores and its scores ÷ 4), with more weight on axes where your score is more certain.</p>

      <h2>Whose answer counts for an ideology</h2>
      <ol>
        <li>The main parties and organisations using the name today, ruling parties included; where they are split, a moderate answer.</li>
        <li>If there are none today: the ideology's own programme and texts.</li>
        <li>If those are silent: what the movement did in history.</li>
        <li>Otherwise the parent ideology's answer, or blank.</li>
      </ol>
      <p>Programme versus practice: for courts and checks on power, what parties did in government counts (for example national conservatism scores low on separation of powers). For migration, Marxist-Leninist and Maoist ideologies are scored from the programmes of communist parties outside government, by the author's decision; ruling parties' migration policy can reflect the pressures of governing more than the ideology.</p>

      <h2>Radical right populism</h2>
      <p>It is placed in the conservatism family as a border case with fascism: it accepts elections and has none of fascism's institutions (corporatism, one party, a leader principle), while its lineage and milieu overlap with the far right, and critics see it as a possible stepping stone toward fascism.</p>
    </div>
  )
}
