export interface ManualChapter {
  n: string;
  t: string;
  p: number;
}

export interface ManualTocEntry {
  t: string;
  p: number;
  c: number;
  l: number;
}

export interface ManualPage {
  c: number;
  h: string;
}

export interface FfmManualData {
  cover: string[];
  chapters: ManualChapter[];
  toc: ManualTocEntry[];
  pages: ManualPage[];
}

export const FFM_MANUAL: FfmManualData = {
  "cover": [
    "THE GOOD-LIFE NATION",
    "First-Timers and Follow-up Ministry",
    "(FFM)",
    "OPERATIONS MANUAL",
    "A simple, practical guide for bringing, keeping, and establishing first-timers.",
    "Revised Edition"
  ],
  "chapters": [
    {
      "n": "Introduction",
      "t": "The Heart Behind FFM",
      "p": 0
    },
    {
      "n": "Section One",
      "t": "The Foundations of FFM",
      "p": 2
    },
    {
      "n": "Section Two",
      "t": "The Convert’s Journey",
      "p": 5
    },
    {
      "n": "Section Three",
      "t": "The FFM Team and the TENs",
      "p": 10
    },
    {
      "n": "Section Four",
      "t": "Receiving First-Timers on Meeting Day",
      "p": 14
    },
    {
      "n": "Section Five",
      "t": "The FFM App",
      "p": 16
    },
    {
      "n": "Section Six",
      "t": "Messaging (Stages 1 to 4)",
      "p": 18
    },
    {
      "n": "Section Seven",
      "t": "Monitoring (Stages 5 to 7)",
      "p": 21
    },
    {
      "n": "Section Eight",
      "t": "Accountability and Reporting",
      "p": 27
    },
    {
      "n": "Section Nine",
      "t": "Putting It All Together: The FFM Cycle",
      "p": 29
    },
    {
      "n": "Appendix A",
      "t": "Sample Follow-up Journey Timeline",
      "p": 30
    },
    {
      "n": "Appendix B",
      "t": "Sample Consolidated Reporting Template",
      "p": 31
    },
    {
      "n": "Appendix C",
      "t": "Sample Four-Week FFM Message Sequence",
      "p": 32
    },
    {
      "n": "Appendix D",
      "t": "Monitoring and Review Checklist",
      "p": 34
    },
    {
      "n": "Appendix E",
      "t": "Meeting-Day Checklist and Welcome Prayer",
      "p": 35
    },
    {
      "n": "Appendix F",
      "t": "Handbook Companion: Classroom Content",
      "p": 36
    }
  ],
  "toc": [
    {
      "t": "1.1 BKE: Bring, Keep, Establish",
      "p": 2,
      "c": 1,
      "l": 2
    },
    {
      "t": "1.2 The Three Parts of FFM",
      "p": 2,
      "c": 1,
      "l": 2
    },
    {
      "t": "1.3 The Manual, the Handbook and the App",
      "p": 3,
      "c": 1,
      "l": 2
    },
    {
      "t": "1.4 The Convert’s Journey",
      "p": 3,
      "c": 1,
      "l": 2
    },
    {
      "t": "1.5 Convert Profiling: Spirit, Soul and Body",
      "p": 4,
      "c": 1,
      "l": 2
    },
    {
      "t": "2.1 Stage 1: Acknowledgment",
      "p": 6,
      "c": 2,
      "l": 2
    },
    {
      "t": "2.2 Stage 2: Appreciation",
      "p": 6,
      "c": 2,
      "l": 2
    },
    {
      "t": "2.3 Stage 3: Encouragement",
      "p": 7,
      "c": 2,
      "l": 2
    },
    {
      "t": "2.4 Stage 4: Invitation and Meeting Reminder",
      "p": 7,
      "c": 2,
      "l": 2
    },
    {
      "t": "2.5 Stage 5: Participation",
      "p": 8,
      "c": 2,
      "l": 2
    },
    {
      "t": "2.6 Stage 6: Commitment",
      "p": 8,
      "c": 2,
      "l": 2
    },
    {
      "t": "2.7 Stage 7: Growth",
      "p": 9,
      "c": 2,
      "l": 2
    },
    {
      "t": "3.1 The Guiding Principle",
      "p": 10,
      "c": 3,
      "l": 2
    },
    {
      "t": "3.2 FFM Personnel in Each Royal Chapter",
      "p": 10,
      "c": 3,
      "l": 2
    },
    {
      "t": "3.3 The Work of the FFM Staff",
      "p": 11,
      "c": 3,
      "l": 2
    },
    {
      "t": "3.4 Roles and Responsibilities",
      "p": 11,
      "c": 3,
      "l": 2
    },
    {
      "t": "3.5 Responsibilities at a Glance",
      "p": 12,
      "c": 3,
      "l": 2
    },
    {
      "t": "3.6 Strategic Review by the RC Head",
      "p": 13,
      "c": 3,
      "l": 2
    },
    {
      "t": "4.1 The Reception Flow",
      "p": 14,
      "c": 4,
      "l": 2
    },
    {
      "t": "4.2 Confirming Who Brought Each Convert",
      "p": 15,
      "c": 4,
      "l": 2
    },
    {
      "t": "4.3 Outreach Days",
      "p": 15,
      "c": 4,
      "l": 2
    },
    {
      "t": "5.1 What the App Attends To",
      "p": 16,
      "c": 5,
      "l": 2
    },
    {
      "t": "5.2 Registration",
      "p": 16,
      "c": 5,
      "l": 2
    },
    {
      "t": "5.3 Messaging",
      "p": 17,
      "c": 5,
      "l": 2
    },
    {
      "t": "5.4 Monitoring",
      "p": 17,
      "c": 5,
      "l": 2
    },
    {
      "t": "5.5 Accountability and Feedback",
      "p": 17,
      "c": 5,
      "l": 2
    },
    {
      "t": "5.6 The Manual Feeds the App",
      "p": 17,
      "c": 5,
      "l": 2
    },
    {
      "t": "6.1 The Three Message Stages",
      "p": 18,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.2 Begin Immediately",
      "p": 18,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.3 A Dedicated Content Team",
      "p": 18,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.4 Creating Messages with Digital Tools",
      "p": 19,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.5 Multiple Communication Channels",
      "p": 19,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.6 A Progressive Message Sequence",
      "p": 19,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.7 Meeting Reminders (Stage 3)",
      "p": 20,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.8 Two-Way Communication",
      "p": 20,
      "c": 6,
      "l": 2
    },
    {
      "t": "6.9 Every Message Serves the Follow-Up Goal",
      "p": 20,
      "c": 6,
      "l": 2
    },
    {
      "t": "7.1 What We Monitor",
      "p": 21,
      "c": 7,
      "l": 2
    },
    {
      "t": "7.2 Reading a Convert’s Response",
      "p": 21,
      "c": 7,
      "l": 2
    },
    {
      "t": "7.3 In-Person Follow-up",
      "p": 22,
      "c": 7,
      "l": 2
    },
    {
      "t": "7.4 The Discussion Guide",
      "p": 23,
      "c": 7,
      "l": 2
    },
    {
      "t": "7.5 Observing the TENs",
      "p": 25,
      "c": 7,
      "l": 2
    },
    {
      "t": "7.6 When a Convert Does Not Respond",
      "p": 25,
      "c": 7,
      "l": 2
    },
    {
      "t": "7.7 Relationship-Based Follow-up",
      "p": 26,
      "c": 7,
      "l": 2
    },
    {
      "t": "8.1 Three Layers of Accountability",
      "p": 27,
      "c": 8,
      "l": 2
    },
    {
      "t": "8.2 An Integrated Reporting System",
      "p": 27,
      "c": 8,
      "l": 2
    },
    {
      "t": "8.3 A Standard Reporting Template",
      "p": 27,
      "c": 8,
      "l": 2
    },
    {
      "t": "8.4 Multi-Level Report Review",
      "p": 28,
      "c": 8,
      "l": 2
    },
    {
      "t": "8.5 Timely Reporting",
      "p": 28,
      "c": 8,
      "l": 2
    },
    {
      "t": "8.6 Challenges and Recommendations",
      "p": 28,
      "c": 8,
      "l": 2
    },
    {
      "t": "Stage 1: Appreciation: Thank you for coming",
      "p": 32,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 2: Encouragement: God’s love and salvation",
      "p": 32,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 3: Invitation: Meeting reminder",
      "p": 32,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 4: Encouragement: Bible study and prayer",
      "p": 32,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 5: Invitation: Meeting reminder (day before)",
      "p": 32,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 6: Encouragement: Church family and fellowship",
      "p": 32,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 7: Invitation: Meeting reminder (meeting day)",
      "p": 32,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 8: Commitment: Spiritual growth",
      "p": 33,
      "c": 12,
      "l": 2
    },
    {
      "t": "Stage 9: Growth: Invitation to deeper commitment",
      "p": 33,
      "c": 12,
      "l": 2
    },
    {
      "t": "Meeting-day checklist",
      "p": 35,
      "c": 14,
      "l": 2
    },
    {
      "t": "Welcome prayer",
      "p": 35,
      "c": 14,
      "l": 2
    },
    {
      "t": "F.1 Participation: God’s Plan for Their Lives",
      "p": 36,
      "c": 15,
      "l": 2
    },
    {
      "t": "F.2 Commitment: Spiritual Disciplines",
      "p": 36,
      "c": 15,
      "l": 2
    },
    {
      "t": "F.3 Growth: Why We Attend All Meetings",
      "p": 38,
      "c": 15,
      "l": 2
    },
    {
      "t": "F.4 Topics for Further Discussion",
      "p": 39,
      "c": 15,
      "l": 2
    },
    {
      "t": "Topic One: Being Born Again",
      "p": 39,
      "c": 15,
      "l": 2
    },
    {
      "t": "Topic: The Holy Spirit and Speaking in Tongues",
      "p": 40,
      "c": 15,
      "l": 2
    },
    {
      "t": "Topic Two: A New Man in Christ",
      "p": 41,
      "c": 15,
      "l": 2
    },
    {
      "t": "Topic Three: TGN and the Local Church",
      "p": 42,
      "c": 15,
      "l": 2
    },
    {
      "t": "Topic Four: Soulwinning",
      "p": 43,
      "c": 15,
      "l": 2
    }
  ],
  "pages": [
    {
      "c": 0,
      "h": "<blockquote>\n<p><em>“Rejoice with me; for I have found my sheep which was lost.” — Luke 15:6 (KJV)</em></p>\n</blockquote><p>First-Timers and Follow-up Ministry exists because reaching out to people is only the beginning; planting them, mentoring them, and establishing them in the vision of The Good-Life Nation is the real goal.</p><p>Soul-winning is a call to change a man's perspective about everything and replace his perspective with God's perspective about everything, ultimately changing a man's belief system and leaving him with the mindset of the righteous. Soul winning begins with Evangelism and ends with discipleship.</p><p>The purpose of FFM is not merely to preach to the convert but to intentionally guide people from being first-timers to committed, rooted Good-lifers. Jesus modelled this pattern of intentional pursuit in the parable of <em>the Lost Sheep</em>, in which the shepherd left the ninety-nine to go after the one, and rejoiced openly when it was found. Luke 15: 3-7</p><blockquote>\n<p><em>“And this is the Father’s will which hath sent me, that of all which he hath given me I should lose nothing, but should raise it up again at the last day.” — John 6:39 (KJV)</em></p>\n</blockquote><p>To this end, He commissioned the church not merely to gain converts but to make disciples, teaching them to observe all He commanded.</p><blockquote>\n<p><em>“Therefore go and make disciples of all nations… teaching them to obey everything I have commanded you.” — Matthew 28:19-20 (NIV)</em></p>\n</blockquote><p>The early church did not simply celebrate new believers and leave them to find their own way. They continued steadfastly together in fellowship, teaching, prayer, and the breaking of bread, and the apostles went back to check on those they had won.</p><blockquote>\n<p><em>“And they continued stedfastly in the apostles’ doctrine and fellowship, and in breaking of bread, and in prayers.” — Acts 2:42 (KJV)</em></p>\n<p><em>“And some days after Paul said unto Barnabas, Let us go again and visit our brethren in every city where we have preached the word of the Lord, and see how they do.” — Acts 15:36 (KJV)</em></p>\n</blockquote><p>Every believer was exhorted not to forsake the assembling of themselves together.</p><blockquote>\n<p><em>“Not forsaking the assembling of ourselves together, as the manner of some is; but exhorting one another: and so much the more, as ye see the day approaching.” — Hebrews 10:25 (KJV)</em></p>\n</blockquote><p>This manual translates that charge into a workable, accountable, and measurable system, one where no first-timer is left to chance and no convert is forgotten. It explains how FFM is operated:</p>"
    },
    {
      "c": 0,
      "h": "<div class=\"mn-cont\">The Heart Behind FFM, continued</div><ul>\n<li><p><strong>What we do:</strong> the four stages of messaging and the seven stages of the convert’s journey (Sections One and Two).</p></li>\n<li><p><strong>Who does it:</strong> the TENs, who do the work, supported by a dedicated FFM Team (Section Three).</p></li>\n<li><p><strong>How a first-timer is received</strong> on meeting day (Section Four).</p></li>\n<li><p><strong>How the FFM App captures the work:</strong> registration, messaging, monitoring and accountability (Section Five).</p></li>\n<li><p><strong>How we message, monitor and report</strong> so that the leadership sees one clear picture (Sections Six to Eight).</p></li>\n</ul><p>The manual says how to operate FFM; the app helps us do it, and shows that we have done it.</p>"
    },
    {
      "c": 1,
      "h": "<h2>1.1 BKE: Bring, Keep, Establish</h2><p>FFM belongs to a larger picture. The first concept to hold is <strong>BKE</strong>:</p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Letter</strong></th>\n<th><strong>Meaning</strong></th>\n<th><strong>What it covers</strong></th>\n</tr>\n<tr>\n<th><strong>B</strong></th>\n<th>Bring</th>\n<th>Outreach and evangelism, using whatever medium to reach people.</th>\n</tr>\n<tr>\n<th><strong>K</strong></th>\n<th>Keep</th>\n<th>This is where FFM comes in, together with some other projects and schools. The person who has been brought is kept: received, followed up and held onto.</th>\n</tr>\n<tr>\n<th><strong>E</strong></th>\n<th>Establish</th>\n<th>The kept convert is rooted and established as a citizen of the Nation and an active member of the workforce in a TEN.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><p>BKE sits under the larger umbrella of the <strong>Good-Life Nation’s calling</strong>, which is <strong>soul winning, soul building, soul training and soul sending.</strong> FFM is the working arm of “Keep”: the point where a won soul begins to be built, so that he or she can be trained, established and eventually sent.</p><h2>1.2 The Three Parts of FFM</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Part</strong></th>\n<th><strong>What it is</strong></th>\n<th><strong>Its place in the work</strong></th>\n</tr>\n<tr>\n<th><strong>The Convert</strong></th>\n<th>The first-timer or new convert at the centre of everything we do.</th>\n<th>Everything is measured by what happens to the convert: whether he or she is responsive, participating, committed and growing.</th>\n</tr>\n<tr>\n<th><strong>The Unit (FFM Team)</strong></th>\n<th>A dedicated team of FFM Staff, led by the Deputy FFM Head and the RC Head.</th>\n<th>Welcomes, registers, messages, monitors and follows up in person. Works in support of the TENs (Section Three).</th>\n</tr>\n<tr>\n<th><strong>The App</strong></th>\n<th>The tool the unit works with.</th>\n<th>Registers converts, sends and tracks messages, monitors progress, flags missed follow-up and reports. It is also the representative that shows what is being done (Section Five).</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 1,
      "h": "<h2>1.3 The Manual, the Handbook and the App</h2><p>FFM has an operations manual for the FFM representatives, the FFM Handbook (Teachers &amp; Citizens guide to follow-up) and the FFM app</p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Resource</strong></th>\n<th><strong>What it speaks to</strong></th>\n</tr>\n<tr>\n<th><strong>This Manual</strong></th>\n<th>How to operate FFM.</th>\n</tr>\n<tr>\n<th><strong>The FFM Handbook</strong></th>\n<th>The classroom only: what converts are taught (new birth, the new man, the local church, soulwinning, spiritual disciplines).</th>\n</tr>\n<tr>\n<th><strong>The FFM App</strong></th>\n<th>The tool for registration, messaging, monitoring and accountability. It carries the manual’s process, so that FFM Staff and TENs do not have to rely on memory.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>1.4 The Convert’s Journey</h2><p>Every convert moves through four stages. The first three are taken care of at the point of acknowledgment; the fourth is the entire work of follow-up.</p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Condition</strong></th>\n<th><strong>Meaning</strong></th>\n<th><strong>Taken care of by</strong></th>\n</tr>\n<tr>\n<th><strong>Raw</strong></th>\n<th>A person present in our meeting, not yet known to us by name.</th>\n<th>Stage 1: Acknowledgment</th>\n</tr>\n<tr>\n<th><strong>Identified</strong></th>\n<th>We know who the person is and who brought him or her.</th>\n<th>Stage 1: Acknowledgment</th>\n</tr>\n<tr>\n<th><strong>Registered / Integrated</strong></th>\n<th>The person is recorded in the app and linked to a TEN and to the person who brought him or her.</th>\n<th>Stage 1: Acknowledgment</th>\n</tr>\n<tr>\n<th><strong>Process</strong></th>\n<th>The person is being taken through follow-up: messaging, monitoring and accountability.</th>\n<th>Stages 2 to 7: the Process</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><blockquote><p><strong>The process is where the app becomes useful.</strong></p>\n<p>Acknowledgment gets a person from raw to registered. After that, the process is everything about follow-up, and it is here that the app earns its place: it tells us who has been messaged, who is responding, who is participating and who has gone quiet.</p></blockquote>"
    },
    {
      "c": 1,
      "h": "<h2>1.5 Convert Profiling: Spirit, Soul and Body</h2><p>Every convert is a whole person. From the first contact, FFM builds a simple profile of the typical convert across three areas, so that follow-up fits the person and not just the process. The profile grows as the stages progress and is kept in the app.</p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Area</strong></th>\n<th><strong>What we want to know</strong></th>\n<th><strong>How we care for it</strong></th>\n</tr>\n<tr>\n<th><strong>Spirit</strong></th>\n<th>Is the person born again? Filled with the Holy Spirit and speaking in tongues?, does the person have a teachable spirit and an interest in spiritual things? What is the person’s level of spiritual understanding, and where are the gaps?</th>\n<th>Welcoming prayer; foundational teaching; praying with the convert; building; prayer, bible study and meditation habits.</th>\n</tr>\n<tr>\n<th><strong>Soul</strong></th>\n<th>Background, relationships, mindset and any misinformation; occupation, ambitions, interests, philosophy of life; what the person finds difficult to understand or practise.</th>\n<th>Listening; finding the inroad into the person’s life; patient teaching; making it safe to ask questions.</th>\n</tr>\n<tr>\n<th><strong>Body</strong></th>\n<th>Practical circumstances: daily schedule, is he/she a worker or student, house/work location, health and any practical need that affects the person’s ability to attend and participate.</th>\n<th>Visiting; practical help where possible; scheduling follow-up around the person’s real life</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 2,
      "h": "<p>A convert’s journey has seven stages. The stages are grouped into the three parts of the Process: <strong>Messaging</strong>, <strong>Monitoring</strong> and <strong>Accountability.</strong></p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>#</strong></th>\n<th><strong>Stage</strong></th>\n<th><strong>Part of the Process</strong></th>\n<th><strong>The question it answers</strong></th>\n</tr>\n<tr>\n<th><strong>1</strong></th>\n<th><p>Acknowledgment</p>\n<p>(Raw &gt; Identified &gt; Registered / Integrated)</p></th>\n<th>Done in the Church</th>\n<th>Do we know who this person is and who brought them?</th>\n</tr>\n<tr>\n<th><strong>2</strong></th>\n<th>Appreciation</th>\n<th>Messaging (2 to 4)</th>\n<th>Does the person know they were valued for coming?</th>\n</tr>\n<tr>\n<th><strong>3</strong></th>\n<th>Encouragement</th>\n<th>Messaging (2 to 4)</th>\n<th>Is the person being strengthened to continue?</th>\n</tr>\n<tr>\n<th><strong>4</strong></th>\n<th>Invitation / Meeting Reminder</th>\n<th>Messaging (2 to 4)</th>\n<th>Has the person been invited back, and reminded?</th>\n</tr>\n<tr>\n<th><strong>5</strong></th>\n<th>Participation</th>\n<th>Monitoring (5 to 7)</th>\n<th>Is the person showing up and taking part?</th>\n</tr>\n<tr>\n<th><strong>6</strong></th>\n<th>Commitment</th>\n<th>Monitoring (5 to 7)</th>\n<th>Is the person becoming consistent and adopting our values?</th>\n</tr>\n<tr>\n<th><strong>7</strong></th>\n<th>Growth</th>\n<th>Monitoring (5 to 7)</th>\n<th>Is the person growing, and becoming responsible in a TEN?</th>\n</tr>\n<tr>\n<th><strong>—</strong></th>\n<th>Accountability</th>\n<th>Runs through all stages</th>\n<th>Are the TENs, FFM Staff and leaders doing what they should?</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><p>The four questions below are asked at every stage, so that nothing is left to chance:</p><ul>\n<li><p><strong>Who is responsible?</strong> Every stage has a named owner.</p></li>\n<li><p><strong>What action is taken?</strong> A specific, describable action: a message, a call, a visit, an invitation.</p></li>\n<li><p><strong>When?</strong> Timing is attached to every action, because a follow-up made three weeks late has already lost most of its impact.</p></li>\n<li><p><strong>How is progress measured?</strong> Every stage has a visible marker in the app, so leadership can tell at a glance whether a convert is moving forward, stalled, or has gone quiet.</p></li>\n</ul>"
    },
    {
      "c": 2,
      "h": "<h2>2.1 Stage 1: Acknowledgment</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Purpose</strong></th>\n<th>Make the first-timer feel seen, remembered, valued and genuinely wanted. Take the person from raw to identified to registered.</th>\n</tr>\n<tr>\n<th><strong>Who</strong></th>\n<th>RC Head (acknowledges first-timers in the meeting); FFM Staff (welcome and register); Deputy FFM Head (prayer &amp; monitoring).</th>\n</tr>\n<tr>\n<th><strong>What happens</strong></th>\n<th>The first-timer is acknowledged and addressed in the meeting, gathered at the FFM stand, and registers through the app by a QR code. Details and preferred communication channel are confirmed, the person who brought them is identified, and the person is helped to be born again and filled with the Holy Spirit where needed (Section Four).</th>\n</tr>\n<tr>\n<th><strong>When</strong></th>\n<th>Day 1, the person’s first meeting.</th>\n</tr>\n<tr>\n<th><strong>Marker in the app</strong></th>\n<th>Registered and linked to a TEN and an inviter.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>2.2 Stage 2: Appreciation</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Purpose</strong></th>\n<th>Thank the person for coming, so that the first impression is warm and the person knows they were valued.</th>\n</tr>\n<tr>\n<th><strong>Who</strong></th>\n<th>FFM Staff, through the app; the TEN that brought the person adds a personal touch.</th>\n</tr>\n<tr>\n<th><strong>What happens</strong></th>\n<th>An appreciation message is sent within 24 hours of the visit, thanking the person for attending and inviting them to make The Good-Life Nation their family, their place of meaningful contribution and their place of growth. A warm message sent the next morning accomplishes far more than the same message sent two weeks later.</th>\n</tr>\n<tr>\n<th><strong>When</strong></th>\n<th>Within 24 hours of the first visit.</th>\n</tr>\n<tr>\n<th><strong>Marker in the app</strong></th>\n<th>Appreciation message sent and delivered; response (if any) recorded.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 2,
      "h": "<h2>2.3 Stage 3: Encouragement</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Purpose</strong></th>\n<th>Strengthen the person to continue, build a relationship beyond the first meeting and find common ground.</th>\n</tr>\n<tr>\n<th><strong>Who</strong></th>\n<th>FFM App (messages); the TEN that brought the person (personal contact).</th>\n</tr>\n<tr>\n<th><strong>What happens</strong></th>\n<th>Short, scripture-based messages about God’s love, the value of Bible study and prayer, and the need for fellowship. Personal contact begins: getting to know the person’s background, challenges, occupation and philosophy of life. The first signs of responsiveness are observed (Section Seven).</th>\n</tr>\n<tr>\n<th><strong>When</strong></th>\n<th>Days 2 to 7.</th>\n</tr>\n<tr>\n<th><strong>Marker in the app</strong></th>\n<th>Encouragement messages sent; response level recorded (responsive, low, none) with the reason where known.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>2.4 Stage 4: Invitation and Meeting Reminder</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Purpose</strong></th>\n<th>Make sure the person is invited to the next meeting and reminded in a good time.</th>\n</tr>\n<tr>\n<th><strong>Who</strong></th>\n<th>FFM Staff, through the app; the TEN that brought the person.</th>\n</tr>\n<tr>\n<th><strong>What happens</strong></th>\n<th>An invitation to the next meeting, with a reminder the day before and again on the meeting day, containing essential information only. Where possible the person is invited to meet the TEN on outreach or anagkazo day.</th>\n</tr>\n<tr>\n<th><strong>When</strong></th>\n<th>Before each meeting; repeated for as long as the person is in the Process.</th>\n</tr>\n<tr>\n<th><strong>Marker in the app</strong></th>\n<th>Reminders sent; attendance confirmed or not.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 2,
      "h": "<h2>2.5 Stage 5: Participation</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Purpose</strong></th>\n<th>Move the person from visiting to taking part. Help the convert see the church as home, and the need to be planted in it.</th>\n</tr>\n<tr>\n<th><strong>Who</strong></th>\n<th>The TEN (primary); FFM Staff (monitor and support in person).</th>\n</tr>\n<tr>\n<th><strong>What happens</strong></th>\n<th>A friendly one-on-one check-in on the essence and God’s desire for believers to be in a family, the vision of The Good-Life Nation and our assignment in the Body of Christ. FFM Staff watch attendance and participation, and confirm that the TEN is following up the convert.</th>\n</tr>\n<tr>\n<th><strong>When</strong></th>\n<th>The second visit and the weeks that follow (indicatively Week 2 onward).</th>\n</tr>\n<tr>\n<th><strong>Marker in the app</strong></th>\n<th>Attendance recorded; participation in meetings, outreach and classes recorded; missed follow-up flagged.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>2.6 Stage 6: Commitment</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Purpose</strong></th>\n<th>Move the person from attending meetings to forming spiritual habits, consistent attendance and the values and culture of the family.</th>\n</tr>\n<tr>\n<th><strong>Who</strong></th>\n<th>The TEN (primary); FFM Staff (monitor, support and, where needed, teach in person).</th>\n</tr>\n<tr>\n<th><strong>What happens</strong></th>\n<th>The convert is introduced to the daily practices of prayer, Bible study, meditation, confession, worship and giving, reverence for the anointing and our manner of life. Practical guides are provided, the convert records first wins and testimonies, and feedback is gathered on what is understood and what is hard to practise (Appendix F gives the scriptures).</th>\n</tr>\n<tr>\n<th><strong>When</strong></th>\n<th>Indicatively Weeks 3 to 4.</th>\n</tr>\n<tr>\n<th><strong>Marker in the app</strong></th>\n<th>Consistency of attendance; prayer, Word and giving habits; feedback recorded; first testimonies noted.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 2,
      "h": "<h2>2.7 Stage 7: Growth</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Purpose</strong></th>\n<th>Help the convert make the transition from meeting attendee to disciple: an established citizen of the Nation and an active member of the workforce in a TEN.</th>\n</tr>\n<tr>\n<th><strong>Who</strong></th>\n<th>The TEN (primary); FFM Staff (confirm and report).</th>\n</tr>\n<tr>\n<th><strong>What happens</strong></th>\n<th>The convert is taught that he or she was saved in order to save others, and goes out to practise soulwinning with the TEN on outreach or anagkazo. The convert is recommended for the workforce and, in time, begins to disciple converts of his or her own.</th>\n</tr>\n<tr>\n<th><strong>When</strong></th>\n<th>Indicatively Week 4 and beyond, continuing for as long as it takes.</th>\n</tr>\n<tr>\n<th><strong>Marker in the app</strong></th>\n<th>Participates in outreach/soulwinning; grafted into the workforce; discipling converts of his or her own.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 3,
      "h": "<h2>3.1 The Guiding Principle</h2><blockquote><p><strong>The TENs do the work. FFM supports, observes and holds the work accountable.</strong></p>\n<p>The person who brought a convert is the first and closest follow-up for that convert. FFM Staff play a supporting role to the TENs: they stand behind them with a reliable structure, and they observe how the work is going. They do not take the TEN’s work out of its hands.</p></blockquote><p>For this to work properly, the FFM Team must be <strong>dedicated</strong>: FFM Staff are assigned to the TENs but are <strong>not members of any TEN.</strong> Because they do not belong to a TEN, they can observe each one objectively, and they are not distracted from FFM by TEN duties.</p><h2>3.2 FFM Personnel in Each Royal Chapter</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Head of FFM</strong></th>\n<th>The RC Head.</th>\n</tr>\n<tr>\n<th><strong>Deputy FFM Head</strong></th>\n<th>The Head of the FFM PCA. Primary focus is operational coordination: distributing messages, compiling reports and escalating issues. The Deputy FFM Head has an Assistant.</th>\n</tr>\n<tr>\n<th><strong>FFM Staff</strong></th>\n<th>A dedicated team assigned to the TENs, who are not members of any TEN. Ordinarily at least two FFM Staff are assigned to each TEN; the RC Head may deploy more to TENs that need additional help.</th>\n</tr>\n<tr>\n<th><strong>The TENs</strong></th>\n<th>The members of each TEN, especially the person who brought a convert, are the ones doing the follow-up. They are the main partners of the FFM Staff.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 3,
      "h": "<h2>3.3 The Work of the FFM Staff</h2><p>The work of an FFM Staff member has five parts.</p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>#</strong></th>\n<th><strong>Work</strong></th>\n<th><strong>What it means</strong></th>\n<th><strong>Through</strong></th>\n</tr>\n<tr>\n<th><strong>1</strong></th>\n<th>Welcoming</th>\n<th>Receiving first-timers warmly at the FFM stand and in the reception area.</th>\n<th>In person</th>\n</tr>\n<tr>\n<th><strong>2</strong></th>\n<th>Registering</th>\n<th>Making sure every first-timer is registered, linked to a TEN and to the person who brought them.</th>\n<th>The app</th>\n</tr>\n<tr>\n<th><strong>3</strong></th>\n<th>Messaging</th>\n<th>Sending appreciation, encouragement and invitation messages.</th>\n<th>The app</th>\n</tr>\n<tr>\n<th><strong>4</strong></th>\n<th>Monitoring</th>\n<th>Tracking responsiveness, attendance and growth, and observing the work of the TENs.</th>\n<th>The app</th>\n</tr>\n<tr>\n<th><strong>5</strong></th>\n<th>Follow-up</th>\n<th>Praying with, visiting, helping and perfecting the convert, in person.</th>\n<th>In person</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>3.4 Roles and Responsibilities</h2><h3>The TEN (the person who brought the convert)</h3><ul>\n<li><p>Remain the primary follow-up channel for the converts he or she brings.</p></li>\n<li><p>Confirm the converts on the app every Sunday, and add any convert who is missing (Section Four).</p></li>\n<li><p>Invite, remind and accompany converts to meetings and outreach.</p></li>\n<li><p>Work closely with the FFM Staff. The TEN’s knowledge of the convert is very important for effective follow-up.</p></li>\n</ul><h3>FFM Staff</h3><ul>\n<li><p>Build strong personal relationships with first-timers in a warm, respectful and friendly manner, so that converts feel welcomed, valued, comfortable and not under pressure. This requires FFM Staff to be knowledgeable, passionate about the work, personable and strong in interpersonal skills.</p></li>\n<li><p>Welcome and register first-timers, and make sure details for every meeting are in the app.</p></li>\n<li><p>Send the stage messages and make personal contact through the best channel for each convert.</p></li>\n<li><p>Observe whether the TEN that brought each convert is actually following up, and whether the convert is responsive and why. Record this in the app.</p></li>\n<li><p>Follow up in person where needed: praying, visiting, helping and perfecting.</p></li>\n<li><p>Review the follow-up strategy and the convert’s response after every stage, and adjust.</p></li>\n<li><p>Escalate to the Deputy FFM Head when a convert has not responded after four separate attempts.</p></li>\n<li><p>Attend FFM meetings.</p></li>\n</ul>"
    },
    {
      "c": 3,
      "h": "<h3>Deputy FFM Head</h3><ul>\n<li><p>Lead the welcome of first-timers after their first general meeting and introduce the ministry to them.</p></li>\n<li><p>Pray with first-timers who are not born again and/or do not speak in tongues, so that they are filled and pray in tongues on their first meeting day.</p></li>\n<li><p>Assign at least one FFM representative to a TEN</p></li>\n<li><p>Decide on and distribute messages, compile reports and handle issues escalated by FFM Staff, including converts who are difficult for them to reach.</p></li>\n<li><p>Report to the RC Head on observations from the TENs and suggest follow-up activities.</p></li>\n</ul><h3>RC Head as FFM Head</h3><ul>\n<li><p>Acknowledge and address first-timers in the meeting.</p></li>\n<li><p>Oversee, through the Deputy FFM Head and assistant, adherence to the laid-down strategies.</p></li>\n<li><p>Check the app and the reports to see which trends/strategies are working and which need to change.</p></li>\n<li><p>Meet with the Deputy FFM Head and assistant to review the TEN-based and overall outreach and follow-up strategies for the different meeting days (see 3.6).</p></li>\n</ul><h2>3.5 Responsibilities at a Glance</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Role</strong></th>\n<th><strong>Primary responsibility</strong></th>\n<th><strong>Reports to</strong></th>\n</tr>\n<tr>\n<th><strong>TEN (inviter)</strong></th>\n<th>Brings the convert and does the primary follow-up; confirms converts on the app each Sunday.</th>\n<th>FFM Staff (through the app)</th>\n</tr>\n<tr>\n<th><strong>FFM Staff</strong></th>\n<th>Welcomes, registers, messages, monitors and follows up in person; observes the TEN’s work and reports outcomes.</th>\n<th>Deputy FFM Head</th>\n</tr>\n<tr>\n<th><strong>Deputy FFM Head</strong></th>\n<th>Supervises FFM Staff, assigns converts, compiles reports, handles escalations and provides support.</th>\n<th>RC Head</th>\n</tr>\n<tr>\n<th><strong>RC Head</strong></th>\n<th>Monitors the TENs and FFM personnel across the Royal Chapter, evaluates compiled reports, and adds comments and context.</th>\n<th>Cabinet Office</th>\n</tr>\n<tr>\n<th><strong>Cabinet Office</strong></th>\n<th>Oversees FFM nationwide, sets standards, reviews consolidated reports and drives strategic decisions.</th>\n<th>-</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 3,
      "h": "<h2>3.6 Strategic Review by the RC Head</h2><p>The quality and number of first-timers, and the effectiveness of follow-up, vary from TEN to TEN. The RC Head therefore meets regularly with the Deputy FFM Head and assistant to decide on the best methods for each meeting day. For example:</p><ul>\n<li><p>Some TENs may need to go to their TEN venue areas on Saturdays.</p></li>\n<li><p>Some TENs may need to change partnerships for better results.</p></li>\n<li><p>Some citizens may need to be moved to another TEN for effectiveness.</p></li>\n<li><p>Some TENs may be ready to be split.</p></li>\n</ul>"
    },
    {
      "c": 4,
      "h": "<p>This section describes <strong>Approach A</strong>, the proposed standard for how first-timers are acknowledged, gathered and registered on a meeting day.</p><h2>4.1 The Reception Flow</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Step</strong></th>\n<th><strong>What happens</strong></th>\n<th><strong>Who</strong></th>\n</tr>\n<tr>\n<th><strong>1. Acknowledgment from the pulpit</strong></th>\n<th>The RC Head has a message in the meeting that acknowledges and addresses first-timers, and invites them to the FFM stand.</th>\n<th>RC Head</th>\n</tr>\n<tr>\n<th><strong>2. Gathering at the FFM stand</strong></th>\n<th>First-timers gather at the FFM stand, led by the VIPs, and are addressed by the FFM Team.</th>\n<th>FFM Staff, Deputy FFM Head</th>\n</tr>\n<tr>\n<th><strong>3. The reception hall</strong></th>\n<th>Where possible, first-timers are taken to a hall of its own attached to the auditorium, with a massive screen. A video message addressing them is played (from RPN). After the message, the QR code comes up on the screen.</th>\n<th>FFM Team</th>\n</tr>\n<tr>\n<th><strong>4. Registration</strong></th>\n<th>First-timers scan the QR code and complete their details in the app.</th>\n<th>First-timer, with FFM Staff on hand to help</th>\n</tr>\n<tr>\n<th><strong>5. Welcome and prayer</strong></th>\n<th>The Deputy FFM Head briefly explains the new birth and the infilling of the Holy Spirit and prays with those who are not born again or do not yet speak in tongues (see Appendix E).</th>\n<th>Deputy FFM Head</th>\n</tr>\n<tr>\n<th><strong>6. Assignment</strong></th>\n<th>FFM Staffs are assigned to TENs; the app links the first-timer to a TEN and to the person who brought them.</th>\n<th>Deputy FFM Head</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><blockquote><p><strong>Where there is no separate hall yet</strong></p>\n<p>The dedicated hall and large screen are the goal. Until a venue can provide them, the same flow is followed at the FFM stand, with the message delivered by the RC Head or a pre-recorded video, and the QR code displayed on a screen or a printed board.</p></blockquote>"
    },
    {
      "c": 4,
      "h": "<h2>4.2 Confirming Who Brought Each Convert</h2><p>Some converts do not know the name of the person who invited them. To make sure no convert goes unlinked:</p><blockquote>\n<p><strong>1.</strong> After the first-timers have been registered through the QR code, every TEN visits the app to confirm their converts.</p>\n<p><strong>2.</strong> If a TEN does not see its convert’s name in the app, it has the option of <strong>adding the convert’s name</strong> itself.</p>\n<p><strong>3.</strong> FFM Staff reconcile any convert who still has no inviter or TEN, and assign the convert to a TEN.</p>\n</blockquote><p>This also gives each Royal Chapter a clear count of converts per TEN (Section Five).</p><h2>4.3 Outreach Days</h2><p>On outreach days the names of the converts are shared among the FFM Staff. Each FFM Staff member then:</p><ul>\n<li><p>reaches out to the converts assigned to him or her and follows them up;</p></li>\n<li><p>observes whether the person who brought each convert is actually doing any work on that convert;</p></li>\n<li><p>tells whether the convert is responsive or not, and why; and</p></li>\n<li><p>records these observations in the app under FFM Observation (Section Five).</p></li>\n</ul>"
    },
    {
      "c": 5,
      "h": "<p>The app is the tool of FFM. It is also, in a sense, the representative of the ministry, because it can show what is being done. Every piece of the process in this manual feeds into the app, and the app is where the manual is made practical.</p><h2>5.1 What the App Attends To</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Function</strong></th>\n<th><strong>What the app does</strong></th>\n<th><strong>Manual stages</strong></th>\n</tr>\n<tr>\n<th><strong>1. Registration</strong></th>\n<th>Registers each convert by QR code; records details and preferred channel; links the convert to a TEN and an inviter; shows the number of converts per TEN; lets TENs confirm or add their converts each Sunday.</th>\n<th>Stage 1</th>\n</tr>\n<tr>\n<th><strong>2. Messaging</strong></th>\n<th>Holds the message sequence and sends or schedules the appreciation, encouragement and invitation/reminder messages; records delivery and responses.</th>\n<th>Stages 1 to 4</th>\n</tr>\n<tr>\n<th><strong>3. Monitoring</strong></th>\n<th>Tracks attendance, responsiveness, participation, commitment and growth; carries the FFM Observation and Reporting option; flags missed follow-up.</th>\n<th>Stages 5 to 7</th>\n</tr>\n<tr>\n<th><strong>4. Accountability and Feedback</strong></th>\n<th>Shows what each TEN, FFM Staff member and leader has done; carries reports and comments up the chain; gives feedback.</th>\n<th>All stages</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>5.2 Registration</h2><ul>\n<li><p>Registration is by QR code, scanned in the reception area on meeting day.</p></li>\n<li><p>The registration part of the app must be able to show the <strong>number of converts per TEN.</strong></p></li>\n<li><p>Every TEN confirms its converts in the app every Sunday and may add a convert that is not listed (see 4.2).</p></li>\n<li><p>A convert is not “registered / integrated” until he or she is linked to a TEN and an inviter.</p></li>\n</ul>"
    },
    {
      "c": 5,
      "h": "<h2>5.3 Messaging</h2><p>The app holds the four stages of messaging and the sample sequence (Section Six and Appendix C), so that messages reach converts on time and in the right order, and so that delivery and response are recorded.</p><h2>5.4 Monitoring</h2><ul>\n<li><p>The app tracks every convert’s position in the seven stages, together with responsiveness, attendance, participation, prayer, Bible study, meditation and giving where these are reported.</p></li>\n<li><p><strong>FFM Observation and Reporting</strong> sits under monitoring. It is where FFM Staff record what they observe: whether the convert is responsive or not and why, and whether the TEN that brought the convert is following up.</p></li>\n<li><p><strong>The app flags missed follow-up.</strong> When a stage’s action has not been done in time, or a convert has gone quiet, the app flags it to the FFM Staff, the Deputy FFM Head and the RC Head, so that no one has to notice by chance.</p></li>\n</ul><h2>5.5 Accountability and Feedback</h2><p>The app is the basis for accountability (Section Eight). It makes visible whether converts are moving through the stages, whether TENs are doing the work and whether FFM Staff are doing their part, and it carries the reports and comments from level to level.</p><h2>5.6 The Manual Feeds the App</h2><p>The app must make provision for this manual: how to operate FFM. Concretely, the manual should carry the stage definitions (Section Two), the roles and escalation rules (Section Three), the reception flow (Section Four), the message sequence (Section Six), the discussion guide (Section Seven), the reporting template (Section Eight) and the checklists in Appendix D, so that a worker can find what to do next from within the app.</p>"
    },
    {
      "c": 6,
      "h": "<p>FFM messages are structured communications designed to welcome, plant and establish converts in the Nation. They are not generic broadcasts; they are carefully sequenced touchpoints. Messaging covers the three stages: Appreciation, Encouragement and Invitation.</p><h2>6.1 The Three Message Stages</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Stage</strong></th>\n<th><strong>What the message does</strong></th>\n<th><strong>Timing</strong></th>\n<th><strong>Tone</strong></th>\n</tr>\n<tr>\n<th></th>\n<th></th>\n<th></th>\n<th></th>\n</tr>\n<tr>\n<th><strong>1. Appreciation</strong></th>\n<th>Appreciate the person for coming and for being with us.</th>\n<th>Within 24 hours</th>\n<th>Warm, grateful</th>\n</tr>\n<tr>\n<th><strong>2. Encouragement</strong></th>\n<th>Strengthens the person with God’s love, the Word, prayer and fellowship.</th>\n<th>Days 2 to 7</th>\n<th>Uplifting, scripture-based</th>\n</tr>\n<tr>\n<th><strong>3. Invitation / Reminder</strong></th>\n<th>Invites the person to the next meeting and reminds them.</th>\n<th>Day before and meeting day</th>\n<th>Brief, inviting</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>6.2 Begin Immediately</h2><p>The first point of contact happens within twenty-four hours of the person’s first visit. Prompt communication reinforces the positive experience, communicates genuine care before the initial impression fades, and reaches the person before competing priorities or discouragement set in.</p><h2>6.3 A Dedicated Content Team</h2><p>Message quality will not depend on which FFM Staff member has time to write something. The content team is responsible for writing messages, reviewing content, scheduling delivery, updating materials and maintaining consistency. This ensures quality and consistency with our teachings, and frees FFM Staff to focus on forging relationships and discipling rather than composing messages.</p>"
    },
    {
      "c": 6,
      "h": "<h2>6.4 Creating Messages with Digital Tools</h2><p>The team should make use of AI-assisted tools, including the Gemini feature on YouTube, to extract useful lines and quotes from messages uploaded on the ministry’s channel, and to help draft follow-up messages that align with RPN’s teachings.</p><ul>\n<li><p>Messages must be clear and practical, not repetitive or too long.</p></li>\n<li><p>Both WhatsApp and SMS must be considered, with SMS remaining important where network quality or app access is limited.</p></li>\n<li><p>The app supports tracking of first-timers, attendance and follow-up outcomes.</p></li>\n</ul><h2>6.5 Multiple Communication Channels</h2><p>Different people respond to different channels. Some answer WhatsApp instantly but never pick up a call; others value a face-to-face visit. Follow-up draws on WhatsApp, phone calls, SMS, email, physical visits and face-to-face meetings. Combining them, rather than relying on one, greatly increases the chances of reaching the first-timer. The convert’s preferred channel is recorded at registration.</p><h2>6.6 A Progressive Message Sequence</h2><p>Each message builds on the one before it, forming a pathway to discipleship rather than a string of unconnected messages. The sample sequence moves from welcome and appreciation, through God’s love and salvation, the importance of Bible study and prayer, and fellowship with the saints, to spiritual growth and an invitation to deeper commitment. Appendix C gives a full sample built on the three stages.</p>"
    },
    {
      "c": 6,
      "h": "<h2>6.7 Meeting Reminders (Stage 3)</h2><ul>\n<li><p>Be sent one day before meetings and again on the meeting day.</p></li>\n<li><p>Include essential meeting information only.</p></li>\n<li><p>Encourage attendance without overwhelming the convert.</p></li>\n</ul><p>Consistent, well-timed reminders measurably improve participation, but reminders that arrive too late, too early or too often lose their effectiveness.</p><h2>6.8 Two-Way Communication</h2><p>Messages should invite feedback rather than being one-way broadcasts. Converts should be encouraged to ask questions, confirm attendance and share what they learnt from meetings. This two-way pattern builds stronger relationships and turns FFM messages into a tool for influence.</p><h2>6.9 Every Message Serves the Follow-Up Goal</h2><p>No message exists merely to fill a schedule. Every message moves the convert one step closer to Christ being formed in them, becoming rooted in the vision, becoming consistent in and participating actively in meetings, and becoming established in the Nation’s values. A message that does not serve one of these outcomes does not belong in the sequence.</p>"
    },
    {
      "c": 7,
      "h": "<p>Monitoring covers Stages 5 to 7: Participation, Commitment and Growth. Once a convert is registered and has been messaged, the work is to monitor: to see whether the person is participating, committing and growing, and to step in, in person, when he or she is not.</p><h2>7.1 What We Monitor</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Area</strong></th>\n<th><strong>What we look for</strong></th>\n</tr>\n<tr>\n<th><strong>Attendance</strong></th>\n<th>Is the person coming to meetings consistently?</th>\n</tr>\n<tr>\n<th><strong>Responsiveness</strong></th>\n<th>Does the person reply, pick up and engage? If not, why?</th>\n</tr>\n<tr>\n<th><strong>Participation</strong></th>\n<th>Is the person taking part in meetings, outreach and classes?</th>\n</tr>\n<tr>\n<th><strong>Spiritual habits</strong></th>\n<th>Bible study, meditation and prayer life.</th>\n</tr>\n<tr>\n<th><strong>Giving</strong></th>\n<th>Is the person learning and practising the culture of giving?</th>\n</tr>\n<tr>\n<th><strong>The TEN’s work</strong></th>\n<th>Is the person who brought the convert following up and supporting?</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><p>Anyone who begins to go quiet or becomes inactive should receive immediate, deliberate attention. The app flags such converts so that they are not allowed to drift before someone finally notices.</p><h2>7.2 Reading a Convert’s Response</h2><p>FFM Staff observe the convert’s attitude towards spiritual things, whether he or she has a teachable spirit, and the level of interest, and record whether the convert is responsive or not, and why.</p><h3>If the response is low</h3><p>A low response after first contact may be caused by external factors such as an unwholesome background, bad relationships or misinformation. Look for an <strong>inroad</strong>: an event in the person’s life that can help explain spiritual things. It could be a memorable experience, a personal ambition, a job, a profession, a favourite sport, a belief system or a course of study. Plan how to bring the truth to the person through that inroad, and make another contact at a convenient time, before or on the next meeting day.</p>"
    },
    {
      "c": 7,
      "h": "<h3>If the response is high</h3><p>Build on the message of the first meeting. Get to know the convert’s daily schedule and very briefly introduce daily Bible reading, prayer moments, soulwinning and disciple-making. Invite the convert to join the TEN on outreach day, and use the opportunity to whet the appetite for more in Christ and to teach the convert how to enjoy his or her inheritance. The aim is also to have the convert present at the next meeting.</p><h2>7.3 In-Person Follow-up</h2><p>Follow-up through the app is not enough. The FFM Staff’s in-person work has four parts: <strong>praying</strong> with the convert, <strong>visiting</strong>, <strong>helping</strong> and <strong>perfecting.</strong> Physical contact is a central part of the process, not an occasional alternative to phone calls and messages.</p><ul>\n<li><p><strong>Outreach and follow-up days.</strong> FFM Staff make full use of dedicated outreach and follow-up days to visit converts, check on them and build meaningful relationships.</p></li>\n<li><p><strong>Anagkazo times.</strong> FFM Staff either go out to meet converts directly or prepare converts to arrive early for meetings, and use that time to answer questions and strengthen their connection before the meeting begins.</p></li>\n<li><p><strong>A team TENs can depend on.</strong> When a TEN has a convert who needs clarification on concepts, our values or our manner of life, the FFM Staff steps in, maintains consistent contact, meets with the convert physically and helps the convert become more rooted, established and committed.</p></li>\n<li><p><strong>Nobody left unattended.</strong> Every convert assigned for follow-up receives intentional attention and personal engagement. This keeps converts growing progressively, rather than receiving one burst of attention that fades after the first week.</p></li>\n</ul>"
    },
    {
      "c": 7,
      "h": "<h2>7.4 The Discussion Guide</h2><p>The discussion guide removes guesswork and gives every FFM Staff member confidence to lead a meaningful conversation. It gives conversation objectives, relevant scriptures, questions to ask and practical actions, so that the quality of a convert’s follow-up does not depend on which person is assigned.</p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Stage</strong></th>\n<th><strong>Conversation objective</strong></th>\n<th><strong>Where to find the material</strong></th>\n</tr>\n<tr>\n<th><strong>1. Acknowledgment</strong></th>\n<th>Make the person feel seen and wanted; find out whether the person is born again, filled with the Holy Spirit and speaks in tongues.</th>\n<th>Appendix E (checklist and prayer)</th>\n</tr>\n<tr>\n<th><strong>2 to 3. Appreciation / Encouragement</strong></th>\n<th>Build a relationship and common ground. Learn the person’s background, challenges, occupation and philosophy of life. Note gaps in spiritual understanding to tailor the next conversation.</th>\n<th>Section 7.2</th>\n</tr>\n<tr>\n<th><strong>5. Participation</strong></th>\n<th>Do not assume that excitement about the first meeting will produce consistency. Focus on God’s plan for the person’s life, the TGN as a family, and the vision.</th>\n<th>Appendix F.1; F.4 (Topic Three)</th>\n</tr>\n<tr>\n<th><strong>6. Commitment</strong></th>\n<th>Move the person from attending to forming spiritual habits: prayer, Word, meditation, confession, worship, giving and reverence for the anointing.</th>\n<th>Appendix F.2</th>\n</tr>\n<tr>\n<th><strong>7. Growth</strong></th>\n<th>Help the person become a disciple: Explain why we attend all meetings, why we were saved to save others, and how to take a place in the workforce.</th>\n<th>Appendix F.3; F.4 (Topic Four)</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h3>The guide is a framework, not a script</h3><p>The discussion guide gives direction and ensures that important areas are covered, but it must never replace the FFM Staff member’s ability to listen, observe, discern and respond to the individual. Every convert comes from a different background and struggles with different things.</p><ul>\n<li><p><strong>Lean on the Holy Spirit.</strong> He guides what to ask, what to address, what to emphasise and even when to move beyond the prepared structure.</p></li>\n<li><p><strong>Listen for what is not in the guide.</strong> The absence of an issue from the guide does not mean it should be ignored.</p></li>\n<li><p><strong>Do not force the conversation back to the structure</strong> when the Holy Spirit brings something else to your attention.</p></li>\n</ul>"
    },
    {
      "c": 7,
      "h": "<div class=\"mn-cont\">The guide is a framework, not a script, continued</div><p>The guide provides the structure; the convert provides the context; and the Holy Spirit provides the wisdom to minister to that context. A successful conversation is measured not by how many questions were asked but by how well the FFM Staff member understood the convert and helped him or her become more rooted, established and committed.</p><h3>Feedback questions</h3><p>Feedback is part of every stage. We are not looking for perfect answers; we want to know whether converts are understanding, practising and growing in the values and culture of TGN. Create an environment where it is safe to say “I don’t understand”, and tell the convert: <em>“You are allowed to ask questions. Asking questions does not mean you are rebellious. We want you to understand why we do what we do.”</em></p><ul>\n<li><p>Did you have your morning devotion today?Did you speak in tongues?. How was the experience?. Did you also study your bible or rhema note?</p></li>\n<li><p>How was the last meeting, and what did you understand from the message? Or have you gone back to it? (here the worker, can allow the convert talk, and also talk about, his or her observations about the converts participation in meeting, giving the convert a better understanding of why we do what we do- Here you can also talk about the importance of having a rhema note and taking notes in church)</p></li>\n<li><p>Do you have a spiritual growth routine?( This is to help the convert see the importance of forming spiritual habits that allow for growth)</p></li>\n<li><p>What have you practised recently?</p></li>\n<li><p>What is one aspect of your life you really want to improve on?</p></li>\n<li><p>Is there anything that we do in TGN that you feel you don't quite understand yet?</p></li>\n<li><p>Is there anything you will like us to join you in prayer for?</p></li>\n</ul><p>Do not rush through the questions. Sometimes the most important information comes from a simple statement such as “I understand what you’re saying, but I don’t really know how to do it.” That tells you that the person needs practice, not another teaching.</p><p><strong>Relationship Building Questions</strong></p><p>How are you doing personally?</p><p>What do you do for a living?</p><p>What does a typical day look like for you?</p><p>Are you originally from this city or did you relocate here?</p><p>What are some things you are passionate about?</p><p>How do you usually spend your weekends?</p><p>Do you have any hobbies or interests?</p><p>Tell me something interesting about yourself that most people don't know.</p><p>What has been the most exciting thing that happened to you recently?</p><p>Is there anything you've been dealing with that you would like someone to talk about?</p>"
    },
    {
      "c": 7,
      "h": "<div class=\"mn-cont\">Feedback questions, continued</div><p>What has been taking most of your attention recently?</p><p>What is one thing you are looking forward to?</p><p>How do you normally handle difficult moments?</p><p>What makes you feel appreciated by people?</p><p>How would you describe your walk with God?</p><p>Have you been attending church before now?</p><p>What do you enjoy most about your relationship with God?</p><p>Is there any area of your spiritual life where you desire growth?</p><p>What has been your biggest challenge in your Christian journey?</p><p>Do you have a personal Bible study or prayer routine?</p><p>What are some things you are trusting God for?</p><p>Are there any personal goals you are currently working towards?</p><h2>7.5 Observing the TENs</h2><p>Part of monitoring is to observe the person who brought the convert. FFM Staff note, in the app, whether the TEN has made contact, how recently, and what the convert’s response was. Where a TEN is not following up, FFM Staff encourage and support the TEN and, where needed, escalate through the Deputy FFM Head to the RC Head. FFM Staff must work closely with the TEN’s members; their input is important for sufficient knowledge of the convert.</p><h2>7.6 When a Convert Does Not Respond</h2><blockquote>\n<p><strong>1.</strong> FFM Staff make up to <strong>four separate attempts</strong> to reach the convert, using different channels and times.</p>\n<p><strong>2.</strong> If there is still no response, the FFM Staff member escalates to the Deputy FFM Head, who handles converts who are difficult to reach.</p>\n<p><strong>3.</strong> The Deputy FFM Head reports patterns to the RC Head, who decides on further action.</p>\n</blockquote>"
    },
    {
      "c": 7,
      "h": "<h2>7.7 Relationship-Based Follow-up</h2><p>Follow-up must extend beyond the sending of messages. <em>People don’t care how much you know until they know how much you care</em> (RPN). FFM Staff are trained to build genuine relationships through listening, encouragement, prayer and personal care. People are retained through meaningful relationships as much as through meetings and messages.</p>"
    },
    {
      "c": 8,
      "h": "<p>Accountability is the third part of the Process. It answers one question at every level: is what should be done being done? A consolidated reporting system gives leadership one complete picture of what is happening across the Royal Chapters, rather than fragments scattered across TENs and partnerships.</p><h2>8.1 Three Layers of Accountability</h2><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Layer</strong></th>\n<th><strong>What is checked</strong></th>\n<th><strong>How it is seen</strong></th>\n</tr>\n<tr>\n<th><strong>The convert</strong></th>\n<th>Is the convert responsive, participating, committed and growing?</th>\n<th>Stage markers and monitoring data in the app.</th>\n</tr>\n<tr>\n<th><strong>The TEN</strong></th>\n<th>Is the person who brought the convert following up?</th>\n<th>FFM Observation; missed follow-up flags; confirmation of converts each Sunday.</th>\n</tr>\n<tr>\n<th><strong>The FFM Team</strong></th>\n<th>Are FFM Staff messaging, monitoring and following up as they should?</th>\n<th>App activity; reports to the Deputy FFM Head; RC Head review.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><h2>8.2 An Integrated Reporting System</h2><p>Rather than maintaining separate reports for attendance, follow-up calls and so on, all relevant information is combined into a single reporting structure inside the app. This reduces duplication and the burden of filling in several overlapping forms, and makes the information easier to analyse as a whole.</p><h2>8.3 A Standard Reporting Template</h2><p>Every TEN is reported on in the same format. The template (Appendix B) captures the number of first-timers, the number contacted, the number responding, the number attending, the number retained, challenges encountered and recommendations. A single shared template turns many individual reports into one comparable body of data, including the number of converts per TEN.</p>"
    },
    {
      "c": 8,
      "h": "<h2>8.4 Multi-Level Report Review</h2><p>Reports flow up the FFM hierarchy, with review and comment at each level until they reach the Cabinet Office:</p><blockquote>\n<p><strong>1.</strong> FFM Staff record what they learn from direct contact with converts and TENs in the app.</p>\n<p><strong>2.</strong> FFM Staff submit their report to the Deputy FFM Head.</p>\n<p><strong>3.</strong> The Deputy FFM Head reviews what FFM Staff have recorded, checks for accuracy and compiles the Royal Chapter report.</p>\n<p><strong>4.</strong> The RC Head evaluates the compiled reports and adds comments and context.</p>\n<p><strong>5.</strong> The Cabinet Office receives the final, reviewed reports.</p>\n</blockquote><p>Each level is a quality checkpoint, catching errors and adding context, so that what reaches the Cabinet Office is accurate and useful rather than raw, unfiltered data.</p><h2>8.5 Timely Reporting</h2><p>Reports are only valuable when they arrive when they are needed. A weekly reporting schedule must be honoured at every level. Consistent, on-time reporting lets leadership monitor trends, identify weaknesses before they become entrenched, and make timely decisions rather than reactive ones.</p><h2>8.6 Challenges and Recommendations</h2><p>A report that is only a list of numbers says what happened but not why. Every report must also explain why challenges occurred, what solutions were attempted, what support is required and what is recommended. This turns a report from a record-keeping exercise into a decision-making tool.</p>"
    },
    {
      "c": 9,
      "h": "<p>Every element in this manual works together as a single, continuous cycle:</p><blockquote>\n<p><strong>1.</strong> <strong>Bring.</strong> A first-timer is brought and, on meeting day, is acknowledged, addressed and registered through the QR code (Stage 1). The TEN confirms the convert in the app.</p>\n<p><strong>2.</strong> <strong>Message.</strong> Within twenty-four hours the convert is thanked (Stage 2), then encouraged (Stage 3) and invited and reminded (Stage 4), using the progressive message sequence.</p>\n<p><strong>3.</strong> <strong>Monitor.</strong> The TEN follows up the convert while the FFM Staff monitor participation, commitment and growth (Stages 5 to 7), watching not only whether messages were sent but whether the person is truly engaging: reading, responding, attending, praying and growing.</p>\n<p><strong>4.</strong> <strong>Follow up in person.</strong> Where needed, FFM Staff pray, visit, help and perfect.</p>\n<p><strong>5.</strong> <strong>Account.</strong> FFM Staff report to the Deputy FFM Head, who compiles the information for the RC Head; the RC Head evaluates the reports for every TEN and adds comments; and the Cabinet Office receives the consolidated report.</p>\n<p><strong>6.</strong> <strong>Adjust.</strong> Decisions and strategy adjustments are fed back down through the same structure.</p>\n</blockquote><p>This cycle repeats continuously. It is this rhythm (acknowledgment, a structured journey, honest monitoring and multi-level accountability feeding back into better decisions) that turns this manual from a set of good ideas into a living, accountable ministry system. Everyone who picks up a phone to call a convert is not merely completing a task; they are taking part in the same pursuit Christ modelled when He left the ninety-nine for the one. Let every level of this ministry carry out its part as a highly privileged assignment, not as routine administration.</p>"
    },
    {
      "c": 10,
      "h": "<div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>#</strong></th>\n<th><strong>Stage</strong></th>\n<th><strong>Timeframe</strong></th>\n<th><strong>Objective</strong></th>\n<th><strong>Primary action</strong></th>\n</tr>\n<tr>\n<th><strong>1</strong></th>\n<th>Acknowledgment</th>\n<th>Day 1</th>\n<th>Make the first-timer feel seen and valued; raw to registered.</th>\n<th>Pulpit acknowledgment; FFM stand; QR registration; welcome prayer.</th>\n</tr>\n<tr>\n<th><strong>2</strong></th>\n<th>Appreciation</th>\n<th>Within 24 hours</th>\n<th>Thank the person for coming.</th>\n<th>Appreciation message; first personal contact.</th>\n</tr>\n<tr>\n<th><strong>3</strong></th>\n<th>Encouragement</th>\n<th>Days 2 to 7</th>\n<th>Strengthen resolve to continue; build a relationship.</th>\n<th>Scripture-based messages; personal follow-up; find the inroad.</th>\n</tr>\n<tr>\n<th><strong>4</strong></th>\n<th>Invitation / Reminder</th>\n<th>Before each meeting</th>\n<th>Get the person to the next meeting.</th>\n<th>Invitation; reminder the day before and on the meeting day.</th>\n</tr>\n<tr>\n<th><strong>5</strong></th>\n<th>Participation</th>\n<th>Week 2 onward</th>\n<th>Move from visiting to ensuring participation and helping the convert see the church as family.</th>\n<th>One-on-one or small-group check-in; attendance monitored; join outreach day.</th>\n</tr>\n<tr>\n<th><strong>6</strong></th>\n<th>Commitment</th>\n<th>Weeks 3 to 4</th>\n<th>Consistency; spiritual habits; family values.</th>\n<th>Introduce prayer, Word, meditation and giving; foundational class (e.g. First-Principles Class); feedback.</th>\n</tr>\n<tr>\n<th><strong>7</strong></th>\n<th>Growth</th>\n<th>Week 4 and beyond</th>\n<th>Established in a TEN; a disciple and soulwinner.</th>\n<th>Introduction to outreach and anagkazo; recommend for the workforce.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 11,
      "h": "<div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Field</strong></th>\n<th><strong>Description</strong></th>\n</tr>\n<tr>\n<th><strong>Reporting period</strong></th>\n<th>The week or month the report covers.</th>\n</tr>\n<tr>\n<th><strong>Royal Chapter</strong></th>\n<th>The reporting unit submitting the information.</th>\n</tr>\n<tr>\n<th><strong>TEN</strong></th>\n<th>The TEN the figures refer to (one report line per TEN).</th>\n</tr>\n<tr>\n<th><strong>Number of converts</strong></th>\n<th>Total first-timers and converts recorded for this TEN in the period.</th>\n</tr>\n<tr>\n<th><strong>Number contacted</strong></th>\n<th>How many received first contact within the target window.</th>\n</tr>\n<tr>\n<th><strong>Number responding</strong></th>\n<th>How many engaged in return (replied, called back, attended).</th>\n</tr>\n<tr>\n<th><strong>Number attending</strong></th>\n<th>How many attended subsequent meetings.</th>\n</tr>\n<tr>\n<th><strong>Number retained</strong></th>\n<th>How many remain active at the end of the period.</th>\n</tr>\n<tr>\n<th><strong>TEN follow-up observed</strong></th>\n<th>Whether the TENs are following up on their converts, as observed by FFM Staff.</th>\n</tr>\n<tr>\n<th><strong>Challenges encountered</strong></th>\n<th>Specific obstacles faced during follow-up.</th>\n</tr>\n<tr>\n<th><strong>Recommendations</strong></th>\n<th>Suggested improvements or support needed.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div>"
    },
    {
      "c": 12,
      "h": "<p><em>Sample messages for each stage. Replace the bracketed fields with the convert’s details.</em></p><h3>Stage 1: Appreciation: Thank you for coming</h3><p><em>“Hi [Name], it was wonderful having you with us on Sunday! We’re so glad you came and we would love to have you back. If you have any questions, please do not hesitate to reach out. — [Worker Name], The Good-Life Nation”</em></p><h3>Stage 2: Encouragement: God’s love and salvation</h3><p><em>“Hello [Name], just checking on you today. Did you know God’s love for you isn’t based on anything you’ve done, but on who He is? “For God so loved the world, that he gave his only begotten Son” (John 3:16). We are praying for you!”</em></p><h3>Stage 3: Invitation: Meeting reminder</h3><p><em>“Hi [Name], we can’t wait to see you again this [meeting day]! Service starts at [time] at [location]. Let us know if you need directions; we will be glad to help.”</em></p><h3>Stage 4: Encouragement: Bible study and prayer</h3><p><em>“Hello [Name], one of the best gifts you can give yourself is a few minutes each day in God’s Word and in prayer. Even five minutes a day can make a real difference. We would like to introduce you to a simple Bible reading plan to get you started.”</em></p><h3>Stage 5: Invitation: Meeting reminder (day before)</h3><p><em>“Hi [Name], see you tomorrow! We’re looking forward to having you with us again for a glorious time in God’s presence at [time] at [venue].”</em></p><h3>Stage 6: Encouragement: Church family and fellowship</h3><p><em>“Hi [Name], you’re not just a visitor to us; you’re family! We’d love to connect with you at our expansion nation meeting, where you can grow alongside others. Looking forward to seeing you.”</em></p><h3>Stage 7: Invitation: Meeting reminder (meeting day)</h3><p><em>“Hi [Name], another wonderful Sunday is almost here! We would love to see you again at [time] at [location].”</em></p>"
    },
    {
      "c": 12,
      "h": "<h3>Stage 8: Commitment: Spiritual growth</h3><p><em>“Hi [Name], how have you been faring in your walk with God lately? We have a foundational class starting soon that will help you grow with confidence. A seat has been reserved for you.”</em></p><h3>Stage 9: Growth: Invitation to deeper commitment</h3><p><em>“Hello [Name], we’ve loved watching you grow these past few weeks! Is there an area of ministry you’d be interested in serving in, or a question about faith you’d like to talk through? We’d love to walk that next step with you.”</em></p>"
    },
    {
      "c": 13,
      "h": "<blockquote>\n<p>☐ Has every first-timer been registered in the app within 24 hours (raw to registered)?</p>\n<p>☐ Has every TEN confirmed its converts on the app, and added any missing names?</p>\n<p>☐ Has every registered first-timer been linked to a TEN and an inviter?</p>\n<p>☐ Have the appreciation message been sent within the target window?</p>\n<p>☐ Are the stage markers up to date for every convert in the app?</p>\n<p>☐ Have engagement indicators (read, responded, attended) been tracked, not just message delivery?</p>\n<p>☐ Have FFM Staff recorded their observation of whether each TEN is following up, and whether the convert is responsive and why?</p>\n<p>☐ Have missed-follow-up flags been addressed?</p>\n<p>☐ Have people who have gone quiet been identified and given immediate attention?</p>\n<p>☐ Has the Deputy FFM Head reviewed and compiled reports on schedule?</p>\n<p>☐ Have RC Heads evaluated compiled reports and added comments?</p>\n<p>☐ Have challenges and recommendations been documented alongside the statistics?</p>\n<p>☐ Has the Cabinet Office received consolidated reports on the fixed schedule?</p>\n</blockquote>"
    },
    {
      "c": 14,
      "h": "<h2>Meeting-day checklist</h2><blockquote>\n<p>☐ First-timers acknowledged and addressed from the pulpit by the RC Head.</p>\n<p>☐ First-timers gathered at the FFM stand (or reception hall) and addressed by the FFM Team.</p>\n<p>☐ Video message played; QR code displayed.</p>\n<p>☐ First-timers registered in the app; contact details and preferred channel confirmed.</p>\n<p>☐ Inviter and TEN identified (or flagged for confirmation by the TENs).</p>\n<p>☐ Welcome completed; first-timers asked whether they are born again, filled with the Holy Spirit and speak in tongues; prayer made where needed.</p>\n</blockquote><h2>Welcome prayer</h2><p>Before prayer, find out where the first-timer stands. Ask: (a) Are you born again? (b) Are you filled with the Holy Spirit? (c) Do you speak in tongues? Then lead those who need it in the prayer below, which is the salvation prayer used in the Good-Life Praise meeting (August 2026).</p><blockquote>\n<p><em>“O Lord God, I believe that You love me and that You offered Your Son Jesus Christ in my stead, who was offered for my offenses and was raised back to life for my justification. Today I ask for the Lord Jesus to be my Savior. I ask for the remission of sins of my soul. I ask for eternal life for my spirit. And by faith, I receive the remission of sins of my soul. I receive eternal life for my spirit. And I declare I am born again. I declare the life of God is come into my spirit. I declare I now belong in the family of God. And so I ask You, Father, come and place Your mark of ownership on me by the baptism of the Holy Spirit. Holy Spirit, today I become a member of the family of God. I ask for Your presence in my life with the evidence of speaking in tongues. In Jesus’ name. I’m born again. I have eternal life, and I receive the baptism of the Holy Spirit with the evidence of speaking in tongues. Amen.”</em></p>\n</blockquote><p>Then invite them to open their mouth and pray in the Spirit (Psalm 81:10).</p>"
    },
    {
      "c": 15,
      "h": "<h2>F.1 Participation: God’s Plan for Their Lives</h2><p>Do not assume that visible excitement about the first meeting will automatically produce consistency. Conversations with the convert from this week will focus on God's plan for their lives, using the scriptures below:</p><blockquote>\n<p><strong>Jeremiah 29:11</strong><em>—</em> For I know the thoughts that I think toward you, saith the Lord, thoughts of peace, and not of evil, to give you an expected end.</p>\n<p><strong>1 Samuel 2:8</strong><em>—</em> He raiseth up the poor out of the dust, and lifteth up the beggar from the dunghill, to set them among princes, and to make them inherit the throne of glory: for the pillars of the earth are the Lord's, and he hath set the world upon them.</p>\n<p><strong>Psalm 35:27</strong> <em>—</em> Let them shout for joy, and be glad, that favour my righteous cause: yea, let them say continually, Let the Lord be magnified, which hath pleasure in the prosperity of his servant.</p>\n<p><strong>1 Peter 3:9</strong><em>—</em> Not rendering evil for evil, or railing for railing: but contrariwise blessing; knowing that ye are thereunto called, that ye should inherit a blessing.</p>\n<p><strong>Galatians 3:29</strong><em>—</em> And if ye be Christ's, then are ye Abraham's seed, and heirs according to the promise.</p>\n<p><strong>1 Corinthians 3:21</strong><em>—</em> Therefore let no man glory in men. For all things are yours.</p>\n</blockquote><h2>F.2 Commitment: Spiritual Disciplines</h2><p>Move the person from merely attending meetings to forming spiritual habits.</p><div class=\"mn-tbl\"><table>\n<thead>\n<tr>\n<th><strong>Practice</strong></th>\n<th><strong>Simple action</strong></th>\n</tr>\n<tr>\n<th><strong>Bible study</strong></th>\n<th>Read a selected portion of Scripture.</th>\n</tr>\n<tr>\n<th><strong>Meditation</strong></th>\n<th>Write what stood out and think about it.</th>\n</tr>\n<tr>\n<th><strong>Prayer</strong></th>\n<th>Introduce them to our prayer culture (Devotion, Midday Prayers, Night Prayers).</th>\n</tr>\n<tr>\n<th><strong>Practice</strong></th>\n<th>Apply one clear truth.</th>\n</tr>\n<tr>\n<th><strong>Feedback</strong></th>\n<th>Tell the FFM Staff member what was learnt.</th>\n</tr>\n<tr>\n<th><strong>Giving</strong></th>\n<th>Draft a financial structure using our financial division.</th>\n</tr>\n</thead>\n<tbody>\n</tbody>\n</table></div><p>This stage should focus on explaining to the converts their responsibility in fulfilling God’s plan for their lives.</p>"
    },
    {
      "c": 15,
      "h": "<h3>Your Responsibility</h3><p>The greater majority of believers are not aware that, in our walk with God, to enjoy the blessing to the fullest requires that we be actively and spiritually playing our roles, because</p><p>we are labourers together with God.</p><blockquote>\n<p><strong>1. Prayers</strong></p>\n</blockquote><p><strong>Prayers give momentum to Success!</strong></p><blockquote><p><strong>1 Corinthians 3:9</strong> <em>—</em> For we are labourers together with God: ye are God's husbandry, ye are God's building.</p>\n<p><strong>1 Kings 18:1-44</strong><em>—</em> God told Elijah to go tell Ahab there would be rain, but Elijah had to do his part by going to pray.</p>\n<p><strong>Ezekiel 37:1-14</strong><em>—</em> The valley of dry bones — Ezekiel had to speak in agreement with God.</p>\n<p><strong>Matthew 16:19</strong><em>—</em> And I will give unto thee the keys of the kingdom of heaven; and whatsoever thou shalt bind on earth shall be bound in heaven; and whatsoever thou shalt loose on earth shall be loosed in heaven.</p>\n<p><strong>Acts 12:1-17</strong> <em>—</em> The church made prayers continually for Peter, and he was released.</p>\n<p><strong>1 Corinthians 14:2,4, 14</strong> - Importance of Speaking in Tongues</p>\n<p><strong>Jude 20</strong>- Building up yourselves, praying in the Holy Ghost.</p>\n<p><strong>Ephesians 6: 18</strong> Praying always with all prayers and supplications in the Spirit.</p>\n<p><strong>1 Timothy 2:8</strong> - I will that men pray everywhere, lifting up holy hands</p>\n<p><strong>Psalm 141: 2</strong> - Let the lifting up of my hands be as the evening sacrifice.</p>\n<p><strong>Lamentations 3: 41</strong> - Let us lift our hearts with our hands unto God in the Heavens</p>\n<p><strong>2. Studying the Word</strong></p>\n<p>The word of God gives Sustainability to Success!</p>\n</blockquote><blockquote><p><strong>1 Peter 2:2</strong> - As newborn babes desire the Sincere Milk of the word, that you may grow thereby</p>\n<p><strong>1 Tim 2:15</strong> - Study to shew thyself approved</p>\n<p><strong>Proverbs 4: 20 - 22</strong>- My son, pay attention to my Word.</p>\n<p><strong>Acts 20: 32</strong> - The word of God is able to build you up</p>\n<p><strong>Acts 17: 10,11</strong> - The Berean Christians</p>\n<p><strong>1 Tim 4: 13</strong> - Till I come, give attention to reading, exhortation, and Doctrine</p>\n<p><strong>3. Meditation:</strong></p>\n<p><strong>Joshua 1:8</strong> - This book of the law shall not depart out of thy mouth…</p>\n<p><strong>1 Tim 4: 14 -16</strong>- Give thyself wholly…</p>\n<p><strong>Philippians 4: 8</strong> Think on these things…</p>\n<p><strong>Psalm 19: 40</strong> - Let the words of my mouth and the meditation of my heart be acceptable</p>\n<p><strong>Psalm 104: 34</strong>- My meditation of him shall be sweet</p>\n<p><strong>Psalm 1: 1,2</strong>- His delight shall be in the law of his God.</p>\n<p><strong>4. Confession</strong></p>\n<p><strong>Joshua 1: 8</strong> - This book of the law shall not depart out of your mouth</p>\n<p><strong>Malachi 2: 7</strong> - The priest's lips should preserve knowledge</p>\n<p><strong>Psalm 19: 40</strong> - Let the words of my mouth and meditation of my heart be acceptable</p>\n<p><strong>Hebrews 4:14</strong> - Let us hold fast our profession of faith.</p>\n</blockquote>"
    },
    {
      "c": 15,
      "h": "<div class=\"mn-cont\">Your Responsibility, continued</div><blockquote><p><strong>Hebrews 13: 5,6</strong> - He has said that I may boldly say</p>\n<p><strong>2 Corinthians 4:13</strong> - We also believe and therefore speak.</p>\n<p><strong>5. Renewing the Mind/ Doing the Word</strong></p>\n<p><strong>Rom 12:2</strong> - Be ye transformed by the renewing of your mind.</p>\n<p><strong>2 Corinthians 3:18</strong> - As we behold, we are transformed (The Mirror Principle).</p>\n<p><strong>James 1: 22- 25:</strong> Be ye doers of the word</p>\n<p><strong>Luke 6: 46-49</strong> - Building on the rock</p>\n<p><strong>Eph 4: 22-24</strong> - Put off the Old man and Put on the new man</p>\n<p><strong>Col 3: 10</strong> - Put on the new man</p>\n<p><strong>6. Worship</strong></p>\n<p><strong>Ephesians 5:19</strong> - Speaking to yourselves in psalms and Hymns</p>\n<p><strong>John 4: 24</strong> God is a spirit, and they that must worship him must worship him in spirit and truth</p>\n<p><strong>Lamentations 3: 41</strong> - Let us lift up our hearts and hands unto God</p>\n<p><strong>Psalm 50: 23</strong> - He who offereth praise glorifies God.</p>\n<p><strong>7. Giving</strong></p>\n<p><strong>Tithe:</strong> Malachi 3: 8 -10</p>\n<p><strong>First fruit</strong> - Proverbs 3: 9,10, Exodus 23:19</p>\n<p><strong>Offering:</strong> Malachi 3:8 -9, 2 Corinthians 9:7</p>\n<p><strong>Seed sowing</strong>: Genesis 8: 22, 2 Corinthians 9:6, 10, Ecclesiastes 11: 6, Galatians 6:7,9</p>\n</blockquote><blockquote><p><strong>Honouring your Man of God (Teacher/Prophet):</strong> Galatians 6:6, Matthew 10:41</p>\n<p><strong>8. Reverence for the Anointing</strong></p>\n<p>Hebrews 7:7, Hebrews 13:17</p>\n<p><strong>9. Let them know why they should attend meetings</strong></p>\n<p>Psalms 68:6</p>\n</blockquote><h2>F.3 Growth: Why We Attend All Meetings</h2><p>Help the convert make the transition from being just a meeting attendee to a Disciple.</p><p>This is where branding the convert becomes important: he/she is not merely someone who attends TGN, but is now a part of what God is doing here.</p><p>He/she is now being established as a citizen of the Nation, an active member of the workforce in his/her TEN.</p><h3>Let them know why they should attend all meetings</h3><p>At this point, the FFM representative should explain to the converts that their effectiveness in playing their role depends absolutely on their understanding, which is a result of their spiritual growth and development.</p><p>Regarding growth, they must understand that we do not grow in isolation. Rather, we grow within the context of fellowship — hence the need for them to be active in meetings.</p>"
    },
    {
      "c": 15,
      "h": "<div class=\"mn-cont\">Let them know why they should attend all meetings, continued</div><blockquote>\n<p><strong>Ecclesiastes 4:9-10</strong> <em>— Two are better than one; because they have a good reward for their labour. For if they fall, the one will lift up his fellow: but woe to him that is alone when he falleth; for he hath not another to help him up.</em></p>\n<p><strong>Matthew 18:19-20</strong> <em>— Again I say unto you, that if two of you shall agree on earth as touching anything that they shall ask, it shall be done for them of my Father which is in heaven. For where two or three are gathered together in my name, there am I in the midst of them.</em></p>\n<p><strong>Psalm 92:13</strong> <em>— Those that be planted in the house of the Lord shall flourish in the courts of our God.</em></p>\n<p><strong>Hebrews 3:13</strong><em>— But exhort one another daily, while it is called Today; lest any of you be hardened through the deceitfulness of sin.</em></p>\n<p><strong>Hebrews 10:25</strong> <em>— Not forsaking the assembling of ourselves together, as the manner of some is; but exhorting one another: and so much the more, as ye see the day approaching.</em></p>\n</blockquote><h2>F.4 Topics for Further Discussion</h2><p>Before moving into the main topics, find out where the first-timer stands. Ask them directly:</p><blockquote>\n<p>(a) Are you born again?</p>\n<p>(b) Are you filled with the Holy Spirit?</p>\n<p>(c) Do you speak in tongues?</p>\n</blockquote><h2>Topic One: Being Born Again</h2><p><strong>1. What Does It Mean to Be Born Again?</strong></p><blockquote>\n<p>(a) The word \"born again,\" from the original Greek, means to be regenerated from above — to have the heavenly life. John 3:6, 31; Titus 3:5; 1 John 5:1,12</p>\n<p>(b) It means a transference of nature — destroying the old life and replacing it with a new one. 2 Corinthians 5:21; Romans 6:2-11; Romans 7:1-6; Ephesians 2:10</p>\n<p>(c) It means to be made alive from death — from spiritual death. Ephesians 2:1-4; Colossians 1:12-13</p>\n<p>(d) It means to have a new life. 2 Corinthians 5:17</p>\n</blockquote><p><strong>2. Why Must I Be Born Again?</strong></p><blockquote>\n<p>(a) Because Jesus said, \"Except a man be born again, he cannot enter into the kingdom of God.\" John 3:3-5</p>\n<p>(b) It is expedient. John 3:7</p>\n<p>(c) Because without this experience, there is no fellowship between man and God. Romans 3:23; 1 John 1:3; Ephesians 2:11-19</p>\n<p>(d) This is the experience that identifies a child of God. John 1:12; John 3:1</p>\n</blockquote><p><strong>3. What Happens When I Am Born Again?</strong></p><blockquote>\n<p>(a) I become a sharer in the divine nature. 2 Peter 1:3-4; Ephesians 2:19; Galatians 4:7</p>\n<p>(b) The human spirit that was hitherto dead becomes alive. Galatians 4:4-6; Romans 7:6</p>\n<p>(c) I begin to see things the way God sees things. 1 Corinthians 2; John 4:17</p>\n<p>(d) I begin to walk in the newness of life. Romans 6:4</p>\n</blockquote>"
    },
    {
      "c": 15,
      "h": "<div class=\"mn-cont\">Topic One: Being Born Again, continued</div><p><strong>4. Of What Use Is This Experience?</strong></p><blockquote>\n<p>(a) Without this experience, a man born in the nature of Adam is shut up in darkness, separated from God, and alienated from the commonwealth of Israel. Ephesians 2:11-12</p>\n<p>(b) God's dealings with the old creation have ended. So without this experience, there is no relationship with God. Ezekiel 10:16</p>\n</blockquote><p><strong>5. Why does this experience matter?</strong></p><blockquote>\n<p>(a) By this experience, I have the assurance that if Jesus appears, I shall be caught up with Him into heaven — the Rapture. 1 Thessalonians 4:13-17</p>\n<p>(b) I become a joint-heir with Christ. Romans 8:16-17; 1 Corinthians 3:21-23</p>\n<p>(c) I become a partaker of the Abrahamic covenant. Galatians 3:27-29</p>\n</blockquote><p><strong>6. The Blessedness of This Experience</strong></p><blockquote>\n<p>(a) I am refreshed in the Spirit. Isaiah 28:9-12; 1 Corinthians 6:11</p>\n<p>(b) I have the nature of Christ. 1 Corinthians 6:17; 1 John 5:11-12</p>\n<p>(c) I have an outflow of joy in my regenerated spirit. 1 Peter 1:8; John 7:37-38</p>\n</blockquote><h2>Topic: The Holy Spirit and Speaking in Tongues</h2><p><strong>1. Who Is the Holy Spirit?</strong></p><blockquote>\n<p>(a) He is God Himself. Genesis 1:2-3; 2 Corinthians 3:16-17</p>\n<p>(b) He is the third Person in the Godhead. 1 John 5:7; Colossians 2:9; Matthew 28:19-20</p>\n<p>(c) He is the Angel of God's presence. Isaiah 63:8-10</p>\n</blockquote><p><strong>2. Seven Synonyms of the Holy Spirit — Who He Is to the Christian</strong></p><blockquote>\n<p>(a) He is the Comforter. John 14:16; 2 Corinthians 1:3</p>\n<p>(b) He is the Counselor. John 14:16; 2 Corinthians 1:3</p>\n<p>(c) He is the Helper. Romans 8:26</p>\n<p>(d) He is the Strengthener. Philippians 4:13; 1 Samuel 11:2; Romans 8:16</p>\n<p>(e) He is the Intercessor. Romans 8:26</p>\n<p>(f) He is the Teacher. 1 Corinthians 2:9; John 14:26</p>\n<p>(g) He is the Advocate: John 14:16</p>\n</blockquote><p><strong>3. Every Christian Can Receive the Holy Spirit</strong></p><p>Acts 19:6; Acts 2:38-39; Ephesians 5:17-21; 1 Timothy 1:6</p><p>Every Christian can also have a relationship with the Holy Spirit. Luke 11:11-13</p><p><strong>4. His Ministry for the Christian</strong></p><p>Acts 1:8; Luke 4:17-18</p><p><strong>5. Speaking in Tongues and Its Purposes</strong></p><p>Mark 16:17</p><p><strong>6. Benefits of Speaking in Tongues</strong></p><blockquote>\n<p>(a) To edify yourself. 1 Corinthians 14:4</p>\n<p>(b) To build up your faith. Jude 20</p>\n<p>(c) To glorify God. 1 Peter 4:17 (cf. 1:4)</p>\n<p>(d) To speak mysteries to God. 1 Corinthians 14:2</p>\n</blockquote><p>It is one of the signs of a believer. Mark 16:17</p><p><strong>7. Ministry Gifts and the Gifts of the Holy Spirit</strong></p>"
    },
    {
      "c": 15,
      "h": "<div class=\"mn-cont\">Topic: The Holy Spirit and Speaking in Tongues, continued</div><blockquote>\n<p>(a) Ministry is a calling into an office, but the gifts of the Holy Spirit can actually be desired. 1 Thessalonians 5:4; Ephesians 4:11; 1 Corinthians 12:31</p>\n<p>(b) The difference between the gifts of the Holy Spirit and the fruit of the re-created human spirit. 1 Corinthians 12:7-10; Galatians 5:22-23</p>\n<p>(c) Every Christian can work in the power of the Holy Spirit. Psalm 63:1-3, 8; Matthew 5:16; 1 Corinthians 12:31; Mark 16:16-18</p>\n</blockquote><p>Desire to speak in tongues.</p><h2>Topic Two: A New Man in Christ</h2><p><strong>1. You Are a New Creation</strong></p><blockquote>\n<p>(a) In Christ, you are a new creature; old things are passed away, and all things have become new. 2 Corinthians 5:17</p>\n<p>(b) You have put off the old man and put on the new man, which is renewed in knowledge after the image of Him that created him. Ephesians 4:22-24; Colossians 3:9-10</p>\n</blockquote><p><strong>2. Your New Life Must Show</strong></p><blockquote>\n<p>(a) Your dressing, 1 Timothy 2:9-10; 1 Peter 3:3-4, 1 Timothy 4:12, Philippians 4:5</p>\n<p>(b) Your language changes. Corrupt communication no longer comes out of your mouth; your words now minister grace to those who hear. Ephesians 4:29; Colossians 3:8; James 3:9-10, 1 Timothy 4:12, Philippians 4:5</p>\n<p>(c) You are expected to grow step by step. As a newborn babe, desire the sincere milk of the Word so that you grow; He who began a good work in you will complete it. 1 Peter 2:2; Philippians 1:6</p>\n</blockquote><p><strong>3. What You Stand to Gain as a Child of God</strong></p><blockquote>\n<p>(a) You are now a child of God and a joint-heir with Christ. John 1:12; Romans 8:16-17</p>\n<p>(b) You have the right to prosper in all things, even as your soul prospers. 3 John 1:2; Deuteronomy 8:18</p>\n<p>(c) You have the right to divine health; by His stripes you were healed. 1 Peter 2:24; Exodus 15:26</p>\n<p>(d) God is your Father, and He supplies all your needs according to His riches in glory by Christ Jesus. Matthew 6:33; Philippians 4:19</p>\n<p>(e) You are no longer alone or unprotected; God Himself is your shield, your defender, and your exceeding great reward. Psalm 68:5; Genesis 15:1</p>\n</blockquote>"
    },
    {
      "c": 15,
      "h": "<h2>Topic Three: TGN and the Local Church</h2><h3>Purpose of This Conversation</h3><p>This conversation moves them from attending to belonging — helping them see why fellowship with the brethren and commitment to a local church matters, and what is expected of them as they take their place in it.</p><h3>The Good-Life Nation and the Local Church</h3><p><strong>1. The Universal Church and the Local Church</strong></p><p>1 Corinthians 12:12-27; Ephesians 3:21; Romans 9-11; Romans 12:4-5; Hebrews 10:25</p><p><strong>2. Who Builds the Church?</strong></p><blockquote>\n<p>(a) Jesus is the Builder. Matthew 16:18</p>\n<p>(b) We are also builders. Ephesians 4:7-16; 1 Corinthians 3:9</p>\n<p>(c) We are partners with deity. 1 Corinthians 3:9-10; 1 Corinthians 3:6-9</p>\n</blockquote><p><strong>3. Christian Service and Ministry to the Local Church</strong></p><blockquote>\n<p>(a) The Great Commission — the ministry of reconciliation. Matthew 28:18-20</p>\n<p>(b) The need for training. Ephesians 4:11-16; 2 Corinthians 6:1</p>\n<p>(c) Loyalty. 1 Corinthians 16:15; Hebrews 13:7, 17</p>\n</blockquote><p><strong>4. The Vision of the Good-Life Nation and our Assignment to the Body of Christ (CVMOG)</strong></p><p><strong>C: CALL</strong></p><p>M - MINISTRY - perfecting the saints</p><p>B - BUSINESS - the wisdom of God in commerce</p><p>D - DIPLOMACY - ombudsman-ship</p><p><strong>V: VISION</strong></p><p>Awakening Generations to their inheritance in Christ, teaching them how to live the good life, making</p><p>ready extraordinary people of exploits led by the Spirit, prepared for the LORD (ATM). Raising a peculiar people with unique marks and identities; a people with enviable standards, having distinguished features with a defined way of life; a people with equitable character, having a sense of purpose, focus and direction in life. A people whose trade mark is excellence in profession for the benefit of the gospel, a people whose aim in life is soul winning, soul building, soul training and soul sending for the gospel, using our admirable professions as tools for achieving this highest goal in life, which has eternal significance. Raising the saints to full maturity/manhood where they can be measured by nothing but the fullness of Christ.</p><p><strong>M: MISSION</strong></p><p>Influencing the thoughts, behaviour and actions of mankind</p><p><strong>O: OBJECTIVE</strong></p><p>Repositioning God in the consciousness and priority of man.</p><p><strong>G: GOAL</strong></p>"
    },
    {
      "c": 15,
      "h": "<div class=\"mn-cont\">The Good-Life Nation and the Local Church, continued</div><p>Establishing the KINGDOM OF GOD and its culture in and amongst men.</p><h2>Topic Four: Soulwinning</h2><h3>Purpose of This Conversation</h3><p>The Convert should understand that they were not saved for themselves alone; they were saved, and most importantly, to save others. This conversation establishes that truth: soul-winning and disciple-making are not optional extras, but the very purpose for which they were saved.</p><h3>Saved Not for Yourself — Saved to Save Others</h3><p><strong>1. Saviour and Lord</strong></p><blockquote>\n<p>(a) When you are born again, Jesus becomes your Saviour.</p>\n<p>(b) When you begin to live out His instructions, He becomes your Lord — your submission to His Lordship is demonstrated in your obedience to His Word, not merely your confession. Luke 6:46-49</p>\n</blockquote><p><strong>2. What Is Purpose?</strong></p><blockquote>\n<p>(a) Purpose is the original and only reason for the creation of a thing. It is that without which every other thing is useless.</p>\n<p>(b) You do not find purpose for your life; a created thing does not assign purpose to itself — it is created with its purpose.</p>\n<p>(c) When you misplace God's purpose for your life with something else, you are called a worker of iniquity. Matthew 7:23</p>\n</blockquote><p><strong>3. Three Valid Life Questions</strong></p><blockquote>\n<p>1. Why am I alive?</p>\n<p>2. What does God expect of me?</p>\n<p>3. What do I expect of myself?</p>\n</blockquote><p>You are alive to know God, become God, and fulfil purpose.</p><p><strong>4. You Were Saved and Commissioned</strong></p><blockquote>\n<p>(a) With respect to being saved, you were saved to make the most of God and function from the vantage point of life.</p>\n<p>(b) With respect to being commissioned, you were commissioned to be a replicator of God through soul-winning. 2 Corinthians 5:18-19; John 15:16</p>\n<p>(c) You have been ordained to bring forth fruit, and that your fruits should remain.</p>\n<p>Hebrews 13:20-21; Ephesians 4:7-16</p>\n</blockquote><p><strong>5. Why God Gives Us His Word</strong></p><blockquote>\n<p>(a) The application of God's word gives personal benefits, while employing it to fulfil purpose gives the ultimate benefit — the greater of both benefits. Deuteronom y 8:10-11</p>\n<p>(b) The application and the purpose are the reasons God gives us His word.</p>\n</blockquote><p><strong>6. Fulfilling Purpose Means Disciple-Making — I.R.T.M.I.</strong></p>"
    },
    {
      "c": 15,
      "h": "<div class=\"mn-cont\">Saved Not for Yourself — Saved to Save Others, continued</div><blockquote>\n<p>I. Intercession for the lost.</p>\n<p>R. Reaching out to the lost.</p>\n<p>T. Teaching them to observe all that Christ commanded us.</p>\n<p>M. Mentoring them to maturity.</p>\n<p>I. Interceding again till Christ is formed in them. Samuel 2:12; John 8:44</p>\n</blockquote><p><strong>8. Soul-Winning Is Not Complete Until the Soul Becomes a Disciple</strong></p><p>If you don't start with intercession, your effort will be in vain, because you've got to intercede first. Intercession is like watering the ground so that when you sow the seed of the gospel, the heart will be fertile to receive it. Acts 26:16-18</p><p><strong>7. Every Child of God Is a Savior</strong></p><blockquote>\n<p>(a) He that is born of the Spirit is a savior, and you are born of the Spirit — so you are a savior. John 3:3-8</p>\n<p>(b) Every child of God is a savior by birth, but you have to be a savior indeed by works.</p>\n<p>(c) If you are not adding to the Body of Christ, you are doing the work of the devil. Matthew 12:30; 1(a) It takes influence to make a disciple out of a convert, and there is no influence if there is no metamorphosis.</p>\n<p>(b) The word \"change\" in 2 Corinthians 3:18 is, in Greek, metamorphosis — a change of the form or nature of a person into a completely different one.</p>\n<p>(c) The word of God is for doing, not for hearing. Matthew 7:22-25; Matthew 28:18-20</p>\n</blockquote><p><strong>9. What Influence Is, and What Grows It</strong></p><blockquote>\n<p>(a) Influence is the capacity to affect the thoughts, behaviours, decisions, actions, or opinions of others without using direct force or explicit authority — it comes through persuasion, credibility, relationship, and communication, not coercion.</p>\n<p>(b) Trust and Credibility — the foundation of influence. Without credibility, even the best argument falls flat.</p>\n<p>(c) Relationship Quality — strong personal connections create influence; people are more receptive to those they like, respect, or feel connected to. 1 Corinthians 9:22</p>\n</blockquote><p>The goal is a change in the form and habits of the individual. It's not influence if there is no change in sight. Acts 4:13</p><p><strong>10. What You Need for Effective Soul-Winning</strong></p><p>The greatest secret to effective soul-winning is the fullness of the Spirit.</p><blockquote>\n<p>1. The Holy Spirit.</p>\n<p>2. Power (Grace).</p>\n<p>3. Wisdom (Skill/Skillfulness).</p>\n<p>4. Leadership (Strategy)</p>\n<p>5. Relationship.</p>\n<p>6. Influence.</p>\n</blockquote><p><strong>11. To Be an Effective Soul-Winner, Be Conscious That:</strong></p><blockquote>\n<p>(a) You have been equipped for soul-winning.</p>\n<p>(b) The Holy Ghost is the senior partner, and you are the younger partner in soul-winning — that is the soul-winner's confidence. Matthew 28:18-20; Luke 21:15; Acts 11:21; 1 Corinthians 3:1-10</p>\n<p>(c) It is the only way you fulfil purpose, because you were saved to be a tree of righteousness.</p>\n</blockquote>"
    }
  ]
};
