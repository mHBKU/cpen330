(() => {

// Completion code: must match NameInfoTest.code(name) in the Java project exactly.
function a1code(name) {
  let key = '';
  for (const c of String(name || '').toLowerCase()) if (/[\p{L}\p{N}]/u.test(c)) key += c;
  const s = 'cpen330-a1|' + key;
  const fnv = (h) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h; };
  const h1 = fnv(0x811C9DC5 | 0), h2 = fnv(h1 ^ (0x9E3779B9 | 0));
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'A1-';
  for (let k = 0; k < 4; k++) out += abc[(h1 >>> (5 * k)) & 31];
  out += '-';
  for (let k = 0; k < 4; k++) out += abc[(h2 >>> (5 * k)) & 31];
  return out;
}
window.A1CODE = a1code;
const myCode = () => { const p = window.STORE && window.STORE.profile ? window.STORE.profile() : {}; return p.name ? [a1code(p.name)] : []; };
// Activity 1: Java warm-up. Eclipse setup and a first program (Lecture 0 material).
// The Instructions tab shows GUIDE; the Check tab shows SECTIONS.
const GUIDE = `
<div class="guide">
  <div class="gbox"><h3>What this activity checks</h3>
  <ul><li>Eclipse and Java (JDK 21) are installed and working</li>
  <li>You can import an existing project, run it, change the code and run it again</li>
  <li>You can write short methods with <b>loops</b> and <b>conditions</b></li></ul>
  <p><b>About 30 minutes.</b> You need both parts:
  your <b>exported project on Canvas</b> and the <b>Check tab</b> on this page.</p>
  <p><a class="btn p" href="files/CPEN330-Activity1.zip" download>Download the project (ZIP)</a></p></div>

  <ol class="steps">
  <li><h3>Import the project into Eclipse</h3>
    <p>Do not create a new project and do not unzip the file yourself.</p>
    <ol><li>Open Eclipse, then <b>File → Import</b></li>
    <li><b>General → Existing Projects into Workspace</b>, then <b>Next</b></li>
    <li>Choose <b>Select archive file</b>, browse to <code>CPEN330-Activity1.zip</code>, then <b>Finish</b></li></ol>
    <p>In the Package Explorer, open <code>CPEN330-Activity1 → src → cpen330.activity</code>. You should see
    <code>NameInfo.java</code> and <code>NameInfoTest.java</code>.</p></li>

  <li><h3>Run it once, before changing anything</h3>
    <p>Right-click <code>NameInfoTest.java</code> → <b>Run As → Java Application</b>. The Console ends with</p>
    <pre class="code">Passed 1 of 6 checks</pre>
    <p>That is expected: two methods are not written yet. If you see this, Eclipse and Java work.</p></li>

  <li><h3>Put in your name</h3>
    <p>In <code>NameInfoTest.java</code>, replace <code>"Your Name Here"</code> with your <b>first and last name</b>,
    spelled exactly as on <b>Canvas</b>: your completion code is made from it.</p></li>

  <li><h3>Write the two methods in <code>NameInfo.java</code></h3>
    <table class="gt"><tr><th>Method</th><th>Returns</th><th>Example</th></tr>
    <tr><td><code>countVowels()</code></td><td>how many of a, e, i, o, u (any case)</td><td><code>"Aisha"</code> → 3</td></tr>
    <tr><td><code>initials()</code></td><td>the first letter of each word, in capitals</td><td><code>"hamad bin khalifa"</code> → <code>"HBK"</code></td></tr></table>
    <p>Each method needs a <b>loop</b> over the characters and an <b>if</b>. The comments above each method give a hint.
    Run after each one: its checks should turn from FAIL to PASS.</p></li>

  <li><h3>Find the word with the most vowels</h3>
    <p>In <code>main</code>, put <b>5 words or names of your own</b> in the array <code>words</code>.
    Then write a loop that finds the word with the <b>most vowels</b> and prints it with its count, for example</p>
    <pre class="code">Most vowels: Education (5)</pre>
    <p>Use your <code>countVowels()</code>. Keep the best word so far and its count, and compare every word with it.</p></li>

  <li><h3>Get your completion code</h3>
    <p>Run once more. Your Console should show your name, the word with the most vowels, and then</p>
    <pre class="code">Passed 6 of 6 checks
Completion code for Your Name: A1-XXXX-XXXX</pre>
    <p>Open the <a href="#activity-1/practice">Check tab</a>, enter the code, and answer the other questions using your program.</p></li>

  <li><h3>Export your project and upload it to Canvas</h3>
    <ol><li>In Eclipse: <b>File → Export</b></li>
    <li><b>General → Archive File</b>, then <b>Next</b></li>
    <li>Tick the <code>CPEN330-Activity1</code> project, choose a file name such as
    <code>Activity1_YourName.zip</code>, keep <b>Save in zip format</b>, then <b>Finish</b></li>
    <li>Upload that ZIP file to the Activity 1 assignment on <b>Canvas</b></li></ol>
    <p>You will hand in every later assignment this way, so it is worth getting right now.</p></li>
  </ol>

  <div class="gbox soft"><h3>Rules</h3>
  <ul><li>Do not rename the classes, the files or the package</li>
  <li>Do not change the method headers or the self-check code</li></ul>
  <h3>If something does not work</h3>
  <ul><li><b>No “Existing Projects into Workspace”?</b> You may have installed Eclipse for a different language; install <i>Eclipse IDE for Java Developers</i>.</li>
  <li><b>Red errors on every line, or “JavaSE-21” not found?</b> Install JDK 21, then in Eclipse: Window → Preferences → Java → Installed JREs.</li>
  <li><b>Still stuck?</b> Ask in class or by email. Fix setup problems now: every later assignment assumes Eclipse works.</li></ul></div>
</div>`;

const SECTIONS = [
{id:'a1c',nm:'Check your program',intro:'Answer using your finished program. Add a line to main when a question asks about a new name.',items:[
 {id:'a1q0',lv:'f',k:'input',loose:true,noReveal:true,q:'When all 6 checks pass, the Console shows your completion code. Enter it here. The code is made from the name in NameInfoTest, so type your first and last name there exactly as on Canvas (capitals and spaces do not matter).',f:[['code',myCode]],h:['The code appears only after “Passed 6 of 6 checks”.','Not accepted? Check that the name in NameInfoTest is spelled exactly as on Canvas, then run again. If it still fails, ask your instructor.'],e:'Code accepted: your program ran in Eclipse with both methods working.'},
 {id:'a1q1',lv:'f',k:'input',loose:true,q:'Run NameInfoTest. How many self-checks pass?',f:[['Passed',['6','6 of 6']]],h:['The Console says “Passed … of 6 checks”.','If it is less than 6, the FAIL lines tell you which method to fix.'],e:'All <b>6</b> pass once both methods are correct.'},
 {id:'a1q2',lv:'f',k:'input',loose:true,q:'Test your Step 5 loop: temporarily put these five words in your array, run, and copy the line it prints. Then put your own words back.',c:'String[] words = {"Hamad", "Doha", "University", "Qatar", "Sky"};',f:[['Most vowels:',['University (4)','University 4','University, 4','University']]],h:['Keep the best word so far and its count; replace them when a word has more vowels.','Count the vowels in University: U, i, e, i.'],e:'<b>University (4)</b>. Hamad, Doha and Qatar have 2 each, and Sky has none.'},
 {id:'a1q3',lv:'i',k:'input',loose:true,q:'Add these lines to main and run them. What is printed?',c:'NameInfo place = new NameInfo("Education City");\nSystem.out.println(place.countVowels());',f:[['output =',['6']]],h:['Capital E counts as a vowel too.','Did you use Character.toLowerCase (or check both cases)?'],e:'<b>6</b>: E, u, a, i, o, i. If you got 5, your method misses the capital E.'},
 {id:'a1q4',lv:'i',k:'input',loose:true,q:'What do these lines print?',c:'NameInfo uni = new NameInfo("hamad bin khalifa university");\nSystem.out.println(uni.initials());',f:[['output =',['HBKU']]],h:['A letter starts a word if it is at index 0 or comes right after a space.','Use Character.toUpperCase for the capitals.'],e:'<b>HBKU</b>.'},
 {id:'a1q5',lv:'i',k:'mcq',q:'A loop updates the best word only when n.countVowels() > most. For this array, which word does it print?',c:'String[] words = {"Omar", "Noor"};',o:[['Omar'],['Noor','Noor also has 2 vowels, but 2 > 2 is false, so best is not replaced.'],['Both','The loop keeps one best word.'],['Nothing','best starts as the first word, Omar.']],a:0,h:['Both words have 2 vowels.','Is 2 > 2 true?'],e:'<b>Omar</b>. A tie does not replace the best word, because <code>&gt;</code> is false for equal counts. With <code>&gt;=</code>, it would print Noor.'}
]}];

(window.CPEN_TOPICS = window.CPEN_TOPICS || []).push({
  id: 'activity-1', title: 'Activity 1: Java warm-up', short: 'A1', kicker: 'Activity 1', nodeTitle: 'Java warm\u2011up',
  sub: 'Set up Eclipse, then write two methods and a loop with conditions',
  sections: SECTIONS, visualizer: false, guide: GUIDE, checkLabel: 'Check'
});
})();
