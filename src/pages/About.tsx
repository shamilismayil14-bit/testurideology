import { IDEOLOGIES } from '../lib/scoring'
import { ATLAS_PUBLIC, ATLAS_URL } from '../lib/content'

export default function About() {
  return (
    <div className="page prose">
      <h1>About &amp; privacy</h1>
      <p>testurideology is a free political ideology test. It is built on an atlas of {IDEOLOGIES.length} ideologies in six families and a scoring workbook in which every ideology answers every statement.</p>
      <p>Sources: the {ATLAS_PUBLIC ? <a href={ATLAS_URL} target="_blank" rel="noreferrer">Atlas of Political Ideologies</a> : 'Atlas of Political Ideologies'} and the scoring workbook (v9).</p>
      <h2>Privacy</h2>
      <p>There are no accounts, no tracking and no server. Your answers stay in your browser (to save your progress) and in the link of your result page. Nothing is sent anywhere unless you share that link yourself.</p>
      <h2>Feedback</h2>
      <p>If a question is unclear or a result looks wrong, <a href="https://github.com/shamilismayil14-bit/testurideology/issues" target="_blank" rel="noreferrer">open an issue on GitHub</a>.</p>
      <h2>Credits</h2>
      <p>Flag symbols use icons from <a href="https://pictogrammers.com/library/mdi/">Material Design Icons</a> (Apache 2.0) and <a href="https://game-icons.net">game-icons.net</a> by Lorc, Delapouite and contributors (CC BY 3.0). The ideology test's question-tree format was inspired by <a href="https://github.com/Ideosorter/ideosorter.github.io">IdeoSorter</a>. Country flags: <a href="https://github.com/lipis/flag-icons">flag-icons</a> (MIT).</p>
    </div>
  )
}
