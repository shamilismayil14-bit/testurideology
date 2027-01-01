import { Link } from 'react-router-dom'
import { PERSPECTIVE } from '../lib/content'
import { AXES, AXIS_BY_ID, IDEOLOGIES } from '../lib/scoring'
import { COUNTRIES, FIGURES, PARTIES } from '../lib/refs'
import { GROUPS } from '../lib/groups'
import SORTER from '../data/sorter.json'

// Countries where the law on paper and how the state really acts differ a lot; scored on practice (see section 6)
const PRACTICE = 'RU BY AZ KZ UZ TM TJ KG TR EG TN SV RW BI CG CM CF TD GQ UG ZW DJ TG SS KH SG'.split(' ')

const SECTIONS = [
  ['perspective', 'Whose perspective'],
  ['ideology-test', 'The ideology test'],
  ['axes-test', 'The axes tests'],
  ['scores', 'From answers to scores'],
  ['groups', 'The 12 groups on your one-page result'],
  ['matching', 'How matches are worked out'],
  ['ideologies', 'How the ideologies were scored'],
  ['countries', 'How countries were scored'],
  ['parties', 'How parties and figures were scored'],
  ['disagree', 'When the two tests disagree'],
  ['limits', 'What the test cannot tell you'],
  ['privacy', 'Privacy'],
] as const

export default function Methodology() {
  const statements = AXES.reduce((n, a) => n + a.statements.length, 0)
  const questions = Object.keys(SORTER.nodes).length
  const practice = PRACTICE.map((iso) => COUNTRIES.find((c) => c.iso === iso)?.name ?? iso).sort()
  const name = (id: string) => AXIS_BY_ID[id]?.name ?? id
  return (
    <div className="page prose method">
      <h1>How it works</h1>
      <p className="lede">Everything the site does to turn your answers into a result, so you can check it, and disagree with it.</p>

      <nav className="toc" aria-label="Contents">
        <ol>{SECTIONS.map(([id, t]) => <li key={id}><a href={`#m-${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`m-${id}`)?.scrollIntoView({ behavior: 'smooth' }) }}>{t}</a></li>)}</ol>
      </nav>

      <h2 id="m-perspective">1. Whose perspective</h2>
      <blockquote>{PERSPECTIVE}</blockquote>
      <p>In practice this means: questions and explanations are written to be neutral. Where a choice had to be made (for example, which countries are judged on practice rather than law), it is named on this page, so you can see exactly where the author's view enters.</p>

      <h2 id="m-ideology-test">2. The ideology test</h2>
      <p>The ideology test is a tree of {questions} plain questions. Each answer either leads to the next question or ends at one of the {IDEOLOGIES.length} ideologies. Nobody answers all of them: most people answer 4 to 8, never more than 10. You can see the whole tree on the <Link to="/questions">question tree</Link> page.</p>
      <ul>
        <li><b>The first questions split the big families:</b> should religion shape the law, and who should own businesses, factories and land. Everything after that tells apart ideologies inside one family.</li>
        <li><b>Why a tree:</b> it asks only what matters for you, and the result is a named ideology, not a percentage. The price is that one answer changes the whole path, so if a result surprises you, go back and look at the question where you hesitated.</li>
        <li><b>Extras:</b> after the result, a few optional questions (environment, women's equality, populism…) add words like "green" or "eco-socialist". They are asked only of the families where they make sense, and the word fits the family: a feminist liberal is a "liberal feminist", a feminist anarchist an "anarcha-feminist". You can skip them.</li>
        <li><b>"What does this mean?"</b> under each question explains it and every answer in plain words, with real examples.</li>
      </ul>

      <h2 id="m-axes-test">3. The axes tests</h2>
      <p>The axes tests measure you on {AXES.length} axes with {statements} statements in total. Each statement is answered: strongly agree (+2), agree (+1), neutral (0), disagree (−1), strongly disagree (−2), or "don't know". Neutral is a real middle position; "don't know" is no answer and is left out of every average.</p>
      <ul>
        <li><b>Short</b> (about 30): one statement or one multiple-choice question per axis.</li>
        <li><b>Medium</b> (about 80): two to four statements per axis.</li>
        <li><b>Long</b> ({statements}): every statement, with a breakdown inside each axis.</li>
        <li>The short and medium tests can end with a few <b>follow-up</b> statements (see section 6).</li>
      </ul>
      <p>If you finish a shorter test and start a longer one, you can keep your answers and only answer the new statements. Two axes are not scales but positions: <b>{name('20')}</b> (restore, preserve, change or remake society) and <b>{name('25')}</b> (punishment, rehabilitation or abolition of prisons).</p>

      <h2 id="m-scores">4. From answers to scores</h2>
      <ol>
        <li>Each statement points toward one pole of its axis. Your answer is multiplied by that direction (+1 or −1).</li>
        <li>Each axis is split into facets. For example, Society has sexuality, gender and family, customs, and history. A facet's score is the average of its statements.</li>
        <li>The axis score is the average of its facets, from −2 to +2. Averaging facets first means an axis is not decided by whichever facet has the most statements.</li>
        <li>The bar shows (score + 2) ÷ 4 × 100 % toward the first pole.</li>
      </ol>
      <p className="example"><b>Example.</b> Five answers of −2, −1, +1, 0 and −1 average −0.6. That is (−0.6 + 2) ÷ 4 = 35 % toward the first pole and 65 % toward the second.</p>
      <p><b>Who rules.</b> The test never asks you to pick a regime. It reads three axes (who holds power, how rulers are chosen, whether they can be removed) and names the result, for example "Representative democracy", "One-party democracy", "Illiberal democracy" or "Absolute monarchy". If rulers are not chosen by the people, one extra question asks what gives them the right to rule (birth, God, force…).</p>
      <p><b>How sure is a score.</b> An axis with four or more answers is "high" confidence, two or three "medium", one "low". The short test is all "low", which is why it is less precise.</p>

      <h2 id="m-groups">5. The 12 groups on your one-page result</h2>
      <p>The one-page result sums up the {AXES.length} axes in 12 groups. A group's score is the average of the axes in it (turned the right way round). From 60 % to one side you get a word for it, which gets stronger at 75 % and 90 %. Your three strongest words become your epithet, like "Revolutionary · Communist · Secularist".</p>
      <table className="method-table">
        <thead><tr><th>Group</th><th>Made from</th><th>Words (60 / 75 / 90 %)</th></tr></thead>
        <tbody>
          {GROUPS.map((g) => (
            <tr key={g.id}>
              <td><b>{g.poles[0]}</b> ↔ <b>{g.poles[1]}</b></td>
              <td>{g.parts.map(([id]) => name(id)).join(', ')}</td>
              <td className="small">{g.words[0].join(' / ')}<br />{g.words[1].join(' / ')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 id="m-matching">6. How matches are worked out</h2>
      <p>Every ideology, country, party and figure answered the same {statements} statements as you. Your match is worked out <b>statement by statement</b>, not just from the axis scores: two people can both end up in the middle of an axis while disagreeing on every statement in it, and comparing answers catches that.</p>
      <ol>
        <li>For each statement you both answered, take the difference between your answer and theirs, and square it.</li>
        <li>Average those per axis, so an axis with many statements does not outweigh the others.</li>
        <li>Average over the axes, take the square root, and turn it into a percentage:</li>
      </ol>
      <p className="formula">your match = 100 × (1 − average squared difference ÷ 6.25), and never below 0 %</p>
      <p>Squaring means one big disagreement costs more than several small ones. Where there are no shared statements on an axis (for example the short test's multiple-choice questions), the two axis scores are compared instead.</p>
      <p className="example"><b>Example.</b> On three axes you differ from an ideology by 1, 0 and 2 points on average. Squared: 1, 0 and 4, average 1.67. Match = 100 × (1 − 1.67 ÷ 6.25) = 73 %. Being 2.5 points apart on average (2.5 × 2.5 = 6.25), about the gap between opposite camps, gives 0 %.</p>
      <p>Ideologies, figures, parties and countries are compared <i>with each other</i> on a stricter scale, 100 × (1 − √(average squared difference) ÷ 2.5), because their answers were all worked out the same way and would otherwise bunch together. The order is the same on both scales; only the size of the number differs. So do not hold your own percentage against one from the page of a figure or country.</p>
      <p><b>Conflicts and issues.</b> The axes tests also let you slide toward a side in conflicts of today, conflicts in history, and issues. All of it is optional. Six issues (abortion, same-sex marriage, trans people, the death penalty, drugs, assisted dying) are statements of the test, so a slider simply answers that statement and it is not asked again. The other sides work like extra, lighter axes: a conflict of today, gender identity or guns counts as half an axis, a historical conflict as a quarter. For ideologies they count half as much again, because an ideology is mostly about its axes.</p>
      <p>Countries' sides on today's conflicts come from what the state did: United Nations votes on Palestine (December 2026), Ukraine (March 2022) and the Cuba embargo (October 2026), recognition of Palestine and Taiwan, and official statements on the war with Iran. Leaders in office get their state's side. For other people and parties we use positions they are known for. Where none is known, we estimate it from the ideology they are closest to; those are marked on their page and count half. Nobody gets a side on a conflict that began after their death.</p>
      <p><b>Religion and regions.</b> Your religion only leaves out the politics of other religions. It does not move your axes. Regions decide which figures, countries and parties your result opens with; the percentages stay the same.</p>
      <p><b>Follow-up questions.</b> At the end of the short and medium tests, if your closest ideologies are within 13 points of each other, the test asks up to 6 (short) or 5 (medium) more statements: the ones you have not answered on which those ideologies disagree most, such as whether one party should lead or whether laws should follow religious law. It stops as soon as one ideology is clearly ahead. You can skip them. In a check where each ideology takes the test with its own answers, the right ideology comes first 84 % of the time on the short test, 99 % with the follow-ups, and 100 % on the medium (with follow-ups) and long tests. Close relatives such as Marxism-Leninism, Anti-revisionism, Maoist Third-Worldism and Guevarism each have their own answers where they really disagree, for example on peaceful transition, market reforms, who the revolutionary class is and guerrilla war.</p>

      <h2 id="m-ideologies">7. How the ideologies were scored</h2>
      <p>Each of the {IDEOLOGIES.length} ideologies has an answer for every statement. Whose answer counts, in this order:</p>
      <ol>
        <li>The main parties and organisations using the name today, ruling parties included. Where they are split, a moderate answer.</li>
        <li>If there are none today: the ideology's own programme and founding texts.</li>
        <li>If those are silent: what the movement did in history.</li>
        <li>Otherwise the parent ideology's answer, or no answer.</li>
      </ol>
      <p><b>Programme versus practice.</b> For courts and checks on power, what parties did in government counts, not only what they promise (so national conservatism scores low on separation of powers).</p>
      <p><b>Migration for Marxist-Leninist ideologies</b> (Marxism-Leninism, Anti-revisionism, Hoxhaism, Maoism and its branches, Titoism, Juche, Guevarism) is scored from how socialist states actually handled it, read from a Marxist-Leninist point of view: movement planned with the economy rather than left to the labour market, refuge for people fleeing capitalist and fascist repression, foreign students and workers under state agreements, and returning compatriots welcomed. So Titoist Yugoslavia, with open borders, scores more open than Hoxha's Albania.</p>
      <p><b>Radical right populism</b> is in the conservative family as a border case with fascism: it accepts elections and has none of fascism's institutions (corporatism, one party, a leader principle), but its roots and milieu overlap with the far right.</p>

      <h2 id="m-countries">8. How countries were scored</h2>
      <p>All {COUNTRIES.length} countries are scored as their state stands now, in three steps:</p>
      <ol>
        <li><b>A starting point:</b> a blend of the ideologies that best describe the government, for example 50 % conservatism and 50 % national conservatism.</li>
        <li><b>Facts beat the blend:</b> checkable facts set the answers they cover. Same-sex marriage, abortion, the death penalty, one-party rule, monarchy, state religion, conscription, federalism, migration law and about 30 more.</li>
        <li><b>Hand corrections</b>, each with a note on why.</li>
      </ol>
      <p><b>Law, not practice, for most countries.</b> A country is scored on its constitution and laws, not on how well it lives up to them. Judging practice means judging from a point of view, and the site would then be giving the author's view as fact.</p>
      <p><b>Practice for {practice.length} countries</b> where the law on paper and how the state acts differ so much that the law says little: {practice.join(', ')}. For these, practice is read from a Marxist-Leninist perspective, as section 1 says.</p>

      <h2 id="m-parties">9. How parties and figures were scored</h2>
      <p><b>Parties ({PARTIES.length}):</b> parties with seats in parliament in about 60 countries, plus one major historical party from about 20. Same three steps as countries, but the facts are the party's programme. Where a party's votes and actions in government differ from its programme, those count. Historical parties are scored for their period: issues that did not exist yet are left blank.</p>
      <p><b>Figures ({FIGURES.length}):</b> at least one per ideology, with women wherever a real one fits. Each is scored up to the last year they were active, from their writings and what they did, with the sources listed on their page. Each figure starts from their ideology (or, for a party leader, their party), and then has their own answer on the 42 statements that separate ideologies most, such as whether one party should guide the state, whether the system must be overthrown, whether profit is a fair reward, and religion in schools. That is what keeps two figures with the same ideology from being copies of each other. Every current party has its own answers on the same 42 statements too: a party whose leader is on the site starts from the leader's answers, the rest from their programmes and record. A label someone gives themselves is not enough: a politician who calls themselves a socialist but runs on reforms within capitalism is scored on the reforms.</p>
      <p>Flags, portraits and logos are only pictures; they play no part in any score.</p>

      <h2 id="m-disagree">10. When the two tests disagree</h2>
      <p>The ideology test follows a few key questions; the axes test weighs everything you answered. They can disagree. When your axes are within 5 points (8 in the grand test) of the ideology the ideology test gave you, the ideology test decides your title, because it asked you directly. When the gap is bigger, the result page says so and shows both, with a link to compare them axis by axis.</p>

      <h2 id="m-limits">11. What the test cannot tell you</h2>
      <ul>
        <li>It places you among existing ideologies. If your views are new or mixed, the closest match can still be far.</li>
        <li>Statements are short; real positions have conditions. "Neutral" and "don't know" exist for when a statement does not fit.</li>
        <li>Scoring ideologies, countries and parties takes judgement. The rules are above, and the sources are on each page.</li>
        <li>A result is a starting point for reading and arguing, not a label you have to wear.</li>
      </ul>

      <h2 id="m-privacy">12. Privacy</h2>
      <p>Your answers and results stay in your browser. Nothing is sent to a server, and there are no accounts or trackers. Your result is saved in this browser until you retake the test. A share link or QR code holds your answers inside the link itself, including any religion, regions and sides you chose, so whoever you send it to can see them. You can remove them under "Conflicts and issues" on your result before you share.</p>
    </div>
  )
}
