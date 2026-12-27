(() => {
// Activity 2: OOP check. Multiple-choice questions on Lecture 1 (object-oriented programming).
// Every snippet and answer below was compiled and run with Java 21 on the
// CPEN330-Activity2 project (files/CPEN330-Activity2.zip), package cpen330.vehicles.
// The Instructions tab shows GUIDE; the Check tab shows SECTIONS.
const GUIDE = `
<div class="guide">
  <div class="gbox"><h3>About this activity</h3>
  <ul><li><b>10 multiple-choice questions</b> on the object-oriented programming lecture</li>
  <li><b>Unlimited attempts:</b> after a wrong answer you get feedback and can try again</li>
  <li><b>No code submission:</b> your answers on the Check tab are recorded automatically</li></ul>
  <p>Review the lecture slides first. The questions use a <b>new example, vehicles</b>, built exactly like the lecture's
  contact classes: a superclass, two subclasses and an interface. The project below contains these classes, so you can run
  any question's code before you answer.</p>
  <p><a class="btn p" href="files/CPEN330-Activity2.zip" download>Download the project (ZIP)</a></p></div>

  <ol class="steps">
  <li><h3>Import the project into Eclipse</h3>
    <p>Exactly as in Activity 1: <b>File → Import → General → Existing Projects into Workspace</b>, choose
    <b>Select archive file</b>, browse to <code>CPEN330-Activity2.zip</code>, then <b>Finish</b>.</p>
    <p>Open <code>CPEN330-Activity2 → src → cpen330.vehicles</code>. You will find:</p>
    <table class="gt"><tr><th>File</th><th>What it is</th></tr>
    <tr><td><code>Vehicle.java</code></td><td>the superclass: plate number, speed, <code>getType()</code>, <code>setSpeed()</code>, <code>equals()</code>, <code>toString()</code>, and a static counter</td></tr>
    <tr><td><code>Car.java</code></td><td>a subclass that adds <code>getSeats()</code></td></tr>
    <tr><td><code>Truck.java</code></td><td>a subclass that adds <code>getLoad()</code> (in tonnes)</td></tr>
    <tr><td><code>Searchable.java</code></td><td>the interface that <code>Vehicle</code> implements</td></tr>
    <tr><td><code>Playground.java</code></td><td>a <code>main</code> method where you paste and run code</td></tr></table></li>

  <li><h3>Run the playground once</h3>
    <p>Right-click <code>Playground.java</code> → <b>Run As → Java Application</b>. The Console shows</p>
    <pre class="code">Playground ready: paste a snippet below and run again.</pre>
    <p>If you see this, the project works.</p></li>

  <li><h3>Answer the questions on the <a href="#activity-2/practice">Check tab</a></h3>
    <p>Predict the answer first. Then paste the question's code into <code>main</code> in <code>Playground.java</code>, below the
    marked line, and run it to check.</p>
    <ul><li>If a snippet <b>does not compile</b>, Eclipse underlines it in red. Hover over the red line to read the
    compiler's message.</li>
    <li>If it <b>throws an exception</b>, the Console shows the exception's name in red.</li>
    <li>Paste one snippet at a time, and delete it before you paste the next, so that earlier errors do not hide later ones.</li></ul></li>
  </ol>

  <div class="gbox soft"><h3>Good to know</h3>
  <ul><li>In this project <code>Vehicle</code> is <b>not</b> abstract, so <code>new Vehicle(...)</code> works. One question asks what
  would change if it were: to try it, add <code>abstract</code> after <code>public</code> in <code>Vehicle.java</code>, then remove it again.</li>
  <li><code>setSpeed</code> throws an <code>IllegalArgumentException</code> for a negative speed, like <code>setPhone</code> on the lecture's
  last slides.</li>
  <li>Two vehicles are <code>equal</code> when they have the same plate number.</li>
  <li>Do not rename the classes or the package.</li></ul></div>
</div>`;

const SECTIONS = [
{id:'a2s1',nm:'Objects and abstraction',intro:'Objects in memory, abstract classes and interfaces.',items:[
 {id:'a2q1',lv:'f',k:'mcq',noReveal:true,q:'What is printed?',
  c:'Vehicle a = new Vehicle("V-303", 30);\nVehicle b = a;\nb.setSpeed(80);\nSystem.out.println(a.getSpeed());',
  o:[['30','b = a does not copy the vehicle. What does it copy?'],['80'],['It does not compile','Both variables have type Vehicle, so the assignment is allowed.'],['0','The speed was set to 30 by the constructor.']],a:1,
  h:['A variable of an object type stores a reference, not the object itself.','After b = a, how many Vehicle objects exist?'],
  e:'<b>80</b>. <code>b = a</code> copies the <b>reference</b>, so <code>a</code> and <code>b</code> refer to the same vehicle. Changing the speed through <code>b</code> changes the object that <code>a</code> also sees.'},
 {id:'a2q2',lv:'f',k:'mcq',mono:true,noReveal:true,q:'Suppose Vehicle is declared as public abstract class Vehicle. Which line does NOT compile?',
  o:[['Vehicle v = new Vehicle("V-303", 30);'],['Vehicle v = new Car("A-101", 60, 5);','Car is a concrete subclass, so creating a Car is allowed, and a Vehicle variable may refer to it.'],['Vehicle[] fleet = new Vehicle[10];','This creates an array of 10 empty references (null). No Vehicle object is created.'],['Truck t = new Truck("T-202", 40, 10);','Truck is a concrete subclass, so it can be instantiated.']],a:0,
  h:['An abstract class is incomplete, so one thing is not allowed with it.','Which line uses new with the abstract class itself?'],
  e:'<code>new Vehicle(...)</code>: the compiler reports <code>Vehicle is abstract; cannot be instantiated</code>. A <code>Vehicle</code> variable, or an array of <code>Vehicle</code> references, is still allowed. Objects are created from the concrete subclasses.'},
 {id:'a2q3',lv:'f',k:'mcq',noReveal:true,q:'Why might an interface be preferred over an abstract class?',
  o:[['A class can implement several interfaces, but it can extend only one class'],['An interface can store a separate field value in each object','An interface has no instance fields, only constants.'],['An interface can have a constructor that initializes the object','An interface has no constructors.'],['Objects can be created directly from an interface with new','Neither an interface nor an abstract class can be instantiated.']],a:0,
  h:['Look at the last row of the “Interface or abstract class?” table in the lecture.','How many parent classes can a Java class have?'],
  e:'Java allows <b>single inheritance</b>: a class extends one class. It can implement <b>many</b> interfaces, e.g. <code>class Vehicle implements Searchable, Comparable&lt;Vehicle&gt;</code>, which is exactly what the project does.'}
]},
{id:'a2s2',nm:'Polymorphism and casting',intro:'Reference type versus object type: what compiles, and what runs.',items:[
 {id:'a2q4',lv:'f',k:'mcq',noReveal:true,q:'What happens when this code is compiled?',
  c:'Vehicle v = new Truck("T-202", 40, 10);\nint load = v.getLoad();',
  o:[['It does not compile: getLoad() cannot be called on a Vehicle reference'],['It compiles, and load is 10','The object is a Truck, but which methods may be called is decided by something else.'],['It compiles, but a ClassCastException is thrown when it runs','No cast is written here, and the problem is found before the program runs.'],['It compiles, and load is 0','The compiler stops before this line can run.']],a:0,
  h:['The compiler only knows the type written on the left of the variable name.','Is getLoad() declared in Vehicle?'],
  e:'The compiler checks the <b>reference type</b>, <code>Vehicle</code>, and <code>Vehicle</code> has no <code>getLoad()</code>: <code>error: cannot find symbol</code>. To call it, first check with <code>instanceof</code>, then downcast to <code>Truck</code>.'},
 {id:'a2q5',lv:'i',k:'mcq',mono:true,noReveal:true,q:'What is printed?',
  c:'Vehicle[] fleet = {\n    new Car("A-101", 60, 5),\n    new Truck("T-202", 40, 10),\n    new Vehicle("V-303", 30)\n};\nfor (Vehicle v : fleet) {\n    System.out.print(v.getType() + " ");\n}',
  o:[['Vehicle Vehicle Vehicle','The variable v has type Vehicle, but that does not decide which getType() runs.'],['Car Truck Vehicle'],['Car Truck, then an exception','In this project Vehicle is not abstract, so new Vehicle(...) is allowed and has its own getType().'],['It does not compile','A Vehicle[] can hold Car and Truck objects, because each of them is a Vehicle.']],a:1,
  h:['Which method runs is decided at run time.','For each element, which class is the object itself?'],
  e:'<b>Car Truck Vehicle</b>. At run time Java looks at the <b>object type</b> and runs that class’s <code>getType()</code>. This is <b>dynamic dispatch</b>.'},
 {id:'a2q6',lv:'i',k:'mcq',noReveal:true,q:'What is printed?',
  c:'Vehicle v = new Car("A-101", 60, 5);\nSystem.out.println(v instanceof Vehicle);\nSystem.out.println(v instanceof Truck);',
  o:[['true, then false'],['false, then false','instanceof is also true for a superclass of the object’s class.'],['true, then true','Car and Truck are separate subclasses: a car is not a truck.'],['It does not compile','Both checks are allowed, because Car and Truck are both related to Vehicle.']],a:0,
  h:['instanceof checks the object, and is true for its class or any superclass of it.','Is a Car a Vehicle? Is it a Truck?'],
  e:'<b>true, then false</b>. The object is a <code>Car</code>, and every car <b>is a</b> vehicle, so the first check is <code>true</code>. It is not a <code>Truck</code>, so the second is <code>false</code>.'},
 {id:'a2q7',lv:'i',k:'mcq',noReveal:true,q:'What happens when this code is compiled and run?',
  c:'Vehicle v = new Car("A-101", 60, 5);\nTruck t = (Truck) v;',
  o:[['It compiles, then a ClassCastException is thrown when it runs'],['It does not compile','The compiler sees a Vehicle being cast to one of its subclasses, which might succeed.'],['It runs, and t refers to a Truck with no load','A cast never changes the object itself.'],['It runs, and t is null','A cast that fails does not return null.']],a:0,
  h:['The compiler only knows that v is a Vehicle. Could a Vehicle be a Truck?','At run time, what is the object really?'],
  e:'It <b>compiles</b>, because a <code>Vehicle</code> reference could refer to a <code>Truck</code>. At run time the object is a <code>Car</code>, so the downcast fails with a <code>ClassCastException</code>. Check with <code>instanceof</code> before a downcast.'}
]},
{id:'a2s3',nm:'equals, static and exceptions',intro:'Comparing objects, class-level members, and errors at run time.',items:[
 {id:'a2q8',lv:'i',k:'mcq',noReveal:true,q:'Vehicle overrides equals() to compare only the plate number. What is printed?',
  c:'Vehicle a = new Vehicle("V-303", 30);\nVehicle b = new Vehicle("V-303", 50);\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));',
  o:[['true, then true','== does not compare the contents.'],['false, then true'],['false, then false','The overridden equals compares only the plate, and the plates match.'],['true, then false','Think about what == compares for objects.']],a:1,
  h:['How many times is new called?','== compares references; the overridden equals compares the plates.'],
  e:'<b>false, then true</b>. <code>a</code> and <code>b</code> are <b>two different objects</b>, so <code>==</code> is <code>false</code>. Their plates match, so the overridden <code>equals</code> returns <code>true</code>, even though the speeds differ.'},
 {id:'a2q9',lv:'a',k:'mcq',noReveal:true,q:'Vehicle has a static field count, and its constructor adds 1 to it. This is the first code in main. What is printed?',
  c:'Vehicle a = new Car("A-101", 60, 5);\nVehicle b = new Truck("T-202", 40, 10);\nVehicle c = b;\nSystem.out.println(Vehicle.getCount());',
  o:[['0','The Car and Truck constructors start with super(plate, speed). What does that run?'],['2'],['3','Count the times new is used.'],['It does not compile','getCount() is static, so it is called through the class name.']],a:1,
  h:['Only new creates an object and runs a constructor.','super(plate, speed) runs Vehicle’s constructor for every subclass object.'],
  e:'<b>2</b>. Two objects are created, and each subclass constructor calls <code>super(...)</code>, which runs <code>count++</code>. <code>c = b</code> copies a reference and creates nothing. There is only one <code>count</code>, shared by the whole class.'},
 {id:'a2q10',lv:'a',k:'mcq',noReveal:true,q:'setSpeed throws an IllegalArgumentException with the message "Speed cannot be negative" when the speed is below 0. What is printed?',
  c:'Vehicle v = new Car("A-101", 60, 5);\ntry {\n    v.setSpeed(-20);\n    System.out.println("updated");\n} catch (IllegalArgumentException e) {\n    System.out.println(e.getMessage());\n}\nSystem.out.println(v.getSpeed());',
  o:[['updated, then -20','setSpeed checks the value before it changes anything.'],['Speed cannot be negative, then -20','The exception is thrown before this.speed = speed runs.'],['Speed cannot be negative, then 60'],['The program stops with an exception','The catch block handles this exception type.']],a:2,
  h:['When an exception is thrown inside try, the rest of the try block is skipped.','Did the field change before the exception was thrown?'],
  e:'<b>Speed cannot be negative</b>, then <b>60</b>. <code>setSpeed</code> throws before modifying the field, so “updated” is skipped, the <code>catch</code> prints the message, the program continues, and the speed is unchanged.'}
]}];

(window.CPEN_TOPICS = window.CPEN_TOPICS || []).push({
  id: 'activity-2', title: 'Activity 2: OOP check', short: 'A2', kicker: 'Activity 2', nodeTitle: 'OOP check',
  sub: 'Ten questions on classes, inheritance, polymorphism and exceptions, using a vehicles example',
  sections: SECTIONS, visualizer: false, guide: GUIDE, checkLabel: 'Check'
});
})();
