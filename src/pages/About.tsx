import { ATLAS_URL } from '../lib/content'

export default function About() {
  return (
    <div className="page prose">
      <h1>About &amp; privacy</h1>
      <p>testurideology is a political ideology test in beta. It is built on an atlas of about 140 ideologies in six families and a scoring workbook in which every ideology answers every statement.</p>
      <p>Sources: the <a href={ATLAS_URL} target="_blank" rel="noreferrer">Atlas of Political Ideologies</a> and the scoring workbook (v9).</p>
      <h2>Privacy</h2>
      <p>There are no accounts, no tracking and no server. Your answers stay in your browser (to save your progress) and in the link of your result page. Nothing is sent anywhere unless you share that link yourself.</p>
      <h2>Feedback</h2>
      <p>This is a beta. If a question is unclear or a result looks wrong, tell the author.</p>
    </div>
  )
}
