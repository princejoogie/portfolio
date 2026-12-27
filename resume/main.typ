#let resume = json("resume.json")
#let contact = resume.contact
#let (current, previous, ..earlier) = resume.experience

#set document(title: resume.name + " - " + current.title, author: resume.name)
#set page(paper: "a4", margin: (x: 1.5cm, y: 1.5cm))

#let ink = rgb("#182b40")
#let accent = rgb("#075f69")
#let muted = rgb("#43596b")
#set text(
  font: "Libertinus Serif",
  size: 11.2pt,
  fill: ink,
  lang: "en",
  top-edge: "ascender",
  bottom-edge: "descender",
)
#set par(justify: false, leading: 0.17em, spacing: 0.4em)
#show link: set text(fill: accent)

#let section(title) = block(above: 12pt, below: 5pt)[
  #text(size: 10.3pt, weight: "bold", fill: accent, tracking: 0.8pt)[#upper(title)]
  #h(0.65em)#box(width: 1fr, baseline: -3.2pt, line(length: 100%, stroke: 0.55pt + rgb("#a9bfc4")))
]

#let entry(job) = block(above: 8pt, below: 3pt)[
  #text(size: 12.4pt, weight: "bold")[#job.title]
  #h(0.4em)#text(size: 12pt, fill: accent)[#job.company]
  #h(1fr)#text(size: 10.8pt, fill: muted)[#job.dates]
]

#let dot = box(inset: (x: 0.52em), text(fill: muted)[·])

#text(weight: "bold", size: 24pt)[#resume.name]
#h(1fr)#text(weight: "bold", size: 16pt, fill: accent)[#current.title]

#block(above: 7pt, below: 11pt)[
  #set text(size: 10.7pt, fill: muted)
  #resume.location#dot#link("tel:" + contact.phone.replace(" ", ""))[#contact.phone]#dot#link("mailto:" + contact.email)[#contact.email] \
  #link(contact.portfolio)[#contact.portfolioLabel]#dot#link(contact.github)[#contact.githubLabel]#dot#link(contact.linkedin)[#contact.linkedinLabel]
]

#show "Umamin": link.with(resume.summary.umaminUrl)
#show regex("over [0-9,]+ users"): strong
#resume.summary.text

#section("Experience")
#show regex("[0-9]+% to [0-9]+%|[0-9]+ to [0-9]+ tools|five support channels"): strong
#show regex("by [0-9-]+%"): it => [by #strong(it.text.slice(3))]
#set list(indent: 0.15em, body-indent: 0.55em, spacing: 5.2pt)
#entry(current)
#block(below: 5pt)[#current.bullets.first()]
#list(..current.bullets.slice(1))

#entry(previous)
#list(..previous.bullets)

#section("Earlier experience")
#for job in earlier {
  entry(job)
  job.bullets.join(" ")
}

#section("Technical skills")
#let skill(label, items) = [#box(width: 8em)[*#label*]#items.join(", ")]
#skill("AI and search", resume.skills.aiAndSearch) \
#skill("Languages", resume.skills.languages) \
#skill("Web and data", resume.skills.webAndData)

#section("Education")
#let education = resume.education
*#education.degree* #h(0.5em) #education.school #h(1fr) #text(fill: muted)[#education.dates]
