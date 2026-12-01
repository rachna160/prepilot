/* Curated practice dataset (not official company questions). sub=subject, diff=difficulty, a=index of correct option */
const A=(sub,diff,q,o,a,e)=>({sub,diff,q,o,a,e});
const APT=[
A('Quantitative Aptitude','Easy','A 120 m train crosses a pole in 6 s. Its speed in km/h?',['60','72','80','90'],1,'120/6 = 20 m/s; 20 × 3.6 = 72 km/h.'),
A('Quantitative Aptitude','Medium','Average of 5 numbers is 20. After removing one, the average of the rest is 18. The removed number is?',['24','26','28','30'],2,'Total 100, remaining 72, so removed = 28.'),
A('Logical Reasoning','Easy','Next in series 2, 6, 12, 20, 30, ?',['40','42','44','48'],1,'Differences are 4,6,8,10,12 → 30+12 = 42.'),
A('Logical Reasoning','Medium','All cats are animals. Some animals are dogs. "Some cats are dogs" is:',['Definitely true','Definitely false','Cannot be determined','Both true and false'],2,'The premises do not link cats and dogs, so it cannot be determined.'),
A('Verbal Ability','Easy','Synonym of "Candid":',['Frank','Secretive','Hostile','Careless'],0,'Candid means open and honest, i.e. frank.'),
A('Verbal Ability','Easy','Neither of the boys ___ present.',['are','were','is','have been'],2,'"Neither" takes a singular verb.'),
A('Data Interpretation','Easy','Sales: Jan 40, Feb 50, Mar 60. Percentage increase from Feb to Mar?',['10%','20%','25%','30%'],1,'(60−50)/50 × 100 = 20%.'),
A('Data Interpretation','Easy','25% of 800 students chose Math. How many?',['150','200','250','300'],1,'0.25 × 800 = 200.'),
A('Number System','Medium','Remainder when 2^10 is divided by 7?',['1','2','3','4'],1,'2^3 ≡ 1 (mod 7); 2^10 = (2^3)^3 × 2 ≡ 2.'),
A('Number System','Easy','LCM of 12 and 18?',['24','36','54','72'],1,'12 = 2²·3, 18 = 2·3² → LCM = 2²·3² = 36.'),
A('Probability','Easy','Two fair coins tossed. P(at least one head)?',['1/4','1/2','3/4','1'],2,'1 − P(TT) = 1 − 1/4 = 3/4.'),
A('Probability','Easy','A die is rolled. P(prime number)?',['1/3','1/2','2/3','5/6'],1,'Primes 2,3,5 → 3/6 = 1/2.'),
A('Time and Work','Medium','A finishes work in 10 days, B in 15. Together?',['5','6','7.5','8'],1,'1/10+1/15 = 1/6 → 6 days.'),
A('Time and Work','Easy','12 men finish a job in 8 days. Days for 16 men?',['4','5','6','7'],2,'Man-days = 96; 96/16 = 6.'),
A('Percentage','Easy','20% of 50% of 400?',['20','40','60','80'],1,'50% of 400 = 200; 20% of 200 = 40.'),
A('Percentage','Medium','Price rises 25%. To restore the original, decrease by?',['15%','20%','25%','30%'],1,'(25/125) × 100 = 20%.'),
A('Profit and Loss','Easy','CP ₹500, SP ₹600. Profit %?',['15','20','25','30'],1,'100/500 × 100 = 20%.'),
A('Profit and Loss','Medium','Article marked ₹1000 sold at 10% discount gives 20% profit. CP?',['700','750','800','850'],1,'SP = 900; CP = 900/1.2 = 750.'),
A('Permutation and Combination','Easy','Arrangements of the letters of CAT?',['3','6','9','12'],1,'3! = 6.'),
A('Permutation and Combination','Easy','Value of 5C2?',['5','10','15','20'],1,'5!/(2!·3!) = 10.')
].map((q,i)=>({...q,id:i+1}));
const T=(sub,topic,diff,q,a)=>({sub,topic,diff,q,a});
const TECH=[
T('C++','OOP','Easy','What are the four pillars of OOP?','Encapsulation (bundling data with methods), Abstraction (hiding complexity), Inheritance (reusing a base class) and Polymorphism (one interface, many forms – virtual functions, overloading).'),
T('C++','Pointers','Medium','Pointer vs reference in C++?','A pointer stores an address, can be null and reassigned. A reference is an alias bound at initialisation, cannot be null or reseated.'),
T('Java','Collections','Easy','ArrayList vs LinkedList?','ArrayList uses a dynamic array: O(1) random access, costly middle inserts. LinkedList is doubly linked: O(1) insert/delete at a known node, O(n) access.'),
T('Java','Multithreading','Medium','What does the synchronized keyword do?','It allows only one thread at a time to hold an object monitor for a block or method, preventing race conditions on shared data.'),
T('Python','Data types','Easy','List vs tuple?','Lists are mutable; tuples are immutable, hashable if their elements are, and slightly faster/lighter.'),
T('Python','Dictionaries','Easy','Average lookup time in a Python dict?','O(1) on average, since it is a hash table; worst case O(n) with many collisions.'),
T('DBMS','Joins','Medium','INNER JOIN vs LEFT JOIN?','INNER JOIN returns only matching rows. LEFT JOIN returns all left-table rows, with NULLs where the right table has no match.'),
T('DBMS','Transactions','Medium','What are ACID properties?','Atomicity (all or nothing), Consistency (valid state to valid state), Isolation (concurrent transactions do not interfere), Durability (committed data survives failures).'),
T('Operating Systems','Deadlocks','Medium','What is deadlock and its necessary conditions?','Processes wait forever for each other. Conditions: mutual exclusion, hold and wait, no pre-emption, circular wait.'),
T('Operating Systems','Scheduling','Easy','How does Round Robin scheduling work?','Each process gets a fixed time quantum in a circular queue; if unfinished it goes to the back. Fair and good for time sharing, but quantum size matters.'),
T('Computer Networks','OSI model','Easy','Name the seven OSI layers.','Physical, Data Link, Network, Transport, Session, Presentation, Application.'),
T('Computer Networks','TCP/IP','Easy','TCP vs UDP?','TCP is connection-oriented, reliable and ordered (handshake, retransmission). UDP is connectionless, faster, no delivery guarantee – used for streaming and DNS.'),
T('DSA','Searching','Easy','Time complexity of binary search?','O(log n) time on a sorted array, O(1) space iteratively; it halves the search range each step.'),
T('DSA','Stack and Queue','Easy','Stack vs Queue?','Stack is LIFO (push/pop at top). Queue is FIFO (enqueue at rear, dequeue at front).'),
T('DSA','Linked Lists','Medium','How to detect a cycle in a linked list?','Floyd’s tortoise and hare: move slow by 1 and fast by 2; if they meet there is a cycle. O(n) time, O(1) space.'),
T('DSA','Sorting','Medium','Quick sort average and worst-case complexity?','Average O(n log n); worst O(n²) with bad pivots (e.g. sorted input with first-element pivot). Randomised pivots reduce this risk.')
].map((q,i)=>({...q,id:i+1}));
const H=(q,k,s)=>({q,k,s});
const HR=[
H('Tell me about yourself.',['education','skills','project','experience','goal'],'I am a B.Tech CSE student with a strong foundation in data structures and web development. I built projects such as a placement-prep app that taught me teamwork and problem solving. I am eager to apply my skills and keep learning in a professional role.'),
H('Why should we hire you?',['skills','learn','team','contribute','value'],'I bring solid technical skills, a quick learning attitude and good teamwork. I can contribute from day one and add value by taking ownership of my tasks.'),
H('What are your strengths and weaknesses?',['strength','weakness','improve','example'],'My strength is consistent problem solving; for example I finished a project ahead of schedule. A weakness is that I sometimes over-polish work, so I now set time limits to improve.'),
H('Where do you see yourself in five years?',['grow','learn','role','company','leadership'],'I see myself growing into a skilled engineer with deeper expertise, taking on more responsibility and possibly leadership, while contributing to the company’s goals.'),
H('Why do you want to join this company?',['company','culture','product','growth','learn'],'I admire the company’s products and learning culture. The chance to grow with strong mentors and work on impactful problems matches my goals.'),
H('Describe a challenge you overcame.',['problem','action','result','learned','team'],'During a group project our module failed before the deadline. I analysed the problem, split the debugging with teammates, fixed it, and we delivered on time. I learned to communicate early.'),
H('How do you handle pressure and deadlines?',['prioritize','plan','calm','communicate','deadline'],'I plan and prioritize tasks, stay calm, and communicate early if a deadline is at risk, breaking big tasks into smaller milestones.'),
H('Tell me about a time you worked in a team.',['team','role','communication','conflict','result'],'In a college project I took the backend role, kept communication open, resolved a conflict over design by discussing trade-offs, and we achieved a good result.')
].map((q,i)=>({...q,id:i+1}));
const C=(title,diff,statement,input,output,sample,constraints,hint,solution)=>({title,diff,statement,input,output,sample,constraints,hint,solution});
const CODE=[
C('Reverse a String','Easy','Reverse the given string.','A string s','The reversed string','Input: hello → Output: olleh','1 ≤ |s| ≤ 10^5','Use two pointers or split/reverse/join.','return s.split("").reverse().join(""); // O(n)'),
C('Two Sum','Easy','Return indices of two numbers adding up to target.','Array nums, integer target','Two indices','nums=[2,7,11,15], target=9 → [0,1]','2 ≤ n ≤ 10^4','Store seen values in a hash map.','const m=new Map();for(let i=0;i<nums.length;i++){if(m.has(target-nums[i]))return [m.get(target-nums[i]),i];m.set(nums[i],i)} // O(n)'),
C('Valid Palindrome','Easy','Check whether a string is a palindrome ignoring case and non-alphanumerics.','A string s','true or false','"A man, a plan, a canal: Panama" → true','1 ≤ |s| ≤ 2·10^5','Clean the string, then compare both ends.','const t=s.toLowerCase().replace(/[^a-z0-9]/g,"");return t===[...t].reverse().join(""); // O(n)'),
C('Valid Parentheses','Medium','Given a string of brackets ()[]{}, decide if it is valid.','A string s','true or false','"([])" → true, "(]" → false','1 ≤ |s| ≤ 10^4','Use a stack of expected closing brackets.','const st=[],p={"(":")","[":"]","{":"}"};for(const c of s){if(p[c])st.push(p[c]);else if(st.pop()!==c)return false}return st.length===0; // O(n)')
].map((q,i)=>({...q,id:i+1}));
const COMPANIES=[
{n:'TCS',intro:'Large IT services company; hiring commonly involves aptitude, technical and HR rounds.',focus:['DBMS','Operating Systems','DSA']},
{n:'Infosys',intro:'IT consulting and services firm; tests often cover aptitude, logical reasoning and programming basics.',focus:['Python','DBMS','DSA']},
{n:'Wipro',intro:'IT services company; process commonly includes aptitude, written communication and interviews.',focus:['C++','DBMS','Operating Systems']},
{n:'Accenture',intro:'Global consulting and technology firm; assessments often include cognitive and technical questions.',focus:['DBMS','Computer Networks','DSA']},
{n:'Google',intro:'Technology company known for problem-solving-focused interviews.',focus:['DSA','Operating Systems','Computer Networks']},
{n:'Microsoft',intro:'Software company; interviews tend to stress data structures, design and communication.',focus:['DSA','C++','Operating Systems']},
{n:'Amazon',intro:'E-commerce and cloud company; rounds combine coding and behavioural questions.',focus:['DSA','Java','DBMS']},
{n:'Capgemini',intro:'IT consulting firm; selection often includes aptitude and technical screening.',focus:['Java','DBMS','Computer Networks']},
{n:'Cognizant',intro:'IT services company; process commonly involves aptitude, coding and HR rounds.',focus:['Java','Python','DBMS']},
{n:'IBM',intro:'Technology and consulting company; assessments often test cognitive and technical skills.',focus:['Python','Operating Systems','Computer Networks']}
];
